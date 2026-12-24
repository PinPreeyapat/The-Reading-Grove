
// =================================
// THE READING GROVE - SUPABASE
// =================================

// 1. ตั้งค่าการเชื่อมต่อ Supabase
const SUPABASE_URL = "https://dnistynhagsftyxkxkwr.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_fXwzfsgcg4WK8M-CJ1z8CQ_f35v-ch4";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 2. ข้อมูลรูปภาพหนังสือ
const bookCovers = {
    "วินนีเดอะพูห์ (re-newed)": [
        "./รูปภาพ/เดอะพูห์1.jpg",
        "./รูปภาพ/เดอะพูห์2.jpg"
    ]
};

const bookDetails = {
    "Atomic Habits": {
        publication: "ค.ศ. 2018",
        publisher: "Avery",
        language: "ภาษาอังกฤษ",
        pages: "ประมาณ 320 หน้า",
        summary: "หนังสือเกี่ยวกับการสร้างนิสัยที่ดีและการปรับเปลี่ยนพฤติกรรมทีละเล็กทีละน้อย โดยอธิบายว่าการเปลี่ยนแปลงเล็ก ๆ ที่ทำอย่างสม่ำเสมอสามารถนำไปสู่ผลลัพธ์ที่ยิ่งใหญ่ได้"
    },
    "วินนีเดอะพูห์ (re-newed)": {
        publication: "ค.ศ. 1926 (ฉบับต้นฉบับ)",
        publisher: "Methuen",
        language: "ภาษาอังกฤษ",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "เรื่องราวการผจญภัยของหมีพูห์และเพื่อน ๆ ในป่าร้อยเอเคอร์ ถ่ายทอดมิตรภาพ ความอบอุ่น และความสนุกสนานผ่านเหตุการณ์ต่าง ๆ ในชีวิตประจำวัน"
    },
    "The Psychology of Money": {
        publication: "ค.ศ. 2020",
        publisher: "Harriman House",
        language: "ภาษาอังกฤษ",
        pages: "ประมาณ 256 หน้า",
        summary: "หนังสือที่นำเสนอแนวคิดเกี่ยวกับจิตวิทยาการเงิน การออม การลงทุน และพฤติกรรมของมนุษย์ในการตัดสินใจเรื่องเงิน"
    },
    "Ikigai": {
        publication: "ค.ศ. 2016 (ฉบับต้นฉบับ)",
        publisher: "ฉบับพิมพ์ภาษาอังกฤษมีหลายสำนักพิมพ์",
        language: "ต้นฉบับภาษาสเปน",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "หนังสือที่นำเสนอแนวคิดอิคิไกของญี่ปุ่น ซึ่งเกี่ยวข้องกับการค้นหาความหมายและเหตุผลในการใช้ชีวิต"
    },
    "The Little Prince": {
        publication: "ค.ศ. 1943",
        publisher: "Reynal & Hitchcock (ฉบับพิมพ์ครั้งแรก)",
        language: "ภาษาฝรั่งเศส",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "วรรณกรรมที่เล่าเรื่องราวของเจ้าชายน้อยจากดาวดวงหนึ่งที่ออกเดินทางไปยังสถานที่ต่าง ๆ สะท้อนมุมมองเกี่ยวกับมิตรภาพ ความรัก และคุณค่าของชีวิต"
    },
    "โลกของโซฟี": {
        publication: "ค.ศ. 1991 (ฉบับต้นฉบับ)",
        publisher: "Aschehoug (ฉบับต้นฉบับ)",
        language: "ต้นฉบับภาษานอร์เวย์",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "นวนิยายที่พาผู้อ่านเรียนรู้ประวัติศาสตร์ปรัชญาผ่านเรื่องราวของเด็กสาวชื่อโซฟี ซึ่งได้รับจดหมายปริศนาและเริ่มตั้งคำถามเกี่ยวกับโลก มนุษย์ และการดำรงอยู่"
    },
    "ความสุขโดยสังเกต": {
        publication: "ตรวจสอบตามฉบับที่ห้องสมุดจัดเก็บ",
        publisher: "ตรวจสอบตามฉบับพิมพ์",
        language: "ภาษาไทย",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "หนังสือที่ชวนให้ผู้อ่านมองและสังเกตสิ่งต่าง ๆ รอบตัว ผ่านเรื่องราวและข้อคิดเกี่ยวกับความสุขในชีวิตประจำวัน"
    }
};

