
// =================================
// THE READING GROVE - SUPABASE
// =================================


// 1. ตั้งค่าการเชื่อมต่อ Supabase
const SUPABASE_URL = "https://dnistynhagsftyxkxkwr.supabase.co";
const SUPABASE_KEY = "sb_publishable_fXwzfsgcg4WK8M-CJ1z8CQ_f35v-ch4";

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);


// 2. ข้อมูลที่ใช้ในเว็บไซต์
let books = [];
let loans = [];
let members = [];
let currentUser = null;


// 3. รูปภาพหนังสือจาก Supabase
// ดึง URL จากคอลัมน์ image_urls ในตาราง books

function getBookImages(book) {
    if (!book || !book.image_urls) return [];

    const images = Array.isArray(book.image_urls)
        ? book.image_urls
        : [book.image_urls];

    return images.filter(url =>
        typeof url === "string" &&
        url.trim() !== "" &&
        url.startsWith("http")
    );
}

function getBookCover(book) {
    return getBookImages(book)[0] || "";
}

function changeDetailImage(index) {
    const mainImage = document.getElementById("mainDetailImage");
    const thumbnails = document.querySelectorAll(".detail-thumbnail");

    if (!mainImage || !thumbnails[index]) return;

    mainImage.src = thumbnails[index].dataset.image;

    thumbnails.forEach((item, i) => {
        item.classList.toggle("active", i === index);
    });
}


// 4. ข้อมูลรายละเอียดหนังสือ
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
        publication: "ค.ศ. 2016",
        publisher: "ฉบับพิมพ์ภาษาอังกฤษมีหลายสำนักพิมพ์",
        language: "ต้นฉบับภาษาสเปน",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "หนังสือที่นำเสนอแนวคิดอิคิไกของญี่ปุ่น ซึ่งเกี่ยวข้องกับการค้นหาความหมายและเหตุผลในการใช้ชีวิต"
    },

    "The Little Prince": {
        publication: "ค.ศ. 1943",
        publisher: "Reynal & Hitchcock",
        language: "ภาษาฝรั่งเศส",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "วรรณกรรมที่เล่าเรื่องราวของเจ้าชายน้อยที่ออกเดินทางไปยังสถานที่ต่าง ๆ และได้เรียนรู้เกี่ยวกับมิตรภาพ ความรัก และคุณค่าของชีวิต"
    },

    "โลกของโซฟี": {
        publication: "ค.ศ. 1991",
        publisher: "Aschehoug",
        language: "ต้นฉบับภาษานอร์เวย์",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "นวนิยายที่พาผู้อ่านเรียนรู้ประวัติศาสตร์ปรัชญาผ่านเรื่องราวของเด็กสาวชื่อโซฟี"
    },

    "ความสุขโดยสังเกต": {
        publication: "ตรวจสอบตามฉบับที่ห้องสมุดจัดเก็บ",
        publisher: "ตรวจสอบตามฉบับพิมพ์",
        language: "ภาษาไทย",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "หนังสือที่ชวนให้ผู้อ่านมองและสังเกตสิ่งต่าง ๆ รอบตัว ผ่านเรื่องราวและข้อคิดเกี่ยวกับความสุขในชีวิตประจำวัน"
    }
};


// 5. ฟังก์ชันทั่วไป

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function notify(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2500);
}

function formatDate(date) {
    if (!date) return "-";

    return new Date(date + "T00:00:00")
        .toLocaleDateString("th-TH");
}

function isBorrowed(bookId) {
    return loans.some(loan =>
        String(loan.book_id) === String(bookId) &&
        loan.status === "กำลังยืม"
    );
}


// 6. โหลดข้อมูลผู้ใช้ที่เข้าสู่ระบบ

async function loadCurrentUser() {
    const {
        data: { user },
        error
    } = await db.auth.getUser();

    if (error) throw error;

    if (!user) {
        currentUser = null;
        return;
    }

    const { data: profile, error: profileError } = await db
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) throw profileError;

    // กรณีบัญชี Authentication ไม่มีข้อมูลใน profiles
    if (!profile) {
        currentUser = null;

        console.warn(
            "ไม่พบข้อมูลสมาชิกในตาราง profiles:",
            user.id
        );

        return;
    }

    currentUser = {
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        role: profile.role
    };
}


