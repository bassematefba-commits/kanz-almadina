let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456', biometricEnabled: false };
let company = JSON.parse(localStorage.getItem('admin_company')) || { 
    name: 'كنز المدينة', logoUrl: 'Logo.jpeg', phone: '0148290006', whatsapp: '0535330978', 
    email: 'info@kanzalmadina.com', address: 'المدينة المنورة - المنطقة المركزية' 
};

function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } 
    else { document.getElementById('login-error').style.display = 'block'; } 
}

// محاكاة تسجيل الدخول بالبصمة
function loginBiometric() { 
    const bioText = document.getElementById('login-bio-text');
    if (!authSettings.biometricEnabled) {
        alert("البصمة غير مسجلة! يرجى تسجيل الدخول بكلمة المرور أولاً، ثم الذهاب للإعدادات لتسجيل بصمتك.");
        return;
    }
    bioText.innerText = "جاري التحقق من البصمة...";
    setTimeout(() => { 
        bioText.innerText = "تم التحقق! جاري الدخول...";
        setTimeout(() => { showDashboard(); bioText.innerText = "اضغط هنا للدخول بالبصمة"; }, 500);
    }, 1000); 
}

// محاكاة مسح بصمة جديدة في الإعدادات
function registerFingerprint() {
    const box = document.getElementById('fingerprint-box');
    const status = document.getElementById('bio-status');
    
    status.innerText = "جاري مسح البصمة، يرجى إبقاء إصبعك...";
    box.style.borderColor = "#A58750";
    box.style.background = "#E8DFC8";
    
    setTimeout(() => {
        status.innerText = "تم حفظ البصمة بنجاح! يمكنك الآن الدخول بها.";
        box.style.borderColor = "#1B5E20"; // لون أخضر للنجاح
        box.style.background = "#A7F3D0";
        
        // حفظ حالة تفعيل البصمة في قاعدة البيانات المحلية
        authSettings.biometricEnabled = true;
        localStorage.setItem('admin_auth_v2', JSON.stringify(authSettings));
    }, 2000);
}

function showDashboard() { 
    document.getElementById('login-screen').classList.add('hidden'); 
    document.getElementById('main-dashboard').classList.remove('hidden'); 
    renderAllData(); 
    sessionStorage.setItem('isLoggedIn', 'true'); 
}
function logout() { 
    sessionStorage.removeItem('isLoggedIn'); 
    document.getElementById('main-dashboard').classList.add('hidden'); 
    document.getElementById('login-screen').classList.remove('hidden'); 
}

const getData = (key, defaultVal) => JSON.parse(localStorage.getItem(key)) || defaultVal;
let products = getData('admin_products', [{id:1, name:'سجادة', category:'مفارش', tiers:[{price:100}], stock:10, isActive:true}]);
let merchants = getData('admin_merchants', [{id:1, code:'C-1', name:'مؤسسة', limit:5000, isActive:true}]);
let banks = getData('admin_banks', [{id:1, bank:'الراجحي', acc:'كنز المدينة', iban:'SA123', isActive:true}]);
let deliveryCos = getData('admin_delivery_cos', [{id:1, name:'أرامكس', fee:25, time:'2-3 أيام', isActive:true}]);
let drivers = getData('admin_drivers', [{id:1, name:'أحمد', phone:'0500000', isActive:true}]);
let orders = getData('admin_orders', [{ id: 'INV-1', customer: 'عميل', total: 240, items: 2, status: 'delivered', date: '2026-11-28' }]);

function renderAllData() { 
    renderProducts(); renderMerchants(); loadCompany(); renderBanks(); renderDelivery(); renderReports(); 
    document.getElementById('set-user').value = authSettings.user;
    
    // تحديث شكل صندوق البصمة في الإعدادات إذا كانت مسجلة مسبقاً
    if(authSettings.biometricEnabled) {
        document.getElementById('bio-status').innerText = "البصمة مسجلة ومفعلة (اضغط لإعادة التسجيل)";
        document.getElementById('fingerprint-box').style.borderColor = "#1B5E20";
        document.getElementById('fingerprint-box').style.background = "#A7F3D0";
    }
}

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'merchants', 'company', 'banks', 'delivery', 'reports', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

