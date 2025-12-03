const TagModel = require('../models/tag.model');
const path = require('path');
const fs = require('fs');

// Diretório para salvar ícones
const ICONS_DIR = path.join(__dirname, '../../../frontend/assets/icons/tags');

// Garantir que o diretório existe
if (!fs.existsSync(ICONS_DIR)) {
    fs.mkdirSync(ICONS_DIR, { recursive: true });
}

const TagController = {
    // GET /api/tags
    async list(req, res) {
        try {
            const tags = await TagModel.findAll();
            res.json(tags);
        } catch (error) {
            console.error('Erro ao listar tags:', error);
            res.status(500).json({ error: 'Erro ao listar tags' });
        }
    },

    // GET /api/tags/:id
    async get(req, res) {
        try {
            const tag = await TagModel.findById(req.params.id);
            if (!tag) {
                return res.status(404).json({ error: 'Tag não encontrada' });
            }
            res.json(tag);
        } catch (error) {
            console.error('Erro ao buscar tag:', error);
            res.status(500).json({ error: 'Erro ao buscar tag' });
        }
    },

    // POST /api/tags
    async create(req, res) {
        try {
            const { name, color, description, icon } = req.body;

            if (!name || name.trim() === '') {
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            // Verificar se já existe tag com esse nome
            const existing = await TagModel.findByName(name.trim());
            if (existing) {
                return res.status(400).json({ error: 'Já existe uma tag com esse nome' });
            }

            let iconPath = null;

            // Se tiver ícone em base64, salvar como arquivo
            if (icon && icon.startsWith('data:image')) {
                iconPath = await saveIconFromBase64(icon, name.trim());
            }

            const id = await TagModel.create({
                name: name.trim(),
                color: color || '#3b82f6',
                icon: iconPath,
                description: description || null
            });

            res.status(201).json({ 
                id, 
                message: 'Tag criada com sucesso',
                icon: iconPath
            });
        } catch (error) {
            console.error('Erro ao criar tag:', error);
            res.status(500).json({ error: 'Erro ao criar tag' });
        }
    },

    // PUT /api/tags/:id
    async update(req, res) {
        try {
            const { name, color, description, icon, removeIcon } = req.body;

            const tag = await TagModel.findById(req.params.id);
            if (!tag) {
                return res.status(404).json({ error: 'Tag não encontrada' });
            }

            // Verificar duplicidade de nome
            if (name && name.trim() !== tag.name) {
                const existing = await TagModel.findByName(name.trim());
                if (existing) {
                    return res.status(400).json({ error: 'Já existe uma tag com esse nome' });
                }
            }

            let iconPath = tag.icon;

            // Remover ícone antigo se solicitado ou se vai trocar
            if (removeIcon || (icon && icon.startsWith('data:image'))) {
                if (tag.icon) {
                    const oldIconPath = path.join(__dirname, '../../../frontend', tag.icon);
                    if (fs.existsSync(oldIconPath)) {
                        fs.unlinkSync(oldIconPath);
                    }
                }
                iconPath = null;
            }

            // Salvar novo ícone
            if (icon && icon.startsWith('data:image')) {
                iconPath = await saveIconFromBase64(icon, name?.trim() || tag.name);
            }

            await TagModel.update(req.params.id, {
                name: name?.trim() || tag.name,
                color: color || tag.color,
                icon: iconPath,
                description: description !== undefined ? description : tag.description
            });

            res.json({ message: 'Tag atualizada com sucesso', icon: iconPath });
        } catch (error) {
            console.error('Erro ao atualizar tag:', error);
            res.status(500).json({ error: 'Erro ao atualizar tag' });
        }
    },

    // DELETE /api/tags/:id
    async delete(req, res) {
        try {
            const tag = await TagModel.findById(req.params.id);
            if (!tag) {
                return res.status(404).json({ error: 'Tag não encontrada' });
            }

            // Remover ícone do disco
            if (tag.icon) {
                const iconPath = path.join(__dirname, '../../../frontend', tag.icon);
                if (fs.existsSync(iconPath)) {
                    fs.unlinkSync(iconPath);
                }
            }

            await TagModel.delete(req.params.id);

            res.json({ message: 'Tag excluída com sucesso' });
        } catch (error) {
            console.error('Erro ao excluir tag:', error);
            res.status(500).json({ error: 'Erro ao excluir tag' });
        }
    }
};

// Função auxiliar para salvar ícone de base64
async function saveIconFromBase64(base64Data, tagName) {
    // Extrair tipo e dados
    const matches = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) {
        throw new Error('Formato de imagem inválido');
    }

    const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    const data = matches[2];
    
    // Gerar nome único
    const filename = `${tagName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}.${ext}`;
    const filepath = path.join(ICONS_DIR, filename);
    
    // Salvar arquivo
    fs.writeFileSync(filepath, Buffer.from(data, 'base64'));
    
    // Retornar caminho relativo
    return `/assets/icons/tags/${filename}`;
}

module.exports = TagController;