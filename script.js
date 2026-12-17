
// =================================
// JAVASCRIPT : THE READING GROVE
// =================================


// ---------------------------------
// 1. ข้อมูลเริ่มต้นของระบบ
// ---------------------------------

const defaultBooks = [
    { id: 1, title: "วินนีเดอะพูห์ (re-newed)", author: "A. A. Milne", category: "วรรณกรรม" }
 
];


// ---------------------------------
// 1.1 รูปภาพหนังสือ
// ---------------------------------

const bookCovers = {
    "วินนีเดอะพูห์ (re-newed)": [
        "./รูปภาพ/เดอะพูห์1.jpg",
        "./รูปภาพ/เดอะพูห์2.jpg"
    ],

};


// ---------------------------------
// 1.2 ดึงรูปภาพทั้งหมดของหนังสือ
// ---------------------------------

function getBookImages(book) {
    const images = bookCovers[book.title] || [];

    return (Array.isArray(images) ? images : [images])
        .filter(url => url && !url.startsWith("ใส่ลิงก์"));
}


// ---------------------------------
// 1.3 ดึงรูปภาพปกหลัก
// ---------------------------------

function getBookCover(book) {
    return getBookImages(book)[0] || "";
}


// ---------------------------------
// 1.4 เปลี่ยนรูปภาพในหน้ารายละเอียด
// ---------------------------------

function changeDetailImage(index) {
    const mainImage = document.getElementById("mainDetailImage");
    const thumbnails = document.querySelectorAll(".detail-thumbnail");

    if (!mainImage || !thumbnails[index]) return;

    mainImage.src = thumbnails[index].dataset.image;

    thumbnails.forEach((thumbnail, i) => {
        thumbnail.classList.toggle("active", i === index);
    });
}


// ---------------------------------
// 1.5 โหลดข้อมูลจาก LocalStorage
// ---------------------------------

function loadData(key, fallback) {
    const saved = localStorage.getItem(key);

    try {
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("ไม่สามารถโหลดข้อมูล:", key, error);
        return fallback;
    }
}

let books = loadData("groveBooks", defaultBooks);

// ตรวจสอบว่ามี Winnie the Pooh แล้วหรือยัง
const poohExists = books.some(book =>
    book.title === "วินนีเดอะพูห์ (re-newed)"
);

// ถ้ายังไม่มี ให้เพิ่มหนังสือเข้าไป
if (!poohExists) {
    books.push({
        id: Date.now(),
        title: "วินนีเดอะพูห์ (re-newed)",
        author: "A. A. Milne",
        category: "วรรณกรรม"
    });

    localStorage.setItem("groveBooks", JSON.stringify(books));
}


let members = loadData("groveMembers", [
    {
        id: 1,
        name: "สมาชิกทดลอง",
        email: "member@grove.local",
        password: "read123",
        role: "member"
    },
    {
        id: 2,
        name: "ผู้ดูแลระบบ",
        email: "admin@grove.local",
        password: "admin123",
        role: "admin"
    }
]);

let loans = loadData("groveLoans", []);
let currentUser = loadData("groveCurrentUser", null);


// ---------------------------------
// 2. บันทึกข้อมูลลง LocalStorage
// ---------------------------------

function saveData() {
    localStorage.setItem("groveBooks", JSON.stringify(books));
    localStorage.setItem("groveMembers", JSON.stringify(members));
    localStorage.setItem("groveLoans", JSON.stringify(loans));
    localStorage.setItem("groveCurrentUser", JSON.stringify(currentUser));
}


// ---------------------------------
// 3. เปลี่ยนหน้าเว็บไซต์
// ---------------------------------

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageId === "books") renderBooks();
    if (pageId === "borrow") renderBorrow();
    if (pageId === "return") renderReturn();
    if (pageId === "history") renderHistory();
    if (pageId === "admin") renderAdmin();

    updateHeader();
}


// ---------------------------------
// 4. แสดงสถานะบัญชีบนเมนู
// ---------------------------------

function updateHeader() {
    const area = document.getElementById("headerAccount");

    if (!area) return;

    if (!currentUser) {
        area.innerHTML = `
            <button class="btn-outline" onclick="showPage('login')">เข้าสู่ระบบ</button>
            <button class="btn-primary" onclick="showPage('register')">สมัครสมาชิก</button>
        `;
        return;
    }

    area.innerHTML = `
        <span class="user-label">${escapeHTML(currentUser.name)}</span>
        <button class="btn-outline" onclick="logout()">ออกจากระบบ</button>
    `;
}


// ---------------------------------
// 5. ระบบแจ้งเตือน
// ---------------------------------