// 3. ตัวแปรข้อมูลระบบ
let books = [];
let loans = [];
let members = [];
let currentUser = null;

// 4. ฟังก์ชันทั่วไป
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
})[char]);

function notify(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

function getBookImages(book) {
    const images = bookCovers[book.title] || [];
    return (Array.isArray(images) ? images : [images])
        .filter(url => url && !url.startsWith("ใส่ลิงก์"));
}

function getBookCover(book) {
    return getBookImages(book)[0] || "";
}

function formatDate(value) {
    return value
        ? new Date(value + "T00:00:00").toLocaleDateString("th-TH")
        : "-";
}

function today() {
    return new Date().toISOString().slice(0, 10);
}

function dueDate() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().slice(0, 10);
}

function isBorrowed(bookId) {
    return loans.some(loan =>
        loan.book_id === bookId && loan.status === "กำลังยืม"
    );
}

// 5. โหลดข้อมูลจาก Supabase
async function loadBooks() {
    const { data, error } = await db.from("books")
        .select("*").order("id");

    if (error) {
        console.error(error);
        notify("ไม่สามารถโหลดข้อมูลหนังสือได้");
        return;
    }
    books = data || [];
}

async function loadLoans() {
    if (!currentUser) {
        loans = [];
        return;
    }

    let query = db.from("loans").select("*").order("created_at", { ascending: false });

    if (currentUser.role !== "admin") {
        query = query.eq("member_id", currentUser.id);
    }

    const { data, error } = await query;

    if (error) {
        console.error(error);
        notify("ไม่สามารถโหลดประวัติการยืมได้");
        return;
    }
    loans = data || [];
}

async function loadMembers() {
    if (currentUser?.role !== "admin") {
        members = [];
        return;
    }

    const { data, error } = await db.from("profiles")
        .select("id, full_name, email, role")
        .order("created_at");

    if (error) {
        console.error(error);
        notify("ไม่สามารถโหลดข้อมูลสมาชิกได้");
        return;
    }
    members = data || [];
}

async function loadAllData() {
    await loadBooks();
    await loadLoans();
    await loadMembers();
}

// 6. ตรวจสอบบัญชีที่เข้าสู่ระบบ
async function loadCurrentUser() {
    const { data: { user } } = await db.auth.getUser();

    if (!user) {
        currentUser = null;
        return;
    }

    const { data, error } = await db.from("profiles")
        .select("id, full_name, email, role")
        .eq("id", user.id)
        .single();

    if (error) {
        console.error(error);
        currentUser = null;
        return;
    }

    currentUser = {
        id: data.id,
        name: data.full_name,
        email: data.email,
        role: data.role
    };
}

// 7. เปลี่ยนหน้าเว็บไซต์
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page =>
        page.classList.remove("active")
    );

    $(pageId)?.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    updateHeader();

    const renderers = {
        books: renderBooks,
        borrow: renderBorrow,
        return: renderReturn,
        history: renderHistory,
        admin: renderAdmin
    };

    if (renderers[pageId]) renderers[pageId]();
}

// 8. แสดงสถานะบัญชี
function updateHeader() {
    const area = $("headerAccount");
    if (!area) return;

    area.innerHTML = currentUser
        ? `<span class="user-label">${escapeHTML(currentUser.name)}</span>
           <button class="btn-outline" onclick="logout()">ออกจากระบบ</button>`
        : `<button class="btn-outline" onclick="showPage('login')">เข้าสู่ระบบ</button>
           <button class="btn-primary" onclick="showPage('register')">สมัครสมาชิก</button>`;
}

