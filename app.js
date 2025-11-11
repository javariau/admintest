// app.js - File untuk integrasi frontend dengan backend API
const API_BASE_URL = window.__API_BASE || 'http://localhost:3000';

// ========== UTILITY FUNCTIONS ==========
function showLoading(show) {
    const loadingElement = document.getElementById('loading-indicator') || createLoadingIndicator();
    loadingElement.style.display = show ? 'flex' : 'none';
}

function createLoadingIndicator() {
    const loading = document.createElement('div');
    loading.id = 'loading-indicator';
    loading.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        color: white;
        font-size: 1.2rem;
    `;
    loading.innerHTML = `
        <div style="text-align: center;">
            <i class="fas fa-spinner fa-spin" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <p>Memuat data...</p>
        </div>
    `;
    document.body.appendChild(loading);
    return loading;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#28a745' : type === 'warning' ? '#ffc107' : type === 'danger' ? '#dc3545' : '#17a2b8'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'warning' ? 'exclamation-triangle' : type === 'danger' ? 'times' : 'info'}-circle"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

<<<<<<< HEAD
// Helper untuk menormalkan URL file agar tidak mengarah ke domain salah
function normalizeFileUrl(url) {
    if (!url) return '';
    try {
        // Tangani path relatif ke /uploads/: double-encode '%' agar cocok dengan nama file lama yang sudah di-encode
        if (typeof url === 'string' && url.startsWith('/uploads/')) {
            const [pathOnly, query = ''] = url.split('?');
            const safePath = pathOnly.replace(/%/g, '%25');
            return `${window.location.origin}${safePath}${query ? '?' + query : ''}`;
        }

        // Bangun URL absolut berdasarkan origin saat ini
        const u = new URL(url, window.location.origin);

        // Jika URL mengarah ke Supabase Storage (render/object), arahkan ke proxy lokal /uploads untuk menghindari ORB
        if (/\.supabase\.co$/.test(u.hostname) && /\/storage\/v1\//.test(u.pathname)) {
            const m = u.pathname.match(/\/storage\/v1\/(?:render\/image|object)\/public\/(.*?)\/(.*)$/);
            if (m && m[1] && m[2]) {
                const objectPath = m[2].replace(/%/g, '%25');
                return `${window.location.origin}/uploads/${objectPath}` + (u.search || '');
            }
        }

        if (u.pathname.startsWith('/uploads/')) {
            const safePath = u.pathname.replace(/%/g, '%25');
            return `${u.origin}${safePath}${u.search || ''}`;
        }

        if (u.hostname === 'example.com' && u.pathname.startsWith('/uploads/')) {
            const safePath = u.pathname.replace(/%/g, '%25');
            return `${window.location.origin}${safePath}${u.search || ''}`;
        }

        return u.href;
    } catch (e) {
        return url;
    }
}

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// ========== API FUNCTIONS ==========
async function apiRequest(endpoint, options = {}) {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Request failed:', error);
        showNotification(`Gagal memuat data: ${error.message}`, 'danger');
        throw error;
    } finally {
        showLoading(false);
    }
}

async function loadDataFromAPI() {
    try {
        showLoading(true);
        
        const [
            kelasData,
            penggunaData, 
            materiData,
            kuisData,
            rewardsData,
            chatRoomsData,
            notificationsData,
            quizAttemptsData,
            statsData
        ] = await Promise.all([
            apiRequest('/api/kelas').catch(() => []),
            apiRequest('/api/pengguna').catch(() => []),
            apiRequest('/api/materi').catch(() => []),
            apiRequest('/api/kuis').catch(() => []),
            apiRequest('/api/rewards').catch(() => []),
            apiRequest('/api/chat_rooms').catch(() => []),
            apiRequest('/api/notifications').catch(() => []),
            apiRequest('/api/quiz_attempts').catch(() => []),
            apiRequest('/api/dashboard/stats').catch(() => ({}))
        ]);

        // Update global data
        window.kelas = kelasData || [];
        window.pengguna = penggunaData || [];
        window.materi = materiData || [];
        window.kuis = kuisData || [];
        window.rewards = rewardsData || [];
        window.chat_rooms = chatRoomsData || [];
        window.notifications = notificationsData || [];
        window.quiz_attempts = quizAttemptsData || [];
        
        // Update UI
        updateDashboardStats(statsData || {});
        renderAllTables();
        
        showNotification('Data berhasil dimuat dari Supabase!', 'success');
    } catch (error) {
        console.error('Error loading data:', error);
        showNotification('Gagal memuat data: ' + error.message, 'danger');
    } finally {
        showLoading(false);
    }
}

// ========== RENDER FUNCTIONS ==========
function renderAllTables() {
    renderKelasTable();
    renderPenggunaTable();
    renderMateriTable();
    renderKuisTable();
    renderQuizAttemptsTable();
    renderRewardsTable();
    renderChatRoomsTable();
    renderNotificationsTable();
}

function renderKelasTable() {
    const container = document.getElementById('categories-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.kelas || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.id || '-'}</td>
            <td>${item.nama_kelas || item.name || '-'}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('categories', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('categories', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderPenggunaTable() {
    const container = document.getElementById('profiles-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.pengguna || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.username || '-'}</td>
            <td>${item.nama_lengkap || item.full_name || '-'}</td>
            <td>
                ${item.avatar_url ? 
<<<<<<< HEAD
                    `<img src="${normalizeFileUrl(item.avatar_url)}" style="width: 30px; height: 30px; border-radius: 50%;">` :
=======
                    `<img src="${item.avatar_url}" style="width: 30px; height: 30px; border-radius: 50%;">` :
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
                    `<div style="width: 30px; height: 30px; border-radius: 50%; background: #4361ee; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                        ${(item.nama_lengkap || item.full_name || 'U').charAt(0)}
                    </div>`
                }
            </td>
            <td>${item.points || 0}</td>
            <td>${item.level || '-'}</td>
            <td>${item.mobile_no || '-'}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('profiles', '${item.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('profiles', '${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderMateriTable() {
    const container = document.getElementById('materi-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.materi || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.judul || item.title || '-'}</td>
            <td>${item.deskripsi || item.subtitle || '-'}</td>
            <td>${item.kategori || '-'}</td>
            <td>${item.gambar_url || item.image_url ? '<i class="fas fa-image text-success"></i>' : '-'}</td>
            <td>${item.video_url ? '<i class="fas fa-video text-success"></i>' : '-'}</td>
            <td>${item.audio_url ? '<i class="fas fa-volume-up text-success"></i>' : '-'}</td>
            <td>${item.likes || 0}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('materi', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('materi', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderKuisTable() {
    const container = document.getElementById('quizzes-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.kuis || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.judul || item.title || '-'}</td>
            <td>${item.durasi || item.duration || '-'}</td>
            <td>${item.jumlah_soal || item.question_count || 0}</td>
            <td>${item.rating || 0}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('quizzes', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('quizzes', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderQuizAttemptsTable() {
    const container = document.getElementById('quiz-attempts-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.quiz_attempts || []).forEach(item => {
        const user = item.profiles || {};
        const quiz = item.quizzes || {};
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${(item.id || '').toString().substring(0,8)}...</td>
            <td>${user.full_name || user.username || '-'}</td>
            <td>${quiz.title || '-'}</td>
            <td>${item.score || 0}/${item.total_questions || 0}</td>
            <td>${item.total_questions || 0}</td>
            <td>${item.points_earned || 0}</td>
            <td>${formatDate(item.completed_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="viewQuizAttemptDetails('${item.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('quiz_attempts','${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderRewardsTable() {
    const container = document.getElementById('rewards-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.rewards || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.title || '-'}</td>
            <td>${item.subtitle || '-'}</td>
            <td>${item.points_cost || 0}</td>
            <td>${item.logo_url ? '<i class="fas fa-image text-success"></i>' : '-'}</td>
            <td><div style="width: 20px; height: 20px; background: ${item.bg_color || '#EEEEEE'}; border-radius: 4px;"></div></td>
            <td><div style="width: 20px; height: 20px; background: ${item.button_color || '#AAAAAA'}; border-radius: 4px;"></div></td>
            <td><span class="badge badge-primary">${item.type || 'daily_deal'}</span></td>
            <td>${item.stock || 0}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('rewards', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('rewards', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderChatRoomsTable() {
    const container = document.getElementById('chat-rooms-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.chat_rooms || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.title || '-'}</td>
            <td>${item.description || '-'}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('chat_rooms', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('chat_rooms', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function renderNotificationsTable() {
    const container = document.getElementById('notifications-table');
    if (!container) return;
    
    container.innerHTML = '';
    (window.notifications || []).forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.user_id ? 'User' : 'System'}</td>
            <td><span class="badge badge-${item.type || 'info'}">${item.type || 'info'}</span></td>
            <td>${item.title || '-'}</td>
            <td>${item.message || '-'}</td>
            <td>${item.badge_count || 0}</td>
            <td>${item.is_read ? '<span class="badge badge-success">Dibaca</span>' : '<span class="badge badge-warning">Belum</span>'}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('notifications', ${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete('notifications', ${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        container.appendChild(row);
    });
}

function updateDashboardStats(stats) {
    const elements = {
        'stat-categories': stats.categories || 0,
        'stat-profiles': stats.profiles || 0,
        'stat-materi': stats.materi || 0,
        'stat-quizzes': stats.quizzes || 0,
        'stat-rewards': stats.rewards || 0,
        'stat-forum': stats.chat_rooms || 0,
        'stat-notifications': stats.notifications || 0
    };
    
    Object.keys(elements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = elements[id];
        }
    });
}

// ========== CRUD OPERATIONS ==========
async function saveItem(type, formData, isEdit = false) {
    try {
        const url = isEdit ? 
            `${API_BASE_URL}/api/${type}/${currentEditingItem.id}` :
            `${API_BASE_URL}/api/${type}`;
            
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await apiRequest(url, {
            method: method,
            body: JSON.stringify(formData)
        });
        
        showNotification(`Data berhasil ${isEdit ? 'diupdate' : 'disimpan'}!`, 'success');
        await loadDataFromAPI();
        return true;
    } catch (error) {
        console.error(`Error saving ${type}:`, error);
        showNotification('Gagal menyimpan data: ' + error.message, 'danger');
        return false;
    }
}

async function deleteItem(type, id) {
    try {
        await apiRequest(`/api/${type}/${id}`, { 
            method: 'DELETE' 
        });
        
        showNotification('Data berhasil dihapus!', 'success');
        await loadDataFromAPI();
    } catch (error) {
        console.error(`Error deleting ${type}:`, error);
        showNotification('Gagal menghapus data: ' + error.message, 'danger');
        throw error;
    }
}

// ========== UTILITY FUNCTIONS ==========
function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    } catch (e) {
        return '-';
    }
}



function confirmDelete(type, id) {
    if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        deleteItem(type, id);
    }
}

// Global variables (hindari redeklarasi lintas halaman)
window.currentEditingItem = window.currentEditingItem ?? null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        .badge { 
            padding: 4px 8px; 
            border-radius: 12px; 
            font-size: 0.75rem; 
            font-weight: 600; 
        }
        .badge-success { background: #d4edda; color: #155724; }
        .badge-warning { background: #fff3cd; color: #856404; }
        .badge-danger { background: #f8d7da; color: #721c24; }
        .badge-info { background: #d1ecf1; color: #0c5460; }
        .badge-primary { background: #cce7ff; color: #004085; }
    `;
    document.head.appendChild(style);
    
    // Load data from Supabase
    loadDataFromAPI();
});

// Stub functions for unimplemented features
function editItem(type, id) {
    showNotification(`Edit ${type} dengan ID ${id} belum diimplementasikan`, 'warning');
}

function viewQuizAttemptDetails(id) {
    showNotification(`Detail attempt ${id} belum diimplementasikan`, 'warning');
<<<<<<< HEAD
}
=======
}
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
