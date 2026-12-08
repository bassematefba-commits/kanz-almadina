const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = { user: 'admin', pass: '123456' };
let productsData = [], merchantsData = [], banksData = [], deliveryCosData = [], ordersData = [], companyData = {};

function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { 
        sessionStorage.setItem('isLoggedIn', 'true'); showDashboard(); 
    } else { document.getElementById('login-error').style.display = 'block'; } 
}
function showDashboard() { 
    document.getElementById('login-screen').classList.add('hidden'); 
    document.getElementById('main-dashboard').classList.remove('hidden'); 
    fetchData(); 
}
function logout() { 
    sessionStorage.removeItem('isLoggedIn'); 
    document.getElementById('main-dashboard').classList.add('hidden'); 
    document.getElementById('login-screen').classList.remove('hidden'); 
}

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); 
    event.currentTarget.classList.add('active');
    ['products', 'reports', 'merchants', 'company', 'banks', 'delivery', 'payment'].forEach(t => { 
        const el = document.getElementById(t + '-section'); 
        if(el) el.classList.toggle('hidden', t !== tabName); 
    });
}

async function fetchData() {
    const p = await supabaseClient.from('products').select('*').order('created_at', { ascending: false }); if(p.data) { productsData = p.data; renderProducts(); }
    const o = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false }); if(o.data) { ordersData = o.data; renderReports(); }
    const m = await supabaseClient.from('merchants').select('*'); if(m.data) { merchantsData = m.data; renderMerchants(); }
    const b = await supabaseClient.from('banks').select('*'); if(b.data) { banksData = b.data; renderBanks(); }
    const d = await supabaseClient.from('delivery_cos').select('*'); if(d.data) { deliveryCosData = d.data; renderDelivery(); }
    const c = await supabaseClient.from('company_settings').select('*').eq('id', 1).single(); if(c.data) { companyData = c.data; loadCompany(); }
}

// --- المنتجات ---
async function saveProduct() {
    const id = document.getElementById('edit-p-id').value;
    const name = document.getElementById('pName').value;
    const code = document.getElementById('pCode').value;
    const price = Number(document.getElementById('pPrice').value);
    const stock = Number(document.getElementById('pStock').value);
    const category = document.getElementById('pCategory').value;
    const image = document.getElementById('pImage').value;

    if(!name || !price) return alert('الاسم والسعر مطلوبان');
    const obj = { name, code, price, stock, category, images: image ? [image] : [] };

    if (id) await supabaseClient.from('products').update(obj).eq('id', id);
    else await supabaseClient.from('products').insert([obj]);
    
    clearForm(['pName','pCode','pPrice','pStock','pCategory','pImage','edit-p-id']); fetchData();
}
function editProduct(id) {
    const p = productsData.find(x => x.id === id);
    document.getElementById('edit-p-id').value = p.id; document.getElementById('pName').value = p.name;
    document.getElementById('pCode').value = p.code || ''; document.getElementById('pPrice').value = p.price;
    document.getElementById('pStock').value = p.stock; document.getElementById('pCategory').value = p.category;
    document.getElementById('pImage').value = p.images && p.images.length > 0 ? p.images[0] : '';
    window.scrollTo(0,0);
}
async function deleteProduct(id) { if(confirm('حذف المنتج؟')) { await supabaseClient.from('products').delete().eq('id', id); fetchData(); } }
function renderProducts() {
    document.getElementById('products-list').innerHTML = productsData.map((p, i) => `<tr><td>${i+1}</td><td>${p.code||'-'}</td><td>${p.name}</td><td>${p.price} ر.س</td><td>${p.stock}</td><td><button class="btn-warning btn-small" onclick="editProduct('${p.id}')">تعديل</button><button class="btn-danger btn-small" onclick="deleteProduct('${p.id}')">حذف</button></td></tr>`).join('');
}

// --- التقارير ---
function renderReports() {
    let sales = 0, orders = ordersData.length, pending = 0, paid = 0;
    ordersData.forEach(o => { if(o.status === 'paid') { sales += Number(o.total_amount); paid++; } else if(o.status === 'pending') pending++; });
    document.getElementById('kpi-sales').innerText = sales.toLocaleString() + ' ر.س';
    document.getElementById('kpi-orders').innerText = orders;
    document.getElementById('kpi-pending').innerText = pending;
    document.getElementById('kpi-paid').innerText = paid;
    document.getElementById('orders-table-body').innerHTML = ordersData.map((o,i) => `<tr><td>${i+1}</td><td>${o.id.substring(0,8)}...</td><td>${o.customer_name}</td><td>${o.total_amount} ر.س</td><td>${o.status==='paid'?'<span style="color:green;font-weight:bold;">مدفوع</span>':'<span style="color:orange;font-weight:bold;">قيد الانتظار</span>'}</td><td>${new Date(o.created_at).toLocaleDateString('ar-SA')}</td></tr>`).join('');
}

