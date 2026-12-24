import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";

let sql, ready;
const secret = () => process.env.SESSION_SECRET;
const hash = (pw, salt = crypto.randomBytes(16).toString("hex")) =>
    salt + ":" + crypto.scryptSync(pw, salt, 32).toString("hex");
const verify = (pw, stored) => hash(pw, stored.split(":")[0]) === stored;
const mac = data => crypto.createHmac("sha256", secret()).update(data).digest("base64url");
const sign = id => { const d = `${id}.${Date.now() + 7 * 864e5}`; return `${d}.${mac(d)}`; };

// คัดลอกหนังสือจาก Supabase เดิมครั้งเดียว ถ้าอ่านไม่ได้จะลองใหม่ภายหลัง
async function importBooks() {
    await sql`CREATE TABLE IF NOT EXISTS imported (done BOOLEAN PRIMARY KEY)`;
    if ((await sql`SELECT 1 FROM imported`).length) return;
    try {
        const r = await fetch("https://dnistynhagsftyxkxkwr.supabase.co/rest/v1/books?select=title,author,category,image_urls&order=id",
            { headers: { apikey: "sb_publishable_fXwzfsgcg4WK8M-CJ1z8CQ_f35v-ch4" } });
        if (!r.ok) throw new Error("Supabase " + r.status);
        const rows = await r.json();
        if (!rows.length) return;
        for (const b of rows) {
            const images = JSON.stringify([b.image_urls || []].flat());
            await sql`INSERT INTO books (title, author, category, image_urls)
                VALUES (${b.title}, ${b.author || "-"}, ${b.category || "-"}, ${images}::jsonb)
                ON CONFLICT (title) DO UPDATE SET image_urls = EXCLUDED.image_urls`;
        }
        await sql`INSERT INTO imported VALUES (true) ON CONFLICT DO NOTHING`;
    } catch (error) {
        console.error("นำเข้าหนังสือไม่สำเร็จ", error);
    }
}

// สร้างตารางและข้อมูลเริ่มต้น (ครั้งแรกเท่านั้น)
async function setup() {
    await sql`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member')`;
    await sql`CREATE TABLE IF NOT EXISTS books (id SERIAL PRIMARY KEY, title TEXT UNIQUE NOT NULL,
        author TEXT NOT NULL, category TEXT NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS loans (id SERIAL PRIMARY KEY, book_id INT NOT NULL,
        user_id INT NOT NULL, borrowed_at TIMESTAMPTZ DEFAULT now(), returned_at TIMESTAMPTZ)`;
    await sql`ALTER TABLE loans ADD COLUMN IF NOT EXISTS start_date DATE, ADD COLUMN IF NOT EXISTS due_date DATE`;
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS one_loan ON loans (book_id) WHERE returned_at IS NULL`;
    await sql`ALTER TABLE books ADD COLUMN IF NOT EXISTS image_urls JSONB NOT NULL DEFAULT '[]'`;
    await sql`ALTER TABLE books ADD COLUMN IF NOT EXISTS detail JSONB NOT NULL DEFAULT '{}'`;
    await importBooks();
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM users`;
    if (n) return;
    await sql`INSERT INTO users (name, email, password, role) VALUES
        ('ผู้ดูแลระบบ', 'admin@grove.local', ${hash(process.env.ADMIN_PASSWORD)}, 'admin'),
        ('สมาชิกทดลอง', 'member@grove.local', ${hash("read123")}, 'member')
        ON CONFLICT DO NOTHING`;
}

async function currentUser(req) {
    const [id, exp, sig] = (req.headers.authorization || "").replace("Bearer ", "").split(".");
    if (!sig || sig !== mac(`${id}.${exp}`) || Date.now() > Number(exp)) return null;
    const [u] = await sql`SELECT id, name, email, role FROM users WHERE id = ${Number(id)}`;
    return u || null;
}

