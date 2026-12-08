const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let authSettings = { user: 'admin', pass: '123456' };
let ordersData = [];

function loginManual() { 
    if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { 
        sessionStorage.setItem('isLoggedIn', 'true'); // إضافة حفظ الجلسة
        showDashboard(); 
    } else { 
        alert('بيانات غير صحيحة'); 
    } 
}
function showDashboard() { document.getElementById('login-screen').classList.add('hidden'); document.getElementById('main-dashboard').classList.remove('hidden'); fetchOrders(); }
function logout() { sessionStorage.removeItem('isLoggedIn'); document.getElementById('main-dashboard').classList.add('hidden'); document.getElementById('login-screen').classList.remove('hidden'); }

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); 
    event.currentTarget.classList.add('active');
    ['products', 'reports', 'payment'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
    if(tabName === 'reports') fetchOrders();
}

async function fetchOrders() {
    const { data, error } = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false });
    if (data) { ordersData = data; renderReports(); }
}

function renderReports() {
    let totalSales = 0, totalOrders = ordersData.length, pending = 0, paid = 0;
    ordersData.forEach(o => { if (o.status === 'paid') { totalSales += Number(o.total_amount); paid++; } else if (o.status === 'pending') { pending++; } });
    document.getElementById('kpi-sales').innerText = totalSales.toLocaleString() + ' ر.س';
    document.getElementById('kpi-orders').innerText = totalOrders;
    document.getElementById('kpi-pending').innerText = pending;
    document.getElementById('kpi-paid').innerText = paid;
    document.getElementById('orders-table-body').innerHTML = ordersData.map((o, index) => `<tr><td>${index + 1}</td><td>${o.id.substring(0, 8)}...</td><td>${o.customer_name}</td><td>${o.total_amount} ر.س</td><td>${o.status === 'paid' ? 'مدفوع' : 'قيد الانتظار'}</td><td>${new Date(o.created_at).toLocaleDateString('ar-SA')}</td></tr>`).join('');
}

async function savePaymentSettings() {
    const provider = document.getElementById('pay-provider').value;
    const pubKey = document.getElementById('pay-pub-key').value;
    if(!pubKey) return alert('يجب إدخال المفتاح العام');
    const { error } = await supabaseClient.from('payment_settings').update({ provider: provider, publishable_key: pubKey }).eq('id', 1);
    if(!error) alert('تم حفظ المفتاح العام.'); else alert('خطأ: ' + error.message);
}
window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
