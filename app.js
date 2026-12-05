// ⚠️ ضع المفتاح الخاص بك هنا بالضبط
const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456' };
let products = [], merchants = [], banks = [], deliveryCos = [], drivers = [], company = {};

// بيانات وهمية للطلبات (لأننا لم ننشئ جدول طلبات حقيقي بعد)
let mockOrders = [
    { id: 'INV-1001', customer: 'مؤسسة النور', total: 2400, items: 20, status: 'delivered', date: '2026-11-28' },
    { id: 'INV-1002', customer: 'سارة محمد', total: 150, items: 1, status: 'shipped', date: '2026-11-28' },
    { id: 'INV-1003', customer: 'محمد صالح', total: 80, items: 1, status: 'pending', date: '2026-11-29' },
    { id: 'INV-1004', customer: 'نورة خالد', total: 400, items: 3, status: 'returned', date: '2026-11-27' }
];

// قاموس لتسمية الألوان آلياً
const colorNames = {
    '#ff0000': 'أحمر', '#00ff00': 'أخضر', '#0000ff': 'أزرق', '#ffffff': 'أبيض', '#000000': 'أسود',
    '#ffff00': 'أصفر', '#800080': 'بنفسجي', '#ffa500': 'برتقالي', '#a52a2a': 'بني', '#808080': 'رمادي',
    '#4E1F2F': 'عنابي', '#A58750': 'ذهبي', '#F1EADB': 'عاجي', '#2e7d32': 'أخضر داكن', '#00ffff': 'سماوي', '#ff00ff': 'وردي'
};

function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } 
    else { document.getElementById('login-error').style.display = 'block'; } 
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

function validateInputs(inputIds) {
    for (let id of inputIds) {
        const el = document.getElementById(id);
        if (!el.value.trim()) {
            el.style.border = "2px solid #dc2626";
            el.focus();
            alert("يرجى تعبئة جميع الحقول الإجبارية المحددة بالنجمة الحمراء.");
            return false;
        } else {
            el.style.border = "1px solid #A58750";
        }
    }
    return true;
}

async function fetchAllData() {
    const errorDiv = document.getElementById('db-error-msg');
    errorDiv.style.display = 'none'; // إخفاء الخطأ في البداية

    try {
        const { data: pData, error: pErr } = await supabaseClient.from('products').select('*').order('id', { ascending: true }); 
        if(pErr) throw new Error("جدول المنتجات: " + pErr.message);
        if(pData) products = pData;

        const { data: mData, error: mErr } = await supabaseClient.from('merchants').select('*').order('id', { ascending: true }); 
        if(mErr) throw new Error("جدول التجار: " + mErr.message);
        if(mData) merchants = mData;

        const { data: bData, error: bErr } = await supabaseClient.from('banks').select('*').order('id', { ascending: true }); 
        if(bErr) throw new Error("جدول البنوك: " + bErr.message);
        if(bData) banks = bData;

        const { data: dData, error: dErr } = await supabaseClient.from('delivery_cos').select('*').order('id', { ascending: true }); 
        if(dErr) throw new Error("جدول شركات الشحن: " + dErr.message);
        if(dData) deliveryCos = dData;

        const { data: drData, error: drErr } = await supabaseClient.from('drivers').select('*').order('id', { ascending: true }); 
        if(drErr) throw new Error("جدول المندوبين: " + drErr.message);
        if(drData) drivers = drData;

        const { data: cData, error: cErr } = await supabaseClient.from('company_settings').select('*').eq('id', 1).single(); 
        if(cErr) throw new Error("جدول إعدادات الشركة: " + cErr.message);
        if(cData) company = cData;

        renderAllData();
    } catch (error) {
        console.error("Error:", error);
        errorDiv.innerHTML = `⚠️ خطأ في قاعدة البيانات: ${error.message}. <br> تأكد من تشغيل كود SQL (إضافة الأعمدة الجديدة) وتأكد من صحة المفتاح.`;
        errorDiv.style.display = 'block';
    }
}

function renderAllData() { 
    renderProducts(); renderMerchants(); loadCompany(); renderBanks(); renderDelivery(); renderReports(); 
    populateDatalists();
    document.getElementById('set-user').value = authSettings.user;
}