// 7. โหลดข้อมูลจาก Supabase

async function loadAllData() {

    // โหลดข้อมูลหนังสือและรูปภาพ
    const { data: bookData, error: bookError } = await db
        .from("books")
        .select("id, title, author, category, image_urls")
        .order("id", { ascending: true });

    if (bookError) throw bookError;

    books = bookData || [];


    // โหลดรายการยืม-คืน
    if (currentUser) {
        let loanQuery = db
            .from("loans")
            .select("*")
            .order("created_at", { ascending: false });

        if (currentUser.role !== "admin") {
            loanQuery = loanQuery.eq("member_id", currentUser.id);
        }

        const { data: loanData, error: loanError } =
            await loanQuery;

        if (loanError) throw loanError;

        loans = loanData || [];

    } else {
        loans = [];
    }


    // โหลดสมาชิกเฉพาะผู้ดูแลระบบ
    if (currentUser?.role === "admin") {
        const { data: memberData, error: memberError } = await db
            .from("profiles")
            .select("id, full_name, email, role")
            .order("created_at", { ascending: false });

        if (memberError) throw memberError;

        members = memberData || [];

    } else {
        members = [];
    }
}


// 8. แสดงสถานะบัญชีบนเมนู

function updateHeader() {
    const area = document.getElementById("headerAccount");
    if (!area) return;

    if (!currentUser) {
        area.innerHTML = `
            <button class="btn-outline"
                onclick="showPage('login')">
                เข้าสู่ระบบ
            </button>

            <button class="btn-primary"
                onclick="showPage('register')">
                สมัครสมาชิก
            </button>
        `;
        return;
    }

    area.innerHTML = `
        <span class="user-label">
            ${escapeHTML(currentUser.name)}
        </span>

        <button class="btn-outline"
            onclick="logout()">
            ออกจากระบบ
        </button>
    `;
}


// 9. เปลี่ยนหน้าเว็บไซต์

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "books") renderBooks();
    if (pageId === "borrow") renderBorrow();
    if (pageId === "return") renderReturn();
    if (pageId === "history") renderHistory();
    if (pageId === "admin") renderAdmin();

    updateHeader();
}


// 10. ตรวจสอบสิทธิ์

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
    if (!currentUser || currentUser.role !== "admin") {
        notify("เฉพาะผู้ดูแลระบบเท่านั้น");
        return false;
    }

    return true;
}


// 11. สมัครสมาชิก

async function registerMember(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail")
        .value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;

    if (!name || !email || !password) {
        notify("กรุณากรอกข้อมูลให้ครบ");
        return;
    }

    try {
        const { data, error } = await db.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) throw error;

        event.target.reset();

        if (data.session) {
            await loadCurrentUser();
            await loadAllData();

            updateHeader();
            notify("สมัครสมาชิกสำเร็จ");
            showPage("home");

        } else {
            notify("สมัครสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี");
            showPage("login");
        }

    } catch (error) {
        console.error("Register Error:", error);
        notify("สมัครสมาชิกไม่สำเร็จ: " + error.message);
    }
}


// 12. เข้าสู่ระบบ

async function loginMember(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail")
        .value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    try {
        const { error } = await db.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        await loadCurrentUser();

        if (!currentUser) {
            throw new Error(
                "ไม่พบข้อมูลบัญชีในตาราง profiles กรุณาตรวจสอบข้อมูลสมาชิกใน Supabase"
            );
        }

        await loadAllData();

        event.target.reset();
        updateHeader();

        notify("เข้าสู่ระบบสำเร็จ");

        showPage(
            currentUser.role === "admin" ? "admin" : "home"
        );

    } catch (error) {
        console.error("Login Error:", error);
        notify("เข้าสู่ระบบไม่สำเร็จ: " + error.message);
    }
}


// 13. ออกจากระบบ

