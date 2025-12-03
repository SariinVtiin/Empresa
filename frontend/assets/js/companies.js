// Companies Module
const Companies = {
    list: [],

    async load() {
        try {
            this.list = await API.companies.list();
            this.render();
        } catch (error) {
            Toast.error('Erro ao carregar empresas');
        }
    },

    render() {
        const container = document.getElementById('page-content');
        if (!container) return;

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h1 class="page-title" style="margin-bottom: 0;">Empresas</h1>
                <button class="btn btn-primary" id="new-company-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Nova Empresa
                </button>
            </div>

            <div class="card">
                <div class="card-body" id="companies-list">
                    ${this.list.length === 0 ? `
                        <div class="empty-state">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                            </svg>
                            <h3>Nenhuma empresa cadastrada</h3>
                            <p>Clique em "Nova Empresa" para adicionar.</p>
                        </div>
                    ` : `
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Senhas</th>
                                        <th>Criado em</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${this.list.map(company => `
                                        <tr>
                                            <td>
                                                <strong>${this.escapeHtml(company.name)}</strong>
                                            </td>
                                            <td>${company.passwords_count || 0}</td>
                                            <td>${this.formatDate(company.created_at)}</td>
                                            <td>
                                                <div class="password-actions">
                                                    <button class="btn btn-icon btn-secondary btn-folders" data-id="${company.id}" title="Pastas">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                                                        </svg>
                                                    </button>
                                                    <button class="btn btn-icon btn-secondary btn-edit" data-id="${company.id}" title="Editar">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                        </svg>
                                                    </button>
                                                    <button class="btn btn-icon btn-danger btn-delete" data-id="${company.id}" title="Excluir">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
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
        // New company button
        const newBtn = document.getElementById('new-company-btn');
        if (newBtn) {
            newBtn.addEventListener('click', () => this.showCreateModal());
        }

        // Folders buttons
        document.querySelectorAll('.btn-folders').forEach(btn => {
            btn.addEventListener('click', () => this.showFolders(parseInt(btn.dataset.id)));
        });

        // Edit buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => this.showEditModal(parseInt(btn.dataset.id)));
        });

        // Delete buttons
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => this.confirmDelete(parseInt(btn.dataset.id)));
        });
    },

    showCreateModal() {
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Nova Empresa</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="company-form">
                    <div class="form-group">
                        <label for="company-name">Nome da Empresa *</label>
                        <input type="text" id="company-name" class="form-control" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-company-btn">Salvar</button>
            </div>
        `);
        
        document.getElementById('company-name').focus();
        document.getElementById('save-company-btn').addEventListener('click', () => this.save());
    },

    showEditModal(id) {
        const company = this.list.find(c => c.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Editar Empresa</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="company-form" data-id="${id}">
                    <div class="form-group">
                        <label for="company-name">Nome da Empresa *</label>
                        <input type="text" id="company-name" class="form-control" value="${this.escapeHtml(company.name)}" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-company-btn">Salvar</button>
            </div>
        `);

        document.getElementById('company-name').focus();
        document.getElementById('save-company-btn').addEventListener('click', () => this.save());
    },

    async showFolders(companyId) {
        try {
            const company = await API.companies.get(companyId);
            
            App.openModal(`
                <div class="modal-header">
                    <h3 class="modal-title">Pastas - ${this.escapeHtml(company.name)}</h3>
                    <button class="modal-close">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    <div style="margin-bottom: 1rem;">
                        <div style="display: flex; gap: 0.5rem;">
                            <input type="text" id="new-folder-name" class="form-control" placeholder="Nome da nova pasta">
                            <button class="btn btn-primary" id="add-folder-btn">Adicionar</button>
                        </div>
                    </div>
                    
                    <div id="folders-list">
                        ${company.folders.length === 0 ? `
                            <p class="text-muted">Nenhuma pasta cadastrada.</p>
                        ` : company.folders.map(folder => `
                            <div class="folder-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; border: 1px solid var(--gray-200); border-radius: var(--border-radius); margin-bottom: 0.5rem;">
                                <span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--warning); margin-right: 0.5rem;">
                                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                                    </svg>
                                    ${this.escapeHtml(folder.name)}
                                    <span class="text-muted" style="font-size: 0.875rem;">(${folder.passwords_count || 0} senhas)</span>
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-action="cancel">Fechar</button>
                </div>
            `);

            document.getElementById('add-folder-btn').addEventListener('click', () => this.createFolder(companyId));
            document.getElementById('new-folder-name').addEventListener('keyup', (e) => {
                if (e.key === 'Enter') this.createFolder(companyId);
            });
        } catch (error) {
            Toast.error('Erro ao carregar pastas');
        }
    },

    async createFolder(companyId) {
        const input = document.getElementById('new-folder-name');
        const name = input.value.trim();
        
        if (!name) {
            Toast.error('Digite o nome da pasta');
            return;
        }

        try {
            await API.companies.createFolder(companyId, { name });
            Toast.success('Pasta criada com sucesso');
            this.showFolders(companyId);
        } catch (error) {
            Toast.error(error.message);
        }
    },

    async save() {
        const form = document.getElementById('company-form');
        const id = form.dataset.id;
        const name = document.getElementById('company-name').value.trim();

        if (!name) {
            Toast.error('Nome é obrigatório');
            return;
        }

        try {
            if (id) {
                await API.companies.update(id, { name });
                Toast.success('Empresa atualizada com sucesso');
            } else {
                await API.companies.create({ name });
                Toast.success('Empresa criada com sucesso');
            }

            App.closeModal();
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    confirmDelete(id) {
        const company = this.list.find(c => c.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Excluir Empresa</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="alert alert-danger">
                    <strong>Atenção!</strong> Ao excluir a empresa, todas as senhas vinculadas serão movidas para a lixeira.
                </div>
                <p>Tem certeza que deseja excluir a empresa <strong>"${this.escapeHtml(company?.name || '')}"</strong>?</p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-danger" id="confirm-delete-btn">Excluir</button>
            </div>
        `);

        document.getElementById('confirm-delete-btn').addEventListener('click', () => this.delete(id));
    },

    async delete(id) {
        try {
            await API.companies.delete(id);
            Toast.success('Empresa excluída com sucesso');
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