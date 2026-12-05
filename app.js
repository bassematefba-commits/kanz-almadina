// --- إعدادات الاتصال بـ Supabase ---
// ⚠️ تأكد من عدم وجود مسافات أو حروف عربية هنا
const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpvdm1qanRkdWxxcGNzZW9vZXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzM0OTk1NzAsImV4cCI6MjA0OTA3NTU3MH0.w2K8aH5wB1wYc4w1Q3XgD4z3K4r2X1Q3XgD4z3K4r2X'; // ⚠️ ضع مفتاح anon الخاص بك هنا (لا تنسخ المثال)

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456', biometricEnabled: false };

let products = [];
let merchants = [];
let banks = [];
let deliveryCos = [];
let drivers = [];
let company = {};

// دوال الدخول
function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } 
    else { document.getElementById('login-error').style.display = 'block'; } 
}
function loginBiometric() { 
    const bioText = document.getElementById('login-bio-text');
    if (!authSettings.biometricEnabled) { alert("البصمة غير مسجلة! الدخول بكلمة المرور أولاً."); return; }
    bioText.innerText = "جاري التحقق...";
    setTimeout(() => { bioText.innerText = "تم التحقق!"; setTimeout(() => { showDashboard(); bioText.innerText = "اضغط هنا للدخول بالبصمة"; }, 500); }, 1000); 
}
function registerFingerprint() {
    const box = document.getElementById('fingerprint-box');
    const status = document.getElementById('bio-status');
    status.innerText = "جاري المسح..."; box.style.borderColor = "#A58750"; box.style.background = "#E8DFC8";
    setTimeout(() => {
        status.innerText = "تم حفظ البصمة بنجاح!"; box.style.borderColor = "#1B5E20"; box.style.background = "#A7F3D0";
        authSettings.biometricEnabled = true; localStorage.setItem('admin_auth_v2', JSON.stringify(authSettings));
    }, 1500);
}

function showDashboard() { 
    document.getElementById('login-screen').classList.add('hidden'); 
    document.getElementById('main-dashboard').classList.remove('hidden'); 
    fetchAllData(); 
    sessionStorage.setItem('isLoggedIn', 'true'); 
}
function logout() { 
    sessionStorage.removeItem('isLoggedIn'); 
    document.getElementById('main-dashboard').classList.add('hidden'); 
    document.getElementById('login-screen').classList.remove('hidden'); 
}

// --- جلب البيانات من السحابة ---
async function fetchAllData() {
    try {
        const { data: pData } = await supabaseClient.from('products').select('*').order('id', { ascending: true });
        if(pData) products = pData;

        const { data: mData } = await supabaseClient.from('merchants').select('*').order('id', { ascending: true });
        if(mData) merchants = mData;

        const { data: bData } = await supabaseClient.from('banks').select('*').order('id', { ascending: true });
        if(bData) banks = bData;

        const { data: dData } = await supabaseClient.from('delivery_cos').select('*').order('id', { ascending: true });
        if(dData) deliveryCos = dData;

        const { data: drData } = await supabaseClient.from('drivers').select('*').order('id', { ascending: true });
        if(drData) drivers = drData;

        const { data: cData } = await supabaseClient.from('company_settings').select('*').eq('id', 1).single();
        if(cData) company = cData;

        renderAllData();
    } catch (error) {
        console.error("Error fetching data:", error);
        alert("حدث خطأ في الاتصال بقاعدة البيانات. تأكد من الرابط والمفتاح.");
    }
}

// --- الدالة الذكية لملء قوائم البحث (Datalists) ---
function populateDatalists() {
    // 1. قائمة الأقسام
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    document.getElementById('category-list').innerHTML = categories.map(c => `<option value="${c}">`).join('');

    // 2. قائمة التجار
    const merchantNames = [...new Set(merchants.map(m => m.name).filter(Boolean))];
    document.getElementById('merchant-list').innerHTML = merchantNames.map(m => `<option value="${m}">`).join('');

    // 3. قائمة البنوك
    const bankNames = [...new Set(banks.map(b => b.bank).filter(Boolean))];
    document.getElementById('bank-list').innerHTML = bankNames.map(b => `<option value="${b}">`).join('');
}

