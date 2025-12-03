// Trash Module
const Trash = {
    list: [],

    async load() {
        try {
            this.list = await API.passwords.trash();
            this.render();
        } catch (error) {
            Toast.error('Erro ao carregar lixeira');
        }
    },

    render() {
        const container = document.getElementById('page-content');
        if (!container) return;

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h1 class="page-title" style="margin-bottom: 0;">Lixeira</h1>
                ${this.list.length > 0 ? `
                <button class="btn btn-danger" id="empty-trash-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    Esvaziar Lixeira
                </button>
                ` : ''}
            </div>

            <div class="alert alert-warning" style="margin-bottom: 1.5rem;">
                Senhas na lixeira são excluídas permanentemente após <strong>30 dias</strong>.
            </div>

            <div class="card">
                <div class="card-body">
                    ${this.list.length === 0 ? `
                        <div class="empty-state">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                            <h3>Lixeira vazia</h3>
                            <p>Nenhuma senha na lixeira.</p>
                        </div>
                    ` : `
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Título</th>
                                        <th>Empresa</th>
                                        <th>Excluído em</th>
                                        <th>Expira em</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${this.list.map(pwd => `
                                        <tr>
                                            <td><strong>${this.escapeHtml(pwd.title)}</strong></td>
                                            <td>${this.escapeHtml(pwd.company_name || '-')}</td>
                                            <td>${this.formatDate(pwd.deleted_at)}</td>
                                            <td>
                                                <span class="tag ${pwd.days_remaining <= 7 ? 'tag-urgente' : 'tag-suporte'}">
                                                    ${pwd.days_remaining} dias
                                                </span>
                                            </td>
                                            <td>
                                                <div class="password-actions">
                                                    <button class="btn btn-icon btn-success btn-restore" data-id="${pwd.id}" title="Restaurar">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                                                            <path d="M3 3v5h5"></path>
                                                        </svg>
                                                    </button>
                                                    <button class="btn btn-icon btn-danger btn-permanent-delete" data-id="${pwd.id}" title="Excluir permanentemente">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                            <line x1="10" y1="11" x2="10" y2="17"></line>
                                                            <line x1="14" y1="11" x2="14" y2="17"></line>
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        `;

        this.initEvents();
    },

    initEvents() {
        // Empty trash button
        const emptyBtn = document.getElementById('empty-trash-btn');
        if (emptyBtn) {
            emptyBtn.addEventListener('click', () => this.confirmEmptyAll());
        }

        // Restore buttons
        document.querySelectorAll('.btn-restore').forEach(btn => {
            btn.addEventListener('click', () => this.restore(parseInt(btn.dataset.id)));
        });

        // Permanent delete buttons
        document.querySelectorAll('.btn-permanent-delete').forEach(btn => {
            btn.addEventListener('click', () => this.confirmPermanentDelete(parseInt(btn.dataset.id)));
        });
    },

    async restore(id) {
        try {
            await API.passwords.restore(id);
            Toast.success('Senha restaurada com sucesso');
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    confirmPermanentDelete(id) {
        const pwd = this.list.find(p => p.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Excluir Permanentemente</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="alert alert-danger">
                    <strong>⚠️ ATENÇÃO:</strong> Esta ação é IRREVERSÍVEL!
                </div>
                <p>Tem certeza que deseja excluir permanentemente a senha <strong>"${this.escapeHtml(pwd?.title || '')}"</strong>?</p>
                <div class="form-group" style="margin-top: 1rem;">
                    <label>Digite <strong>CONFIRMAR</strong> para prosseguir:</label>
                    <input type="text" id="confirm-delete" class="form-control">
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-danger" id="confirm-permanent-delete-btn">Excluir Permanentemente</button>
            </div>
        `);

        document.getElementById('confirm-permanent-delete-btn').addEventListener('click', () => this.permanentDelete(id));
    },

    async permanentDelete(id) {
        const confirm = document.getElementById('confirm-delete').value;
        
        if (confirm !== 'CONFIRMAR') {
            Toast.error('Digite CONFIRMAR para prosseguir');
            return;
        }

        try {
            await API.passwords.permanentDelete(id);
            Toast.success('Senha excluída permanentemente');
            App.closeModal();
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    confirmEmptyAll() {
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Esvaziar Lixeira</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="alert alert-danger">
                    <strong>⚠️ ATENÇÃO:</strong> Esta ação é IRREVERSÍVEL!
                </div>
                <p>Tem certeza que deseja excluir permanentemente <strong>TODAS</strong> as ${this.list.length} senhas da lixeira?</p>
                <div class="form-group" style="margin-top: 1rem;">
                    <label>Digite <strong>CONFIRMAR</strong> para prosseguir:</label>
                    <input type="text" id="confirm-empty" class="form-control">
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-danger" id="confirm-empty-btn">Esvaziar Lixeira</button>
            </div>
        `);

        document.getElementById('confirm-empty-btn').addEventListener('click', () => this.emptyAll());
    },

    async emptyAll() {
        const confirm = document.getElementById('confirm-empty').value;
        
        if (confirm !== 'CONFIRMAR') {
            Toast.error('Digite CONFIRMAR para prosseguir');
            return;
        }

        try {
            for (let pwd of this.list) {
                await API.passwords.permanentDelete(pwd.id);
            }
            Toast.success('Lixeira esvaziada com sucesso');
            App.closeModal();
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    formatDate(date) {
        return new Date(date).toLocaleDateString('pt-BR');
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};