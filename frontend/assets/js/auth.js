// Auth Module
const Auth = {
    user: null,
    
    // Verificar se está logado
    isLoggedIn() {
        return !!API.getToken();
    },
    
    // Obter usuário atual
    async getCurrentUser() {
        if (this.user) return this.user;
        
        try {
            const response = await API.auth.me();
            this.user = response.user;
            return this.user;
        } catch (error) {
            this.logout();
            return null;
        }
    },
    
    // Login
    async login(email, password) {
        const response = await API.auth.login(email, password);
        
        if (response.requires2FA) {
            return {
                requires2FA: true,
                tempToken: response.tempToken
            };
        }
        
        API.setToken(response.token);
        this.user = response.user;
        
        return {
            success: true,
            needsSetup2FA: response.needsSetup2FA,
            user: response.user
        };
    },
    
    // Verificar 2FA
    async verify2FA(tempToken, code) {
        const response = await API.auth.verify2FA(tempToken, code);
        
        API.setToken(response.token);
        this.user = response.user;
        
        return {
            success: true,
            user: response.user
        };
    },
    
    // Logout
    async logout() {
        try {
            if (this.isLoggedIn()) {
                await API.auth.logout();
            }
        } catch (error) {
            console.error('Erro no logout:', error);
        }
        
        // Limpar timer de sessão
        if (typeof Session !== 'undefined') {
            Session.destroy();
        }
        
        API.removeToken();
        this.user = null;
        App.navigate('login');
    },
    
    // Verificar se é admin
    isAdmin() {
        return this.user?.type === 'admin';
    }
};