function notify(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ---------------------------------
// 6. ป้องกันการแสดงข้อความ HTML
// ---------------------------------

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// ---------------------------------
// 7. สมัครสมาชิก
// ---------------------------------

function registerMember(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;

    if (members.some(member => member.email === email)) {
        notify("อีเมลนี้มีผู้ใช้งานแล้ว");
        return;
    }

    members.push({
        id: Date.now(),
        name,
        email,
        password,
        role: "member"
    });

    saveData();
    event.target.reset();

    notify("สมัครสมาชิกสำเร็จ");
    showPage("login");
}


// ---------------------------------
// 8. เข้าสู่ระบบ
// ---------------------------------

function loginMember(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const member = members.find(user =>
        user.email === email && user.password === password
    );

    if (!member) {
        notify("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        return;
    }

    currentUser = {
        id: member.id,
        name: member.name,
        email: member.email,
        role: member.role
    };

    saveData();
    event.target.reset();

    notify("เข้าสู่ระบบสำเร็จ");
    showPage(member.role === "admin" ? "admin" : "home");
}


// ---------------------------------
// 9. ออกจากระบบ
// ---------------------------------

function logout() {
    currentUser = null;
    saveData();
    updateHeader();
    notify("ออกจากระบบแล้ว");
    showPage("home");
}


// ---------------------------------
// 10. ตรวจสอบการเข้าสู่ระบบ
// ---------------------------------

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


// ---------------------------------
// 11. แสดงรายการหนังสือ
// ---------------------------------

function renderBooks() {
    const container = document.getElementById("bookList");
    const searchInput = document.getElementById("bookSearch");

    if (!container) return;

    const keyword = searchInput ? searchInput.value.toLowerCase() : "";

    const filtered = books.filter(book =>
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword) ||
        book.category.toLowerCase().includes(keyword)
    );

    if (filtered.length === 0) {
        container.innerHTML = "<p>ไม่พบรายการหนังสือ</p>";
        return;
    }

    container.innerHTML = filtered.map(book => {
        const isBorrowed = loans.some(loan =>
            loan.bookId === book.id && loan.status === "กำลังยืม"
        );

        const cover = getBookCover(book);

        return `
            <div class="book-card clickable"
                 onclick="showBookDetail(${book.id})"
                 title="คลิกเพื่อดูรายละเอียดหนังสือ">

                <div class="book-cover">
                    ${
                        cover
                            ? `<img
                                src="${escapeHTML(cover)}"
                                alt="ปกหนังสือ ${escapeHTML(book.title)}"
                                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">

                               <div class="cover-fallback" style="display:none;">
                                   📖
                               </div>`
                            : `<div class="cover-fallback">📖</div>`
                    }
                </div>

                <div class="book-info">
                    <span class="category">
                        ${escapeHTML(book.category)}
                    </span>

                    <h3>${escapeHTML(book.title)}</h3>

                    <p>ผู้เขียน: ${escapeHTML(book.author)}</p>

                    <span class="status ${isBorrowed ? "unavailable" : "available"}">
                        ${isBorrowed ? "ถูกยืมแล้ว" : "ว่าง"}
                    </span>

                    <p class="card-link">ดูรายละเอียด →</p>
                </div>
            </div>
        `;
    }).join("");
}


// ---------------------------------
// 11.1 ข้อมูลรายละเอียดหนังสือ
// ---------------------------------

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
        summary: "หนังสือที่นำเสนอแนวคิดเกี่ยวกับจิตวิทยาการเงิน การออม การลงทุน และพฤติกรรมของมนุษย์ในการตัดสินใจเรื่องเงิน โดยเน้นว่าการจัดการเงินไม่ได้ขึ้นอยู่กับความรู้เพียงอย่างเดียว"
    },

    "Ikigai": {
        publication: "ค.ศ. 2016 (ฉบับต้นฉบับ)",
        publisher: "ฉบับพิมพ์ภาษาอังกฤษมีหลายสำนักพิมพ์",
        language: "ต้นฉบับภาษาสเปน",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "หนังสือที่นำเสนอแนวคิดอิคิไกของญี่ปุ่น ซึ่งเกี่ยวข้องกับการค้นหาความหมายและเหตุผลในการใช้ชีวิต รวมถึงการดูแลสุขภาพและการใช้ชีวิตอย่างมีความสุข"
    },

    "The Little Prince": {
        publication: "ค.ศ. 1943",
        publisher: "Reynal & Hitchcock (ฉบับพิมพ์ครั้งแรก)",
        language: "ภาษาฝรั่งเศส",
        pages: "ขึ้นอยู่กับฉบับพิมพ์",
        summary: "วรรณกรรมที่เล่าเรื่องราวของเจ้าชายน้อยจากดาวดวงหนึ่งที่ออกเดินทางไปยังสถานที่ต่าง ๆ และได้พบกับผู้คนหลากหลาย เรื่องราวสะท้อนมุมมองเกี่ยวกับมิตรภาพ ความรัก และคุณค่าของชีวิต"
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
        summary: "หนังสือที่ชวนให้ผู้อ่านมองและสังเกตสิ่งต่าง ๆ รอบตัว ผ่านเรื่องราวและข้อคิดเกี่ยวกับความสุขในชีวิตประจำวัน เพื่อให้เห็นคุณค่าของสิ่งเล็ก ๆ ที่อาจมองข้ามไป"
    }
};