export default async function handler(req, res) {
    const fail = (message, code = 400) => res.status(code).json({ error: message });
    res.setHeader("Cache-Control", "no-store");
    try {
        const { DATABASE_URL, SESSION_SECRET, ADMIN_PASSWORD } = process.env;
        if (!DATABASE_URL || !SESSION_SECRET || !ADMIN_PASSWORD)
            return fail("ยังไม่ได้ตั้งค่า DATABASE_URL, SESSION_SECRET หรือ ADMIN_PASSWORD", 500);
        sql ||= neon(DATABASE_URL);
        ready ||= setup().catch(e => { ready = null; throw e; });
        await ready;
        const user = await currentUser(req);

        if (req.method === "GET") {
            const books = await sql`SELECT * FROM books ORDER BY id`;
            const day = "YYYY-MM-DD";
            const rows = await sql`SELECT l.id, l.book_id, l.user_id AS member_id, u.name AS member_name,
                b.title AS book_title,
                to_char(COALESCE(l.start_date, (l.borrowed_at AT TIME ZONE 'Asia/Bangkok')::date), ${day}) AS borrow_date,
                to_char(COALESCE(l.due_date, (l.borrowed_at AT TIME ZONE 'Asia/Bangkok')::date + 7), ${day}) AS due_date,
                to_char(l.returned_at AT TIME ZONE 'Asia/Bangkok', ${day}) AS return_date,
                CASE WHEN l.returned_at IS NULL THEN 'กำลังยืม' ELSE 'คืนแล้ว' END AS status
                FROM loans l JOIN users u ON u.id = l.user_id
                LEFT JOIN books b ON b.id = l.book_id ORDER BY l.id DESC`;
            const admin = user?.role === "admin";
            // คนอื่นเห็นแค่ว่าหนังสือเล่มไหนถูกยืม
            const loans = rows.map(l => admin || l.member_id === user?.id
                ? l : { book_id: l.book_id, status: l.status });
            const members = admin
                ? await sql`SELECT id, name AS full_name, email, role FROM users` : [];
            return res.json({ user, books, loans, members });
        }

        const b = req.body || {};
        const text = v => String(v ?? "").trim().slice(0, 200);
        const email = text(b.email).toLowerCase();

        if (b.action === "register") {
            if (!text(b.name) || !email || String(b.password).length < 6) return fail("ข้อมูลไม่ครบ");
            const r = await sql`INSERT INTO users (name, email, password)
                VALUES (${text(b.name)}, ${email}, ${hash(String(b.password))})
                ON CONFLICT DO NOTHING RETURNING id`;
            return r.length ? res.json({}) : fail("อีเมลนี้มีผู้ใช้งานแล้ว");
        }
        if (b.action === "login") {
            const [u] = await sql`SELECT * FROM users WHERE email = ${email}`;
            if (!u || !verify(String(b.password), u.password)) return fail("อีเมลหรือรหัสผ่านไม่ถูกต้อง", 401);
            return res.json({ token: sign(u.id) });
        }
        if (!user) return fail("กรุณาเข้าสู่ระบบใหม่", 401);

        if (b.action === "borrow" && user.role === "member") {
            const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
            const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
                && new Date(v).toISOString().startsWith(v);
            const days = (Date.parse(b.due) - Date.parse(b.start)) / 864e5;
            if (!isDate(b.start) || !isDate(b.due) || b.start < today || days < 0 || days > 30)
                return fail("วันที่ยืมหรือวันคืนไม่ถูกต้อง");
            const r = await sql`INSERT INTO loans (book_id, user_id, start_date, due_date)
                SELECT id, ${user.id}, ${b.start}::date, ${b.due}::date FROM books WHERE id = ${Number(b.bookId)}
                ON CONFLICT DO NOTHING RETURNING id`;
            return r.length ? res.json({}) : fail("หนังสือเล่มนี้ไม่ว่าง");
        }
        if (b.action === "return") {
            const r = await sql`UPDATE loans SET returned_at = now() WHERE id = ${Number(b.loanId)}
                AND user_id = ${user.id} AND returned_at IS NULL RETURNING id`;
            return r.length ? res.json({}) : fail("ไม่พบรายการยืมหนังสือ");
        }
        if (user.role !== "admin") return fail("ไม่มีสิทธิ์ใช้งาน", 403);

        // รับเฉพาะรูป JPEG ที่ย่อแล้ว
        const image = typeof b.image === "string" && b.image.length < 500000
            && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.image) ? b.image : null;
        const images = JSON.stringify(image ? [image] : []);
        if (b.image && !image) return fail("รูปภาพไม่ถูกต้องหรือใหญ่เกินไป");

        if (b.action === "setImage" && image) {
            const r = await sql`UPDATE books SET image_urls = ${images}::jsonb
                WHERE id = ${Number(b.bookId)} RETURNING id`;
            return r.length ? res.json({}) : fail("ไม่พบหนังสือ");
        }
        if (b.action === "editBook") {
            const [title, author, category] = [text(b.title), text(b.author), text(b.category)];
            if (!title || !author || !category) return fail("ข้อมูลไม่ครบ");
            const same = await sql`SELECT 1 FROM books WHERE title = ${title} AND id <> ${Number(b.bookId)}`;
            if (same.length) return fail("มีหนังสือชื่อนี้อยู่แล้ว");
            const detail = {};
            for (const key of ["publication", "publisher", "language", "pages", "summary"]) {
                const value = String(b[key] ?? "").trim().slice(0, 3000);
                if (value) detail[key] = value;
            }
            const r = await sql`UPDATE books SET title = ${title}, author = ${author}, category = ${category},
                detail = ${JSON.stringify(detail)}::jsonb,
                image_urls = CASE WHEN ${!!image} THEN ${images}::jsonb ELSE image_urls END
                WHERE id = ${Number(b.bookId)} RETURNING id`;
            return r.length ? res.json({}) : fail("ไม่พบหนังสือ");
        }
        if (b.action === "addBook") {
            if (!text(b.title) || !text(b.author) || !text(b.category)) return fail("ข้อมูลไม่ครบ");
            const r = await sql`INSERT INTO books (title, author, category, image_urls)
                VALUES (${text(b.title)}, ${text(b.author)}, ${text(b.category)}, ${images}::jsonb)
                ON CONFLICT DO NOTHING RETURNING id`;
            return r.length ? res.json({}) : fail("มีหนังสือชื่อนี้อยู่แล้ว");
        }
        if (b.action === "deleteBook") {
            const r = await sql`DELETE FROM books WHERE id = ${Number(b.bookId)} AND NOT EXISTS
                (SELECT 1 FROM loans WHERE book_id = books.id AND returned_at IS NULL) RETURNING id`;
            return r.length ? res.json({}) : fail("ไม่สามารถลบหนังสือที่กำลังถูกยืม");
        }
        return fail("คำสั่งไม่ถูกต้อง");
    } catch (error) {
        console.error(error);
        return fail("เซิร์ฟเวอร์ขัดข้อง", 500);
    }
}
