// Users Module
const Users = {
    list: [],

    async load() {
        try {
            this.list = await API.users.list();
            this.render();
        } catch (error) {
            Toast.error('Erro ao carregar usuários');
        }
    },

    render() {
        const container = document.getElementById('page-content');
        if (!container) return;

        const commonUsers = this.list.filter(u => u.type === 'user').length;

        container.innerHTML = `
            <div class="page-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h1 class="page-title" style="margin-bottom: 0;">Usuários</h1>
                <button class="btn btn-primary" id="new-user-btn" ${commonUsers >= 3 ? 'disabled title="Limite de 3 usuários comuns atingido"' : ''}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Novo Usuário
                </button>
            </div>

            <div class="alert alert-info" style="margin-bottom: 1.5rem;">
                Usuários comuns: <strong>${commonUsers}/3</strong> (limite máximo)
            </div>

            <div class="card">
                <div class="card-body">
                    ${this.list.length === 0 ? `
                        <div class="empty-state">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                            </svg>
                            <h3>Nenhum usuário cadastrado</h3>
                            <p>Clique em "Novo Usuário" para adicionar.</p>
                        </div>
                    ` : `
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Email</th>
                                        <th>Tipo</th>
                                        <th>2FA</th>
                                        <th>Status</th>
                                        <th>Criado em</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${this.list.map(user => `
                                        <tr>
                                            <td><strong>${this.escapeHtml(user.name)}</strong></td>
                                            <td>${this.escapeHtml(user.email)}</td>
                                            <td>
                                                <span class="tag ${user.type === 'admin' ? 'tag-urgente' : 'tag-suporte'}">
                                                    ${user.type === 'admin' ? 'Admin' : 'Usuário'}
                                                </span>
                                            </td>
                                            <td>
                                                ${user.totp_enabled ? 
                                                    '<span style="color: var(--success);">✓ Ativo</span>' : 
                                                    '<span style="color: var(--gray-400);">Não configurado</span>'}
                                            </td>
                                            <td>
                                                <span class="tag ${user.is_active ? 'tag-financeiro' : 'tag-urgente'}">
                                                    ${user.is_active ? 'Ativo' : 'Inativo'}
                                                </span>
                                            </td>
                                            <td>${this.formatDate(user.created_at)}</td>
                                            <td>
                                                <div class="password-actions">
                                                    <button class="btn btn-icon btn-secondary btn-edit" data-id="${user.id}" title="Editar">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                        </svg>
                                                    </button>
                                                    ${user.id !== Auth.user.id ? `
                                                    <button class="btn btn-icon btn-danger btn-delete" data-id="${user.id}" title="Excluir">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        </svg>
                                                    </button>
                                                    ` : ''}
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
        // New user button
        const newBtn = document.getElementById('new-user-btn');
        if (newBtn && !newBtn.disabled) {
            newBtn.addEventListener('click', () => this.showCreateModal());
        }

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
                <h3 class="modal-title">Novo Usuário</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="user-form">
                    <div class="form-group">
                        <label for="user-name">Nome *</label>
                        <input type="text" id="user-name" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="user-email">Email *</label>
                        <input type="email" id="user-email" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="user-password">Senha *</label>
                        <input type="password" id="user-password" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="user-type">Tipo *</label>
                        <select id="user-type" class="form-control" required>
                            <option value="user">Usuário Comum</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-user-btn">Salvar</button>
            </div>
        `);

        document.getElementById('user-name').focus();
        document.getElementById('save-user-btn').addEventListener('click', () => this.save());
    },

    showEditModal(id) {
        const user = this.list.find(u => u.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Editar Usuário</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="user-form" data-id="${id}">
                    <div class="form-group">
                        <label for="user-name">Nome *</label>
                        <input type="text" id="user-name" class="form-control" value="${this.escapeHtml(user.name)}" required>
                    </div>
                    <div class="form-group">
                        <label for="user-email">Email *</label>
                        <input type="email" id="user-email" class="form-control" value="${this.escapeHtml(user.email)}" required>
                    </div>
                    <div class="form-group">
                        <label for="user-active">Status</label>
                        <select id="user-active" class="form-control">
                            <option value="1" ${user.is_active ? 'selected' : ''}>Ativo</option>
                            <option value="0" ${!user.is_active ? 'selected' : ''}>Inativo</option>
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-user-btn">Salvar</button>
            </div>
        `);

        document.getElementById('user-name').focus();
        document.getElementById('save-user-btn').addEventListener('click', () => this.save());
    },

    async save() {
        const form = document.getElementById('user-form');
        const id = form.dataset.id;

        const data = {
            name: document.getElementById('user-name').value.trim(),
            email: document.getElementById('user-email').value.trim()
        };

        if (!id) {
            data.password = document.getElementById('user-password').value;
            data.type = document.getElementById('user-type').value;
        } else {
            data.is_active = document.getElementById('user-active').value === '1';
        }

        if (!data.name || !data.email) {
            Toast.error('Preencha todos os campos obrigatórios');
            return;
        }

        if (!id && !data.password) {
            Toast.error('Senha é obrigatória');
            return;
        }

        try {
            if (id) {
                await API.users.update(id, data);
                Toast.success('Usuário atualizado com sucesso');
            } else {
                await API.users.create(data);
                Toast.success('Usuário criado com sucesso');
            }

            App.closeModal();
            this.load();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    confirmDelete(id) {
        const user = this.list.find(u => u.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Excluir Usuário</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <p>Tem certeza que deseja excluir o usuário <strong>"${this.escapeHtml(user?.name || '')}"</strong>?</p>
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
            await API.users.delete(id);
            Toast.success('Usuário excluído com sucesso');
            App.closeModal();
            this.load();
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