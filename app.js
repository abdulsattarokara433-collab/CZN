const storeKey = "schoolAppDataV3"; 
const el = (s) => document.querySelector(s);

// 1. ڈیٹا لوڈ کرنے کا فنکشن
function load() {
    const raw = localStorage.getItem(storeKey);
    if (raw) {
        try {
            return JSON.parse(raw);
        } catch (e) {
            console.error("Load fail:", e);
        }
    }
    return { records: [] }; // اگر ڈیٹا نہ ملے تو خالی لسٹ
}

let data = load();

// 2. ڈیٹا سیو کرنے کا فنکشن
function save() {
    localStorage.setItem(storeKey, JSON.stringify(data));
    updateDashboard();
}

function updateDashboard() {
    if(el('#totalEntries')) el('#totalEntries').innerText = data.records.length;
}

// 3. سکرین پر ڈیٹا دکھانے کا فنکشن
function renderHistory() {
    const layer = el('#historyLayer');
    if(!layer) return;
    layer.innerHTML = "";

    data.records.forEach((rec, index) => {
        const div = document.createElement('div');
        div.className = "history-item";
        div.setAttribute('data-name', rec.name.toLowerCase());
        div.setAttribute('data-year', rec.year);
        div.setAttribute('data-month', rec.month);
        div.setAttribute('data-day', rec.day);

        div.innerHTML = `
            <div><div class="label-sm">Name</div><div class="val-md">${rec.name}</div></div>
            <div><div class="label-sm">Total</div><div class="val-md" style="color:#1e40af">Rs. ${rec.total}</div></div>
            <div><button class="status-btn ${rec.status === 'Paid' ? 'paid' : 'unpaid'}" 
                onclick="toggleStatus(${index})">${rec.status}</button></div>
            <div class="action-icons">
                <i data-lucide="edit-3" style="width:18px;color:blue;cursor:pointer" onclick="editRecord(${index})"></i>
                <i data-lucide="trash-2" style="width:18px;color:red;cursor:pointer" onclick="deleteRecord(${index})"></i>
            </div>
        `;
        layer.prepend(div);
    });
    if(window.lucide) lucide.createIcons();
    // اگر آپ کے پاس فلٹر کا فنکشن موجود ہے تو اسے چلائے گا
    if(typeof applyFilters === "function") applyFilters();
}

// 4. نیا ریکارڈ سیو کرنا (بٹن کلک پر)
function saveRecord() {
    const name = el('#sName').value;
    const roll = el('#sRoll').value;
    const f1 = Number(el('#f1').value) || 0;
    const f2 = Number(el('#f2').value) || 0;
    const f3 = Number(el('#f3').value) || 0;
    const f4 = Number(el('#f4').value) || 0;

    if(!name) return alert("Bhai, naam likhen!");

    const now = new Date();
    const newRec = {
        name: name,
        roll: roll,
        total: f1 + f2 + f3 + f4,
        status: 'Paid',
        day: now.getDate().toString(),
        month: now.toLocaleString('default', { month: 'short' }),
        year: now.getFullYear().toString()
    };

    data.records.push(newRec);
    save(); // میموری میں محفوظ کریں
    renderHistory(); // سکرین اپڈیٹ کریں

    // فارم خالی کرنا
    el('#sName').value = ""; el('#sRoll').value = "";
    el('#f1').value = ""; el('#f2').value = "";
    el('#f3').value = ""; el('#f4').value = "";
}

// 5. ڈیلیٹ کرنے کا فنکشن (اردو میسج کے ساتھ)
function deleteRecord(index) {
    if(confirm("کیا واقعی آپ اس ریکارڈ کو ڈیلیٹ کرنا چاہتے ہیں؟")) {
        data.records.splice(index, 1);
        save();
        renderHistory();
    }
}

function toggleStatus(index) {
    data.records[index].status = data.records[index].status === 'Paid' ? 'Unpaid' : 'Paid';
    save();
    renderHistory();
}

function editRecord(index) {
    const rec = data.records[index];
    el('#sName').value = rec.name;
    el('#sRoll').value = rec.roll;
    // ایڈٹ کے لیے پرانا ریکارڈ نکال کر اوپر لوڈ کر رہا ہے
    data.records.splice(index, 1);
    save();
    renderHistory();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ایپ شروع ہوتے ہی ڈیٹا دکھائیں
document.addEventListener("DOMContentLoaded", () => {
    renderHistory();
    updateDashboard();
    setInterval(() => { 
        if(el('#liveClock')) el('#liveClock').innerText = new Date().toLocaleString(); 
    }, 1000);
});
// --- آپ کا فائنل اردو ڈیلیٹ فنکشن ---
function deleteRec(id) {
    // یہاں وہ اردو پیغام ہے جو آپ چاہتے ہیں
    if(confirm("کیا واقعی آپ اس ریکارڈ کو ڈیلیٹ کرنا چاہتے ہیں؟")) {
        const index = records.findIndex(item => item.id === id);
        if (index !== -1) {
            records.splice(index, 1); // ریکارڈ ڈیلیٹ
            syncAndRefresh(); // ڈیٹا اپڈیٹ
        }
    }
}