async function logout() {
    try {
        const { error } = await db.auth.signOut();

        if (error) throw error;

        currentUser = null;
        books = [];
        loans = [];
        members = [];

        await loadAllData();

        updateHeader();
        notify("ออกจากระบบแล้ว");

        showPage("home");
        renderBooks();

    } catch (error) {
        console.error("Logout Error:", error);
        notify("ออกจากระบบไม่สำเร็จ: " + error.message);
    }
}


// 14. แสดงรายการหนังสือ

function renderBooks() {
    const container = document.getElementById("bookList");
    const searchInput = document.getElementById("bookSearch");

    if (!container) return;

    const keyword = (searchInput?.value || "")
        .trim()
        .toLowerCase();

    const filtered = books.filter(book =>
        [book.title, book.author, book.category]
            .some(value =>
                String(value ?? "").toLowerCase().includes(keyword)
            )
    );

    if (filtered.length === 0) {
        container.innerHTML = "<p>ไม่พบรายการหนังสือ</p>";
        return;
    }

    container.innerHTML = filtered.map(book => {
        const borrowed = isBorrowed(book.id);
        const cover = getBookCover(book);

        return `
            <div class="book-card clickable"
                onclick="showBookDetail(${Number(book.id)})"
                title="คลิกเพื่อดูรายละเอียดหนังสือ">

                <div class="book-cover">
                    ${
                        cover
                            ? `
                                <img
                                    src="${escapeHTML(cover)}"
                                    alt="ปกหนังสือ ${escapeHTML(book.title)}"
                                    onerror="
                                        this.style.display='none';
                                        this.nextElementSibling.style.display='flex';
                                    "
                                >
                                <div class="cover-fallback"
                                    style="display:none;">📖</div>
                            `
                            : `<div class="cover-fallback">📖</div>`
                    }
                </div>

                <div class="book-info">
                    <span class="category">
                        ${escapeHTML(book.category)}
                    </span>

                    <h3>${escapeHTML(book.title)}</h3>

                    <p>ผู้เขียน: ${escapeHTML(book.author)}</p>

                    <span class="status ${
                        borrowed ? "unavailable" : "available"
                    }">
                        ${borrowed ? "ถูกยืมแล้ว" : "ว่าง"}
                    </span>

                    <p class="card-link">ดูรายละเอียด →</p>
                </div>
            </div>
        `;
    }).join("");
}


// 15. รายละเอียดหนังสือ

function showBookDetail(bookId) {
    const book = books.find(item =>
        String(item.id) === String(bookId)
    );

    if (!book) {
        notify("ไม่พบข้อมูลหนังสือ");
        return;
    }

    const detail = bookDetails[book.title] || {
        publication: "ไม่มีข้อมูล",
        publisher: "ไม่มีข้อมูล",
        language: "ไม่มีข้อมูล",
        pages: "ไม่มีข้อมูล",
        summary: "ยังไม่มีเรื่องย่อของหนังสือเล่มนี้"
    };

    const images = getBookImages(book);
    const container = document.getElementById("bookDetailContent");

    if (!container) return;

    container.innerHTML = `
        <div class="detail-gallery">
            <div class="detail-cover">
                ${
                    images.length
                        ? `
                            <img
                                id="mainDetailImage"
                                src="${escapeHTML(images[0])}"
                                alt="ปกหนังสือ ${escapeHTML(book.title)}"
                                onerror="this.style.display='none';"
                            >
                        `
                        : `<div class="cover-fallback">📖</div>`
                }
            </div>

            ${
                images.length > 1
                    ? `
                        <div class="detail-thumbnails">
                            ${images.map((image, index) => `
                                <img
                                    src="${escapeHTML(image)}"
                                    class="detail-thumbnail ${
                                        index === 0 ? "active" : ""
                                    }"
                                    data-image="${escapeHTML(image)}"
                                    alt="รูปหนังสือ ${index + 1}"
                                    onclick="changeDetailImage(${index})"
                                >
                            `).join("")}
                        </div>
                    `
                    : ""
            }
        </div>

        <span class="category">
            ${escapeHTML(book.category)}
        </span>

        <h2>${escapeHTML(book.title)}</h2>

        <p class="detail-author">
            ผู้แต่ง: ${escapeHTML(book.author)}
        </p>

        <div class="detail-information">
            <div>
                <strong>ปีที่เผยแพร่</strong>
                <p>${escapeHTML(detail.publication)}</p>
            </div>

            <div>
                <strong>สำนักพิมพ์</strong>
                <p>${escapeHTML(detail.publisher)}</p>
            </div>

            <div>
                <strong>ภาษา</strong>
                <p>${escapeHTML(detail.language)}</p>
            </div>

            <div>
                <strong>จำนวนหน้า</strong>
                <p>${escapeHTML(detail.pages)}</p>
            </div>
        </div>

        <div class="detail-summary">
            <h3>เรื่องย่อ / เนื้อหาโดยสรุป</h3>
            <p>${escapeHTML(detail.summary)}</p>
        </div>

        <button class="btn-primary full-width"
            onclick="closeBookDetail()">
            กลับไปรายการหนังสือ
        </button>
    `;

    document.getElementById("bookDetailModal")
        ?.classList.add("show");
}

