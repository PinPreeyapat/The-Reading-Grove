// =================================
// THE READING GROVE - VERCEL
// =================================


// 1. ตั้งค่าการเชื่อมต่อ Supabase
async function api(body) {
    const token = localStorage.getItem("groveToken");
    const res = await fetch("/api", {
        method: body ? "POST" : "GET",
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: "Bearer " + token })
        },
        body: body && JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || (!body && !data.books)) {
        throw new Error(data.error || "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    }
    return data;
}

// ส่งคำสั่ง โหลดข้อมูลใหม่ แล้วแจ้งผล
async function send(body, message) {
    try {
        const data = await api(body);
        if (data.token) localStorage.setItem("groveToken", data.token);
        await loadAllData();
        updateHeader();
        renderBooks();
        notify(message);
        return true;
    } catch (error) {
        notify(error.message);
        return false;
    }
}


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
        (url.startsWith("http") || url.startsWith("data:image/"))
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



// 7. โหลดข้อมูลจาก Supabase

async function loadAllData() {
    const data = await api();
    books = data.books;
    loans = data.loans;
    members = data.members;
    currentUser = data.user;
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
    const form = event.target;
    const ok = await send({ action: "register", name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value, password: document.getElementById("regPassword").value }, "สมัครสมาชิกสำเร็จ");
    if (ok) { form.reset(); showPage("login"); }
}


// 12. เข้าสู่ระบบ

async function loginMember(event) {
    event.preventDefault();
    const form = event.target;
    const ok = await send({ action: "login", email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value }, "เข้าสู่ระบบสำเร็จ");
    if (ok) {
        form.reset();
        showPage(currentUser.role === "admin" ? "admin" : "home");
    }
}


// 13. ออกจากระบบ

async function logout() {
    localStorage.removeItem("groveToken");
    currentUser = null;
    loans = [];
    members = [];
    showPage("home");
    notify("ออกจากระบบแล้ว");
    await loadAllData().catch(error => notify(error.message));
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

    const detail = getDetail(book);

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

// เปิดหน้าต่างให้เลือกวันยืมและวันคืน
function borrowBook(bookId) {
    if (!requireMember()) return;
    const book = books.find(item => Number(item.id) === bookId);
    if (!book) return;
    const today = thaiDate(0);

    document.getElementById("bookDetailContent").innerHTML = `
        <form class="form-card" onsubmit="confirmBorrow(event, ${bookId})"
            style="box-shadow:none;border:0;max-width:none;padding:0">
            <h2>ยืมหนังสือ</h2>
            <p>${escapeHTML(book.title)}</p>
            <label>วันที่เริ่มยืม</label>
            <input name="start" type="date" required min="${today}" value="${today}"
                onchange="this.form.elements.due.min = this.value">
            <label>วันที่คืน (ยืมได้ไม่เกิน 30 วัน)</label>
            <input name="due" type="date" required min="${today}" value="${thaiDate(7)}">
            <button class="btn-primary full-width" type="submit">ยืนยันการยืม</button>
        </form>`;
    document.getElementById("bookDetailModal").classList.add("show");
}

// วันที่ตามเวลาไทยในรูปแบบ YYYY-MM-DD
function thaiDate(addDays) {
    return new Date(Date.now() + addDays * 864e5)
        .toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
}

async function confirmBorrow(event, bookId) {
    event.preventDefault();
    const { start, due } = event.target.elements;
    const days = (new Date(due.value) - new Date(start.value)) / 864e5;
    if (days < 0 || days > 30) {
        notify("วันคืนต้องไม่ก่อนวันยืม และไม่เกิน 30 วัน");
        return;
    }
    const body = { action: "borrow", bookId, start: start.value, due: due.value };
    if (await send(body, "ยืมหนังสือสำเร็จ")) {
        closeBookDetail();
        renderBorrow();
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
    await send({ action: "return", loanId }, "คืนหนังสือสำเร็จ");
    renderReturn();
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
                <label>รูปปก (ไม่ใส่ก็ได้) <input id="newImage" type="file" accept="image/*"></label>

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
                                    <label class="btn-outline">เปลี่ยนรูป
                                        <input type="file" accept="image/*" hidden
                                            onchange="changeImage(${Number(book.id)}, this)">
                                    </label>
                                    <button class="btn-outline"
                                        onclick="editBook(${Number(book.id)}, this)">
                                        แก้ไข
                                    </button>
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
    let image;
    try {
        image = await resizeImage(document.getElementById("newImage").files[0]);
    } catch (error) {
        notify(error.message);
        return;
    }
    const ok = await send({ action: "addBook", image, title: document.getElementById("newTitle").value,
        author: document.getElementById("newAuthor").value, category: document.getElementById("newCategory").value }, "เพิ่มหนังสือเรียบร้อยแล้ว");
    if (ok) renderAdmin();
}


// 23. ลบหนังสือ

async function deleteBook(bookId) {
    if (!requireAdmin()) return;
    if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) return;
    await send({ action: "deleteBook", bookId }, "ลบหนังสือเรียบร้อยแล้ว");
    renderAdmin();
}


// 24. เริ่มต้นเว็บไซต์

async function initApp() {
    try {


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


// ย่อรูปให้พอดีกรอบปก 2:3 (400x600) โดยไม่ตัดและไม่ยืดรูป
async function resizeImage(file) {
    if (!file) return "";
    const picture = await createImageBitmap(file).catch(() => {
        throw new Error("เปิดรูปนี้ไม่ได้ กรุณาใช้ JPG หรือ PNG");
    });
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 600;
    const context = canvas.getContext("2d");
    context.fillStyle = "#f1eee6";
    context.fillRect(0, 0, 400, 600);
    const scale = Math.min(400 / picture.width, 600 / picture.height);
    const width = picture.width * scale;
    const height = picture.height * scale;
    context.drawImage(picture, (400 - width) / 2, (600 - height) / 2, width, height);
    return canvas.toDataURL("image/jpeg", 0.82);
}

async function changeImage(bookId, input) {
    if (!requireAdmin()) return;
    try {
        const image = await resizeImage(input.files[0]);
        if (!image) return;
        const ok = await send({ action: "setImage", bookId, image }, "เปลี่ยนรูปเรียบร้อยแล้ว");
        if (ok) renderAdmin();
    } catch (error) {
        notify(error.message);
    }
}


// รายละเอียดจากฐานข้อมูลมาก่อน ถ้าไม่มีใช้ข้อมูลเดิมในไฟล์นี้
function getDetail(book) {
    return {
        publication: "ไม่มีข้อมูล",
        publisher: "ไม่มีข้อมูล",
        language: "ไม่มีข้อมูล",
        pages: "ไม่มีข้อมูล",
        summary: "ยังไม่มีเรื่องย่อของหนังสือเล่มนี้",
        ...bookDetails[book.title],
        ...book.detail
    };
}

const editFields = {
    title: "ชื่อหนังสือ",
    author: "ผู้แต่ง",
    category: "หมวดหมู่",
    publication: "ปีที่เผยแพร่",
    publisher: "สำนักพิมพ์",
    language: "ภาษา",
    pages: "จำนวนหน้า",
    summary: "เรื่องย่อ / เนื้อหาโดยสรุป"
};

// เปิดหน้าต่างแก้ไขข้อมูลหนังสือ
function editBook(bookId) {
    if (!requireAdmin()) return;
    const book = books.find(item => Number(item.id) === bookId);
    if (!book) return;
    const values = { ...book, ...getDetail(book) };

    const inputs = Object.entries(editFields).map(([name, label]) => `
        <label>${label}</label>
        ${name === "summary"
            ? `<textarea name="${name}" rows="6" maxlength="3000"
                style="width:100%;padding:12px;font:inherit">${escapeHTML(values[name])}</textarea>`
            : `<input name="${name}" maxlength="200" value="${escapeHTML(values[name])}"
                ${["title", "author", "category"].includes(name) ? "required" : ""}>`}
    `).join("");

    document.getElementById("bookDetailContent").innerHTML = `
        <form class="form-card" onsubmit="saveBook(event, ${bookId})"
            style="box-shadow:none;border:0;max-width:none;padding:0">
            <h2>แก้ไขข้อมูลหนังสือ</h2>
            ${inputs}
            <label>เปลี่ยนรูปปก (ไม่เลือก = ใช้รูปเดิม)</label>
            <input name="cover" type="file" accept="image/*">
            <button class="btn-primary full-width" type="submit">บันทึก</button>
            <button class="btn-outline full-width" type="button"
                onclick="closeBookDetail()">ยกเลิก</button>
        </form>`;
    document.getElementById("bookDetailModal").classList.add("show");
}

async function saveBook(event, bookId) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const form = event.target;
    const body = { action: "editBook", bookId };
    Object.keys(editFields).forEach(name => {
        body[name] = form.elements[name].value.trim();
    });
    try {
        body.image = await resizeImage(form.elements.cover.files[0]);
    } catch (error) {
        notify(error.message);
        return;
    }
    if (await send(body, "แก้ไขข้อมูลเรียบร้อยแล้ว")) {
        closeBookDetail();
        renderAdmin();
    }
}
