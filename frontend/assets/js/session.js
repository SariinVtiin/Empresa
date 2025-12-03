// Session Module - Controle de inatividade
const Session = {
    timeout: 10 * 60 * 1000, // 10 minutos em milissegundos
    warningTime: 60 * 1000, // Aviso 1 minuto antes
    timer: null,
    warningTimer: null,
    warningShown: false,

    init() {
        if (!Auth.isLoggedIn()) return;

        this.resetTimer();
        this.setupListeners();
    },

    setupListeners() {
        // Eventos que resetam o timer
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
        
        events.forEach(event => {
            document.addEventListener(event, () => this.resetTimer(), true);
        });
    },

    resetTimer() {
        // Limpar timers existentes
        if (this.timer) clearTimeout(this.timer);
        if (this.warningTimer) clearTimeout(this.warningTimer);
        
        // Esconder aviso se estiver visível
        if (this.warningShown) {
            this.hideWarning();
        }

        // Timer para aviso (1 minuto antes)
        this.warningTimer = setTimeout(() => {
            this.showWarning();
        }, this.timeout - this.warningTime);

        // Timer para logout
        this.timer = setTimeout(() => {
            this.sessionExpired();
        }, this.timeout);
    },

    showWarning() {
        this.warningShown = true;
        
        // Criar elemento de aviso
        const warning = document.createElement('div');
        warning.id = 'session-warning';
        warning.innerHTML = `
            <div style="position: fixed; bottom: 20px; right: 20px; background: var(--warning); color: white; padding: 1rem 1.5rem; border-radius: var(--border-radius); box-shadow: var(--shadow-lg); z-index: 3000; display: flex; align-items: center; gap: 1rem;">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <div>
                    <strong>Sessão expirando!</strong><br>
                    <span style="font-size: 0.875rem;">Você será desconectado em 1 minuto por inatividade.</span>
                </div>
                <button id="session-keep-alive" style="background: white; color: var(--warning); border: none; padding: 0.5rem 1rem; border-radius: var(--border-radius); cursor: pointer; font-weight: 500;">
                    Continuar
                </button>
            </div>
        `;
        
        document.body.appendChild(warning);
        
        document.getElementById('session-keep-alive').addEventListener('click', () => {
            this.resetTimer();
        });
    },

    hideWarning() {
        this.warningShown = false;
        const warning = document.getElementById('session-warning');
        if (warning) {
            warning.remove();
        }
    },

    sessionExpired() {
        this.hideWarning();
        
        // Mostrar mensagem
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Sessão Expirada</h3>
            </div>
            <div class="modal-body">
                <div class="alert alert-warning">
                    <strong>Sua sessão expirou por inatividade.</strong>
                </div>
                <p>Por segurança, você foi desconectado após 10 minutos sem atividade.</p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" id="session-login-btn">Fazer Login</button>
            </div>
        `);

        document.getElementById('session-login-btn').addEventListener('click', () => {
            Auth.logout();
        });

        // Forçar logout após 5 segundos
        setTimeout(() => {
            Auth.logout();
        }, 5000);
    },

    destroy() {
        if (this.timer) clearTimeout(this.timer);
        if (this.warningTimer) clearTimeout(this.warningTimer);
        this.hideWarning();
    }
};