function closeBookDetail() {
    document.getElementById("bookDetailModal")
        ?.classList.remove("show");
}


// 16. แสดงหนังสือที่พร้อมให้ยืม

function renderBorrow() {
    const container = document.getElementById("borrowList");
    if (!container) return;

    if (!currentUser) {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบเพื่อยืมหนังสือ</p>";
        return;
    }

    if (currentUser.role !== "member") {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบด้วยบัญชีสมาชิก</p>";
        return;
    }

    const availableBooks = books.filter(book =>
        !isBorrowed(book.id)
    );

    if (!availableBooks.length) {
        container.innerHTML =
            "<p>ขณะนี้ไม่มีหนังสือที่พร้อมให้ยืม</p>";
        return;
    }

    container.innerHTML = availableBooks.map(book => {
        const cover = getBookCover(book);

        return `
            <div class="book-card">
                <div class="book-cover">
                    ${
                        cover
                            ? `
                                <img
                                    src="${escapeHTML(cover)}"
                                    alt="ปกหนังสือ ${escapeHTML(book.title)}"
                                    onerror="
                                        this.style.display='none';
                                        this.nextElementSibling.style.display='flex';
                                    "
                                >
                                <div class="cover-fallback"
                                    style="display:none;">📖</div>
                            `
                            : `<div class="cover-fallback">📖</div>`
                    }
                </div>

                <div class="book-info">
                    <span class="category">
                        ${escapeHTML(book.category)}
                    </span>

                    <h3>${escapeHTML(book.title)}</h3>

                    <p>ผู้เขียน: ${escapeHTML(book.author)}</p>

                    <span class="status available">ว่าง</span>

                    <button class="btn-primary full-width"
                        onclick="borrowBook(${Number(book.id)})">
                        ยืมหนังสือ
                    </button>
                </div>
            </div>
        `;
    }).join("");
}


// 17. ยืมหนังสือผ่าน RPC

async function borrowBook(bookId) {
    if (!requireMember()) return;

    try {
        const { error } = await db.rpc("borrow_book", {
            p_book_id: bookId
        });

        if (error) throw error;

        await loadAllData();

        notify("ยืมหนังสือสำเร็จ");

        renderBorrow();
        renderBooks();

    } catch (error) {
        console.error("Borrow Error:", error);
        notify("ยืมหนังสือไม่สำเร็จ: " + error.message);
    }
}


// 18. แสดงรายการคืนหนังสือ

function renderReturn() {
    const container = document.getElementById("returnList");
    if (!container) return;

    if (!currentUser) {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบเพื่อดูรายการคืนหนังสือ</p>";
        return;
    }

    if (currentUser.role !== "member") {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบด้วยบัญชีสมาชิก</p>";
        return;
    }

    const myLoans = loans.filter(loan =>
        loan.status === "กำลังยืม"
    );

    if (!myLoans.length) {
        container.innerHTML =
            "<p>ไม่มีหนังสือที่ต้องคืนในขณะนี้</p>";
        return;
    }

    container.innerHTML = myLoans.map(loan => `
        <div class="list-card">
            <div>
                <h3>
                    ${escapeHTML(loan.book_title || "ไม่พบหนังสือ")}
                </h3>

                <p>วันที่ยืม: ${formatDate(loan.borrow_date)}</p>
                <p>กำหนดคืน: ${formatDate(loan.due_date)}</p>
            </div>

            <button class="btn-primary"
                onclick="returnBook(${Number(loan.id)})">
                คืนหนังสือ
            </button>
        </div>
    `).join("");
}


