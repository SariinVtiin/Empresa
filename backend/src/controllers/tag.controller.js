const TagModel = require('../models/tag.model');
const path = require('path');
const fs = require('fs');
const logger = require('../config/logger');

// Diretório para salvar ícones
const ICONS_DIR = path.join(__dirname, '../../../frontend/assets/icons/tags');

// Garantir que o diretório existe
if (!fs.existsSync(ICONS_DIR)) {
    fs.mkdirSync(ICONS_DIR, { recursive: true });
    logger.info('📁 Diretório de ícones criado', { path: ICONS_DIR });
}

const TagController = {
    // GET /api/tags
    async list(req, res) {
        try {
            logger.debug('Listando tags');
            const tags = await TagModel.findAll();
            logger.info(`✅ ${tags.length} tags encontradas`);
            res.json(tags);
        } catch (error) {
            logger.error('Erro ao listar tags', { error: error.message });
            res.status(500).json({ error: 'Erro ao listar tags' });
        }
    },

    // GET /api/tags/:id
    async get(req, res) {
        try {
            logger.debug('Buscando tag', { id: req.params.id });
            const tag = await TagModel.findById(req.params.id);
            
            if (!tag) {
                logger.warn('Tag não encontrada', { id: req.params.id });
                return res.status(404).json({ error: 'Tag não encontrada' });
            }
            
            logger.info('✅ Tag encontrada', { id: tag.id, name: tag.name });
            res.json(tag);
        } catch (error) {
            logger.error('Erro ao buscar tag', { error: error.message });
            res.status(500).json({ error: 'Erro ao buscar tag' });
        }
    },

    // POST /api/tags
    async create(req, res) {
        try {
            const { name, color, description, icon } = req.body;
            
            logger.debug('Criando nova tag', { name, color, hasIcon: !!icon });

            if (!name || name.trim() === '') {
                logger.warn('Tentativa de criar tag sem nome');
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            // Verificar se já existe tag com esse nome
            const existing = await TagModel.findByName(name.trim());
            if (existing) {
                logger.warn('Tag duplicada', { name: name.trim() });
                return res.status(400).json({ error: 'Já existe uma tag com esse nome' });
            }

            let iconPath = null;

            // Se tiver ícone em base64, salvar como arquivo
            if (icon && icon.startsWith('data:image')) {
                try {
                    iconPath = await saveIconFromBase64(icon, name.trim());
                    logger.info('✅ Ícone salvo', { path: iconPath });
                } catch (iconError) {
                    logger.error('Erro ao salvar ícone', { 
                        error: iconError.message,
                        stack: iconError.stack 
                    });
                    // Continuar sem ícone
                }
            }

            const id = await TagModel.create({
                name: name.trim(),
                color: color || '#3b82f6',
                icon: iconPath,
                description: description || null
            });
            
            logger.info('✅ Tag criada com sucesso', { 
                id, 
                name: name.trim(), 
                hasIcon: !!iconPath 
            });

            res.status(201).json({ 
                id, 
                message: 'Tag criada com sucesso',
                icon: iconPath
            });
        } catch (error) {
            logger.error('Erro ao criar tag', { 
                error: error.message,
                stack: error.stack 
            });
            res.status(500).json({ error: 'Erro ao criar tag' });
        }
    },

    // PUT /api/tags/:id
    async update(req, res) {
        try {
            const { name, color, description, icon, removeIcon } = req.body;
            
            logger.debug('Atualizando tag', { 
                id: req.params.id, 
                name, 
                hasIcon: !!icon,
                removeIcon 
            });

            const tag = await TagModel.findById(req.params.id);
            if (!tag) {
                logger.warn('Tag não encontrada para atualizar', { id: req.params.id });
                return res.status(404).json({ error: 'Tag não encontrada' });
            }

            // Verificar duplicidade de nome
            if (name && name.trim() !== tag.name) {
                const existing = await TagModel.findByName(name.trim());
                if (existing) {
                    logger.warn('Nome de tag duplicado', { name: name.trim() });
                    return res.status(400).json({ error: 'Já existe uma tag com esse nome' });
                }
            }

            let iconPath = tag.icon;

            // Remover ícone antigo se solicitado ou se vai trocar
            if (removeIcon || (icon && icon.startsWith('data:image'))) {
                if (tag.icon) {
                    try {
                        const oldIconPath = path.join(__dirname, '../../../frontend', tag.icon);
                        if (fs.existsSync(oldIconPath)) {
                            fs.unlinkSync(oldIconPath);
                            logger.info('🗑️ Ícone antigo removido', { path: tag.icon });
                        }
                    } catch (deleteError) {
                        logger.error('Erro ao remover ícone antigo', { 
                            error: deleteError.message 
                        });
                    }
                }
                iconPath = null;
            }

            // Salvar novo ícone
            if (icon && icon.startsWith('data:image')) {
                try {
                    iconPath = await saveIconFromBase64(icon, name?.trim() || tag.name);
                    logger.info('✅ Novo ícone salvo', { path: iconPath });
                } catch (iconError) {
                    logger.error('Erro ao salvar novo ícone', { 
                        error: iconError.message 
                    });
                }
            }

            await TagModel.update(req.params.id, {
                name: name?.trim() || tag.name,
                color: color || tag.color,
                icon: iconPath,
                description: description !== undefined ? description : tag.description
            });
            
            logger.info('✅ Tag atualizada', { 
                id: req.params.id, 
                name: name?.trim() || tag.name 
            });

            res.json({ message: 'Tag atualizada com sucesso', icon: iconPath });
        } catch (error) {
            logger.error('Erro ao atualizar tag', { 
                error: error.message,
                stack: error.stack 
            });
            res.status(500).json({ error: 'Erro ao atualizar tag' });
        }
    },

    // DELETE /api/tags/:id
    async delete(req, res) {
        try {
            logger.debug('Excluindo tag', { id: req.params.id });
            
            const tag = await TagModel.findById(req.params.id);
            if (!tag) {
                logger.warn('Tag não encontrada para excluir', { id: req.params.id });
                return res.status(404).json({ error: 'Tag não encontrada' });
            }

            // Remover ícone do disco
            if (tag.icon) {
                try {
                    const iconPath = path.join(__dirname, '../../../frontend', tag.icon);
                    if (fs.existsSync(iconPath)) {
                        fs.unlinkSync(iconPath);
                        logger.info('🗑️ Ícone removido', { path: tag.icon });
                    }
                } catch (deleteError) {
                    logger.error('Erro ao remover ícone', { 
                        error: deleteError.message 
                    });
                }
            }

            await TagModel.delete(req.params.id);
            
            logger.info('✅ Tag excluída', { id: req.params.id, name: tag.name });

            res.json({ message: 'Tag excluída com sucesso' });
        } catch (error) {
            logger.error('Erro ao excluir tag', { 
                error: error.message,
                stack: error.stack 
            });
            res.status(500).json({ error: 'Erro ao excluir tag' });
        }
    }
};

// Função auxiliar para salvar ícone de base64
async function saveIconFromBase64(base64Data, tagName) {
    try {
        logger.debug('Salvando ícone', { tagName });
        
        // Extrair tipo e dados
        const matches = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
        if (!matches) {
            throw new Error('Formato de imagem inválido');
        }

        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        const data = matches[2];
        
        // Validar extensão
        const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'svg'];
        if (!validExtensions.includes(ext.toLowerCase())) {
            throw new Error(`Extensão inválida: ${ext}`);
        }
        
        // Gerar nome único
        const sanitizedName = tagName.toLowerCase().replace(/[^a-z0-9]/g, '_');
        const filename = `${sanitizedName}_${Date.now()}.${ext}`;
        const filepath = path.join(ICONS_DIR, filename);
        
        logger.debug('Salvando arquivo', { 
            filename, 
            filepath,
            size: data.length 
        });
        
        // Salvar arquivo
        fs.writeFileSync(filepath, Buffer.from(data, 'base64'));
        
        // Verificar se foi salvo
        if (!fs.existsSync(filepath)) {
            throw new Error('Arquivo não foi salvo corretamente');
        }
        
        const stats = fs.statSync(filepath);
        logger.info('✅ Arquivo salvo', { 
            filepath, 
            size: stats.size + ' bytes' 
        });
        
        // Retornar caminho relativo
        return `/assets/icons/tags/${filename}`;
    } catch (error) {
        logger.error('Erro ao salvar ícone de base64', { 
            error: error.message,
            stack: error.stack,
            tagName 
        });
        throw error;
    }
}

module.exports = TagController;
