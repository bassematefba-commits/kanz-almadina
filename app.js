const SUPABASE_URL = 'https://zovmjjtdulqpcseooetp.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_L0s6TQKzEnYJW6Q-bBRkJA_60VN1mXv'; 
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let authSettings = JSON.parse(localStorage.getItem('admin_auth_v2')) || { user: 'admin', pass: '123456' };

function loginManual() { if (document.getElementById('login-user').value.trim() === authSettings.user && document.getElementById('login-pass').value === authSettings.pass) { showDashboard(); } else { document.getElementById('login-error').style.display = 'block'; } }
function showDashboard() { document.getElementById('login-screen').classList.add('hidden'); document.getElementById('main-dashboard').classList.remove('hidden'); sessionStorage.setItem('isLoggedIn', 'true'); }
function logout() { sessionStorage.removeItem('isLoggedIn'); document.getElementById('main-dashboard').classList.add('hidden'); document.getElementById('login-screen').classList.remove('hidden'); }

function switchTab(tabName, event) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active')); event.target.classList.add('active');
    ['products', 'reports', 'payment', 'settings'].forEach(t => { const el = document.getElementById(t + '-section'); if(el) el.classList.toggle('hidden', t !== tabName); });
}

// دالة حفظ مفاتيح الدفع في السحابة
async function savePaymentSettings() {
    const provider = document.getElementById('pay-provider').value;
    const pubKey = document.getElementById('pay-pub-key').value;
    const secKey = document.getElementById('pay-sec-key').value;

    if(!pubKey || !secKey) return alert('يجب إدخال المفاتيح كاملة');

    // تحديث جدول payment_settings في Supabase
    const { error } = await supabaseClient.from('payment_settings').update({
        provider: provider,
        publishable_key: pubKey,
        secret_key: secKey
    }).eq('id', 1);

    if(!error) alert('تم حفظ المفاتيح بنجاح! السيرفر الآن جاهز للاتصال بالبوابة.');
    else alert('خطأ في الحفظ: ' + error.message);
}

window.onload = function() { if (sessionStorage.getItem('isLoggedIn') === 'true') showDashboard(); };