// ================= رفع الشعار =================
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

// ================= المنتجات =================
function addImageRow(url = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="url" placeholder="https://..." value="${url}" class="img-url" style="flex:1;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`; document.getElementById('images-list').appendChild(div); }
function addColorRow(name = '', hex = '#000000', price = '') { const div = document.createElement('div'); div.className = 'dynamic-row'; div.innerHTML = `<input type="text" placeholder="اسم اللون" value="${name}" class="c-name" style="flex:1;"><input type="color" value="${hex}" class="c-hex" style="width:40px;padding:0;"><input type="number" placeholder="سعر +" value="${price}" class="c-price" style="width:70px;"><button type="button" class="btn-danger btn-small" onclick="this.parentElement.remove()">X</button>`; document.getElementById('colors-list').appendChild(div); }

function saveProduct() {
    const id = document.getElementById('edit-p-id').value, name = document.getElementById('pName').value, category = document.getElementById('pCategory').value, price = Number(document.getElementById('pPrice').value), stock = Number(document.getElementById('pStock').value) || 0;
    if(!name || !price || !category) return alert('يرجى ملء البيانات الأساسية');
    let images = []; document.querySelectorAll('#images-list .dynamic-row').forEach(row => { const url = row.querySelector('.img-url').value; if(url) images.push(url); });
    let colors = []; document.querySelectorAll('#colors-list .dynamic-row').forEach(row => { const n = row.querySelector('.c-name').value; const h = row.querySelector('.c-hex').value; const p = Number(row.querySelector('.c-price').value) || 0; if(n) colors.push({ id: 'c'+Date.now(), name: n, hex: h, extraPrice: p }); });
    
    let isActive = true;
    if (id) { const old = products.find(x => x.id === Number(id)); isActive = old ? old.isActive : true; }

    const productObj = { id: id ? Number(id) : Date.now(), name, category, stock, images, tiers: [{ min: 1, price: price }], colors: colors.length > 0 ? colors : null, isActive };
    if (id) { products = products.map(p => p.id === Number(id) ? productObj : p); document.getElementById('product-form-title').innerText = 'إضافة منتج جديد'; }
    else { products.push(productObj); }
    localStorage.setItem('admin_products', JSON.stringify(products));
    clearProductForm(); renderProducts(); alert('تم الحفظ بنجاح!');
}
function clearProductForm() { document.getElementById('edit-p-id').value = ''; ['pName','pCategory','pPrice','pStock'].forEach(i => document.getElementById(i).value = ''); ['images-list', 'colors-list'].forEach(id => document.getElementById(id).innerHTML = ''); }
function renderProducts() { 
    document.getElementById('products-stats').innerText = `إجمالي الأصناف: ${products.length} | إجمالي المخزون: ${products.reduce((s,p) => s + (p.stock||0), 0)}`;
    document.getElementById('products-list').innerHTML = products.map((p, idx) => `
        <tr>
            <td>${idx+1}</td><td style="font-weight:bold;">${p.name}</td><td>${p.category}</td><td>${p.tiers[0].price} ر.س</td><td>${p.stock}</td>
            <td><span class="status-badge ${p.isActive !== false ? 'status-active' : 'status-inactive'}">${p.isActive !== false ? 'نشط' : 'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editProduct(${p.id})">تعديل</button>
                <button class="${p.isActive !== false ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleProduct(${p.id})">${p.isActive !== false ? 'توقيف' : 'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteProduct(${p.id})">حذف</button>
            </td>
        </tr>`).join(''); 
}
function editProduct(id) { const p = products.find(x => x.id === id); clearProductForm(); document.getElementById('edit-p-id').value = p.id; document.getElementById('pName').value = p.name; document.getElementById('pCategory').value = p.category; document.getElementById('pPrice').value = p.tiers[0].price; document.getElementById('pStock').value = p.stock || 0; if(p.images) p.images.forEach(url => addImageRow(url)); if(p.colors) p.colors.forEach(c => addColorRow(c.name, c.hex, c.extraPrice)); document.getElementById('product-form-title').innerText = 'تعديل المنتج'; window.scrollTo(0,0); }
function toggleProduct(id) { products = products.map(p => p.id === id ? { ...p, isActive: p.isActive === false ? true : false } : p); localStorage.setItem('admin_products', JSON.stringify(products)); renderProducts(); }
function deleteProduct(id) { if(confirm('حذف المنتج؟')) { products = products.filter(p => p.id !== id); localStorage.setItem('admin_products', JSON.stringify(products)); renderProducts(); } }

// ================= التجار =================
function saveMerchant() {
    const id = document.getElementById('edit-m-id').value, code = document.getElementById('mCode').value, name = document.getElementById('mName').value, limit = Number(document.getElementById('mLimit').value);
    if(!name || !limit) return alert('الاسم والحد مطلوبان');
    let isActive = true;
    if (id) { const old = merchants.find(x => x.id === Number(id)); isActive = old ? old.isActive : true; }
    const obj = { id: id ? Number(id) : Date.now(), code, name, limit, isActive };
    if (id) { merchants = merchants.map(m => m.id === Number(id) ? obj : m); } else { merchants.push(obj); }
    localStorage.setItem('admin_merchants', JSON.stringify(merchants)); ['mCode','mName','mLimit'].forEach(i => document.getElementById(i).value = ''); renderMerchants(); 
}
function editMerchant(id) { const m = merchants.find(x => x.id === id); document.getElementById('edit-m-id').value = m.id; document.getElementById('mCode').value = m.code; document.getElementById('mName').value = m.name; document.getElementById('mLimit').value = m.limit; window.scrollTo(0,0); }
function toggleMerchant(id) { merchants = merchants.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m); localStorage.setItem('admin_merchants', JSON.stringify(merchants)); renderMerchants(); }
function deleteMerchant(id) { if(confirm('حذف التاجر؟')) { merchants = merchants.filter(m => m.id !== id); localStorage.setItem('admin_merchants', JSON.stringify(merchants)); renderMerchants(); } }
function renderMerchants() { 
    document.getElementById('merchants-stats').innerText = `إجمالي التجار: ${merchants.length}`;
    document.getElementById('merchants-list').innerHTML = merchants.map((m, idx) => `
        <tr>
            <td>${idx+1}</td><td>${m.code||'-'}</td><td style="font-weight:bold;">${m.name}</td><td>${m.limit} ر.س</td>
            <td><span class="status-badge ${m.isActive ? 'status-active' : 'status-inactive'}">${m.isActive ? 'نشط' : 'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editMerchant(${m.id})">تعديل</button>
                <button class="${m.isActive ? 'btn-danger' : 'btn-success'} btn-small" onclick="toggleMerchant(${m.id})">${m.isActive ? 'توقيف' : 'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteMerchant(${m.id})">حذف</button>
            </td>
        </tr>`).join(''); 
}