// 19. คืนหนังสือผ่าน RPC

async function returnBook(loanId) {
    if (!requireMember()) return;

    try {
        const { error } = await db.rpc("return_book", {
            p_loan_id: loanId
        });

        if (error) throw error;

        await loadAllData();

        notify("คืนหนังสือสำเร็จ");

        renderReturn();
        renderBooks();

    } catch (error) {
        console.error("Return Error:", error);
        notify("คืนหนังสือไม่สำเร็จ: " + error.message);
    }
}


// 20. ประวัติการยืม-คืน

function renderHistory() {
    const container = document.getElementById("historyList");
    if (!container) return;

    if (!currentUser) {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบเพื่อดูประวัติ</p>";
        return;
    }

    if (currentUser.role !== "member") {
        container.innerHTML =
            "<p>กรุณาเข้าสู่ระบบด้วยบัญชีสมาชิก</p>";
        return;
    }

    if (!loans.length) {
        container.innerHTML =
            "<p>ยังไม่มีประวัติการยืมหนังสือ</p>";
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
                    ${loans.map(loan => `
                        <tr>
                            <td>
                                ${escapeHTML(loan.book_title || "ไม่พบหนังสือ")}
                            </td>

                            <td>${formatDate(loan.borrow_date)}</td>
                            <td>${formatDate(loan.due_date)}</td>
                            <td>${formatDate(loan.return_date)}</td>

                            <td>${escapeHTML(loan.status)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}


// 21. หน้าผู้ดูแลระบบ

function renderAdmin() {
    const container = document.getElementById("adminContent");
    if (!container) return;

    if (!requireAdmin()) {
        container.innerHTML = `
            <div class="form-card">
                <h2>กรุณาเข้าสู่ระบบผู้ดูแล</h2>

                <button class="btn-primary"
                    onclick="showPage('login')">
                    เข้าสู่ระบบ
                </button>
            </div>
        `;
        return;
    }

    const borrowedLoans = loans.filter(loan =>
        loan.status === "กำลังยืม"
    );

    const normalMembers = members.filter(member =>
        member.role === "member"
    );

    container.innerHTML = `
        <div class="admin-stats">
            <div class="stat-card">
                <span>📚</span>
                <h2>${books.length}</h2>
                <p>หนังสือทั้งหมด</p>
            </div>

            <div class="stat-card">
                <span>👥</span>
                <h2>${normalMembers.length}</h2>
                <p>สมาชิกทั้งหมด</p>
            </div>

            <div class="stat-card">
                <span>📖</span>
                <h2>${borrowedLoans.length}</h2>
                <p>หนังสือที่ถูกยืม</p>
            </div>
        </div>

        <div class="admin-panel">
            <h2>เพิ่มหนังสือ</h2>

            <form class="admin-form" onsubmit="addBook(event)">
                <input id="newTitle" required placeholder="ชื่อหนังสือ">
                <input id="newAuthor" required placeholder="ชื่อผู้เขียน">
                <input id="newCategory" required placeholder="หมวดหมู่">

                <button class="btn-primary" type="submit">
                    เพิ่มหนังสือ
                </button>
            </form>
        </div>

        <div class="admin-panel">
            <h2>รายการหนังสือ</h2>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ชื่อหนังสือ</th>
                            <th>ผู้เขียน</th>
                            <th>หมวดหมู่</th>
                            <th>จัดการ</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${books.map(book => `
                            <tr>
                                <td>${escapeHTML(book.title)}</td>
                                <td>${escapeHTML(book.author)}</td>
                                <td>${escapeHTML(book.category)}</td>

                                <td>
                                    <button class="btn-danger"
                                        onclick="deleteBook(${Number(book.id)})">
                                        ลบ
                                    </button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="admin-panel">
            <h2>ข้อมูลสมาชิก</h2>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ชื่อสมาชิก</th>
                            <th>อีเมล</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${normalMembers.map(member => `
                            <tr>
                                <td>${escapeHTML(member.full_name)}</td>
                                <td>${escapeHTML(member.email)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="admin-panel">
            <h2>รายการหนังสือที่ถูกยืม</h2>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ชื่อหนังสือ</th>
                            <th>สมาชิก</th>
                            <th>วันที่ยืม</th>
                            <th>กำหนดคืน</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${borrowedLoans.map(loan => `
                            <tr>
                                <td>${escapeHTML(loan.book_title)}</td>
                                <td>${escapeHTML(loan.member_name)}</td>
                                <td>${formatDate(loan.borrow_date)}</td>
                                <td>${formatDate(loan.due_date)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}


// 22. เพิ่มหนังสือ

async function addBook(event) {
    event.preventDefault();

    if (!requireAdmin()) return;

    const title = document.getElementById("newTitle")
        .value.trim();

    const author = document.getElementById("newAuthor")
        .value.trim();

    const category = document.getElementById("newCategory")
        .value.trim();

    if (books.some(book =>
        book.title.toLowerCase() === title.toLowerCase()
    )) {
        notify("มีหนังสือชื่อนี้อยู่แล้ว");
        return;
    }

    try {
        const { error } = await db
            .from("books")
            .insert({
                title,
                author,
                category,
                image_urls: []
            });

        if (error) throw error;

        await loadAllData();

        event.target.reset();

        notify("เพิ่มหนังสือเรียบร้อยแล้ว");

        renderAdmin();
        renderBooks();

    } catch (error) {
        console.error("Add Book Error:", error);
        notify("เพิ่มหนังสือไม่สำเร็จ: " + error.message);
    }
}


// 23. ลบหนังสือ

async function deleteBook(bookId) {
    if (!requireAdmin()) return;

    if (isBorrowed(bookId)) {
        notify("ไม่สามารถลบหนังสือที่กำลังถูกยืม");
        return;
    }

    if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) {
        return;
    }

    try {
        const { error } = await db
            .from("books")
            .delete()
            .eq("id", bookId);

        if (error) throw error;

        await loadAllData();

        notify("ลบหนังสือเรียบร้อยแล้ว");

        renderAdmin();
        renderBooks();

    } catch (error) {
        console.error("Delete Book Error:", error);
        notify("ลบหนังสือไม่สำเร็จ: " + error.message);
    }
}


// 24. เริ่มต้นเว็บไซต์

async function initApp() {
    try {
        if (
            !SUPABASE_URL.startsWith("https://") ||
            !SUPABASE_KEY
        ) {
            throw new Error(
                "กรุณาตั้งค่า Supabase URL และ Publishable Key"
            );
        }

        // โหลดข้อมูลบัญชี
        await loadCurrentUser();

        // โหลดข้อมูลหนังสือและข้อมูลอื่น ๆ
        await loadAllData();

        // แสดงข้อมูลบนเว็บไซต์
        updateHeader();
        renderBooks();

        if (!currentUser) {
            console.log(
                "เว็บไซต์โหลดข้อมูลหนังสือสำเร็จ แต่ยังไม่มีบัญชีสมาชิกที่เข้าสู่ระบบ"
            );
        }

        console.log("The Reading Grove เริ่มต้นสำเร็จ");
        console.log("จำนวนหนังสือ:", books.length);

    } catch (error) {
        console.error(
            "เริ่มต้นเว็บไซต์ไม่สำเร็จ:",
            error
        );

        const bookList = document.getElementById("bookList");

        if (bookList) {
            bookList.innerHTML = `
                <p>ไม่สามารถโหลดข้อมูลจากฐานข้อมูลได้</p>
                <p>${escapeHTML(error.message)}</p>
            `;
        }

        updateHeader();

        notify(
            "เกิดข้อผิดพลาด: " + error.message
        );
    }
}


// เริ่มต้นเว็บไซต์
initApp();
