const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = { user: 'admin', pass: '123456' };
let productsData = [];
let ordersData = [];

// الدخول والخروج
function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { 
        sessionStorage.setItem('isLoggedIn', 'true');
        showDashboard(); 
    } else { 
        document.getElementById('login-error').style.display = 'block'; 
    } 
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

// التبويبات
function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); 
    event.currentTarget.classList.add('active');
    ['products', 'reports', 'merchants', 'company', 'banks', 'delivery', 'payment'].forEach(t => { 
        const el = document.getElementById(t + '-section'); 
        if(el) el.classList.toggle('hidden', t !== tabName); 
    });
}

// جلب البيانات
async function fetchData() {
    // جلب المنتجات
    const { data: pData } = await supabaseClient.from('products').select('*').order('created_at', { ascending: false });
    if (pData) { productsData = pData; renderProducts(); }

    // جلب الطلبات
    const { data: oData } = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false });
    if (oData) { ordersData = oData; renderReports(); }
}

// --- إدارة المنتجات ---
async function saveProduct() {
    const id = document.getElementById('edit-p-id').value;
    const name = document.getElementById('pName').value;
    const code = document.getElementById('pCode').value;
    const price = Number(document.getElementById('pPrice').value);
    const stock = Number(document.getElementById('pStock').value);
    const category = document.getElementById('pCategory').value;
    const imageUrl = document.getElementById('pImage').value;

    if(!name || !price) return alert('يرجى ملء الاسم والسعر');

    const productObj = {
        name, code, price, stock, category,
        images: imageUrl ? [imageUrl] : [] // تخزين الصورة كمصفوفة
    };

    if (id) {
        await supabaseClient.from('products').update(productObj).eq('id', id);
    } else {
        await supabaseClient.from('products').insert([productObj]);
    }
    
    clearProductForm();
    fetchData();
    alert('تم الحفظ بنجاح!');
}

function clearProductForm() {
    document.getElementById('edit-p-id').value = '';
    ['pName', 'pCode', 'pPrice', 'pStock', 'pCategory', 'pImage'].forEach(i => document.getElementById(i).value = '');
    document.getElementById('product-form-title').innerText = 'إضافة منتج جديد';
}

function renderProducts() {
    document.getElementById('products-list').innerHTML = productsData.map((p, idx) => `
        <tr>
            <td>${idx+1}</td>
            <td>${p.code || '-'}</td>
            <td style="font-weight:bold;">${p.name}</td>
            <td>${p.price} ر.س</td>
            <td>${p.stock}</td>
            <td>
                <button class="btn-warning btn-small" onclick="editProduct('${p.id}')">تعديل</button>
                <button class="btn-danger btn-small" onclick="deleteProduct('${p.id}')">حذف</button>
            </td>
        </tr>
    `).join('');
}

function editProduct(id) {
    const p = productsData.find(x => x.id === id);
    document.getElementById('edit-p-id').value = p.id;
    document.getElementById('pName').value = p.name;
    document.getElementById('pCode').value = p.code || '';
    document.getElementById('pPrice').value = p.price;
    document.getElementById('pStock').value = p.stock;
    document.getElementById('pCategory').value = p.category;
    document.getElementById('pImage').value = p.images && p.images.length > 0 ? p.images[0] : '';
    document.getElementById('product-form-title').innerText = 'تعديل المنتج';
    window.scrollTo(0,0);
}

async function deleteProduct(id) {
    if(confirm('حذف المنتج؟')) {
        await supabaseClient.from('products').delete().eq('id', id);
        fetchData();
    }
}

// --- التقارير ---
function renderReports() {
    let totalSales = 0, totalOrders = ordersData.length, pending = 0, paid = 0;
    
    ordersData.forEach(o => {
        if (o.status === 'paid') { totalSales += Number(o.total_amount); paid++; } 
        else if (o.status === 'pending') { pending++; }
    });

    document.getElementById('kpi-sales').innerText = totalSales.toLocaleString() + ' ر.س';
    document.getElementById('kpi-orders').innerText = totalOrders;
    document.getElementById('kpi-pending').innerText = pending;
    document.getElementById('kpi-paid').innerText = paid;

    document.getElementById('orders-table-body').innerHTML = ordersData.map((o, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${o.id.substring(0, 8)}...</td>
            <td>${o.customer_name}</td>
            <td>${o.total_amount} ر.س</td>
            <td><span style="color: ${o.status === 'paid' ? '#1B5E20' : '#d97706'}; font-weight:bold;">${o.status === 'paid' ? 'مدفوع' : 'قيد الانتظار'}</span></td>
            <td>${new Date(o.created_at).toLocaleDateString('ar-SA')}</td>
        </tr>
    `).join('');
}

// --- إعدادات الدفع ---
async function savePaymentSettings() {
    const provider = document.getElementById('pay-provider').value;
    const pubKey = document.getElementById('pay-pub-key').value;
    if(!pubKey) return alert('يجب إدخال المفتاح العام');
    
    const { error } = await supabaseClient.from('payment_settings').update({ 
        provider: provider, 
        publishable_key: pubKey 
    }).eq('id', 1);
    
    if(!error) alert('تم حفظ المفتاح العام بنجاح.');
    else alert('خطأ: ' + error.message);
}

// تشغيل تلقائي عند التحميل
window.onload = function() { 
    if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); 
};