// ---------------------------------
// 11.2 เปิดดูรายละเอียดหนังสือ
// ---------------------------------

function showBookDetail(bookId) {
    const book = books.find(item => item.id === bookId);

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

    const container = document.getElementById("bookDetailContent");
    const images = getBookImages(book);

    if (!container) return;

    container.innerHTML = `
        <div class="detail-gallery">

            <div class="detail-cover">
                ${
                    images.length > 0
                        ? `<img
                            id="mainDetailImage"
                            src="${escapeHTML(images[0])}"
                            alt="ปกหนังสือ ${escapeHTML(book.title)}"
                            onerror="this.style.display='none';">`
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
                                    class="detail-thumbnail ${index === 0 ? "active" : ""}"
                                    data-image="${escapeHTML(image)}"
                                    alt="รูปหนังสือ ${index + 1}"
                                    onclick="changeDetailImage(${index})"
                                    onerror="this.style.display='none';">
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

    document.getElementById("bookDetailModal").classList.add("show");
}


// ---------------------------------
// 11.3 ปิดหน้าต่างรายละเอียดหนังสือ
// ---------------------------------

function closeBookDetail() {
    const modal = document.getElementById("bookDetailModal");

    if (modal) {
        modal.classList.remove("show");
    }
}


// ---------------------------------
// 12. ระบบยืมหนังสือ
// ---------------------------------

function renderBorrow() {
    const container = document.getElementById("borrowList");

    if (!container) return;

    const availableBooks = books.filter(book =>
        !loans.some(loan =>
            loan.bookId === book.id && loan.status === "กำลังยืม"
        )
    );

    if (availableBooks.length === 0) {
        container.innerHTML = "<p>ขณะนี้ไม่มีหนังสือที่พร้อมให้ยืม</p>";
        return;
    }

    container.innerHTML = availableBooks.map(book => `
        <div class="book-card">
            <div class="book-cover">
                ${
                    getBookCover(book)
                        ? `<img src="${escapeHTML(getBookCover(book))}"
                               alt="ปกหนังสือ ${escapeHTML(book.title)}"
                               onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                           <div class="cover-fallback" style="display:none;">📖</div>`
                        : `<div class="cover-fallback">📖</div>`
                }
            </div>

            <div class="book-info">
                <span class="category">${escapeHTML(book.category)}</span>
                <h3>${escapeHTML(book.title)}</h3>
                <p>ผู้เขียน: ${escapeHTML(book.author)}</p>
                <span class="status available">ว่าง</span>
                <button class="btn-primary full-width"
                    onclick="borrowBook(${book.id})">ยืมหนังสือ</button>
            </div>
        </div>
    `).join("");
}


function borrowBook(bookId) {
    if (!requireMember()) return;

    const alreadyBorrowed = loans.some(loan =>
        loan.bookId === bookId && loan.status === "กำลังยืม"
    );

    if (alreadyBorrowed) {
        notify("หนังสือเล่มนี้ถูกยืมไปแล้ว");
        return;
    }

    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 7);

    const formatDate = date => date.toLocaleDateString("th-TH");

    loans.push({
        id: Date.now(),
        bookId,
        memberId: currentUser.id,
        memberName: currentUser.name,
        borrowDate: formatDate(today),
        dueDate: formatDate(dueDate),
        returnDate: "-",
        status: "กำลังยืม"
    });

    saveData();
    notify("ยืมหนังสือสำเร็จ");
    renderBorrow();
    renderBooks();
}


// ---------------------------------
// 13. ระบบคืนหนังสือ
// ---------------------------------

function renderReturn() {
    const container = document.getElementById("returnList");

    if (!container) return;

    if (!requireMember()) {
        container.innerHTML = "<p>กรุณาเข้าสู่ระบบเพื่อดูรายการคืนหนังสือ</p>";
        return;
    }

    const myLoans = loans.filter(loan =>
        loan.memberId === currentUser.id && loan.status === "กำลังยืม"
    );

    if (myLoans.length === 0) {
        container.innerHTML = "<p>ไม่มีหนังสือที่ต้องคืนในขณะนี้</p>";
        return;
    }

    container.innerHTML = myLoans.map(loan => {
        const book = books.find(item => item.id === loan.bookId);

        return `
            <div class="list-card">
                <div>
                    <h3>${escapeHTML(book ? book.title : "ไม่พบหนังสือ")}</h3>
                    <p>วันที่ยืม: ${loan.borrowDate}</p>
                    <p>กำหนดคืน: ${loan.dueDate}</p>
                </div>
                <button class="btn-primary"
                    onclick="returnBook(${loan.id})">คืนหนังสือ</button>
            </div>
        `;
    }).join("");
}


function returnBook(loanId) {
    if (!requireMember()) return;

    const loan = loans.find(item =>
        item.id === loanId &&
        item.memberId === currentUser.id &&
        item.status === "กำลังยืม"
    );

    if (!loan) {
        notify("ไม่พบรายการยืมหนังสือ");
        return;
    }

    loan.status = "คืนแล้ว";
    loan.returnDate = new Date().toLocaleDateString("th-TH");

    saveData();
    notify("คืนหนังสือสำเร็จ");
    renderReturn();
}


// ---------------------------------
// 14. แสดงประวัติการยืมและคืน
// ---------------------------------

function renderHistory() {
    const container = document.getElementById("historyList");

    if (!container) return;

    if (!requireMember()) {
        container.innerHTML = "<p>กรุณาเข้าสู่ระบบเพื่อดูประวัติ</p>";
        return;
    }

    const myHistory = loans.filter(loan =>
        loan.memberId === currentUser.id
    );

    if (myHistory.length === 0) {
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
                    ${myHistory.map(loan => {
                        const book = books.find(item => item.id === loan.bookId);

                        return `
                            <tr>
                                <td>${escapeHTML(book ? book.title : "ไม่พบหนังสือ")}</td>
                                <td>${loan.borrowDate}</td>
                                <td>${loan.dueDate}</td>
                                <td>${loan.returnDate}</td>
                                <td>${loan.status}</td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;
}