// 9. สมัครสมาชิก
async function registerMember(event) {
    event.preventDefault();

    const name = $("regName").value.trim();
    const email = $("regEmail").value.trim().toLowerCase();
    const password = $("regPassword").value;

    if (!name || !email || password.length < 6) {
        notify("กรุณากรอกข้อมูลให้ครบถ้วน");
        return;
    }

    const { data, error } = await db.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } }
    });

    if (error) {
        notify(error.message);
        return;
    }

    event.target.reset();

    if (!data.session) {
        notify("สมัครสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี");
    } else {
        await loadCurrentUser();
        await loadAllData();
        notify("สมัครสมาชิกสำเร็จ");
    }

    showPage("login");
}

// 10. เข้าสู่ระบบ
async function loginMember(event) {
    event.preventDefault();

    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;

    const { error } = await db.auth.signInWithPassword({ email, password });

    if (error) {
        notify("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        return;
    }

    await loadCurrentUser();
    await loadAllData();
    event.target.reset();

    notify("เข้าสู่ระบบสำเร็จ");
    showPage(currentUser?.role === "admin" ? "admin" : "home");
}

// 11. ออกจากระบบ
async function logout() {
    const { error } = await db.auth.signOut();
    if (error) {
        notify("ไม่สามารถออกจากระบบได้");
        return;
    }

    currentUser = null;
    loans = [];
    members = [];
    updateHeader();
    notify("ออกจากระบบแล้ว");
    showPage("home");
}

// 12. ตรวจสอบสิทธิ์
function requireMember() {
    if (!currentUser) {
        notify("กรุณาเข้าสู่ระบบก่อนใช้งาน");
        showPage("login");
        return false;
    }

    if (currentUser.role !== "member") {
        notify("กรุณาเข้าสู่ระบบด้วยบัญชีสมาชิก");
        return false;
    }
    return true;
}

function requireAdmin() {
    if (currentUser?.role !== "admin") {
        notify("เฉพาะผู้ดูแลระบบเท่านั้น");
        return false;
    }
    return true;
}

// 13. แสดงรายการหนังสือ
function renderBooks() {
    const container = $("bookList");
    if (!container) return;

    const keyword = $("bookSearch")?.value.toLowerCase() || "";
    const filtered = books.filter(book =>
        [book.title, book.author, book.category]
            .some(value => value.toLowerCase().includes(keyword))
    );

    if (!filtered.length) {
        container.innerHTML = "<p>ไม่พบรายการหนังสือ</p>";
        return;
    }

    container.innerHTML = filtered.map(book => {
        const borrowed = isBorrowed(book.id);
        const cover = getBookCover(book);

        return `
            <div class="book-card clickable" onclick="showBookDetail(${book.id})"
                title="คลิกเพื่อดูรายละเอียดหนังสือ">
                <div class="book-cover">
                    ${cover
                        ? `<img src="${escapeHTML(cover)}" alt="ปกหนังสือ"
                            onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                           <div class="cover-fallback" style="display:none">📖</div>`
                        : `<div class="cover-fallback">📖</div>`}
                </div>
                <div class="book-info">
                    <span class="category">${escapeHTML(book.category)}</span>
                    <h3>${escapeHTML(book.title)}</h3>
                    <p>ผู้เขียน: ${escapeHTML(book.author)}</p>
                    <span class="status ${borrowed ? "unavailable" : "available"}">
                        ${borrowed ? "ถูกยืมแล้ว" : "ว่าง"}
                    </span>
                    <p class="card-link">ดูรายละเอียด →</p>
                </div>
            </div>`;
    }).join("");
}

// 14. รายละเอียดหนังสือ
function showBookDetail(bookId) {
    const book = books.find(item => item.id === bookId);
    if (!book) return notify("ไม่พบข้อมูลหนังสือ");

    const detail = bookDetails[book.title] || {
        publication: "ไม่มีข้อมูล",
        publisher: "ไม่มีข้อมูล",
        language: "ไม่มีข้อมูล",
        pages: "ไม่มีข้อมูล",
        summary: "ยังไม่มีเรื่องย่อของหนังสือเล่มนี้"
    };

    const images = getBookImages(book);

    $("bookDetailContent").innerHTML = `
        <div class="detail-gallery">
            <div class="detail-cover">
                ${images.length
                    ? `<img id="mainDetailImage" src="${escapeHTML(images[0])}"
                        alt="ปกหนังสือ ${escapeHTML(book.title)}"
                        onerror="this.style.display='none'">`
                    : `<div class="cover-fallback">📖</div>`}
            </div>
            ${images.length > 1 ? `
                <div class="detail-thumbnails">
                    ${images.map((image, index) => `
                        <img src="${escapeHTML(image)}"
                            class="detail-thumbnail ${index === 0 ? "active" : ""}"
                            data-image="${escapeHTML(image)}"
                            alt="รูปหนังสือ ${index + 1}"
                            onclick="changeDetailImage(${index})"
                            onerror="this.style.display='none'">
                    `).join("")}
                </div>` : ""}
        </div>

        <span class="category">${escapeHTML(book.category)}</span>
        <h2>${escapeHTML(book.title)}</h2>
        <p class="detail-author">ผู้แต่ง: ${escapeHTML(book.author)}</p>

        <div class="detail-information">
            <div><strong>ปีที่เผยแพร่</strong><p>${escapeHTML(detail.publication)}</p></div>
            <div><strong>สำนักพิมพ์</strong><p>${escapeHTML(detail.publisher)}</p></div>
            <div><strong>ภาษา</strong><p>${escapeHTML(detail.language)}</p></div>
            <div><strong>จำนวนหน้า</strong><p>${escapeHTML(detail.pages)}</p></div>
        </div>

        <div class="detail-summary">
            <h3>เรื่องย่อ / เนื้อหาโดยสรุป</h3>
            <p>${escapeHTML(detail.summary)}</p>
        </div>

        <button class="btn-primary full-width" onclick="closeBookDetail()">
            กลับไปรายการหนังสือ
        </button>`;

    $("bookDetailModal").classList.add("show");
}

function changeDetailImage(index) {
    const thumbnails = document.querySelectorAll(".detail-thumbnail");
    const mainImage = $("mainDetailImage");
    if (!mainImage || !thumbnails[index]) return;

    mainImage.src = thumbnails[index].dataset.image;
    thumbnails.forEach((item, i) =>
        item.classList.toggle("active", i === index)
    );
}

function closeBookDetail() {
    $("bookDetailModal")?.classList.remove("show");
}

// 15. แสดงหนังสือที่พร้อมให้ยืม
function renderBorrow() {
    const container = $("borrowList");
    if (!container) return;

    const available = books.filter(book => !isBorrowed(book.id));

    if (!available.length) {
        container.innerHTML = "<p>ขณะนี้ไม่มีหนังสือที่พร้อมให้ยืม</p>";
        return;
    }

    container.innerHTML = available.map(book => {
        const cover = getBookCover(book);

        return `
            <div class="book-card">
                <div class="book-cover">
                    ${cover
                        ? `<img src="${escapeHTML(cover)}" alt="ปกหนังสือ"
                            onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                           <div class="cover-fallback" style="display:none">📖</div>`
                        : `<div class="cover-fallback">📖</div>`}
                </div>
                <div class="book-info">
                    <span class="category">${escapeHTML(book.category)}</span>
                    <h3>${escapeHTML(book.title)}</h3>
                    <p>ผู้เขียน: ${escapeHTML(book.author)}</p>
                    <span class="status available">ว่าง</span>
                    <button class="btn-primary full-width"
                        onclick="borrowBook(${book.id})">ยืมหนังสือ</button>
                </div>
            </div>`;
    }).join("");
}

// 16. ยืมหนังสือผ่าน RPC เพื่อป้องกันการยืมซ้ำ
async function borrowBook(bookId) {
    if (!requireMember()) return;

    const { error } = await db.rpc("borrow_book", {
        p_book_id: bookId
    });

    if (error) {
        console.error(error);
        notify(error.message.includes("already") || error.message.includes("ยืม")
            ? "หนังสือเล่มนี้ถูกยืมไปแล้ว"
            : "ไม่สามารถยืมหนังสือได้");
        return;
    }

    await loadAllData();
    notify("ยืมหนังสือสำเร็จ");
    renderBorrow();
    renderBooks();
}

// 17. แสดงรายการคืนหนังสือ
function renderReturn() {
    const container = $("returnList");
    if (!container) return;

    if (!requireMember()) {
        container.innerHTML = "<p>กรุณาเข้าสู่ระบบเพื่อดูรายการคืนหนังสือ</p>";
        return;
    }

    const myLoans = loans.filter(loan =>
        loan.member_id === currentUser.id && loan.status === "กำลังยืม"
    );

    if (!myLoans.length) {
        container.innerHTML = "<p>ไม่มีหนังสือที่ต้องคืนในขณะนี้</p>";
        return;
    }

    container.innerHTML = myLoans.map(loan => `
        <div class="list-card">
            <div>
                <h3>${escapeHTML(loan.book_title)}</h3>
                <p>วันที่ยืม: ${formatDate(loan.borrow_date)}</p>
                <p>กำหนดคืน: ${formatDate(loan.due_date)}</p>
            </div>
            <button class="btn-primary" onclick="returnBook(${loan.id})">
                คืนหนังสือ
            </button>
        </div>`).join("");
}

// 18. คืนหนังสือผ่าน RPC
async function returnBook(loanId) {
    if (!requireMember()) return;

    const { error } = await db.rpc("return_book", {
        p_loan_id: loanId
    });

    if (error) {
        console.error(error);
        notify("ไม่สามารถคืนหนังสือได้");
        return;
    }

    await loadAllData();
    notify("คืนหนังสือสำเร็จ");
    renderReturn();
}

// 19. ประวัติการยืมและคืน
function renderHistory() {
    const container = $("historyList");
    if (!container) return;

    if (!requireMember()) {
        container.innerHTML = "<p>กรุณาเข้าสู่ระบบเพื่อดูประวัติ</p>";
        return;
    }

    const myHistory = loans.filter(loan => loan.member_id === currentUser.id);

    if (!myHistory.length) {
        container.innerHTML = "<p>ยังไม่มีประวัติการยืมหนังสือ</p>";
        return;
    }

    container.innerHTML = `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>ชื่อหนังสือ</th>
                        <th>วันที่ยืม</th>
                        <th>กำหนดคืน</th>
                        <th>วันที่คืน</th>
                        <th>สถานะ</th>
                    </tr>
                </thead>
                <tbody>
                    ${myHistory.map(loan => `
                        <tr>
                            <td>${escapeHTML(loan.book_title)}</td>
                            <td>${formatDate(loan.borrow_date)}</td>
                            <td>${formatDate(loan.due_date)}</td>
                            <td>${formatDate(loan.return_date)}</td>
                            <td>${escapeHTML(loan.status)}</td>
                        </tr>`).join("")}
                </tbody>
            </table>
        </div>`;
}

// 20. หน้าผู้ดูแลระบบ
function renderAdmin() {
    const container = $("adminContent");
    if (!container) return;

    if (!requireAdmin()) {
        container.innerHTML = `
            <div class="form-card">
                <h2>กรุณาเข้าสู่ระบบผู้ดูแล</h2>
                <button class="btn-primary" onclick="showPage('login')">
                    เข้าสู่ระบบ
                </button>
            </div>`;
        return;
    }

    const activeLoans = loans.filter(loan => loan.status === "กำลังยืม");
    const memberCount = members.filter(member => member.role === "member").length;

    container.innerHTML = `
        <div class="admin-stats">
            <div class="stat-card">
                <span>📚</span><h2>${books.length}</h2><p>หนังสือทั้งหมด</p>
            </div>
            <div class="stat-card">
                <span>👥</span><h2>${memberCount}</h2><p>สมาชิกทั้งหมด</p>
            </div>
            <div class="stat-card">
                <span>📖</span><h2>${activeLoans.length}</h2><p>หนังสือที่ถูกยืม</p>
            </div>
        </div>

        <div class="admin-panel">
            <h2>เพิ่มหนังสือ</h2>
            <form class="admin-form" onsubmit="addBook(event)">
                <input id="newTitle" required placeholder="ชื่อหนังสือ">
                <input id="newAuthor" required placeholder="ชื่อผู้เขียน">
                <input id="newCategory" required placeholder="หมวดหมู่">
                <button class="btn-primary" type="submit">เพิ่มหนังสือ</button>
            </form>
        </div>

        <div class="admin-panel">
            <h2>รายการหนังสือ</h2>
            <div class="table-wrap">
                <table>
                    <thead><tr>
                        <th>ชื่อหนังสือ</th><th>ผู้เขียน</th>
                        <th>หมวดหมู่</th><th>จัดการ</th>
                    </tr></thead>
                    <tbody>
                        ${books.map(book => `
                            <tr>
                                <td>${escapeHTML(book.title)}</td>
                                <td>${escapeHTML(book.author)}</td>
                                <td>${escapeHTML(book.category)}</td>
                                <td><button class="btn-danger"
                                    onclick="deleteBook(${book.id})">ลบ</button></td>
                            </tr>`).join("")}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="admin-panel">
            <h2>ข้อมูลสมาชิก</h2>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>ชื่อสมาชิก</th><th>อีเมล</th></tr></thead>
                    <tbody>
                        ${members.filter(m => m.role === "member").map(member => `
                            <tr>
                                <td>${escapeHTML(member.full_name)}</td>
                                <td>${escapeHTML(member.email)}</td>
                            </tr>`).join("")}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="admin-panel">
            <h2>รายการหนังสือที่ถูกยืม</h2>
            <div class="table-wrap">
                <table>
                    <thead><tr>
                        <th>ชื่อหนังสือ</th><th>สมาชิก</th>
                        <th>วันที่ยืม</th><th>กำหนดคืน</th>
                    </tr></thead>
                    <tbody>
                        ${activeLoans.map(loan => `
                            <tr>
                                <td>${escapeHTML(loan.book_title)}</td>
                                <td>${escapeHTML(loan.member_name)}</td>
                                <td>${formatDate(loan.borrow_date)}</td>
                                <td>${formatDate(loan.due_date)}</td>
                            </tr>`).join("")}
                    </tbody>
                </table>
            </div>
        </div>`;
}

// 21. เพิ่มหนังสือ
async function addBook(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const title = $("newTitle").value.trim();
    const author = $("newAuthor").value.trim();
    const category = $("newCategory").value.trim();

    if (books.some(book => book.title.toLowerCase() === title.toLowerCase())) {
        notify("มีหนังสือชื่อนี้อยู่แล้ว");
        return;
    }

    const { error } = await db.from("books").insert({
        title, author, category
    });

    if (error) {
        console.error(error);
        notify("ไม่สามารถเพิ่มหนังสือได้");
        return;
    }

    event.target.reset();
    await loadBooks();
    notify("เพิ่มหนังสือเรียบร้อยแล้ว");
    renderAdmin();
}

// 22. ลบหนังสือ
async function deleteBook(bookId) {
    if (!requireAdmin()) return;

    if (loans.some(loan =>
        loan.book_id === bookId && loan.status === "กำลังยืม"
    )) {
        notify("ไม่สามารถลบหนังสือที่กำลังถูกยืม");
        return;
    }

    if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) return;

    const { error } = await db.from("books").delete().eq("id", bookId);

    if (error) {
        console.error(error);
        notify("ไม่สามารถลบหนังสือได้");
        return;
    }

    await loadAllData();
    notify("ลบหนังสือเรียบร้อยแล้ว");
    renderAdmin();
}

// 23. เริ่มต้นเว็บไซต์
async function initApp() {
    try {
        await loadCurrentUser();
        await loadAllData();
        updateHeader();
        renderBooks();
    } catch (error) {
        console.error(error);
        notify("เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
    }
}

initApp();
