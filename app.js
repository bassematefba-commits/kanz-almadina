const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456' };
let ordersData = [];

function loginManual() { if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } else { document.getElementById('login-error').style.display = 'block'; } }
function showDashboard() { document.getElementById('login-screen').classList.add('hidden'); document.getElementById('main-dashboard').classList.remove('hidden'); fetchOrders(); sessionStorage.setItem('isLoggedIn', 'true'); }
function logout() { sessionStorage.removeItem('isLoggedIn'); document.getElementById('main-dashboard').classList.add('hidden'); document.getElementById('login-screen').classList.remove('hidden'); }

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'reports', 'payment', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
    if(tabName === 'reports') fetchOrders(); // تحديث التقارير عند فتحها
}

// جلب الطلبات الحقيقية
async function fetchOrders() {
    const { data, error } = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false });
    if (data) {
        ordersData = data;
        renderReports();
    }
}

// حساب وعرض التقارير
function renderReports() {
    let totalSales = 0;
    let totalOrders = ordersData.length;
    let pending = 0;
    let paid = 0;

    ordersData.forEach(o => {
        if (o.status === 'paid') {
            totalSales += Number(o.total_amount);
            paid++;
        } else if (o.status === 'pending') {
            pending++;
        }
    });

    document.getElementById('kpi-sales').innerText = totalSales.toLocaleString() + ' ر.س';
    document.getElementById('kpi-orders').innerText = totalOrders;
    document.getElementById('kpi-pending').innerText = pending;
    document.getElementById('kpi-paid').innerText = paid;

    // عرض آخر الطلبات في جدول
    document.getElementById('orders-table-body').innerHTML = ordersData.map((o, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${o.id.substring(0, 8)}...</td>
            <td>${o.customer_name}</td>
            <td>${o.total_amount} ر.س</td>
            <td><span class="badge ${o.status === 'paid' ? 'bg-success' : 'bg-warning'}">${o.status === 'paid' ? 'مدفوع' : 'قيد الانتظار'}</span></td>
            <td>${new Date(o.created_at).toLocaleDateString('ar-SA')}</td>
        </tr>
    `).join('');
}

async function savePaymentSettings() { /* نفس الكود السابق */ }
function saveAuthSettings() { /* نفس الكود السابق */ }

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
