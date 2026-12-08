const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let productsData = [], ordersData = [], merchantsData = [], banksData = [], deliveryCosData = [], companyData = {};

// --- الدخول ---
function loginManual() { 
    if (document.getElementById('login-user').value.trim() === 'admin' && document.getElementById('login-pass').value === '123456') { 
        sessionStorage.setItem('isLoggedIn', 'true'); showDashboard(); 
    } else { document.getElementById('login-error').style.display = 'block'; } 
}
function showDashboard() { document.getElementById('login-screen').classList.add('hidden'); document.getElementById('main-dashboard').classList.remove('hidden'); fetchData(); }
function logout() { sessionStorage.removeItem('isLoggedIn'); location.reload(); }
function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.currentTarget.classList.add('active');
    ['products', 'reports', 'merchants', 'company', 'banks', 'delivery', 'payment'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

// --- جلب البيانات ---
async function fetchData() {
    const p = await supabaseClient.from('products').select('*').order('created_at', { ascending: false }); if(p.data) { productsData = p.data; renderProducts(); }
    const o = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false }); if(o.data) { ordersData = o.data; renderReports(); }
    const m = await supabaseClient.from('merchants').select('*'); if(m.data) { merchantsData = m.data; renderMerchants(); }
    const b = await supabaseClient.from('banks').select('*'); if(b.data) { banksData = b.data; renderBanks(); }
    const d = await supabaseClient.from('delivery_cos').select('*'); if(d.data) { deliveryCosData = d.data; renderDelivery(); }
    const c = await supabaseClient.from('company_settings').select('*').eq('id', 1).single(); if(c.data) { companyData = c.data; loadCompany(); }
}