// ---------------------------------
// 15. หน้าผู้ดูแลระบบ
// ---------------------------------

function renderAdmin() {
    const container = document.getElementById("adminContent");

    if (!container) return;

    if (!requireAdmin()) {
        container.innerHTML = `
            <div class="form-card">
                <h2>กรุณาเข้าสู่ระบบผู้ดูแล</h2>
                <button class="btn-primary"
                    onclick="showPage('login')">เข้าสู่ระบบ</button>
            </div>
        `;
        return;
    }

    const borrowedLoans = loans.filter(loan =>
        loan.status === "กำลังยืม"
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
                <h2>${members.filter(m => m.role === "member").length}</h2>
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
                <button class="btn-primary" type="submit">เพิ่มหนังสือ</button>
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
                                        onclick="deleteBook(${book.id})">ลบ</button>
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
                        ${members.filter(m => m.role === "member").map(member => `
                            <tr>
                                <td>${escapeHTML(member.name)}</td>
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
                        ${borrowedLoans.map(loan => {
                            const book = books.find(item => item.id === loan.bookId);

                            return `
                                <tr>
                                    <td>${escapeHTML(book ? book.title : "ไม่พบหนังสือ")}</td>
                                    <td>${escapeHTML(loan.memberName)}</td>
                                    <td>${loan.borrowDate}</td>
                                    <td>${loan.dueDate}</td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}


// ---------------------------------
// 16. เพิ่มหนังสือ
// ---------------------------------

function addBook(event) {
    event.preventDefault();

    if (!requireAdmin()) return;

    const title = document.getElementById("newTitle").value.trim();
    const author = document.getElementById("newAuthor").value.trim();
    const category = document.getElementById("newCategory").value.trim();

    if (books.some(book => book.title.toLowerCase() === title.toLowerCase())) {
        notify("มีหนังสือชื่อนี้อยู่แล้ว");
        return;
    }

    books.push({
        id: Date.now(),
        title,
        author,
        category
    });

    saveData();
    notify("เพิ่มหนังสือเรียบร้อยแล้ว");
    renderAdmin();
}


// ---------------------------------
// 17. ลบหนังสือ
// ---------------------------------

function deleteBook(bookId) {
    if (!requireAdmin()) return;

    const hasLoan = loans.some(loan =>
        loan.bookId === bookId && loan.status === "กำลังยืม"
    );

    if (hasLoan) {
        notify("ไม่สามารถลบหนังสือที่กำลังถูกยืม");
        return;
    }

    if (!confirm("ต้องการลบหนังสือเล่มนี้ใช่หรือไม่?")) return;

    books = books.filter(book => book.id !== bookId);

    saveData();
    notify("ลบหนังสือเรียบร้อยแล้ว");
    renderAdmin();
}


// ---------------------------------
// 18. เริ่มต้นเว็บไซต์
// ---------------------------------

updateHeader();
renderBooks();