// ================= الشركة والبنوك =================
function saveCompany() { 
    company = { name: document.getElementById('cName').value, logoUrl: document.getElementById('cLogoUrl').value || company.logoUrl, phone: document.getElementById('cPhone').value, whatsapp: document.getElementById('cWhatsApp').value, email: document.getElementById('cEmail').value, address: document.getElementById('cAddress').value }; 
    localStorage.setItem('admin_company', JSON.stringify(company)); alert('تم حفظ البيانات!'); 
}
function loadCompany() { 
    document.getElementById('cName').value = company.name; 
    if(company.logoUrl) { document.getElementById('logoPreview').src = company.logoUrl; document.getElementById('login-logo-img').src = company.logoUrl; document.getElementById('main-logo-img').src = company.logoUrl; }
    document.getElementById('cPhone').value = company.phone || ''; document.getElementById('cWhatsApp').value = company.whatsapp || ''; document.getElementById('cEmail').value = company.email || ''; document.getElementById('cAddress').value = company.address || ''; 
}

function saveBank() { const b = document.getElementById('bBank').value; if(!b) return; banks.push({id:Date.now(), bank:b, acc:document.getElementById('bAccount').value, iban:document.getElementById('bIBAN').value, isActive:true}); localStorage.setItem('admin_banks', JSON.stringify(banks)); renderBanks(); }
function toggleBank(id) { banks = banks.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b); localStorage.setItem('admin_banks', JSON.stringify(banks)); renderBanks(); }
function deleteBank(id) { banks = banks.filter(b => b.id !== id); localStorage.setItem('admin_banks', JSON.stringify(banks)); renderBanks(); }
function renderBanks() { 
    document.getElementById('banks-stats').innerText = `إجمالي الحسابات: ${banks.length}`;
    document.getElementById('banks-list').innerHTML = banks.map((b, idx) => `<tr><td>${idx+1}</td><td>${b.bank}</td><td>${b.acc}</td><td>${b.iban}</td><td><span class="status-badge ${b.isActive?'status-active':'status-inactive'}">${b.isActive?'نشط':'موقوف'}</span></td><td><button class="${b.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleBank(${b.id})">${b.isActive?'توقيف':'تفعيل'}</button><button class="btn-danger btn-small" onclick="deleteBank(${b.id})">حذف</button></td></tr>`).join(''); 
}

