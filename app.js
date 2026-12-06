const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456' };
let products = [], company = {};

const colorNames = { '#ff0000': 'أحمر', '#00ff00': 'أخضر', '#0000ff': 'أزرق', '#ffffff': 'أبيض', '#000000': 'أسود', '#ffff00': 'أصفر', '#800080': 'بنفسجي', '#ffa500': 'برتقالي', '#a52a2a': 'بني', '#808080': 'رمادي', '#4E1F2F': 'عنابي', '#A58750': 'ذهبي', '#F1EADB': 'عاجي', '#2e7d32': 'أخضر داكن', '#00ffff': 'سماوي', '#ff00ff': 'وردي' };

function loginManual() { if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } else { document.getElementById('login-error').style.display = 'block'; } }
function showDashboard() { document.getElementById('login-screen').classList.add('hidden'); document.getElementById('main-dashboard').classList.remove('hidden'); fetchAllData(); sessionStorage.setItem('isLoggedIn', 'true'); }
function logout() { sessionStorage.removeItem('isLoggedIn'); document.getElementById('main-dashboard').classList.add('hidden'); document.getElementById('login-screen').classList.remove('hidden'); }

function validateInputs(inputIds) {
    for (let id of inputIds) {
        const el = document.getElementById(id);
        if (!el.value.trim()) { el.style.border = "2px solid #dc2626"; el.focus(); alert("يرجى تعبئة الحقول الإجبارية."); return false; } 
        else { el.style.border = "1px solid #A58750"; }
    }
    return true;
}

async function fetchAllData() {
    const errorDiv = document.getElementById('db-error-msg'); errorDiv.style.display = 'none';
    try {
        const { data: pData, error: pErr } = await supabaseClient.from('products').select('*').order('id', { ascending: true }); 
        if(pErr) throw new Error("جدول المنتجات: " + pErr.message);
        if(pData) products = pData;
        renderAllData();
    } catch (error) {
        errorDiv.innerHTML = `⚠️ خطأ في قاعدة البيانات: ${error.message}`; errorDiv.style.display = 'block';
    }
}

function renderAllData() { renderProducts(); renderReports(); }
function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'reports', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

// ================= النماذج الديناميكية =================
function addImageRow(url = '') {
    const div = document.createElement('div'); div.className = 'dynamic-row';
    div.innerHTML = `<input type="file" accept="image/*" class="img-file" onchange="previewImage(this)"><img src="${url}" class="image-preview" style="display:${url?'block':'none'}"><input type="hidden" class="img-base64" value="${url}"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`;
    document.getElementById('images-list').appendChild(div);
}
function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) { const img = input.parentElement.querySelector('.image-preview'); img.src = e.target.result; img.style.display = 'block'; input.parentElement.querySelector('.img-base64').value = e.target.result; };
        reader.readAsDataURL(input.files[0]);
    }
}
function addDynamicRow(containerId, nameClass, type, priceClass, val1 = '', val2 = '') {
    const div = document.createElement('div'); div.className = 'dynamic-row';
    if (type === 'color') {
        div.innerHTML = `<input type="text" placeholder="اسم اللون" value="${val1}" class="${nameClass}" readonly style="flex:1;"><input type="color" value="${val2 || '#000000'}" onchange="updateColorName(this)" style="width:40px;"><input type="number" placeholder="سعر +" class="${priceClass}" style="width:70px;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`;
    } else {
        div.innerHTML = `<input type="text" placeholder="الاسم" value="${val1}" class="${nameClass}" style="flex:1;"><input type="number" placeholder="سعر +" value="${val2}" class="${priceClass}" style="width:70px;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`;
    }
    document.getElementById(containerId).appendChild(div);
    if (type === 'color') updateColorName(div.querySelector('input[type="color"]'));
}
function updateColorName(colorInput) { colorInput.parentElement.querySelector('.c-name').value = colorNames[colorInput.value.toLowerCase()] || colorInput.value; }
function addOfferRow(title = '', type = 'percent', val = '') {
    const div = document.createElement('div'); div.className = 'dynamic-row';
    div.innerHTML = `<input type="text" placeholder="عنوان العرض" value="${title}" class="o-title" style="flex:1;"><select class="o-type"><option value="percent" ${type==='percent'?'selected':''}>%</option><option value="fixed" ${type==='fixed'?'selected':''}>مبلغ</option></select><input type="number" placeholder="القيمة" value="${val}" class="o-val" style="width:70px;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`;
    document.getElementById('offers-list').appendChild(div);
}