function populateDatalists() {
    document.getElementById('product-code-list').innerHTML = [...new Set(products.map(p => p.code).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('product-name-list').innerHTML = [...new Set(products.map(p => p.name).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('category-list').innerHTML = [...new Set(products.map(p => p.category).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    
    document.getElementById('merchant-code-list').innerHTML = [...new Set(merchants.map(m => m.code).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('merchant-list').innerHTML = [...new Set(merchants.map(m => m.name).filter(Boolean))].map(c => `<option value="${c}">`).join('');

    document.getElementById('bank-code-list').innerHTML = [...new Set(banks.map(b => b.code).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('bank-list').innerHTML = [...new Set(banks.map(b => b.bank).filter(Boolean))].map(c => `<option value="${c}">`).join('');

    document.getElementById('delivery-code-list').innerHTML = [...new Set(deliveryCos.map(d => d.code).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('delivery-name-list').innerHTML = [...new Set(deliveryCos.map(d => d.name).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('driver-code-list').innerHTML = [...new Set(drivers.map(d => d.code).filter(Boolean))].map(c => `<option value="${c}">`).join('');
    document.getElementById('driver-name-list').innerHTML = [...new Set(drivers.map(d => d.name).filter(Boolean))].map(c => `<option value="${c}">`).join('');
}

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'merchants', 'company', 'banks', 'delivery', 'reports', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) { document.getElementById('logoPreview').src = e.target.result; document.getElementById('cLogoUrl').value = e.target.result; };
        reader.readAsDataURL(file);
    }
}

// ================= المنتجات =================
function addImageRow() { 
    const div = document.createElement('div'); div.className = 'dynamic-row'; div.style.alignItems = 'center';
    div.innerHTML = `
        <input type="file" accept="image/*" class="img-file" style="flex:1; padding:5px;" onchange="previewImage(this)">
        <img src="" class="image-preview" style="display:none;">
        <input type="hidden" class="img-base64">
        <button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>
    `; document.getElementById('images-list').appendChild(div); 
}
function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = input.parentElement.querySelector('.image-preview');
            img.src = e.target.result; img.style.display = 'block';
            input.parentElement.querySelector('.img-base64').value = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}
function addColorRow(hex = '#000000', price = '') { 
    const div = document.createElement('div'); div.className = 'dynamic-row'; div.style.alignItems = 'center';
    div.innerHTML = `
        <input type="text" class="c-name" style="flex:1;" placeholder="اسم اللون" readonly>
        <input type="color" value="${hex}" class="c-hex" style="width:40px;padding:0;" onchange="updateColorName(this)">
        <input type="number" placeholder="سعر +" value="${price}" class="c-price" style="width:70px;">
        <button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>
    `; document.getElementById('colors-list').appendChild(div); 
    updateColorName(div.querySelector('.c-hex'));
}
function updateColorName(colorInput) {
    const hex = colorInput.value.toLowerCase();
    colorInput.parentElement.querySelector('.c-name').value = colorNames[hex] || hex; 
}

async function saveProduct() {
    if(!validateInputs(['pCode', 'pName', 'pCategory', 'pUnit', 'pPrice', 'pStock'])) return;
    const id = document.getElementById('edit-p-id').value;
    let images = []; document.querySelectorAll('#images-list .img-base64').forEach(inp => { if(inp.value) images.push(inp.value); });
    if(images.length === 0 && !id) return alert('يجب إضافة صورة واحدة على الأقل للمنتج.');
    let colors = []; document.querySelectorAll('#colors-list .dynamic-row').forEach(row => { colors.push({ name: row.querySelector('.c-name').value, hex: row.querySelector('.c-hex').value, extraPrice: Number(row.querySelector('.c-price').value) || 0 }); });
    
    const obj = { code: document.getElementById('pCode').value, name: document.getElementById('pName').value, category: document.getElementById('pCategory').value, unit: document.getElementById('pUnit').value, stock: Number(document.getElementById('pStock').value), images: images, tiers: [{ min: 1, price: Number(document.getElementById('pPrice').value) }], colors: colors.length > 0 ? colors : null, "isActive": true };
    try {
        if (id) await supabaseClient.from('products').update(obj).eq('id', Number(id));
        else await supabaseClient.from('products').insert([obj]);
        clearProductForm(); await fetchAllData(); alert('تم الحفظ بنجاح!');
    } catch (error) { alert('خطأ في الحفظ: ' + error.message); }
}
function clearProductForm() { document.getElementById('edit-p-id').value = ''; ['pCode','pName','pCategory','pUnit','pPrice','pStock'].forEach(i => { document.getElementById(i).value = ''; document.getElementById(i).style.border = "1px solid #A58750"; }); ['images-list', 'colors-list'].forEach(id => document.getElementById(id).innerHTML = ''); document.getElementById('product-form-title').innerText = 'إضافة منتج جديد'; }
function renderProducts() { 
    document.getElementById('products-stats').innerText = `إجمالي الأصناف: ${products.length} | إجمالي المخزون: ${products.reduce((s,p) => s + (p.stock||0), 0)}`;
    document.getElementById('products-list').innerHTML = products.map((p, idx) => `
        <tr>
            <td>${idx+1}</td><td>${p.code || '-'}</td><td style="font-weight:bold;">${p.name}</td><td>${p.category}</td><td>${p.tiers[0]?.price || 0} ر.س</td><td>${p.stock}</td>
            <td><span class="status-badge ${p.isActive !== false ? 'status-active' : 'status-inactive'}">${p.isActive !== false ? 'نشط' : 'موقوف'}</span></td>
            <td><button class="btn-warning btn-small" onclick="editProduct(${p.id})">تعديل</button><button class="${p.isActive !== false ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleProduct(${p.id}, ${p.isActive})">${p.isActive !== false ? 'توقيف' : 'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteProduct(${p.id})">حذف</button></td>
        </tr>`).join(''); 
}
function editProduct(id) { 
    const p = products.find(x => x.id === id); clearProductForm(); 
    document.getElementById('edit-p-id').value = p.id; document.getElementById('pCode').value = p.code || ''; document.getElementById('pName').value = p.name; document.getElementById('pCategory').value = p.category; document.getElementById('pUnit').value = p.unit || ''; document.getElementById('pPrice').value = p.tiers[0]?.price || 0; document.getElementById('pStock').value = p.stock || 0; 
    if(p.images) p.images.forEach(url => { const div = document.createElement('div'); div.className = 'dynamic-row'; div.style.alignItems = 'center'; div.innerHTML = `<input type="file" accept="image/*" class="img-file" style="flex:1; padding:5px;" onchange="previewImage(this)"><img src="${url}" class="image-preview"><input type="hidden" class="img-base64" value="${url}"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`; document.getElementById('images-list').appendChild(div); });
    if(p.colors) p.colors.forEach(c => addColorRow(c.hex, c.extraPrice));
    document.getElementById('product-form-title').innerText = 'تعديل المنتج'; window.scrollTo(0,0); 
}
async function toggleProduct(id, currentStatus) { await supabaseClient.from('products').update({ "isActive": !currentStatus }).eq('id', id); await fetchAllData(); }
async function deleteProduct(id) { if(confirm('حذف المنتج؟')) { await supabaseClient.from('products').delete().eq('id', id); await fetchAllData(); } }

// ================= سحب من أونكس =================
function pullOnyxProduct() { alert("جاري الاتصال بنظام أونكس..."); setTimeout(() => { document.getElementById('pCode').value = "ONYX-P-1001"; document.getElementById('pName').value = "سجادة صلاة فاخرة (من أونكس)"; document.getElementById('pCategory').value = "مفارش وسجاد"; document.getElementById('pUnit').value = "حبة"; document.getElementById('pPrice').value = "150"; document.getElementById('pStock').value = "50"; }, 800); }
function pullOnyxMerchant() { alert("جاري الاتصال بنظام أونكس..."); setTimeout(() => { document.getElementById('mCode').value = "ONYX-C-2001"; document.getElementById('mName').value = "مؤسسة الهدى التجارية"; document.getElementById('mLimit').value = "50000"; document.getElementById('mCR').value = "1010999888"; document.getElementById('mPhone').value = "0555555555"; }, 800); }
function pullOnyxBank() { alert("جاري الاتصال بنظام أونكس..."); setTimeout(() => { document.getElementById('bCode').value = "ONYX-B-01"; document.getElementById('bBank').value = "مصرف الراجحي"; document.getElementById('bAccount').value = "كنز المدينة"; document.getElementById('bCurrency').value = "SAR"; document.getElementById('bIBAN').value = "SA4420000001234567891234"; }, 800); }
function pullOnyxDelivery() { alert("جاري الاتصال بنظام أونكس..."); setTimeout(() => { document.getElementById('dcCode').value = "ONYX-D-01"; document.getElementById('dcName').value = "أرامكس"; document.getElementById('dcFee').value = "25"; document.getElementById('dcTime').value = "2-3 أيام"; document.getElementById('dcContact').value = "920000000"; }, 800); }
function pullOnyxDriver() { alert("جاري الاتصال بنظام أونكس..."); setTimeout(() => { document.getElementById('driverCode').value = "ONYX-DR-01"; document.getElementById('driverName').value = "سعيد محمد"; document.getElementById('driverPhone').value = "0501112222"; }, 800); }

// ================= التجار =================
async function saveMerchant() {
    if(!validateInputs(['mCode', 'mName', 'mLimit', 'mCR', 'mPhone'])) return;
    const id = document.getElementById('edit-m-id').value;
    const obj = { code: document.getElementById('mCode').value, name: document.getElementById('mName').value, "credit_limit": Number(document.getElementById('mLimit').value), cr: document.getElementById('mCR').value, phone: document.getElementById('mPhone').value, "isActive": true };
    try {
        if (id) await supabaseClient.from('merchants').update(obj).eq('id', Number(id));
        else await supabaseClient.from('merchants').insert([obj]);
        ['mCode','mName','mLimit','mCR','mPhone'].forEach(i => document.getElementById(i).value = ''); 
        await fetchAllData(); alert('تم الحفظ!');
    } catch (e) { alert(e.message); }
}
function editMerchant(id) { const m = merchants.find(x => x.id === id); document.getElementById('edit-m-id').value = m.id; document.getElementById('mCode').value = m.code||''; document.getElementById('mName').value = m.name; document.getElementById('mLimit').value = m.credit_limit; document.getElementById('mCR').value = m.cr||''; document.getElementById('mPhone').value = m.phone||''; window.scrollTo(0,0); }
async function toggleMerchant(id, status) { await supabaseClient.from('merchants').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteMerchant(id) { if(confirm('حذف التاجر؟')) { await supabaseClient.from('merchants').delete().eq('id', id); await fetchAllData(); } }
function renderMerchants() { 
    document.getElementById('merchants-stats').innerText = `إجمالي التجار: ${merchants.length}`;
    document.getElementById('merchants-list').innerHTML = merchants.map((m, idx) => `
        <tr>
            <td>${idx+1}</td><td>${m.code||'-'}</td><td style="font-weight:bold;">${m.name}</td><td>${m.credit_limit} ر.س</td><td>${m.phone||'-'}</td>
            <td><span class="status-badge ${m.isActive ? 'status-active' : 'status-inactive'}">${m.isActive ? 'نشط' : 'موقوف'}</span></td>
            <td><button class="btn-warning btn-small" onclick="editMerchant(${m.id})">تعديل</button><button class="${m.isActive ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleMerchant(${m.id}, ${m.isActive})">${m.isActive ? 'توقيف' : 'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteMerchant(${m.id})">حذف</button></td>
        </tr>`).join(''); 
}

// ================= الشركة والبنوك والتوصيل =================
async function saveCompany() { 
    if(!validateInputs(['cName', 'cPhone'])) return;
    const obj = { name: document.getElementById('cName').value, logo_url: document.getElementById('cLogoUrl').value || company.logo_url, phone: document.getElementById('cPhone').value, whatsapp: document.getElementById('cWhatsApp').value, email: document.getElementById('cEmail').value, address: document.getElementById('cAddress').value }; 
    const { error } = await supabaseClient.from('company_settings').update(obj).eq('id', 1);
    if(!error) { alert('تم الحفظ!'); await fetchAllData(); } else { alert(error.message); }
}
function loadCompany() { 
    document.getElementById('cName').value = company.name || ''; if(company.logo_url) { document.getElementById('logoPreview').src = company.logo_url; document.getElementById('login-logo-img').src = company.logo_url; document.getElementById('main-logo-img').src = company.logo_url; }
    document.getElementById('cPhone').value = company.phone || ''; document.getElementById('cWhatsApp').value = company.whatsapp || ''; document.getElementById('cEmail').value = company.email || ''; document.getElementById('cAddress').value = company.address || ''; 
}

async function saveBank() { 
    if(!validateInputs(['bCode', 'bBank', 'bAccount', 'bCurrency', 'bIBAN'])) return;
    await supabaseClient.from('banks').insert([{ code: document.getElementById('bCode').value, bank: document.getElementById('bBank').value, acc: document.getElementById('bAccount').value, currency: document.getElementById('bCurrency').value, iban: document.getElementById('bIBAN').value, "isActive":true }]); 
    ['bCode','bBank','bAccount','bCurrency','bIBAN'].forEach(i => document.getElementById(i).value = '');
    await fetchAllData(); alert('تم الحفظ!');
}
async function toggleBank(id, status) { await supabaseClient.from('banks').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteBank(id) { await supabaseClient.from('banks').delete().eq('id', id); await fetchAllData(); }
function renderBanks() { 
    document.getElementById('banks-stats').innerText = `إجمالي الحسابات: ${banks.length}`;
    document.getElementById('banks-list').innerHTML = banks.map((b, idx) => `<tr><td>${idx+1}</td><td>${b.code||'-'}</td><td>${b.bank}</td><td>${b.acc}</td><td>${b.currency||'-'}</td><td>${b.iban}</td><td><span class="status-badge ${b.isActive?'status-active':'status-inactive'}">${b.isActive?'نشط':'موقوف'}</span></td><td><button class="${b.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleBank(${b.id}, ${b.isActive})">${b.isActive?'توقيف':'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteBank(${b.id})">حذف</button></td></tr>`).join(''); 
}

async function saveDeliveryCo() { 
    if(!validateInputs(['dcCode', 'dcName', 'dcFee', 'dcTime', 'dcContact'])) return;
    const id = document.getElementById('edit-dc-id').value;
    const obj = { code: document.getElementById('dcCode').value, name: document.getElementById('dcName').value, fee: document.getElementById('dcFee').value, time: document.getElementById('dcTime').value, contact_info: document.getElementById('dcContact').value, "isActive": true };
    if(id) await supabaseClient.from('delivery_cos').update(obj).eq('id', Number(id));
    else await supabaseClient.from('delivery_cos').insert([obj]);
    ['dcCode','dcName','dcFee','dcTime','dcContact'].forEach(i => document.getElementById(i).value = '');
    await fetchAllData(); alert('تم الحفظ!'); 
}
function editDeliveryCo(id) { const c = deliveryCos.find(x => x.id === id); document.getElementById('edit-dc-id').value = c.id; document.getElementById('dcCode').value = c.code||''; document.getElementById('dcName').value = c.name; document.getElementById('dcFee').value = c.fee; document.getElementById('dcTime').value = c.time; document.getElementById('dcContact').value = c.contact_info||''; window.scrollTo(0,0); }
async function toggleDeliveryCo(id, status) { await supabaseClient.from('delivery_cos').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteDeliveryCo(id) { if(confirm('حذف الشركة؟')){ await supabaseClient.from('delivery_cos').delete().eq('id', id); await fetchAllData(); } }

async function saveDriver() { 
    if(!validateInputs(['driverCode', 'driverName', 'driverPhone'])) return;
    const id = document.getElementById('edit-driver-id').value;
    const obj = { code: document.getElementById('driverCode').value, name: document.getElementById('driverName').value, phone: document.getElementById('driverPhone').value, "isActive": true };
    if(id) await supabaseClient.from('drivers').update(obj).eq('id', Number(id));
    else await supabaseClient.from('drivers').insert([obj]);
    ['driverCode','driverName','driverPhone'].forEach(i => document.getElementById(i).value = '');
    await fetchAllData(); alert('تم الحفظ!');
}
function editDriver(id) { const d = drivers.find(x => x.id === id); document.getElementById('edit-driver-id').value = d.id; document.getElementById('driverCode').value = d.code||''; document.getElementById('driverName').value = d.name; document.getElementById('driverPhone').value = d.phone; window.scrollTo(0,0); }
async function toggleDriver(id, status) { await supabaseClient.from('drivers').update({ "isActive": !status }).eq('id', id); await fetchAllData(); }
async function deleteDriver(id) { if(confirm('حذف المندوب؟')){ await supabaseClient.from('drivers').delete().eq('id', id); await fetchAllData(); } }

function renderDelivery() { 
    document.getElementById('delivery-stats').innerText = `شركات الشحن: ${deliveryCos.length} | المندوبين: ${drivers.length}`;
    let html = deliveryCos.map(c => `<tr><td>شركة</td><td>${c.code||'-'}</td><td style="font-weight:bold;">${c.name}</td><td>رسوم: ${c.fee} | مدة: ${c.time}</td><td>${c.contact_info||'-'}</td><td><span class="status-badge ${c.isActive?'status-active':'status-inactive'}">${c.isActive?'نشط':'موقوف'}</span></td><td><button class="btn-warning btn-small" onclick="editDeliveryCo(${c.id})">تعديل</button><button class="${c.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDeliveryCo(${c.id}, ${c.isActive})">${c.isActive?'توقيف':'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteDeliveryCo(${c.id})">حذف</button></td></tr>`).join('');
    html += drivers.map(d => `<tr><td>مندوب</td><td>${d.code||'-'}</td><td style="font-weight:bold;">${d.name}</td><td>-</td><td>${d.phone}</td><td><span class="status-badge ${d.isActive?'status-active':'status-inactive'}">${d.isActive?'نشط':'موقوف'}</span></td><td><button class="btn-warning btn-small" onclick="editDriver(${d.id})">تعديل</button><button class="${d.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDriver(${d.id}, ${d.isActive})">${d.isActive?'توقيف':'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteDriver(${d.id})">حذف</button></td></tr>`).join('');
    document.getElementById('delivery-list').innerHTML = html;
}

// ================= التقارير =================
function renderReports() {
    const totalSales = mockOrders.filter(o => o.status !== 'returned').reduce((s, o) => s + o.total, 0);
    document.getElementById('kpi-sales').innerText = totalSales.toLocaleString();
    document.getElementById('kpi-orders').innerText = mockOrders.length;
    document.getElementById('kpi-pending').innerText = mockOrders.filter(o => o.status === 'pending' || o.status === 'shipped').length;
    document.getElementById('kpi-returns').innerText = mockOrders.filter(o => o.status === 'returned').length;

    document.getElementById('kpi-products').innerText = products.length;
    document.getElementById('kpi-merchants').innerText = merchants.length;
    document.getElementById('kpi-banks').innerText = banks.length;
    document.getElementById('kpi-delivery').innerText = deliveryCos.length + drivers.length;
}

const statusMap = { pending: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التوصيل', returned: 'مرتجع' };

function openDetailReport(type) {
    const tbody = document.getElementById('detail-table-body');
    const thead = document.getElementById('detail-report-thead');
    const tfoot = document.getElementById('detail-report-tfoot');
    let title = ''; let html = ''; let footHtml = '';

    if(type === 'sales' || type === 'orders' || type === 'pending' || type === 'returns') {
        if(type === 'sales') { title = 'تقرير الفواتير والمبيعات'; var filtered = mockOrders.filter(o => o.status !== 'returned'); }
        else if(type === 'orders') { title = 'سجل جميع الطلبات'; var filtered = mockOrders; }
        else if(type === 'pending') { title = 'تقرير الطلبات قيد التوصيل'; var filtered = mockOrders.filter(o => o.status === 'pending' || o.status === 'shipped'); }
        else if(type === 'returns') { title = 'تقرير المرتجعات'; var filtered = mockOrders.filter(o => o.status === 'returned'); }

        thead.innerHTML = `<tr><th>م</th><th>الفاتورة</th><th>التاريخ</th><th>العميل</th><th>الكمية</th><th>المبلغ</th><th>الحالة</th></tr>`;
        html = filtered.map((o, i) => `<tr><td>${i+1}</td><td>${o.id}</td><td>${o.date}</td><td>${o.customer}</td><td>${o.items}</td><td>${o.total} ر.س</td><td>${statusMap[o.status]}</td></tr>`).join('');
        
        const sumTotal = filtered.reduce((s,o) => s + o.total, 0);
        const sumItems = filtered.reduce((s,o) => s + o.items, 0);
        footHtml = `<tr style="font-weight:bold; background:#E8DFC8;"><td colspan="4">الإجماليات</td><td>${sumItems}</td><td>${sumTotal.toLocaleString()} ر.س</td><td>-</td></tr>`;
    } 
    else if(type === 'products') {
        title = 'تقرير المنتجات والمخزون';
        thead.innerHTML = `<tr><th>م</th><th>الكود</th><th>الصنف</th><th>القسم</th><th>السعر</th><th>الكمية</th></tr>`;
        html = products.map((p, i) => `<tr><td>${i+1}</td><td>${p.code||'-'}</td><td>${p.name}</td><td>${p.category}</td><td>${p.tiers[0]?.price||0}</td><td>${p.stock}</td></tr>`).join('');
        footHtml = `<tr style="font-weight:bold; background:#E8DFC8;"><td colspan="4">الإجماليات</td><td>-</td><td>${products.reduce((s,p) => s + (p.stock||0), 0)}</td></tr>`;
    } else if(type === 'merchants') {
        title = 'تقرير التجار (الآجل)';
        thead.innerHTML = `<tr><th>م</th><th>الكود</th><th>التاجر</th><th>الحد الائتماني</th><th>الجوال</th></tr>`;
        html = merchants.map((m, i) => `<tr><td>${i+1}</td><td>${m.code||'-'}</td><td>${m.name}</td><td>${m.credit_limit}</td><td>${m.phone||'-'}</td></tr>`).join('');
        footHtml = `<tr style="font-weight:bold; background:#E8DFC8;"><td colspan="3">إجمالي الحدود الائتمانية</td><td>${merchants.reduce((s,m) => s + Number(m.credit_limit||0), 0)} ر.س</td><td>-</td></tr>`;
    } else if(type === 'banks') {
        title = 'تقرير الحسابات البنكية';
        thead.innerHTML = `<tr><th>م</th><th>الكود</th><th>البنك</th><th>صاحب الحساب</th><th>العملة</th><th>الآيبان</th></tr>`;
        html = banks.map((b, i) => `<tr><td>${i+1}</td><td>${b.code||'-'}</td><td>${b.bank}</td><td>${b.acc}</td><td>${b.currency||'-'}</td><td>${b.iban}</td></tr>`).join('');
    } else if(type === 'delivery') {
        title = 'تقرير شركات الشحن والمندوبين';
        thead.innerHTML = `<tr><th>م</th><th>النوع</th><th>الكود</th><th>الاسم</th><th>الجوال/التواصل</th></tr>`;
        html = deliveryCos.map((c, i) => `<tr><td>${i+1}</td><td>شركة</td><td>${c.code||'-'}</td><td>${c.name}</td><td>${c.contact_info||'-'}</td></tr>`).join('');
        html += drivers.map((d, i) => `<tr><td>${deliveryCos.length + i + 1}</td><td>مندوب</td><td>${d.code||'-'}</td><td>${d.name}</td><td>${d.phone}</td></tr>`).join('');
    }

    document.getElementById('detail-title-text').innerText = title;
    tbody.innerHTML = html;
    tfoot.innerHTML = footHtml;
    document.getElementById('detail-report-screen').classList.remove('hidden');
}

function closeDetailReport() { document.getElementById('detail-report-screen').classList.add('hidden'); }

function printTable(tableId) {
    let tableHTML = '';
    if (tableId === 'products') tableHTML = document.getElementById('products-table').outerHTML;
    else if (tableId === 'merchants') tableHTML = document.getElementById('merchants-table').outerHTML;
    else if (tableId === 'banks') tableHTML = document.getElementById('banks-table').outerHTML;
    else if (tableId === 'delivery') tableHTML = document.getElementById('delivery-table').outerHTML;
    else if (tableId === 'detail-report') tableHTML = document.getElementById('detail-report-table').outerHTML;

    const tempDiv = document.createElement('div'); tempDiv.innerHTML = tableHTML;
    const table = tempDiv.querySelector('table');
    if (tableId !== 'detail-report') {
        const ths = table.querySelectorAll('th'); if (ths.length > 0) ths[ths.length - 1].remove();
        table.querySelectorAll('tbody tr').forEach(tr => { const tds = tr.querySelectorAll('td'); if (tds.length > 0) tds[tds.length - 1].remove(); });
    }

    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>تصدير PDF</title><style>table { width:100%; border-collapse: collapse; font-family: Arial; } th, td { border: 1px solid #000; padding: 10px; text-align: right; } th { background-color: #eee; } tfoot { font-weight: bold; }</style></head><body><h2 style="text-align:center;">كنز المدينة</h2>');
    printWindow.document.write(table.outerHTML); printWindow.document.write('</body></html>'); printWindow.document.close(); printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
}

function saveAuthSettings() { 
    if(!validateInputs(['set-user', 'set-pass'])) return;
    authSettings.user = document.getElementById('set-user').value; 
    authSettings.pass = document.getElementById('set-pass').value; 
    localStorage.setItem('admin_auth_v2', JSON.stringify(authSettings)); 
    alert('تم حفظ بيانات الدخول بنجاح!'); 
}

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
