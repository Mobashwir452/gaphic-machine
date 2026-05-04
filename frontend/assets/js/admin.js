import { checkAuthState, loginWithEmail, logout } from './auth.js';

const API_BASE_URL = "https://gaphic-machine-backend.my-secret-proxy.workers.dev/api";
const ADMIN_EMAIL = "mobashwirrahman6@gmail.com";
let currentAuthHeaders = {};

document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('admin-login-section');
    const dashboardSection = document.getElementById('admin-dashboard-section');
    const initialLoader = document.getElementById('initial-loader');
    
    // Check initial auth state
    checkAuthState((userState) => {
        if (initialLoader) initialLoader.style.display = 'none';
        
        if (userState && userState.user.email === ADMIN_EMAIL) {
            currentAuthHeaders = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userState.idToken}`,
                'X-Admin-Email': userState.user.email
            };
            document.getElementById('topbar-email').innerText = userState.user.email;
            loginSection.style.display = 'none';
            dashboardSection.style.display = 'flex';
            loadKeys();
            loadUsers();
        } else {
            loginSection.style.display = 'flex';
            dashboardSection.style.display = 'none';
        }
    });

    // Handle Login
    document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('admin-email').value;
        const password = document.getElementById('admin-password').value;
        const btn = document.getElementById('admin-login-btn');
        const errObj = document.getElementById('login-error');

        if(email !== ADMIN_EMAIL) {
            errObj.innerText = "Unauthorized email address. Only admin allowed.";
            errObj.style.display = "block";
            return;
        }

        try {
            btn.innerText = "Authenticating...";
            errObj.style.display = "none";
            const { user, idToken } = await loginWithEmail(email, password);
            
            if (user.email === ADMIN_EMAIL) {
                currentAuthHeaders = {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`,
                    'X-Admin-Email': user.email
                };
                document.getElementById('topbar-email').innerText = user.email;
                loginSection.style.display = 'none';
                dashboardSection.style.display = 'flex';
                loadKeys();
                loadUsers();
            }
        } catch (error) {
            console.error(error);
            errObj.innerText = "Login failed. Check email or password in Firebase.";
            errObj.style.display = "block";
        } finally {
            btn.innerText = "Secure Login";
        }
    });

    document.getElementById('admin-logout-btn').addEventListener('click', async (e) => {
        e.preventDefault();
        await logout();
        window.location.reload();
    });

    // Handle Add Key
    document.getElementById('add-key-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const apiKey = document.getElementById('api-key-input').value.trim();
        const addBtn = document.getElementById('add-btn');
        if (!apiKey) return;

        addBtn.innerText = "Adding...";
        try {
            const res = await fetch(`${API_BASE_URL}/admin/keys`, {
                method: 'POST',
                headers: currentAuthHeaders,
                body: JSON.stringify({ apiKey })
            });

            if(res.ok) {
                document.getElementById('api-key-input').value = '';
                await loadKeys();
            } else {
                const err = await res.json();
                alert(err.error || "Failed to add key");
            }
        } catch (error) {
            console.error(error);
            alert("Network error while adding key");
        } finally {
            addBtn.innerText = "Add Key";
        }
    });

    // SPA Routing Logic for Sidebar
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const views = document.querySelectorAll('.dashboard-view');
    const pageTitle = document.getElementById('page-title');

    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update active state in sidebar
            sidebarItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Update topbar title
            pageTitle.innerText = item.innerText;

            // Show corresponding view
            const viewId = item.getAttribute('data-view');
            views.forEach(view => {
                view.classList.remove('active');
                if (view.id === viewId) {
                    view.classList.add('active');
                }
            });
        });
    });
});

async function loadKeys() {
    const tbody = document.querySelector('#keys-table tbody');
    try {
        const res = await fetch(`${API_BASE_URL}/admin/keys`, {
            headers: currentAuthHeaders
        });
        
        if (!res.ok) {
            throw new Error("Unauthorized or fetch failed");
        }
        
        const data = await res.json();
        
        if (data.success && data.keys) {
            tbody.innerHTML = '';
            
            // Update Dashboard Stats
            document.getElementById('stat-total-keys').innerText = data.keys.length;
            document.getElementById('stat-active-keys').innerText = data.keys.filter(k => k.is_active).length;

            if (data.keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No keys found. Add one above.</td></tr>';
                return;
            }

            data.keys.forEach(key => {
                const statusClass = key.is_active ? 'status-active' : 'status-error';
                const statusText = key.is_active ? 'Active' : 'Disabled';
                const lastUsed = key.last_used ? new Date(key.last_used).toLocaleString() : 'Never';

                tbody.innerHTML += `
                    <tr>
                        <td style="font-family: monospace; color: var(--text-primary);">${key.api_key}</td>
                        <td class="${statusClass}">${statusText}</td>
                        <td style="color: var(--text-primary);">${key.error_count}</td>
                        <td style="color: var(--text-secondary);">${lastUsed}</td>
                    </tr>
                `;
            });
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: red;">Failed to load keys. Check authorization.</td></tr>';
        console.error(error);
    }
}

async function loadUsers() {
    const tbody = document.getElementById('users-tbody');
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users`, {
            headers: currentAuthHeaders
        });
        const data = await res.json();
        
        if (data.success && data.users) {
            document.getElementById('stat-total-users').innerText = data.users.length;
            tbody.innerHTML = '';
            
            if (data.users.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No users found.</td></tr>';
                return;
            }

            data.users.forEach(user => {
                const joined = new Date(user.joined_at).toLocaleDateString();
                const status = user.email === ADMIN_EMAIL ? '<span class="status-active">Admin</span>' : '<span style="color:var(--text-secondary);">Active</span>';
                tbody.innerHTML += `
                    <tr>
                        <td style="color: var(--text-primary);">${user.name || 'N/A'}</td>
                        <td style="color: var(--text-secondary);">${user.email}</td>
                        <td style="color: var(--text-secondary);">${joined}</td>
                        <td>${status}</td>
                    </tr>
                `;
            });
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: red;">Failed to load users.</td></tr>';
        console.error(error);
    }
}