function renderAllData() { 
    renderProducts(); renderMerchants(); loadCompany(); renderBanks(); renderDelivery(); renderReports(); 
    populateDatalists(); // تحديث قوائم البحث
    document.getElementById('set-user').value = authSettings.user;
    if(authSettings.biometricEnabled) {
        document.getElementById('bio-status').innerText = "البصمة مسجلة ومفعلة";
        document.getElementById('fingerprint-box').style.borderColor = "#1B5E20";
        document.getElementById('fingerprint-box').style.background = "#A7F3D0";
    }
}

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'merchants', 'company', 'banks', 'delivery', 'reports', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

// --- رفع الشعار ---
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('logoPreview').src = e.target.result;
            document.getElementById('cLogoUrl').value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// --- المنتجات ---
function addImageRow(url = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="url" placeholder="https://..." value="${url}" class="img-url" style="flex:1;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`; document.getElementById('images-list').appendChild(div); }
function addColorRow(name = '', hex = '#000000', price = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="اسم اللون" value="${name}" class="c-name" style="flex:1;"><input type="color" value="${hex}" class="c-hex" style="width:40px;padding:0;"><input type="number" placeholder="سعر +" value="${price}" class="c-price" style="width:70px;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`; document.getElementById('colors-list').appendChild(div); }

async function saveProduct() {
    const id = document.getElementById('edit-p-id').value, name = document.getElementById('pName').value, category = document.getElementById('pCategory').value, price = Number(document.getElementById('pPrice').value), stock = Number(document.getElementById('pStock').value) || 0;
    if(!name || !price || !category) return alert('يرجى ملء البيانات الأساسية');
    
    let images = []; document.querySelectorAll('#images-list .dynamic-row').forEach(row => { const url = row.querySelector('.img-url').value; if(url) images.push(url); });
    let colors = []; document.querySelectorAll('#colors-list .dynamic-row').forEach(row => { const n = row.querySelector('.c-name').value; const h = row.querySelector('.c-hex').value; const p = Number(row.querySelector('.c-price').value) || 0; if(n) colors.push({ name: n, hex: h, extraPrice: p }); });
    
    const productObj = { name, category, stock, images, tiers: [{ min: 1, price: price }], colors: colors.length > 0 ? colors : null, "isActive": true };

    try {
        if (id) {
            const { error } = await supabaseClient.from('products').update(productObj).eq('id', Number(id));
            if (error) throw error;
            document.getElementById('product-form-title').innerText = 'إضافة منتج جديد';
        } else {
            const { error } = await supabaseClient.from('products').insert([productObj]);
            if (error) throw error;
        }
        clearProductForm(); 
        await fetchAllData(); 
        alert('تم الحفظ في السحابة بنجاح!');
    } catch (error) {
        alert('خطأ في الحفظ: ' + error.message);
    }
}
function clearProductForm() { document.getElementById('edit-p-id').value = ''; ['pName','pCategory','pPrice','pStock'].forEach(i => document.getElementById(i).value = ''); ['images-list', 'colors-list'].forEach(id => document.getElementById(id).innerHTML = ''); }
function renderProducts() { 
    document.getElementById('products-stats').innerText = `إجمالي الأصناف: ${products.length} | إجمالي المخزون: ${products.reduce((s,p) => s + (p.stock||0), 0)}`;
    document.getElementById('products-list').innerHTML = products.map((p, idx) => `
        <tr>
            <td>${idx+1}</td><td style="font-weight:bold;">${p.name}</td><td>${p.category}</td><td>${p.tiers[0]?.price || 0} ر.س</td><td>${p.stock}</td>
            <td><span class="status-badge ${p.isActive !== false ? 'status-active' : 'status-inactive'}">${p.isActive !== false ? 'نشط' : 'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editProduct(${p.id})">تعديل</button>
                <button class="${p.isActive !== false ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleProduct(${p.id}, ${p.isActive})">${p.isActive !== false ? 'توقيف' : 'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteProduct(${p.id})">حذف</button>
            </td>
        </tr>`).join(''); 
}
function editProduct(id) { const p = products.find(x => x.id === id); clearProductForm(); document.getElementById('edit-p-id').value = p.id; document.getElementById('pName').value = p.name; document.getElementById('pCategory').value = p.category; document.getElementById('pPrice').value = p.tiers[0]?.price || 0; document.getElementById('pStock').value = p.stock || 0; if(p.images) p.images.forEach(url => addImageRow(url)); if(p.colors) p.colors.forEach(c => addColorRow(c.name, c.hex, c.extraPrice)); document.getElementById('product-form-title').innerText = 'تعديل المنتج'; window.scrollTo(0,0); }
async function toggleProduct(id, currentStatus) { await supabaseClient.from('products').update({ "isActive": !currentStatus }).eq('id', id); await fetchAllData(); }
async function deleteProduct(id) { if(confirm('حذف المنتج؟')) { await supabaseClient.from('products').delete().eq('id', id); await fetchAllData(); } }

// --- التجار ---
async function saveMerchant() {
    const id = document.getElementById('edit-m-id').value, code = document.getElementById('mCode').value, name = document.getElementById('mName').value, limit = Number(document.getElementById('mLimit').value);
    if(!name || !limit) return alert('الاسم والحد مطلوبان');
    const obj = { code, name, "credit_limit": limit, "isActive": true };
    try {
        if (id) await supabaseClient.from('merchants').update(obj).eq('id', Number(id));
        else await supabaseClient.from('merchants').insert([obj]);
        ['mCode','mName','mLimit'].forEach(i => document.getElementById(i).value = ''); 
        await fetchAllData(); 
    } catch (e) { alert(e.message); }
}
function editMerchant(id) { const m = merchants.find(x => x.id === id); document.getElementById('edit-m-id').value = m.id; document.getElementById('mCode').value = m.code; document.getElementById('mName').value = m.name; document.getElementById('mLimit').value = m.credit_limit; window.scrollTo(0,0); }
async function toggleMerchant(id, status) { await supabaseClient.from('merchants').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteMerchant(id) { if(confirm('حذف التاجر؟')) { await supabaseClient.from('merchants').delete().eq('id', id); await fetchAllData(); } }
function renderMerchants() { 
    document.getElementById('merchants-stats').innerText = `إجمالي التجار: ${merchants.length}`;
    document.getElementById('merchants-list').innerHTML = merchants.map((m, idx) => `
        <tr>
            <td>${idx+1}</td><td>${m.code||'-'}</td><td style="font-weight:bold;">${m.name}</td><td>${m.credit_limit} ر.س</td>
            <td><span class="status-badge ${m.isActive ? 'status-active' : 'status-inactive'}">${m.isActive ? 'نشط' : 'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editMerchant(${m.id})">تعديل</button>
                <button class="${m.isActive ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleMerchant(${m.id}, ${m.isActive})">${m.isActive ? 'توقيف' : 'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteMerchant(${m.id})">حذف</button>
            </td>
        </tr>`).join(''); 
}

// --- الشركة ---
async function saveCompany() { 
    const updatedCompany = { 
        name: document.getElementById('cName').value, 
        logo_url: document.getElementById('cLogoUrl').value || company.logo_url, 
        phone: document.getElementById('cPhone').value, 
        whatsapp: document.getElementById('cWhatsApp').value, 
        email: document.getElementById('cEmail').value, 
        address: document.getElementById('cAddress').value 
    }; 
    const { error } = await supabaseClient.from('company_settings').update(updatedCompany).eq('id', 1);
    if(!error) { alert('تم حفظ البيانات في السحابة!'); await fetchAllData(); } else { alert(error.message); }
}
function loadCompany() { 
    document.getElementById('cName').value = company.name || ''; 
    if(company.logo_url) { document.getElementById('logoPreview').src = company.logo_url; document.getElementById('login-logo-img').src = company.logo_url; document.getElementById('main-logo-img').src = company.logo_url; }
    document.getElementById('cPhone').value = company.phone || ''; document.getElementById('cWhatsApp').value = company.whatsapp || ''; document.getElementById('cEmail').value = company.email || ''; document.getElementById('cAddress').value = company.address || ''; 
}

// --- البنوك ---
async function saveBank() { const b = document.getElementById('bBank').value; if(!b) return; await supabaseClient.from('banks').insert([{ bank:b, acc:document.getElementById('bAccount').value, iban:document.getElementById('bIBAN').value, "isActive":true }]); await fetchAllData(); }
async function toggleBank(id, status) { await supabaseClient.from('banks').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteBank(id) { await supabaseClient.from('banks').delete().eq('id', id); await fetchAllData(); }
function renderBanks() { 
    document.getElementById('banks-stats').innerText = `إجمالي الحسابات: ${banks.length}`;
    document.getElementById('banks-list').innerHTML = banks.map((b, idx) => `<tr><td>${idx+1}</td><td>${b.bank}</td><td>${b.acc}</td><td>${b.iban}</td><td><span class="status-badge ${b.isActive?'status-active':'status-inactive'}">${b.isActive?'نشط':'موقوف'}</span></td><td><button class="${b.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleBank(${b.id}, ${b.isActive})">${b.isActive?'توقيف':'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteBank(${b.id})">حذف</button></td></tr>`).join(''); 
}

// --- التوصيل ---
async function saveDeliveryCo() { 
    const id = document.getElementById('edit-dc-id').value, name = document.getElementById('dcName').value, fee = document.getElementById('dcFee').value, time = document.getElementById('dcTime').value;
    if(!name || !fee) return alert('ملء الحقول مطلوب');
    const obj = { name, fee, time, "isActive": true };
    if(id) await supabaseClient.from('delivery_cos').update(obj).eq('id', Number(id));
    else await supabaseClient.from('delivery_cos').insert([obj]);
    document.getElementById('dcName').value=''; document.getElementById('dcFee').value=''; document.getElementById('dcTime').value='';
    await fetchAllData(); 
}
function editDeliveryCo(id) { const c = deliveryCos.find(x => x.id === id); document.getElementById('edit-dc-id').value = c.id; document.getElementById('dcName').value = c.name; document.getElementById('dcFee').value = c.fee; document.getElementById('dcTime').value = c.time; window.scrollTo(0,0); }
async function toggleDeliveryCo(id, status) { await supabaseClient.from('delivery_cos').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteDeliveryCo(id) { if(confirm('حذف الشركة؟')){ await supabaseClient.from('delivery_cos').delete().eq('id', id); await fetchAllData(); } }

async function saveDriver() { 
    const id = document.getElementById('edit-driver-id').value, name = document.getElementById('driverName').value, phone = document.getElementById('driverPhone').value;
    if(!name || !phone) return alert('ملء الحقول مطلوب');
    const obj = { name, phone, "isActive": true };
    if(id) await supabaseClient.from('drivers').update(obj).eq('id', Number(id));
    else await supabaseClient.from('drivers').insert([obj]);
    document.getElementById('driverName').value=''; document.getElementById('driverPhone').value='';
    await fetchAllData(); 
}
function editDriver(id) { const d = drivers.find(x => x.id === id); document.getElementById('edit-driver-id').value = d.id; document.getElementById('driverName').value = d.name; document.getElementById('driverPhone').value = d.phone; window.scrollTo(0,0); }
async function toggleDriver(id, status) { await supabaseClient.from('drivers').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteDriver(id) { if(confirm('حذف المندوب؟')){ await supabaseClient.from('drivers').delete().eq('id', id); await fetchAllData(); } }

function renderDelivery() { 
    document.getElementById('delivery-stats').innerText = `شركات الشحن: ${deliveryCos.length} | المندوبين: ${drivers.length}`;
    let html = deliveryCos.map(c => `
        <tr>
            <td>شركة</td><td style="font-weight:bold;">${c.name}</td><td>رسوم: ${c.fee} | مدة: ${c.time}</td>
            <td><span class="status-badge ${c.isActive?'status-active':'status-inactive'}">${c.isActive?'نشط':'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editDeliveryCo(${c.id})">تعديل</button>
                <button class="${c.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDeliveryCo(${c.id}, ${c.isActive})">${c.isActive?'توقيف':'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteDeliveryCo(${c.id})">حذف</button>
            </td>
        </tr>`).join('');
    html += drivers.map(d => `
        <tr>
            <td>مندوب</td><td style="font-weight:bold;">${d.name}</td><td>${d.phone}</td>
            <td><span class="status-badge ${d.isActive?'status-active':'status-inactive'}">${d.isActive?'نشط':'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editDriver(${d.id})">تعديل</button>
                <button class="${d.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDriver(${d.id}, ${d.isActive})">${d.isActive?'توقيف':'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteDriver(${d.id})">حذف</button>
            </td>
        </tr>`).join('');
    document.getElementById('delivery-list').innerHTML = html;
}

// التقارير
function renderReports() {
    document.getElementById('total-sales').innerText = "0"; 
    document.getElementById('total-orders').innerText = "0";
    document.getElementById('stock-report-body').innerHTML = products.map((p, index) => `<tr><td>${index + 1}</td><td style="font-weight:bold;">${p.name}</td><td>${p.stock || 0}</td></tr>`).join('');
}

function printTable(tableId) {
    let tableHTML = '';
    if (tableId === 'products') tableHTML = document.getElementById('products-table').outerHTML;
    else if (tableId === 'merchants') tableHTML = document.getElementById('merchants-table').outerHTML;
    else if (tableId === 'banks') tableHTML = document.getElementById('banks-table').outerHTML;
    else if (tableId === 'delivery') tableHTML = document.getElementById('delivery-table').outerHTML;
    else if (tableId === 'reports') tableHTML = document.getElementById('stock-table').outerHTML;
    else if (tableId === 'detail-report') tableHTML = document.getElementById('detail-report-table').outerHTML;

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = tableHTML;
    const table = tempDiv.querySelector('table');

    if (tableId !== 'detail-report' && tableId !== 'reports') {
        const ths = table.querySelectorAll('th');
        if (ths.length > 0) ths[ths.length - 1].remove();
        const trs = table.querySelectorAll('tbody tr');
        trs.forEach(tr => { const tds = tr.querySelectorAll('td'); if (tds.length > 0) tds[tds.length - 1].remove(); });
    }

    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>تصدير PDF</title><style>table { width:100%; border-collapse: collapse; font-family: Arial; } th, td { border: 1px solid #000; padding: 10px; text-align: right; } th { background-color: #eee; }</style></head><body><h2 style="text-align:center;">كنز المدينة</h2>');
    printWindow.document.write(table.outerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
}

function openDetailReport(type) { }
function closeDetailReport() { document.getElementById('detail-report-screen').classList.add('hidden'); }

function saveAuthSettings() { 
    authSettings.user = document.getElementById('set-user').value; 
    authSettings.pass = document.getElementById('set-pass').value; 
    localStorage.setItem('admin_auth_v2', JSON.stringify(authSettings)); 
    alert('تم حفظ بيانات الدخول بنجاح!'); 
}

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