// --- دوال ديناميكية للمنتجات ---
function addImageRow(url = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="url" placeholder="https://..." value="${url}" class="img-url" style="flex:1;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('images-list').appendChild(div); }
function addColorRow(name = '', hex = '#000000', price = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="اسم اللون" value="${name}" class="c-name" style="flex:1;"><input type="color" value="${hex}" class="c-hex" style="width:40px;"><input type="number" placeholder="سعر +" value="${price}" class="c-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('colors-list').appendChild(div); }
function addDynamicRow(containerId, nameClass, priceClass) { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="الاسم" class="${nameClass}" style="flex:1;"><input type="number" placeholder="سعر +" class="${priceClass}" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById(containerId).appendChild(div); }
function addAccessoryRow() { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="اسم الملحق" class="a-name" style="flex:1;"><input type="number" placeholder="السعر" class="a-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('accessories-list').appendChild(div); }
function addOfferRow() { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="العرض" class="o-title" style="flex:1;"><select class="o-type"><option value="percent">%</option><option value="fixed">مبلغ</option></select><input type="number" placeholder="القيمة" class="o-val" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('offers-list').appendChild(div); }

function getListData(containerId, nameClass, priceClass) { let arr = []; document.querySelectorAll(`#${containerId} .dynamic-row`).forEach(r => { const n = r.querySelector('.' + nameClass).value; const p = Number(r.querySelector('.' + priceClass).value) || 0; if(n) arr.push({ name: n, extraPrice: p }); }); return arr.length > 0 ? arr : null; }

// --- حفظ المنتج (مع كل الخيارات) ---
async function saveProduct() {
    const id = document.getElementById('edit-p-id').value;
    
    let images = []; document.querySelectorAll('#images-list .dynamic-row').forEach(r => { const u = r.querySelector('.img-url').value; if(u) images.push(u); });
    let colors = []; document.querySelectorAll('#colors-list .dynamic-row').forEach(r => { const n = r.querySelector('.c-name').value; const h = r.querySelector('.c-hex').value; const p = Number(r.querySelector('.c-price').value) || 0; if(n) colors.push({ name: n, hex: h, extraPrice: p }); });
    let accessories = []; document.querySelectorAll('#accessories-list .dynamic-row').forEach(r => { const n = r.querySelector('.a-name').value; const p = Number(r.querySelector('.a-price').value) || 0; if(n) accessories.push({ name: n, price: p }); });
    let offers = []; document.querySelectorAll('#offers-list .dynamic-row').forEach(r => { const t = r.querySelector('.o-title').value; const ty = r.querySelector('.o-type').value; const v = Number(r.querySelector('.o-val').value) || 0; if(t) offers.push({ title: t, type: ty, value: v }); });

    const obj = {
        name: document.getElementById('pName').value, code: document.getElementById('pCode').value,
        price: Number(document.getElementById('pPrice').value), stock: Number(document.getElementById('pStock').value),
        category: document.getElementById('pCategory').value, unit: document.getElementById('pUnit').value,
        desc: document.getElementById('pDesc').value,
        images: images, colors: colors.length > 0 ? colors : null,
        sizes: getListData('sizes-list', 's-name', 's-price'),
        thicknesses: getListData('thicknesses-list', 't-name', 't-price'),
        materials: getListData('materials-list', 'm-name', 'm-price'),
        accessories: accessories.length > 0 ? accessories : null,
        offers: offers.length > 0 ? offers : null,
        packaging: {
            piece: { dims: document.getElementById('pkgPieceDims').value, weight: document.getElementById('pkgPieceWeight').value },
            carton: { qty: Number(document.getElementById('pkgCartonQty').value), weight: document.getElementById('pkgCartonWeight').value }
        }
    };

    if(!obj.name || !obj.price) return alert('الاسم والسعر مطلوبان');
    
    if (id) await supabaseClient.from('products').update(obj).eq('id', id);
    else await supabaseClient.from('products').insert([obj]);
    
    clearForm(['pName','pCode','pPrice','pStock','pCategory','pUnit','pDesc','pkgPieceDims','pkgPieceWeight','pkgCartonQty','pkgCartonWeight','edit-p-id']); 
    ['images-list','colors-list','sizes-list','thicknesses-list','materials-list','accessories-list','offers-list'].forEach(id => document.getElementById(id).innerHTML = '');
    fetchData();
    alert('تم حفظ المنتج بنجاح!');
}

function editProduct(id) {
    const p = productsData.find(x => x.id === id);
    document.getElementById('edit-p-id').value = p.id; document.getElementById('pName').value = p.name;
    document.getElementById('pCode').value = p.code || ''; document.getElementById('pPrice').value = p.price;
    document.getElementById('pStock').value = p.stock; document.getElementById('pCategory').value = p.category;
    document.getElementById('pUnit').value = p.unit || ''; document.getElementById('pDesc').value = p.desc || '';
    
    ['images-list','colors-list','sizes-list','thicknesses-list','materials-list','accessories-list','offers-list'].forEach(id => document.getElementById(id).innerHTML = '');
    
    if(p.images) p.images.forEach(u => addImageRow(u));
    if(p.colors) p.colors.forEach(c => addColorRow(c.name, c.hex, c.extraPrice));
    if(p.sizes) p.sizes.forEach(s => { const d = document.createElement('div'); d.className = 'dynamic-row'; d.innerHTML = `<input type="text" value="${s.name}" class="s-name" style="flex:1;"><input type="number" value="${s.extraPrice}" class="s-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('sizes-list').appendChild(d); });
    if(p.thicknesses) p.thicknesses.forEach(t => { const d = document.createElement('div'); d.className = 'dynamic-row'; d.innerHTML = `<input type="text" value="${t.name}" class="t-name" style="flex:1;"><input type="number" value="${t.extraPrice}" class="t-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('thicknesses-list').appendChild(d); });
    if(p.materials) p.materials.forEach(m => { const d = document.createElement('div'); d.className = 'dynamic-row'; d.innerHTML = `<input type="text" value="${m.name}" class="m-name" style="flex:1;"><input type="number" value="${m.extraPrice}" class="m-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('materials-list').appendChild(d); });
    if(p.accessories) p.accessories.forEach(a => { const d = document.createElement('div'); d.className = 'dynamic-row'; d.innerHTML = `<input type="text" value="${a.name}" class="a-name" style="flex:1;"><input type="number" value="${a.price}" class="a-price" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('accessories-list').appendChild(d); });
    if(p.offers) p.offers.forEach(o => { const d = document.createElement('div'); d.className = 'dynamic-row'; d.innerHTML = `<input type="text" value="${o.title}" class="o-title" style="flex:1;"><select class="o-type"><option value="percent" ${o.type==='percent'?'selected':''}>%</option><option value="fixed" ${o.type==='fixed'?'selected':''}>مبلغ</option></select><input type="number" value="${o.value}" class="o-val" style="width:70px;"><button type="button" class="btn-danger" onclick="this.parentElement.remove()">X</button>`; document.getElementById('offers-list').appendChild(d); });

    if(p.packaging) { document.getElementById('pkgPieceDims').value=p.packaging.piece.dims||''; document.getElementById('pkgPieceWeight').value=p.packaging.piece.weight||''; document.getElementById('pkgCartonQty').value=p.packaging.carton.qty||''; document.getElementById('pkgCartonWeight').value=p.packaging.carton.weight||''; }
    
    document.getElementById('product-form-title').innerText = 'تعديل المنتج'; window.scrollTo(0,0);
}

async function deleteProduct(id) { if(confirm('حذف المنتج؟')) { await supabaseClient.from('products').delete().eq('id', id); fetchData(); } }
function renderProducts() { document.getElementById('products-list').innerHTML = productsData.map((p,i) => `<tr><td>${i+1}</td><td>${p.code||'-'}</td><td>${p.name}</td><td>${p.price} ر.س</td><td>${p.stock}</td><td><button class="btn-warning btn-small" onclick="editProduct('${p.id}')">تعديل</button><button class="btn-danger btn-small" onclick="deleteProduct('${p.id}')">حذف</button></td></tr>`).join(''); }

// --- باقي الدوال (التقارير، التجار، إلخ) ---
function renderReports() {
    let s=0,o=ordersData.length,p=0,pa=0; ordersData.forEach(x=>{ if(x.status==='paid'){s+=Number(x.total_amount);pa++;}else if(x.status==='pending')p++; });
    document.getElementById('kpi-sales').innerText = s.toLocaleString()+' ر.س'; document.getElementById('kpi-orders').innerText = o; document.getElementById('kpi-pending').innerText = p; document.getElementById('kpi-paid').innerText = pa;
    document.getElementById('orders-table-body').innerHTML = ordersData.map((x,i)=>`<tr><td>${i+1}</td><td>${x.id.substring(0,8)}...</td><td>${x.customer_name}</td><td>${x.total_amount} ر.س</td><td>${x.status==='paid'?'<span style="color:green;font-weight:bold;">مدفوع</span>':'<span style="color:orange;font-weight:bold;">قيد الانتظار</span>'}</td><td>${new Date(x.created_at).toLocaleDateString('ar-SA')}</td></tr>`).join('');
}
async function savePaymentSettings() { const k = document.getElementById('pay-pub-key').value; if(!k) return alert('أدخل المفتاح'); await supabaseClient.from('payment_settings').update({publishable_key:k}).eq('id',1); alert('تم الحفظ!'); document.getElementById('pay-pub-key').value=''; }
function clearForm(ids) { ids.forEach(id => document.getElementById(id).value = ''); }
window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
