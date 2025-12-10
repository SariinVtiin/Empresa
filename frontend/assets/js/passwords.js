// Passwords Module - VERSÃO COMPACTA COM "VER MAIS"
const Passwords = {
    list: [],
    companies: [],
    tags: [],
    currentFilter: {},
    revealTimers: {},

    async load() {
        try {
            const [passwords, companies, tags] = await Promise.all([
                API.passwords.list(this.currentFilter),
                API.companies.list(),
                API.tags.list()
            ]);
            
            this.list = passwords;
            this.companies = companies;
            this.tags = tags;
            
            this.render();
        } catch (error) {
            console.error('Erro ao carregar senhas:', error);
            Toast.error('Erro ao carregar senhas');
        }
    },

    render() {
        const container = document.getElementById('passwords-list');
        if (!container) return;

        const filtersHtml = `
            <div class="filters-bar">
                <div class="form-group">
                    <select id="filter-company" class="form-control">
                        <option value="">Todas as empresas</option>
                        ${this.companies.map(c => `
                            <option value="${c.id}" ${this.currentFilter.company_id == c.id ? 'selected' : ''}>
                                ${this.escapeHtml(c.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group" style="margin-bottom: 0; min-width: 200px;">
                    <select id="filter-folder" class="form-control">
                        <option value="">Todas as pastas</option>
                    </select>
                </div>
                <div class="form-group" style="margin-bottom: 0; min-width: 200px;">
                    <select id="filter-tag" class="form-control">
                        <option value="">Todas as tags</option>
                        ${this.tags.map(t => `
                            <option value="${t.id}" ${this.currentFilter.tag_id == t.id ? 'selected' : ''}>
                                ${this.escapeHtml(t.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <button class="btn btn-secondary" id="clear-filters-btn">Limpar</button>
            </div>
        `;

        if (this.list.length === 0) {
            container.innerHTML = filtersHtml + `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <h3>Nenhuma senha encontrada</h3>
                    <p>Clique em "Nova Senha" para adicionar.</p>
                </div>
            `;
            this.initFilterEvents();
            return;
        }

        container.innerHTML = filtersHtml + this.list.map(pwd => `
            <div class="password-item" data-id="${pwd.id}">
                <div class="password-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                </div>
                <div class="password-info">
                    <div class="password-title">${this.escapeHtml(pwd.title)}</div>
                    <div class="password-username">${this.escapeHtml(pwd.username)} • ${this.escapeHtml(pwd.company_name || '')}${pwd.folder_name ? ' / ' + this.escapeHtml(pwd.folder_name) : ''}</div>
                    ${pwd.tags && pwd.tags.length > 0 ? `
                        <div class="password-tags" style="margin-top: 0.25rem;">
                            ${pwd.tags.map(t => `
                                <span class="tag" style="background: ${t.color}20; color: ${t.color}; font-size: 0.7rem; padding: 0.1rem 0.4rem;">
                                    ${this.escapeHtml(t.name)}
                                </span>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
                <div class="password-value">
                    <span class="password-hidden" id="pwd-value-${pwd.id}">••••••••••••</span>
                </div>
                <div class="password-actions">
                    <button class="btn btn-icon btn-secondary btn-reveal" data-id="${pwd.id}" title="Mostrar senha">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                    <button class="btn btn-icon btn-secondary btn-copy" data-id="${pwd.id}" title="Copiar senha">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </button>
                    ${pwd.url ? `
                    <a href="${this.escapeHtml(pwd.url)}" target="_blank" class="btn btn-icon btn-secondary" title="Abrir URL">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                        </svg>
                    </a>
                    ` : ''}
                    ${Auth.isAdmin() ? `
                    <button class="btn btn-icon btn-secondary btn-edit" data-id="${pwd.id}" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="btn btn-icon btn-danger btn-delete" data-id="${pwd.id}" title="Excluir">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                    ` : ''}
                </div>
            </div>
        `).join('');

        this.initEvents();
        this.initFilterEvents();
        
        if (this.currentFilter.company_id) {
            this.loadFilterFolders(this.currentFilter.company_id);
        }
    },

    initEvents() {
        document.querySelectorAll('.btn-reveal').forEach(btn => {
            btn.addEventListener('click', () => this.reveal(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.btn-copy').forEach(btn => {
            btn.addEventListener('click', () => this.copy(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => this.showEditModal(parseInt(btn.dataset.id)));
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => this.confirmDelete(parseInt(btn.dataset.id)));
        });
    },

    initFilterEvents() {
        const companyFilter = document.getElementById('filter-company');
        if (companyFilter) {
            companyFilter.addEventListener('change', async (e) => {
                this.currentFilter.company_id = e.target.value || undefined;
                this.currentFilter.folder_id = undefined;
                
                if (e.target.value) {
                    await this.loadFilterFolders(e.target.value);
                } else {
                    document.getElementById('filter-folder').innerHTML = '<option value="">Todas as pastas</option>';
                }
                
                this.load();
            });
        }

        const folderFilter = document.getElementById('filter-folder');
        if (folderFilter) {
            folderFilter.addEventListener('change', (e) => {
                this.currentFilter.folder_id = e.target.value || undefined;
                this.load();
            });
        }

        const tagFilter = document.getElementById('filter-tag');
        if (tagFilter) {
            tagFilter.addEventListener('change', (e) => {
                this.currentFilter.tag_id = e.target.value || undefined;
                this.load();
            });
        }

        const clearBtn = document.getElementById('clear-filters-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.currentFilter = {};
                this.load();
            });
        }
    },

    async loadFilterFolders(companyId) {
        const select = document.getElementById('filter-folder');
        if (!select) return;

        try {
            const company = await API.companies.get(companyId);
            select.innerHTML = '<option value="">Todas as pastas</option>' +
                company.folders.map(f => 
                    `<option value="${f.id}" ${this.currentFilter.folder_id == f.id ? 'selected' : ''}>${this.escapeHtml(f.name)}</option>`
                ).join('');
        } catch (error) {
            select.innerHTML = '<option value="">Todas as pastas</option>';
        }
    },

    async reveal(id) {
        try {
            if (this.revealTimers[id]) {
                clearTimeout(this.revealTimers[id]);
            }

            const response = await API.passwords.reveal(id);
            const element = document.getElementById(`pwd-value-${id}`);
            
            if (element) {
                element.textContent = response.password;
                element.classList.remove('password-hidden');
                
                this.revealTimers[id] = setTimeout(() => {
                    element.textContent = '••••••••••••';
                    element.classList.add('password-hidden');
                }, 30000);
            }
        } catch (error) {
            Toast.error('Erro ao revelar senha');
        }
    },

    async copy(id) {
        try {
            const response = await API.passwords.reveal(id);
            
            await navigator.clipboard.writeText(response.password);
            Toast.success('Senha copiada! Será limpa em 30s');
            
            setTimeout(async () => {
                try {
                    await navigator.clipboard.writeText('');
                } catch (e) {}
            }, 30000);
        } catch (error) {
            Toast.error('Erro ao copiar senha');
        }
    },

    // NOVA VERSÃO COMPACTA: Renderizar checkboxes com limite de 3 tags visíveis
    renderTagsCheckboxes(selectedTags = []) {
        if (!this.tags || this.tags.length === 0) {
            return `
                <div class="empty-tags-message">
                    <span>Nenhuma tag cadastrada. <a href="#" id="create-first-tag">Criar primeira tag</a></span>
                </div>
            `;
        }

        const needsToggle = this.tags.length > 3;

        return `
            <div class="tags-selection-header">
                <span class="selection-count">
                    <span id="tags-selected-count">0</span> tag(s) selecionada(s)
                </span>
                <button type="button" class="btn-clear-tags" id="clear-all-tags">limpar</button>
            </div>
            <div class="tags-list" id="tags-list">
                ${this.tags.map(t => `
                    <label class="tag-checkbox">
                        <input type="checkbox" name="tags" value="${t.id}" ${selectedTags.includes(t.id) ? 'checked' : ''}>
                        <span class="tag" style="background: ${t.color}20; color: ${t.color}">
                            ${this.escapeHtml(t.name)}
                        </span>
                    </label>
                `).join('')}
            </div>
            ${needsToggle ? `
                <button type="button" class="btn-toggle-tags" id="toggle-tags-btn">
                    Ver todas (${this.tags.length})
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
            ` : ''}
        `;
    },

    // NOVA VERSÃO: Inicializar eventos com toggle "Ver mais/menos"
    initTagSelectionEvents() {
        const tagsContainer = document.querySelector('.tags-container');
        if (!tagsContainer) return;

        const tagsList = document.getElementById('tags-list');
        const toggleBtn = document.getElementById('toggle-tags-btn');

        // Toggle "Ver mais/menos"
        if (toggleBtn && tagsList) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const isExpanded = tagsList.classList.contains('expanded');
                
                if (isExpanded) {
                    tagsList.classList.remove('expanded');
                    toggleBtn.classList.remove('expanded');
                    toggleBtn.innerHTML = `
                        Ver todas (${this.tags.length})
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    `;
                } else {
                    tagsList.classList.add('expanded');
                    toggleBtn.classList.add('expanded');
                    toggleBtn.innerHTML = `
                        Ver menos
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    `;
                }
            });
        }

        // Contador de tags selecionadas
        const updateTagCount = () => {
            const countElement = document.getElementById('tags-selected-count');
            if (countElement) {
                const checkedBoxes = tagsContainer.querySelectorAll('input[type="checkbox"]:checked');
                countElement.textContent = checkedBoxes.length;
                
                // Animação de pulso
                countElement.style.animation = 'none';
                setTimeout(() => {
                    countElement.style.animation = 'pulseCount 0.3s ease';
                }, 10);
            }
        };

        // Limpar todas as seleções
        const clearAllBtn = document.getElementById('clear-all-tags');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', (e) => {
                e.preventDefault();
                tagsContainer.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
                    cb.checked = false;
                });
                updateTagCount();
            });
        }

        // Link para criar primeira tag
        const createFirstTagLink = document.getElementById('create-first-tag');
        if (createFirstTagLink) {
            createFirstTagLink.addEventListener('click', (e) => {
                e.preventDefault();
                App.closeModal();
                this.showTagsModal();
            });
        }

        // Atualizar contador
        tagsContainer.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                updateTagCount();
            }
        });

        // Inicializar contador
        updateTagCount();
    },

    showCreateModal() {
        const companiesOptions = this.companies.map(c => 
            `<option value="${c.id}">${this.escapeHtml(c.name)}</option>`
        ).join('');

        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Nova Senha</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="password-form">
                    <div class="form-group">
                        <label for="pwd-title">Título *</label>
                        <input type="text" id="pwd-title" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="pwd-username">Usuário/Login *</label>
                        <input type="text" id="pwd-username" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="pwd-password">Senha *</label>
                        <div class="input-group">
                            <input type="password" id="pwd-password" class="form-control" required>
                            <button type="button" class="toggle-password" id="toggle-modal-pwd">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" style="margin-top: 0.5rem" id="generate-pwd-btn">
                            Gerar senha segura
                        </button>
                    </div>
                    <div class="form-group">
                        <label for="pwd-url">URL</label>
                        <input type="url" id="pwd-url" class="form-control" placeholder="https://">
                    </div>
                    <div class="form-group">
                        <label for="pwd-company">Empresa *</label>
                        <select id="pwd-company" class="form-control" required>
                            <option value="">Selecione...</option>
                            ${companiesOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="pwd-folder">Pasta</label>
                        <select id="pwd-folder" class="form-control">
                            <option value="">Nenhuma</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Tags</label>
                        <div class="tags-container">
                            ${this.renderTagsCheckboxes()}
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="pwd-notes">Notas</label>
                        <textarea id="pwd-notes" class="form-control" rows="3"></textarea>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-pwd-btn">Salvar</button>
            </div>
        `);

        this.initModalFormEvents();
    },

    async showEditModal(id) {
        try {
            const pwd = await API.passwords.get(id);
            
            const companiesOptions = this.companies.map(c => 
                `<option value="${c.id}" ${c.id === pwd.company_id ? 'selected' : ''}>${this.escapeHtml(c.name)}</option>`
            ).join('');

            const pwdTagIds = pwd.tags ? pwd.tags.map(t => t.id) : [];

            App.openModal(`
                <div class="modal-header">
                    <h3 class="modal-title">Editar Senha</h3>
                    <button class="modal-close">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="password-form" data-id="${id}">
                        <div class="form-group">
                            <label for="pwd-title">Título *</label>
                            <input type="text" id="pwd-title" class="form-control" value="${this.escapeHtml(pwd.title)}" required>
                        </div>
                        <div class="form-group">
                            <label for="pwd-username">Usuário/Login *</label>
                            <input type="text" id="pwd-username" class="form-control" value="${this.escapeHtml(pwd.username)}" required>
                        </div>
                        <div class="form-group">
                            <label for="pwd-password">Nova Senha (deixe vazio para manter)</label>
                            <div class="input-group">
                                <input type="password" id="pwd-password" class="form-control">
                                <button type="button" class="toggle-password" id="toggle-modal-pwd">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                </button>
                            </div>
                            <button type="button" class="btn btn-secondary btn-sm" style="margin-top: 0.5rem" id="generate-pwd-btn">
                                Gerar senha segura
                            </button>
                        </div>
                        <div class="form-group">
                            <label for="pwd-url">URL</label>
                            <input type="url" id="pwd-url" class="form-control" value="${this.escapeHtml(pwd.url || '')}">
                        </div>
                        <div class="form-group">
                            <label for="pwd-company">Empresa *</label>
                            <select id="pwd-company" class="form-control" required>
                                <option value="">Selecione...</option>
                                ${companiesOptions}
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="pwd-folder">Pasta</label>
                            <select id="pwd-folder" class="form-control">
                                <option value="">Nenhuma</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Tags</label>
                            <div class="tags-container">
                                ${this.renderTagsCheckboxes(pwdTagIds)}
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="pwd-notes">Notas</label>
                            <textarea id="pwd-notes" class="form-control" rows="3">${this.escapeHtml(pwd.notes || '')}</textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                    <button class="btn btn-primary" id="save-pwd-btn">Salvar</button>
                </div>
            `);

            this.initModalFormEvents();

            if (pwd.company_id) {
                await this.loadFolders(pwd.company_id, pwd.folder_id);
            }
        } catch (error) {
            Toast.error('Erro ao carregar senha');
        }
    },

    initModalFormEvents() {
        const toggleBtn = document.getElementById('toggle-modal-pwd');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => App.togglePassword('pwd-password'));
        }

        const generateBtn = document.getElementById('generate-pwd-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generatePassword());
        }

        const companySelect = document.getElementById('pwd-company');
        if (companySelect) {
            companySelect.addEventListener('change', (e) => this.loadFolders(e.target.value));
        }

        const saveBtn = document.getElementById('save-pwd-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.save());
        }

        // Inicializar eventos de seleção de tags
        this.initTagSelectionEvents();
    },

    async loadFolders(companyId, selectedFolderId = null) {
        const select = document.getElementById('pwd-folder');
        if (!select || !companyId) return;

        try {
            const company = await API.companies.get(companyId);
            
            select.innerHTML = '<option value="">Nenhuma</option>' +
                company.folders.map(f => 
                    `<option value="${f.id}" ${f.id === selectedFolderId ? 'selected' : ''}>${this.escapeHtml(f.name)}</option>`
                ).join('');
        } catch (error) {
            select.innerHTML = '<option value="">Nenhuma</option>';
        }
    },

    async save() {
        const form = document.getElementById('password-form');
        const id = form.dataset.id;

        const data = {
            title: document.getElementById('pwd-title').value.trim(),
            username: document.getElementById('pwd-username').value.trim(),
            password: document.getElementById('pwd-password').value,
            url: document.getElementById('pwd-url').value || null,
            company_id: parseInt(document.getElementById('pwd-company').value),
            folder_id: document.getElementById('pwd-folder').value ? parseInt(document.getElementById('pwd-folder').value) : null,
            notes: document.getElementById('pwd-notes').value || null,
            tags: Array.from(document.querySelectorAll('input[name="tags"]:checked')).map(cb => parseInt(cb.value))
        };

        if (!data.title || !data.username || !data.company_id) {
            Toast.error('Preencha todos os campos obrigatórios');
            return;
        }

        if (!id && !data.password) {
            Toast.error('Senha é obrigatória');
            return;
        }

        try {
            if (id) {
                if (!data.password) delete data.password;
                await API.passwords.update(id, data);
                Toast.success('Senha atualizada com sucesso');
            } else {
                await API.passwords.create(data);
                Toast.success('Senha criada com sucesso');
            }

            App.closeModal();
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    confirmDelete(id) {
        const pwd = this.list.find(p => p.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Excluir Senha</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <p>Tem certeza que deseja mover a senha <strong>"${this.escapeHtml(pwd?.title || '')}"</strong> para a lixeira?</p>
                <p class="text-muted" style="font-size: 0.875rem; margin-top: 0.5rem;">
                    A senha poderá ser restaurada em até 30 dias.
                </p>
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
            await API.passwords.delete(id);
            Toast.success('Senha movida para lixeira');
            App.closeModal();
            this.load();
            App.loadStats();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    generatePassword() {
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=';
        let password = '';
        for (let i = 0; i < 16; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        document.getElementById('pwd-password').value = password;
        document.getElementById('pwd-password').type = 'text';
    },

    async showTagsModal() {
        try {
            const tags = await API.tags.list();
            
            App.openModal(`
                <div class="modal-header">
                    <h3 class="modal-title">Gerenciar Tags</h3>
                    <button class="modal-close">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                        <input type="text" id="new-tag-name" class="form-control" placeholder="Nome da tag">
                        <input type="color" id="new-tag-color" value="#3b82f6" style="width: 50px; height: 38px; padding: 2px; border: 1px solid var(--gray-300); border-radius: var(--border-radius);">
                        <button class="btn btn-primary" id="add-tag-btn">Adicionar</button>
                    </div>
                    
                    <div id="tags-list">
                        ${tags.length === 0 ? '<p class="text-muted">Nenhuma tag cadastrada.</p>' : 
                        tags.map(tag => `
                            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.5rem; border: 1px solid var(--gray-200); border-radius: var(--border-radius); margin-bottom: 0.5rem;">
                                <span class="tag" style="background: ${tag.color}20; color: ${tag.color};">
                                    ${this.escapeHtml(tag.name)}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-action="cancel">Fechar</button>
                </div>
            `);

            document.getElementById('add-tag-btn').addEventListener('click', async () => {
                const name = document.getElementById('new-tag-name').value.trim();
                const color = document.getElementById('new-tag-color').value;
                
                if (!name) {
                    Toast.error('Digite o nome da tag');
                    return;
                }

                try {
                    await API.tags.create({ name, color });
                    Toast.success('Tag criada com sucesso');
                    this.tags = await API.tags.list();
                    this.showTagsModal();
                } catch (error) {
                    Toast.error(error.message);
                }
            });
        } catch (error) {
            Toast.error('Erro ao carregar tags');
        }
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};