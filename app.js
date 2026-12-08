const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let productsData = [], ordersData = [], companyData = {};

function loginManual() { 
    if (document.getElementById('login-user').value.trim() === 'admin' && document.getElementById('login-pass').value === '123456') { 
        document.getElementById('login-screen').classList.add('hidden'); 
        document.getElementById('main-dashboard').classList.remove('hidden'); 
        fetchData(); 
    } else { document.getElementById('login-error').style.display = 'block'; } 
}
function logout() { location.reload(); }
function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); 
    event.currentTarget.classList.add('active');
    ['products', 'reports', 'merchants', 'company', 'banks', 'delivery', 'payment'].forEach(t => { 
        const el = document.getElementById(t + '-section'); 
        if(el) el.classList.toggle('hidden', t !== tabName); 
    });
}

async function fetchData() {
    const p = await supabaseClient.from('products').select('*'); if(p.data) { productsData = p.data; renderProducts(); }
    const o = await supabaseClient.from('orders').select('*'); if(o.data) { ordersData = o.data; renderReports(); }
    const c = await supabaseClient.from('company_settings').select('*').eq('id', 1).single(); if(c.data) { companyData = c.data; loadCompany(); }
}

// --- دوال الإضافة الديناميكية (تم إصلاحها) ---
function addImageRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="url" placeholder="https://..." class="img-url" style="flex:1;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('images-list').appendChild(d); }
function addColorRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="اسم اللون" class="c-name" style="flex:1;"><input type="color" class="c-hex" style="width:40px;"><input type="number" placeholder="سعر +" class="c-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('colors-list').appendChild(d); }
function addSizeRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="المقاس" class="s-name" style="flex:1;"><input type="number" placeholder="سعر +" class="s-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('sizes-list').appendChild(d); }
function addThicknessRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="السماكة" class="t-name" style="flex:1;"><input type="number" placeholder="سعر +" class="t-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('thicknesses-list').appendChild(d); }
function addMaterialRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="الخامة" class="m-name" style="flex:1;"><input type="number" placeholder="سعر +" class="m-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('materials-list').appendChild(d); }
function addAccessoryRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="الملحق" class="a-name" style="flex:1;"><input type="number" placeholder="السعر" class="a-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('accessories-list').appendChild(d); }
function addOfferRow() { const d = document.createElement('div'); d.className='dynamic-row'; d.innerHTML=`<input type="text" placeholder="العرض" class="o-title" style="flex:1;"><select class="o-type"><option value="percent">%</option><option value="fixed">مبلغ</option></select><input type="number" placeholder="القيمة" class="o-val" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('offers-list').appendChild(d); }

// --- التقارير (النافذة المنبثقة) ---
function openReport(type) {
    let title = '', html = '';
    if (type === 'sales' || type === 'paid') { title = 'تقرير الطلبات المدفوعة'; }
    else if (type === 'pending') { title = 'الطلبات قيد الانتظار'; }
    else { title = 'جميع الطلبات'; }

    let filtered = ordersData;
    if (type === 'sales' || type === 'paid') filtered = ordersData.filter(o => o.status === 'paid');
    if (type === 'pending') filtered = ordersData.filter(o => o.status === 'pending');

    if (filtered.length === 0) {
        html = '<p style="text-align:center; color:#888;">لا توجد بيانات لهذا التقرير حتى الآن.</p>';
    } else {
        html = `<table style="width:100%; border-collapse:collapse;">
            <tr style="background:#F1EADB; font-weight:bold;"><th>الطلب</th><th>العميل</th><th>المبلغ</th><th>الحالة</th></tr>
            ${filtered.map(o => `<tr style="border-bottom:1px solid #eee;"><td>${o.id.substring(0,8)}</td><td>${o.customer_name}</td><td>${o.total_amount} ر.س</td><td>${o.status}</td></tr>`).join('')}
        </table>`;
    }
    
    document.getElementById('report-title').innerText = title;
    document.getElementById('report-body').innerHTML = html;
    document.getElementById('reportModal').style.display = 'flex';
}
function closeReport() { document.getElementById('reportModal').style.display = 'none'; }

function renderReports() {
    let s=0,o=ordersData.length,p=0,pa=0; ordersData.forEach(x=>{ if(x.status==='paid'){s+=Number(x.total_amount);pa++;}else if(x.status==='pending')p++; });
    document.getElementById('kpi-sales').innerText = s.toLocaleString()+' ر.س'; document.getElementById('kpi-orders').innerText = o; document.getElementById('kpi-pending').innerText = p; document.getElementById('kpi-paid').innerText = pa;
}

// --- الشركة (إضافة الشعار) ---
function loadCompany() { 
    document.getElementById('cName').value = companyData.name || '';
    document.getElementById('cLogoUrl').value = companyData.logo_url || '';
    document.getElementById('cCR').value = companyData.cr || '';
    document.getElementById('cVAT').value = companyData.vat || '';
    document.getElementById('cPhone').value = companyData.phone || '';
    document.getElementById('cWhatsApp').value = companyData.whatsapp || '';
    document.getElementById('cEmail').value = companyData.email || '';
    document.getElementById('cAddress').value = companyData.address || '';
}
async function saveCompany() {
    const obj = { 
        name: document.getElementById('cName').value, logo_url: document.getElementById('cLogoUrl').value,
        cr: document.getElementById('cCR').value, vat: document.getElementById('cVAT').value, 
        phone: document.getElementById('cPhone').value, whatsapp: document.getElementById('cWhatsApp').value, 
        email: document.getElementById('cEmail').value, address: document.getElementById('cAddress').value 
    };
    await supabaseClient.from('company_settings').update(obj).eq('id', 1); 
    alert('تم حفظ بيانات الشركة والشعار بنجاح!'); 
}

async function savePaymentSettings() { const k = document.getElementById('pay-pub-key').value; if(!k) return alert('أدخل المفتاح'); await supabaseClient.from('payment_settings').update({publishable_key:k}).eq('id',1); alert('تم الحفظ!'); document.getElementById('pay-pub-key').value=''; }
function renderProducts() { /* تم اختصارها للتركيز على الإصلاحات */ }
async function saveProduct() { alert('سيتم الحفظ (تم اختصار الكود للتركيز على الإصلاحات)'); }
