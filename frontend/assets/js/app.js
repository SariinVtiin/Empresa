// Main App
const App = {
    currentPage: 'passwords',
    
    async init() {
        if (Auth.isLoggedIn()) {
            try {
                await Auth.getCurrentUser();
                this.navigate('dashboard');
            } catch (error) {
                this.navigate('login');
            }
        } else {
            this.navigate('login');
        }
    },
    
    navigate(page, params = {}) {
        this.currentPage = page;
        
        switch (page) {
            case 'login':
                this.renderLogin();
                break;
            case 'verify-2fa':
                this.render2FAVerification(params.tempToken);
                break;
            case 'setup-2fa':
                this.renderSetup2FA();
                break;
            case 'dashboard':
                this.renderDashboard();
                break;
            default:
                this.renderLogin();
        }
    },
    
    renderLogin() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="login-container">
                <div class="login-box">
                    <div class="login-logo">
                        <div class="icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <h1>Gerenciador de Senhas</h1>
                        <p>Acesse sua conta para continuar</p>
                    </div>
                    
                    <div id="login-alert"></div>
                    
                    <form id="login-form">
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" class="form-control" placeholder="seu@email.com" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="password">Senha</label>
                            <div class="input-group">
                                <input type="password" id="password" class="form-control" placeholder="••••••••" required>
                                <button type="button" class="toggle-password" id="toggle-pwd-btn">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-block" id="login-btn">
                            Entrar
                        </button>
                    </form>
                </div>
            </div>
        `;
        
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('toggle-pwd-btn').addEventListener('click', () => this.togglePassword('password'));
    },
    
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('login-btn');
        const alertDiv = document.getElementById('login-alert');
        
        btn.disabled = true;
        btn.innerHTML = 'Entrando...';
        alertDiv.innerHTML = '';
        
        try {
            const result = await Auth.login(email, password);
            
            if (result.requires2FA) {
                this.navigate('verify-2fa', { tempToken: result.tempToken });
            } else if (result.needsSetup2FA) {
                this.navigate('setup-2fa');
            } else {
                this.navigate('dashboard');
            }
        } catch (error) {
            alertDiv.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
            btn.disabled = false;
            btn.innerHTML = 'Entrar';
        }
    },
    
    render2FAVerification(tempToken) {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="login-container">
                <div class="login-box">
                    <div class="login-logo">
                        <div class="icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <h1>Verificação 2FA</h1>
                        <p>Digite o código do seu autenticador</p>
                    </div>
                    
                    <div id="login-alert"></div>
                    
                    <form id="2fa-form">
                        <div class="form-group">
                            <label for="code">Código de 6 dígitos</label>
                            <input type="text" id="code" class="form-control" placeholder="000000" maxlength="6" required style="text-align: center; font-size: 1.5rem; letter-spacing: 0.5rem;">
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-block" id="verify-btn">
                            Verificar
                        </button>
                    </form>
                    
                    <p style="text-align: center; margin-top: 1rem;">
                        <a href="#" id="back-to-login" style="color: var(--primary);">Voltar ao login</a>
                    </p>
                </div>
            </div>
        `;
        
        document.getElementById('code').focus();
        
        document.getElementById('back-to-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('login');
        });
        
        document.getElementById('2fa-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const code = document.getElementById('code').value;
            const btn = document.getElementById('verify-btn');
            const alertDiv = document.getElementById('login-alert');
            
            btn.disabled = true;
            btn.innerHTML = 'Verificando...';
            alertDiv.innerHTML = '';
            
            try {
                await Auth.verify2FA(tempToken, code);
                this.navigate('dashboard');
            } catch (error) {
                alertDiv.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
                btn.disabled = false;
                btn.innerHTML = 'Verificar';
                document.getElementById('code').value = '';
                document.getElementById('code').focus();
            }
        });
    },
    
    async renderSetup2FA() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="login-container">
                <div class="login-box" style="max-width: 500px;">
                    <div class="setup-2fa-container">
                        <h1>Configurar Autenticação 2FA</h1>
                        <p style="color: var(--gray-500); margin-top: 0.5rem;">
                            Para sua segurança, é obrigatório ativar a autenticação de dois fatores.
                        </p>
                        
                        <div id="qr-loading">
                            <div class="spinner" style="margin: 2rem auto;"></div>
                            <p>Gerando QR Code...</p>
                        </div>
                        
                        <div id="qr-content" style="display: none;">
                            <div class="qr-code-wrapper">
                                <img id="qr-code" src="" alt="QR Code">
                            </div>
                            
                            <p style="font-size: 0.875rem; color: var(--gray-600);">
                                Escaneie o QR Code com seu aplicativo autenticador<br>
                                (Google Authenticator, Authy, etc.)
                            </p>
                            
                            <div class="secret-key" id="secret-key"></div>
                            <p style="font-size: 0.75rem; color: var(--gray-500);">
                                Ou digite esta chave manualmente no app
                            </p>
                            
                            <form id="activate-2fa-form" style="margin-top: 1.5rem;">
                                <div class="form-group">
                                    <label for="code">Digite o código gerado pelo app:</label>
                                    <input type="text" id="code" class="form-control" placeholder="000000" maxlength="6" required style="text-align: center; font-size: 1.5rem; letter-spacing: 0.5rem;">
                                </div>
                                
                                <div id="activate-alert"></div>
                                
                                <button type="submit" class="btn btn-primary btn-block" id="activate-btn">
                                    Ativar 2FA
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        try {
            const response = await API.auth.setup2FA();
            
            document.getElementById('qr-loading').style.display = 'none';
            document.getElementById('qr-content').style.display = 'block';
            document.getElementById('qr-code').src = response.qrCode;
            document.getElementById('secret-key').textContent = response.secret;
            
            document.getElementById('activate-2fa-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const code = document.getElementById('code').value;
                const btn = document.getElementById('activate-btn');
                const alertDiv = document.getElementById('activate-alert');
                
                btn.disabled = true;
                btn.innerHTML = 'Ativando...';
                alertDiv.innerHTML = '';
                
                try {
                    await API.auth.activate2FA(code);
                    Toast.success('2FA ativado com sucesso!');
                    this.navigate('dashboard');
                } catch (error) {
                    alertDiv.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
                    btn.disabled = false;
                    btn.innerHTML = 'Ativar 2FA';
                    document.getElementById('code').value = '';
                    document.getElementById('code').focus();
                }
            });
        } catch (error) {
            document.getElementById('qr-loading').innerHTML = `
                <div class="alert alert-danger">Erro ao gerar QR Code: ${error.message}</div>
            `;
        }
    },
    
    renderDashboard() {
        const user = Auth.user;
        const isAdmin = Auth.isAdmin();
        
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="dashboard">
                <aside class="sidebar" id="sidebar">
                    <div class="sidebar-header">
                        <h1>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clip-rule="evenodd" />
                            </svg>
                            Senhas
                        </h1>
                    </div>
                    
                    <nav class="sidebar-nav">
                        <div class="nav-section">
                            <div class="nav-section-title">Menu</div>
                            <a class="nav-item active" data-page="passwords" href="#">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                </svg>
                                Senhas
                            </a>
                            ${isAdmin ? `
                            <a class="nav-item" data-page="companies" href="#">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                                </svg>
                                Empresas
                            </a>
                            <a class="nav-item" data-page="users" href="#">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="9" cy="7" r="4"></circle>
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                </svg>
                                Usuários
                            </a>
                            <a class="nav-item" data-page="logs" href="#">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                </svg>
                                Logs de Auditoria
                            </a>
                            <a class="nav-item" data-page="trash" href="#">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                                Lixeira
                            </a>
                            ` : ''}
                        </div>
                    </nav>
                    
                    <div class="sidebar-footer">
                        <div class="user-info">
                            <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                            <div class="user-details">
                                <div class="user-name">${user.name}</div>
                                <div class="user-role">${isAdmin ? 'Administrador' : 'Usuário'}</div>
                            </div>
                        </div>
                    </div>
                </aside>
                
                <main class="main-content">
                    <header class="header">
                        <div class="header-left">
                            <button class="menu-toggle" id="menu-toggle-btn">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="3" y1="12" x2="21" y2="12"></line>
                                    <line x1="3" y1="6" x2="21" y2="6"></line>
                                    <line x1="3" y1="18" x2="21" y2="18"></line>
                                </svg>
                            </button>
                            <div class="search-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <input type="text" placeholder="Buscar senhas..." id="search-input">
                            </div>
                        </div>
                        <div class="header-right">
                            <div class="dropdown" id="user-dropdown">
                                <button class="btn btn-secondary btn-sm" id="user-dropdown-btn">
                                    ${user.name}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="6 9 12 15 18 9"></polyline>
                                    </svg>
                                </button>
                                <div class="dropdown-menu">
                                    <a class="dropdown-item" href="#" id="reconfig-2fa-btn">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                        </svg>
                                        Reconfigurar 2FA
                                    </a>
                                    <div class="dropdown-divider"></div>
                                    <a class="dropdown-item danger" href="#" id="logout-btn">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                            <polyline points="16 17 21 12 16 7"></polyline>
                                            <line x1="21" y1="12" x2="9" y2="12"></line>
                                        </svg>
                                        Sair
                                    </a>
                                </div>
                            </div>
                        </div>
                    </header>
                    
                    <div class="content" id="page-content">
                        <!-- Conteúdo dinâmico -->
                    </div>
                </main>
            </div>
            
            <div class="toast-container" id="toast-container"></div>
            
            <div class="modal-overlay" id="modal-overlay">
                <div class="modal" id="modal-content"></div>
            </div>
        `;
        Session.init();

        this.initDashboardEvents();
        this.showPage('passwords');
        this.loadStats();
    },
    
    initDashboardEvents() {
        // Menu toggle
        document.getElementById('menu-toggle-btn').addEventListener('click', () => this.toggleSidebar());
        
        // Search
        document.getElementById('search-input').addEventListener('keyup', (e) => this.handleSearch(e));
        
        // User dropdown
        document.getElementById('user-dropdown-btn').addEventListener('click', () => this.toggleDropdown('user-dropdown'));
        
        // Reconfig 2FA
        document.getElementById('reconfig-2fa-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('setup-2fa');
        });
        
        // Logout
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
        
        // Nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) this.showPage(page);
            });
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'));
            }
        });
        
        // Modal overlay click
        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') {
                this.closeModal();
            }
        });
    },
    
    async showPage(page) {
        this.currentPage = page;
        
        // Atualizar nav
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === page) {
                item.classList.add('active');
            }
        });
        
        switch (page) {
            case 'passwords':
                await this.renderPasswordsPage();
                break;
            case 'companies':
                await Companies.load();
                break;
            case 'users':
                await Users.load();
                break;
            case 'logs':
                await Logs.load();
                break;
            case 'trash':
                await Trash.load();
                break;
        }
    },
    
    async renderPasswordsPage() {
        const user = Auth.user;
        const isAdmin = Auth.isAdmin();
        
        const container = document.getElementById('page-content');
        container.innerHTML = `
            <h1 class="page-title">Bem-vindo, ${user.name}!</h1>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon blue">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                    <div class="stat-value" id="stat-passwords">-</div>
                    <div class="stat-label">Senhas Cadastradas</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        </svg>
                    </div>
                    <div class="stat-value" id="stat-companies">-</div>
                    <div class="stat-label">Empresas</div>
                </div>
                ${isAdmin ? `
                <div class="stat-card">
                    <div class="stat-icon yellow">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <div class="stat-value" id="stat-users">-</div>
                    <div class="stat-label">Usuários</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon red">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </div>
                    <div class="stat-value" id="stat-trash">-</div>
                    <div class="stat-label">Na Lixeira</div>
                </div>
                ` : ''}
            </div>
            
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Senhas</h2>
                    ${isAdmin ? `
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-secondary btn-sm" id="manage-tags-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                                <line x1="7" y1="7" x2="7.01" y2="7"></line>
                            </svg>
                            Tags
                        </button>
                        <button class="btn btn-primary btn-sm" id="new-password-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            Nova Senha
                        </button>
                    </div>
                    ` : ''}
                </div>
                <div class="card-body" id="passwords-list">
                    <div class="loading-screen" style="padding: 2rem;">
                        <div class="spinner"></div>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listener for new password button
        const newPwdBtn = document.getElementById('new-password-btn');
        if (newPwdBtn) {
            newPwdBtn.addEventListener('click', () => Passwords.showCreateModal());
        }
        
        const tagsBtn = document.getElementById('manage-tags-btn');
        if (tagsBtn) {
            tagsBtn.addEventListener('click', () => Passwords.showTagsModal());
        }

        await Passwords.load();
    },
    
    async loadStats() {
        try {
            const stats = await API.stats();
            
            const el = (id) => document.getElementById(id);
            if (el('stat-passwords')) el('stat-passwords').textContent = stats.passwords;
            if (el('stat-companies')) el('stat-companies').textContent = stats.companies;
            if (el('stat-users')) el('stat-users').textContent = stats.users;
            if (el('stat-trash')) el('stat-trash').textContent = stats.trash;
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        }
    },
    
    handleSearch(event) {
        if (event.key === 'Enter') {
            const search = event.target.value.trim();
            Passwords.currentFilter = search ? { search } : {};
            Passwords.load();
        }
    },
    
    toggleSidebar() {
        document.getElementById('sidebar').classList.toggle('open');
    },
    
    toggleDropdown(id) {
        const dropdown = document.getElementById(id);
        dropdown.classList.toggle('open');
    },
    
    togglePassword(inputId) {
        const input = document.getElementById(inputId);
        input.type = input.type === 'password' ? 'text' : 'password';
    },
    
    openModal(content) {
        document.getElementById('modal-content').innerHTML = content;
        document.getElementById('modal-overlay').classList.add('active');
        this.initModalEvents();
    },
    
    closeModal() {
        document.getElementById('modal-overlay').classList.remove('active');
    },
    
    initModalEvents() {
        // Close button
        const closeBtn = document.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }
        
        // Cancel buttons
        document.querySelectorAll('[data-action="cancel"]').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });
    }
};

// Toast notifications
const Toast = {
    show(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${message}</span>`;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    },
    
    success(message) { this.show(message, 'success'); },
    error(message) { this.show(message, 'error'); },
    warning(message) { this.show(message, 'warning'); }
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});