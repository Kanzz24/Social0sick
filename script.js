let notesData = [
    { id: 1, text: "วันนี้ขาดความมั่นใจมากเลย", color: "orange", time: new Date().toLocaleString() },
];

const scriptURL = 'https://script.google.com/macros/s/AKfycby2dDJzo9pqIPj_hz1WyZZyJzG-jiwWS9W_aCi47PkTNY25wqUl-S-CF8LM2ohstrUX/exec';

// ===== DOM REFS =====
const noteForm       = document.getElementById('note-form');
const noteText       = document.getElementById('note-text');
const wall           = document.getElementById('wall-of-pride');
const adminBtn       = document.getElementById('admin-btn');
const adminModal     = document.getElementById('admin-modal');
const closeAdminBtn  = document.getElementById('close-admin');
const adminTableBody = document.getElementById('admin-table-body');
const charNum        = document.getElementById('char-num');

// ===== CHAR COUNTER =====
noteText.addEventListener('input', () => {
    charNum.textContent = noteText.value.length;
    charNum.style.color = noteText.value.length >= 140 ? '#e53935' : '#aaa';
});

// ===== UTILS =====
function getRandomRotation() {
    return Math.floor(Math.random() * 11) - 5;
}

// ===== RENDER NOTES =====
function renderNotes() {
    wall.innerHTML = '';
    notesData.forEach(note => {
        const postIt = document.createElement('div');
        postIt.classList.add('post-it', `bg-${note.color}`);
        postIt.style.transform = `rotate(${getRandomRotation()}deg)`;
        postIt.innerText = note.text;
        wall.appendChild(postIt);
    });
}

// ===== TEXTAREA COLOR CHANGER =====
const colorRadios = document.querySelectorAll('input[name="color"]');

function updateTextAreaColor() {
    // หาว่าตอนนี้ปุ่มสีไหนถูกเลือกอยู่
    const selectedColor = document.querySelector('input[name="color"]:checked').value;
    
    // ล้างคลาสสีเก่าในช่องพิมพ์ออกให้หมดก่อน
    noteText.className = ''; 
    
    // ใส่คลาสสีใหม่เข้าไป (เพื่อให้สีตรงกับ .bg- ใน CSS)
    noteText.classList.add(`bg-${selectedColor}`); 
}

// ดักจับเวลาคนกดปุ่มเปลี่ยนสี
colorRadios.forEach(radio => {
    radio.addEventListener('change', updateTextAreaColor);
});

// ให้ฟังก์ชันทำงาน 1 ครั้งตอนเปิดเว็บ เพื่อเซ็ตสีเริ่มต้นให้ตรงกับปุ่ม
updateTextAreaColor();




// ===== SUBMIT NOTE =====
noteForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const text = noteText.value.trim();
    if (!text) return;

    const selectedColor = document.querySelector('input[name="color"]:checked').value;
    const data = { text, color: selectedColor };

    const submitBtn = document.querySelector('.submit-btn');
    submitBtn.innerText = 'กำลังส่ง... ⏳';
    submitBtn.disabled = true;

    fetch(scriptURL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data)
    })
    .then(() => {
        notesData.unshift({
            id: Date.now(),
            text,
            color: selectedColor,
            time: new Date().toLocaleString()
        });
        noteText.value = '';
        charNum.textContent = '0';
        renderNotes();
        submitBtn.innerText = 'แปะความภูมิใจ 📌';
        submitBtn.disabled = false;
    })
    .catch(error => {
        console.error('Error!', error.message);
        alert('เกิดข้อผิดพลาดในการส่งข้อมูล ลองใหม่อีกครั้งนะครับ');
        submitBtn.innerText = 'แปะความภูมิใจ 📌';
        submitBtn.disabled = false;
    });
});

adminBtn.addEventListener('click', () => {
    const password = prompt("ใส่รหัสผ่าน Admin  :");
    if (password === "cmm") {
        renderAdminTable();
        adminModal.classList.remove('hidden');
    } else {
        alert("รหัสผ่านไม่ถูกต้อง");
    }
});

closeAdminBtn.addEventListener('click', () => {
    adminModal.classList.add('hidden');
});

function renderAdminTable() {
    adminTableBody.innerHTML = '';
    notesData.forEach(note => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${note.time}</td>
            <td>${note.text}</td>
            <td>${note.color}</td>
            <td><button class="delete-btn" onclick="deleteNote(${note.id})">ลบ</button></td>
        `;
        adminTableBody.appendChild(row);
    });
}

function deleteNote(id) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อความนี้?')) {
        notesData = notesData.filter(note => note.id !== id);
        renderNotes();
        renderAdminTable();
    }
}


function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
    });

    // Show target page
    const target = document.getElementById('page-' + pageName);
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update nav active state
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageName)) {
            btn.classList.add('active');
        }
    });

    // Trigger stat counter when about page is shown
    if (pageName === 'about') {
        setTimeout(animateStats, 200);
    }
}

// ===== MOBILE MENU =====
function toggleMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// Close mobile menu on outside click
document.addEventListener('click', function(e) {
    const menu = document.getElementById('mobile-menu');
    const hamburger = document.getElementById('hamburger');
    if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
        menu.classList.add('hidden');
    }
});

// ===== STAT COUNTER ANIMATION =====
function animateStats() {
    document.querySelectorAll('.stat-num').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        const suffix = el.closest('.stat-box').querySelector('.stat-label').textContent.includes('%') ? '' : '+';
        let current = 0;
        const step = Math.ceil(target / 50);
        const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current + (target !== 4 ? suffix : '');
            if (current >= target) clearInterval(timer);
        }, 28);
    });
}

// ===== INIT =====
renderNotes();
