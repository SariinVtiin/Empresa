// Tags Module
const Tags = {
    list: [],

    async load() {
        try {
            this.list = await API.tags.list();
            this.render();
        } catch (error) {
            Toast.error('Erro ao carregar tags');
        }
    },

    render() {
        const container = document.getElementById('page-content');
        if (!container) return;

        container.innerHTML = `
            <div class="page-header">
                <h1 class="page-title">Tags</h1>
                <button class="btn btn-primary" id="new-tag-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Nova Tag
                </button>
            </div>

            <div class="card">
                <div class="card-body">
                    ${this.list.length === 0 ? `
                        <div class="empty-state">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                                <line x1="7" y1="7" x2="7.01" y2="7"></line>
                            </svg>
                            <h3>Nenhuma tag cadastrada</h3>
                            <p>Clique em "Nova Tag" para adicionar.</p>
                        </div>
                    ` : `
                        <div class="tags-grid">
                            ${this.list.map(tag => `
                                <div class="tag-card" data-id="${tag.id}">
                                    <div class="tag-card-icon" style="background: ${tag.color}20; border-color: ${tag.color}">
                                        ${tag.icon 
                                            ? `<img src="${tag.icon}" alt="${this.escapeHtml(tag.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                               <span class="tag-icon-fallback" style="display:none; color: ${tag.color}">${tag.name.charAt(0).toUpperCase()}</span>`
                                            : `<span style="color: ${tag.color}; font-size: 1.5rem; font-weight: bold;">${tag.name.charAt(0).toUpperCase()}</span>`
                                        }
                                    </div>
                                    <div class="tag-card-info">
                                        <h3 class="tag-card-name">${this.escapeHtml(tag.name)}</h3>
                                        ${tag.description ? `<p class="tag-card-desc">${this.escapeHtml(tag.description)}</p>` : ''}
                                    </div>
                                    <div class="tag-card-actions">
                                        <button class="btn btn-icon btn-secondary btn-edit" data-id="${tag.id}" title="Editar">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                            </svg>
                                        </button>
                                        <button class="btn btn-icon btn-danger btn-delete" data-id="${tag.id}" title="Excluir">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
            </div>
        `;

        this.initEvents();
    },

    initEvents() {
        // New tag button
        const newBtn = document.getElementById('new-tag-btn');
        if (newBtn) {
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
                <h3 class="modal-title">Nova Tag</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="tag-form">
                    <div class="form-group">
                        <label for="tag-name">Nome *</label>
                        <input type="text" id="tag-name" class="form-control" placeholder="Ex: Anydesk, TeamViewer, Gmail..." required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group" style="flex: 1;">
                            <label for="tag-color">Cor</label>
                            <input type="color" id="tag-color" value="#3b82f6" class="form-control-color">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="tag-description">Descrição (opcional)</label>
                        <input type="text" id="tag-description" class="form-control" placeholder="Descrição da tag...">
                    </div>
                    
                    <div class="form-group">
                        <label>Ícone (opcional)</label>
                        <div class="icon-upload-area" id="icon-upload-area">
                            <div class="icon-preview" id="icon-preview">
                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                    <polyline points="21 15 16 10 5 21"></polyline>
                                </svg>
                                <span>Clique ou arraste uma imagem</span>
                            </div>
                            <input type="file" id="tag-icon" accept="image/*" style="display: none;">
                        </div>
                        <small class="form-hint">Recomendado: 64x64 pixels, PNG ou JPG</small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-tag-btn">Salvar</button>
            </div>
        `);

        this.initModalEvents();
    },

    async showEditModal(id) {
        const tag = this.list.find(t => t.id === id);
        if (!tag) return;

        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Editar Tag</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <form id="tag-form" data-id="${id}">
                    <div class="form-group">
                        <label for="tag-name">Nome *</label>
                        <input type="text" id="tag-name" class="form-control" value="${this.escapeHtml(tag.name)}" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group" style="flex: 1;">
                            <label for="tag-color">Cor</label>
                            <input type="color" id="tag-color" value="${tag.color || '#3b82f6'}" class="form-control-color">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="tag-description">Descrição (opcional)</label>
                        <input type="text" id="tag-description" class="form-control" value="${this.escapeHtml(tag.description || '')}">
                    </div>
                    
                    <div class="form-group">
                        <label>Ícone</label>
                        <div class="icon-upload-area" id="icon-upload-area">
                            <div class="icon-preview" id="icon-preview">
                                ${tag.icon 
                                    ? `<img src="${tag.icon}" alt="${this.escapeHtml(tag.name)}" id="current-icon">
                                       <button type="button" class="btn-remove-icon" id="remove-icon-btn" title="Remover ícone">×</button>`
                                    : `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                        <polyline points="21 15 16 10 5 21"></polyline>
                                       </svg>
                                       <span>Clique ou arraste uma imagem</span>`
                                }
                            </div>
                            <input type="file" id="tag-icon" accept="image/*" style="display: none;">
                        </div>
                        <small class="form-hint">Recomendado: 64x64 pixels, PNG ou JPG</small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" data-action="cancel">Cancelar</button>
                <button class="btn btn-primary" id="save-tag-btn">Salvar</button>
            </div>
        `);

        this.initModalEvents(tag.icon);
    },

    initModalEvents(existingIcon = null) {
        const uploadArea = document.getElementById('icon-upload-area');
        const fileInput = document.getElementById('tag-icon');
        const preview = document.getElementById('icon-preview');
        const saveBtn = document.getElementById('save-tag-btn');
        const removeBtn = document.getElementById('remove-icon-btn');

        let selectedIcon = null;
        let removeIcon = false;

        // Click to upload
        uploadArea.addEventListener('click', (e) => {
            if (e.target.id !== 'remove-icon-btn') {
                fileInput.click();
            }
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleImageSelect(file);
            }
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                handleImageSelect(file);
            }
        });

        // Remove icon button
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeIcon = true;
                selectedIcon = null;
                preview.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                    <span>Clique ou arraste uma imagem</span>
                `;
            });
        }

        function handleImageSelect(file) {
            if (file.size > 2 * 1024 * 1024) {
                Toast.error('Imagem muito grande. Máximo 2MB.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                selectedIcon = e.target.result;
                removeIcon = false;
                preview.innerHTML = `
                    <img src="${selectedIcon}" alt="Preview">
                    <button type="button" class="btn-remove-icon" id="remove-icon-btn-new" title="Remover">×</button>
                `;
                
                // Add event to new remove button
                document.getElementById('remove-icon-btn-new').addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    selectedIcon = null;
                    removeIcon = true;
                    preview.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                        <span>Clique ou arraste uma imagem</span>
                    `;
                });
            };
            reader.readAsDataURL(file);
        }

        // Save button
        saveBtn.addEventListener('click', async () => {
            const form = document.getElementById('tag-form');
            const id = form.dataset.id;
            
            const data = {
                name: document.getElementById('tag-name').value.trim(),
                color: document.getElementById('tag-color').value,
                description: document.getElementById('tag-description').value.trim() || null
            };

            if (!data.name) {
                Toast.error('Nome é obrigatório');
                return;
            }

            if (selectedIcon) {
                data.icon = selectedIcon;
            }

            if (removeIcon) {
                data.removeIcon = true;
            }

            try {
                saveBtn.disabled = true;
                saveBtn.textContent = 'Salvando...';

                if (id) {
                    await API.tags.update(id, data);
                    Toast.success('Tag atualizada com sucesso');
                } else {
                    await API.tags.create(data);
                    Toast.success('Tag criada com sucesso');
                }

                App.closeModal();
                this.load();
            } catch (error) {
                Toast.error(error.message);
                saveBtn.disabled = false;
                saveBtn.textContent = 'Salvar';
            }
        });
    },

    confirmDelete(id) {
        const tag = this.list.find(t => t.id === id);
        
        App.openModal(`
            <div class="modal-header">
                <h3 class="modal-title">Excluir Tag</h3>
                <button class="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                <p>Tem certeza que deseja excluir a tag <strong>"${this.escapeHtml(tag?.name || '')}"</strong>?</p>
                <p class="text-muted" style="font-size: 0.875rem; margin-top: 0.5rem;">
                    A tag será removida de todas as senhas associadas.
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
            await API.tags.delete(id);
            Toast.success('Tag excluída com sucesso');
            App.closeModal();
            this.load();
        } catch (error) {
            Toast.error(error.message);
        }
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};