// --- التجار ---
async function saveMerchant() {
    const id = document.getElementById('edit-m-id').value;
    const name = document.getElementById('mName').value;
    const limit = Number(document.getElementById('mLimit').value);
    const cr = document.getElementById('mCR').value;
    const phone = document.getElementById('mPhone').value;
    if(!name || !limit) return alert('الاسم والحد مطلوبان');
    const obj = { name, credit_limit: limit, cr, phone };
    if (id) await supabaseClient.from('merchants').update(obj).eq('id', id);
    else await supabaseClient.from('merchants').insert([obj]);
    clearForm(['mName','mLimit','mCR','mPhone','edit-m-id']); fetchData();
}
function editMerchant(id) { const m = merchantsData.find(x=>x.id===id); document.getElementById('edit-m-id').value=m.id; document.getElementById('mName').value=m.name; document.getElementById('mLimit').value=m.credit_limit; document.getElementById('mCR').value=m.cr||''; document.getElementById('mPhone').value=m.phone||''; window.scrollTo(0,0); }
async function deleteMerchant(id) { if(confirm('حذف التاجر؟')) { await supabaseClient.from('merchants').delete().eq('id', id); fetchData(); } }
function renderMerchants() { document.getElementById('merchants-list').innerHTML = merchantsData.map((m,i) => `<tr><td>${i+1}</td><td>${m.name}</td><td>${m.credit_limit} ر.س</td><td>${m.phone||'-'}</td><td>${m.isActive?'نشط':'موقوف'}</td><td><button class="btn-warning btn-small" onclick="editMerchant('${m.id}')">تعديل</button><button class="btn-danger btn-small" onclick="deleteMerchant('${m.id}')">حذف</button></td></tr>`).join(''); }

// --- الشركة ---
async function saveCompany() {
    const obj = { name: document.getElementById('cName').value, cr: document.getElementById('cCR').value, vat: document.getElementById('cVAT').value, phone: document.getElementById('cPhone').value, whatsapp: document.getElementById('cWhatsApp').value, email: document.getElementById('cEmail').value, address: document.getElementById('cAddress').value };
    await supabaseClient.from('company_settings').update(obj).eq('id', 1); alert('تم الحفظ'); fetchData();
}
function loadCompany() { document.getElementById('cName').value=companyData.name||''; document.getElementById('cCR').value=companyData.cr||''; document.getElementById('cVAT').value=companyData.vat||''; document.getElementById('cPhone').value=companyData.phone||''; document.getElementById('cWhatsApp').value=companyData.whatsapp||''; document.getElementById('cEmail').value=companyData.email||''; document.getElementById('cAddress').value=companyData.address||''; }

// --- البنوك ---
async function saveBank() {
    const id = document.getElementById('edit-b-id').value;
    const obj = { bank: document.getElementById('bBank').value, acc: document.getElementById('bAcc').value, currency: document.getElementById('bCurrency').value, iban: document.getElementById('bIban').value };
    if (id) await supabaseClient.from('banks').update(obj).eq('id', id);
    else await supabaseClient.from('banks').insert([obj]);
    clearForm(['bBank','bAcc','bCurrency','bIban','edit-b-id']); fetchData();
}
function renderBanks() { document.getElementById('banks-list').innerHTML = banksData.map((b,i) => `<tr><td>${i+1}</td><td>${b.bank}</td><td>${b.acc}</td><td>${b.currency}</td><td>${b.iban}</td><td><button class="btn-danger btn-small" onclick="supabaseClient.from('banks').delete().eq('id','${b.id}').then(()=>fetchData())">حذف</button></td></tr>`).join(''); }

// --- التوصيل ---
async function saveDeliveryCo() {
    const id = document.getElementById('edit-dc-id').value;
    const obj = { name: document.getElementById('dcName').value, fee: Number(document.getElementById('dcFee').value), time: document.getElementById('dcTime').value, contact_info: document.getElementById('dcContact').value };
    if (id) await supabaseClient.from('delivery_cos').update(obj).eq('id', id);
    else await supabaseClient.from('delivery_cos').insert([obj]);
    clearForm(['dcName','dcFee','dcTime','dcContact','edit-dc-id']); fetchData();
}
function renderDelivery() { document.getElementById('delivery-list').innerHTML = deliveryCosData.map((d,i) => `<tr><td>${i+1}</td><td>${d.name}</td><td>${d.fee} ر.س</td><td>${d.time}</td><td>${d.isActive?'نشط':'موقوف'}</td><td><button class="btn-danger btn-small" onclick="supabaseClient.from('delivery_cos').delete().eq('id','${d.id}').then(()=>fetchData())">حذف</button></td></tr>`).join(''); }

// --- إعدادات الدفع ---
async function savePaymentSettings() {
    const pubKey = document.getElementById('pay-pub-key').value;
    if(!pubKey) return alert('أدخل المفتاح العام');
    await supabaseClient.from('payment_settings').update({ publishable_key: pubKey }).eq('id', 1);
    alert('تم حفظ المفتاح بنجاح! سيتم تفريغ الحقل لحماية المفتاح.');
    document.getElementById('pay-pub-key').value = ''; // تفريغ الحقل فوراً
}

function clearForm(ids) { ids.forEach(id => document.getElementById(id).value = ''); }
window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