// ================= التوصيل (تم إصلاح الأزرار) =================
function saveDeliveryCo() { 
    const id = document.getElementById('edit-dc-id').value;
    const name = document.getElementById('dcName').value;
    const fee = document.getElementById('dcFee').value;
    const time = document.getElementById('dcTime').value;
    if(!name || !fee) return alert('ملء الحقول مطلوب');
    
    if(id) {
        deliveryCos = deliveryCos.map(c => c.id === Number(id) ? {...c, name, fee, time} : c);
        document.getElementById('dc-form-title').innerText = 'إضافة شركة شحن';
        document.getElementById('edit-dc-id').value = '';
    } else {
        deliveryCos.push({id:Date.now(), name, fee, time, isActive:true}); 
    }
    localStorage.setItem('admin_delivery_cos', JSON.stringify(deliveryCos)); 
    document.getElementById('dcName').value=''; document.getElementById('dcFee').value=''; document.getElementById('dcTime').value='';
    renderDelivery(); 
}
function editDeliveryCo(id) {
    const c = deliveryCos.find(x => x.id === id);
    document.getElementById('edit-dc-id').value = c.id;
    document.getElementById('dcName').value = c.name;
    document.getElementById('dcFee').value = c.fee;
    document.getElementById('dcTime').value = c.time;
    document.getElementById('dc-form-title').innerText = 'تعديل شركة الشحن';
    window.scrollTo(0,0);
}
function toggleDeliveryCo(id) { deliveryCos = deliveryCos.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c); localStorage.setItem('admin_delivery_cos', JSON.stringify(deliveryCos)); renderDelivery(); }
function deleteDeliveryCo(id) { if(confirm('حذف الشركة؟')){ deliveryCos = deliveryCos.filter(c => c.id !== id); localStorage.setItem('admin_delivery_cos', JSON.stringify(deliveryCos)); renderDelivery(); } }

function saveDriver() { 
    const id = document.getElementById('edit-driver-id').value;
    const name = document.getElementById('driverName').value;
    const phone = document.getElementById('driverPhone').value;
    if(!name || !phone) return alert('ملء الحقول مطلوب');
    
    if(id) {
        drivers = drivers.map(d => d.id === Number(id) ? {...d, name, phone} : d);
        document.getElementById('driver-form-title').innerText = 'إضافة مندوب توصيل';
        document.getElementById('edit-driver-id').value = '';
    } else {
        drivers.push({id:Date.now(), name, phone, isActive:true}); 
    }
    localStorage.setItem('admin_drivers', JSON.stringify(drivers)); 
    document.getElementById('driverName').value=''; document.getElementById('driverPhone').value='';
    renderDelivery(); 
}
function editDriver(id) {
    const d = drivers.find(x => x.id === id);
    document.getElementById('edit-driver-id').value = d.id;
    document.getElementById('driverName').value = d.name;
    document.getElementById('driverPhone').value = d.phone;
    document.getElementById('driver-form-title').innerText = 'تعديل مندوب التوصيل';
    window.scrollTo(0,0);
}
function toggleDriver(id) { drivers = drivers.map(d => d.id === id ? { ...d, isActive: !d.isActive } : d); localStorage.setItem('admin_drivers', JSON.stringify(drivers)); renderDelivery(); }
function deleteDriver(id) { if(confirm('حذف المندوب؟')){ drivers = drivers.filter(d => d.id !== id); localStorage.setItem('admin_drivers', JSON.stringify(drivers)); renderDelivery(); } }

