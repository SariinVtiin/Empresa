// Logs Module
const Logs = {
    list: [],

    async load() {
        try {
            this.list = await API.logs({ limit: 100 });
            this.render();
        } catch (error) {
            Toast.error('Erro ao carregar logs');
        }
    },

    render() {
        const container = document.getElementById('page-content');
        if (!container) return;

        container.innerHTML = `
            <h1 class="page-title">Logs de Auditoria</h1>

            <div class="card">
                <div class="card-body">
                    ${this.list.length === 0 ? `
                        <div class="empty-state">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                            </svg>
                            <h3>Nenhum log encontrado</h3>
                        </div>
                    ` : `
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Data/Hora</th>
                                        <th>Evento</th>
                                        <th>Usuário</th>
                                        <th>Senha</th>
                                        <th>IP</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${this.list.map(log => `
                                        <tr>
                                            <td>${this.formatDateTime(log.created_at)}</td>
                                            <td>
                                                <span class="tag ${this.getEventTagClass(log.event_type)}">
                                                    ${this.formatEventType(log.event_type)}
                                                </span>
                                            </td>
                                            <td>${this.escapeHtml(log.user_name || log.user_email || '-')}</td>
                                            <td>${this.escapeHtml(log.password_title || '-')}</td>
                                            <td><code>${log.ip_address || '-'}</code></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        `;
    },

    formatEventType(type) {
        const types = {
            'LOGIN_SUCCESS': 'Login realizado',
            'LOGIN_FAILED': 'Login falhou',
            'LOGOUT': 'Logout',
            'ACCOUNT_LOCKED': 'Conta bloqueada',
            '2FA_ENABLED': '2FA ativado',
            '2FA_FAILED': '2FA falhou',
            'PASSWORD_CREATED': 'Senha criada',
            'PASSWORD_UPDATED': 'Senha atualizada',
            'PASSWORD_DELETED': 'Senha excluída',
            'PASSWORD_VIEWED': 'Senha visualizada',
            'PASSWORD_RESTORED': 'Senha restaurada',
            'PASSWORD_PERMANENT_DELETE': 'Exclusão permanente',
            'USER_CREATED': 'Usuário criado',
            'USER_UPDATED': 'Usuário atualizado',
            'USER_DELETED': 'Usuário excluído',
            'COMPANY_CREATED': 'Empresa criada',
            'COMPANY_UPDATED': 'Empresa atualizada',
            'COMPANY_DELETED': 'Empresa excluída'
        };
        return types[type] || type;
    },

    getEventTagClass(type) {
        if (type.includes('FAILED') || type.includes('LOCKED') || type.includes('PERMANENT_DELETE')) {
            return 'tag-urgente';
        }
        if (type.includes('VIEWED')) {
            return 'tag-suporte';
        }
        if (type.includes('CREATED') || type.includes('SUCCESS') || type.includes('ENABLED') || type.includes('RESTORED')) {
            return 'tag-financeiro';
        }
        if (type.includes('DELETED')) {
            return 'tag-marketing';
        }
        return 'tag-desenvolvimento';
    },

    formatDateTime(date) {
        return new Date(date).toLocaleString('pt-BR');
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};