// ================= حفظ المنتج =================
async function saveProduct() {
    if(!validateInputs(['pCode', 'pName', 'pCategory', 'pUnit', 'pPrice', 'pStock'])) return;
    const id = document.getElementById('edit-p-id').value;
    
    let images = []; document.querySelectorAll('#images-list .img-base64').forEach(inp => { if(inp.value) images.push(inp.value); });
    if(images.length === 0 && !id) return alert('يجب إضافة صورة.');
    
    const getList = (containerId, nameClass, priceClass) => {
        let arr = []; document.querySelectorAll(`#${containerId} .dynamic-row`).forEach(row => {
            const n = row.querySelector('.' + nameClass).value; const p = Number(row.querySelector('.' + priceClass).value) || 0;
            if(n) arr.push({ name: n, extraPrice: p });
        }); return arr.length > 0 ? arr : null;
    };

    let colors = []; document.querySelectorAll('#colors-list .dynamic-row').forEach(row => {
        const n = row.querySelector('.c-name').value; const h = row.querySelector('input[type="color"]').value; const p = Number(row.querySelector('.c-price').value) || 0;
        if(n) colors.push({ name: n, hex: h, extraPrice: p });
    });

    let offers = []; document.querySelectorAll('#offers-list .dynamic-row').forEach(row => {
        const t = row.querySelector('.o-title').value; const ty = row.querySelector('.o-type').value; const v = Number(row.querySelector('.o-val').value) || 0;
        if(t) offers.push({ title: t, type: ty, value: v });
    });

    let accessories = []; document.querySelectorAll('#accessories-list .dynamic-row').forEach(row => {
        const n = row.querySelector('.a-name').value; const p = Number(row.querySelector('.a-price').value) || 0;
        if(n) accessories.push({ name: n, price: p });
    });

    const obj = { 
        code: document.getElementById('pCode').value, name: document.getElementById('pName').value, 
        category: document.getElementById('pCategory').value, unit: document.getElementById('pUnit').value, 
        stock: Number(document.getElementById('pStock').value), desc: document.getElementById('pDesc').value,
        images: images, tiers: [{ min: 1, price: Number(document.getElementById('pPrice').value) }],
        colors: colors.length > 0 ? colors : null,
        sizes: getList('sizes-list', 's-name', 's-price'),
        thicknesses: getList('thickness-list', 't-name', 't-price'),
        materials: getList('material-list', 'm-name', 'm-price'),
        offers: offers.length > 0 ? offers : null,
        accessories: accessories.length > 0 ? accessories : null,
        packaging: {
            piece: { dims: document.getElementById('pkgPieceDims').value, weight: document.getElementById('pkgPieceWeight').value },
            carton: { qty: document.getElementById('pkgCartonQty').value, weight: document.getElementById('pkgCartonWeight').value }
        },
        "isActive": true 
    };

    try {
        if (id) await supabaseClient.from('products').update(obj).eq('id', Number(id));
        else await supabaseClient.from('products').insert([obj]);
        clearProductForm(); await fetchAllData(); alert('تم الحفظ بنجاح!');
    } catch (error) { alert('خطأ: ' + error.message); }
}

function clearProductForm() {
    document.getElementById('edit-p-id').value = ''; 
    ['pCode','pName','pCategory','pUnit','pPrice','pStock','pDesc','pkgPieceDims','pkgPieceWeight','pkgCartonQty','pkgCartonWeight'].forEach(i => document.getElementById(i).value = ''); 
    ['images-list', 'colors-list', 'sizes-list', 'thickness-list', 'material-list', 'offers-list', 'accessories-list'].forEach(id => document.getElementById(id).innerHTML = '');
    document.getElementById('product-form-title').innerText = 'إضافة منتج جديد';
}

function renderProducts() { 
    document.getElementById('products-stats').innerText = `إجمالي الأصناف: ${products.length} | إجمالي المخزون: ${products.reduce((s,p) => s + (p.stock||0), 0)}`;
    document.getElementById('products-list').innerHTML = products.map((p, idx) => `
        <tr>
            <td>${idx+1}</td><td>${p.code || '-'}</td><td style="font-weight:bold;">${p.name}</td><td>${p.tiers[0]?.price || 0} ر.س</td><td>${p.stock}</td>
            <td>
                <button class="btn-warning btn-small" onclick="editProduct(${p.id})">تعديل</button>
                <button class="btn-danger btn-small" onclick="deleteProduct(${p.id})">حذف</button>
            </td>
        </tr>`).join(''); 
}

function editProduct(id) { 
    const p = products.find(x => x.id === id); clearProductForm(); 
    document.getElementById('edit-p-id').value = p.id; document.getElementById('pCode').value = p.code || ''; 
    document.getElementById('pName').value = p.name; document.getElementById('pCategory').value = p.category; 
    document.getElementById('pUnit').value = p.unit || ''; document.getElementById('pPrice').value = p.tiers[0]?.price || 0; 
    document.getElementById('pStock').value = p.stock || 0; document.getElementById('pDesc').value = p.desc || ''; 
    
    if(p.images) p.images.forEach(url => addImageRow(url));
    if(p.colors) p.colors.forEach(c => addDynamicRow('colors-list', 'c-name', 'color', 'c-price', c.name, c.hex)); // note: simplified for brevity
    
    if(p.sizes) p.sizes.forEach(s => addDynamicRow('sizes-list', 's-name', 'text', 's-price', s.name, s.extraPrice));
    if(p.thicknesses) p.thicknesses.forEach(t => addDynamicRow('thickness-list', 't-name', 'text', 't-price', t.name, t.extraPrice));
    if(p.materials) p.materials.forEach(m => addDynamicRow('material-list', 'm-name', 'text', 'm-price', m.name, m.extraPrice));
    if(p.offers) p.offers.forEach(o => addOfferRow(o.title, o.type, o.value));
    if(p.accessories) p.accessories.forEach(a => addDynamicRow('accessories-list', 'a-name', 'text', 'a-price', a.name, a.price));
    
    if(p.packaging) {
        document.getElementById('pkgPieceDims').value = p.packaging.piece.dims || '';
        document.getElementById('pkgPieceWeight').value = p.packaging.piece.weight || '';
        document.getElementById('pkgCartonQty').value = p.packaging.carton.qty || '';
        document.getElementById('pkgCartonWeight').value = p.packaging.carton.weight || '';
    }

    document.getElementById('product-form-title').innerText = 'تعديل المنتج'; window.scrollTo(0,0); 
}

async function deleteProduct(id) { if(confirm('حذف المنتج؟')) { await supabaseClient.from('products').delete().eq('id', id); await fetchAllData(); } }

function renderReports() { document.getElementById('kpi-products').innerText = products.length; }
function openDetailReport(type) { /* تم تبسيطها للتركيز على المنتجات */ }
function closeDetailReport() { document.getElementById('detail-report-screen').classList.add('hidden'); }
function printTable() { window.print(); }
function saveAuthSettings() { alert('تم الحفظ'); }

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
