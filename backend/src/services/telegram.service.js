const https = require('https');

const TelegramService = {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,

    async send(message) {
        if (!this.botToken || !this.chatId) {
            console.log('Telegram não configurado. Mensagem:', message);
            return false;
        }

        const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
        
        const data = JSON.stringify({
            chat_id: this.chatId,
            text: message,
            parse_mode: 'HTML'
        });

        return new Promise((resolve) => {
            const req = https.request(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data)
                }
            }, (res) => {
                resolve(res.statusCode === 200);
            });

            req.on('error', (error) => {
                console.error('Erro ao enviar Telegram:', error.message);
                resolve(false);
            });

            req.write(data);
            req.end();
        });
    },

    // Notificações específicas
    async notifyLogin(userName, ip) {
        const message = `🔐 <b>Login realizado</b>\n\nUsuário: ${userName}\nIP: ${ip}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyFailedLogin(email, attempts, ip) {
        const message = `⚠️ <b>Tentativa de login falhou</b>\n\nEmail: ${email}\nTentativas: ${attempts}\nIP: ${ip}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyAccountLocked(email, ip) {
        const message = `🔒 <b>Conta bloqueada</b>\n\nEmail: ${email}\nIP: ${ip}\nMotivo: Muitas tentativas de login\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyPasswordCreated(title, userName) {
        const message = `🆕 <b>Nova senha criada</b>\n\nTítulo: ${title}\nCriado por: ${userName}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyPasswordDeleted(title, userName) {
        const message = `🗑️ <b>Senha movida para lixeira</b>\n\nTítulo: ${title}\nExcluído por: ${userName}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyPasswordRestored(title, userName) {
        const message = `♻️ <b>Senha restaurada</b>\n\nTítulo: ${title}\nRestaurado por: ${userName}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyPasswordPermanentDelete(title, userName) {
        const message = `⚠️ <b>Senha excluída PERMANENTEMENTE</b>\n\nTítulo: ${title}\nExcluído por: ${userName}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    },

    async notifyPasswordViewed(title, userName) {
        const message = `👁️ <b>Senha visualizada</b>\n\nTítulo: ${title}\nVisualizado por: ${userName}\nData: ${new Date().toLocaleString('pt-BR')}`;
        return this.send(message);
    }
};

module.exports = TelegramService;