function renderDelivery() { 
    document.getElementById('delivery-stats').innerText = `شركات الشحن: ${deliveryCos.length} | المندوبين: ${drivers.length}`;
    let html = deliveryCos.map(c => `
        <tr>
            <td>شركة</td><td style="font-weight:bold;">${c.name}</td><td>رسوم: ${c.fee} | مدة: ${c.time}</td>
            <td><span class="status-badge ${c.isActive?'status-active':'status-inactive'}">${c.isActive?'نشط':'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editDeliveryCo(${c.id})">تعديل</button>
                <button class="${c.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDeliveryCo(${c.id})">${c.isActive?'توقيف':'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteDeliveryCo(${c.id})">حذف</button>
            </td>
        </tr>`).join('');
    html += drivers.map(d => `
        <tr>
            <td>مندوب</td><td style="font-weight:bold;">${d.name}</td><td>${d.phone}</td>
            <td><span class="status-badge ${d.isActive?'status-active':'status-inactive'}">${d.isActive?'نشط':'موقوف'}</span></td>
            <td>
                <button class="btn-warning btn-small" onclick="editDriver(${d.id})">تعديل</button>
                <button class="${d.isActive?'btn-danger':'btn-success'} btn-small" onclick="toggleDriver(${d.id})">${d.isActive?'توقيف':'تفعيل'}</button>
                <button class="btn-danger btn-small" onclick="deleteDriver(${d.id})">حذف</button>
            </td>
        </tr>`).join('');
    document.getElementById('delivery-list').innerHTML = html;
}

// ================= التقارير وتصدير PDF (إخفاء الإجراءات) =================
function renderReports() {
    const totalSales = orders.filter(o => o.status !== 'returned').reduce((s, o) => s + o.total, 0);
    document.getElementById('total-sales').innerText = totalSales.toLocaleString();
    document.getElementById('total-orders').innerText = orders.length;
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

    // إنشاء عنصر مؤقت لتعديل الـ HTML قبل الطباعة
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = tableHTML;
    const table = tempDiv.querySelector('table');

    // حذف العمود الأخير (الإجراءات) إذا كان موجوداً (ليس تقرير مفصلاً)
    if (tableId !== 'detail-report' && tableId !== 'reports') {
        // حذف رأس العمود
        const ths = table.querySelectorAll('th');
        if (ths.length > 0) ths[ths.length - 1].remove();
        
        // حذف خلايا العمود من كل صف
        const trs = table.querySelectorAll('tbody tr');
        trs.forEach(tr => {
            const tds = tr.querySelectorAll('td');
            if (tds.length > 0) tds[tds.length - 1].remove();
        });
    }

    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>تصدير PDF</title>');
    printWindow.document.write('<style>table { width:100%; border-collapse: collapse; font-family: Arial; } th, td { border: 1px solid #000; padding: 10px; text-align: right; } th { background-color: #eee; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h2 style="text-align:center;">كنز المدينة</h2>');
    printWindow.document.write(table.outerHTML); // طباعة الجدول المعدل
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
}

function openDetailReport(type) {
    document.getElementById('detail-title-text').innerText = type === 'sales' ? 'تقرير المبيعات' : 'سجل الطلبات';
    document.getElementById('detail-table-body').innerHTML = orders.map((o, index) => `<tr><td>${index + 1}</td><td style="font-weight:bold;">${o.id}</td><td>${o.date}</td><td>${o.customer}</td><td>${o.items}</td><td>${o.total} ر.س</td><td>${o.status}</td></tr>`).join('');
    document.getElementById('detail-report-screen').classList.remove('hidden');
}
function closeDetailReport() { document.getElementById('detail-report-screen').classList.add('hidden'); }

function saveAuthSettings() { 
    authSettings.user = document.getElementById('set-user').value; 
    authSettings.pass = document.getElementById('set-pass').value; 
    localStorage.setItem('admin_auth_v2', JSON.stringify(authSettings)); 
    alert('تم حفظ بيانات الدخول بنجاح!'); 
}

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
