/**
 * Aplicación principal de notificaciones
 * Orquesta la inicialización del WebSocket y la UI
 */

class NotificationApp {
    constructor() {
        this.websocketClient = null;
        this.notificationUI = null;
        this.initialized = false;
    }

    /**
     * Inicializar la aplicación
     */
    async init() {
        try {
            // Verificar disponibilidad de Socket.IO
            if (!this.checkSocketIOAvailability()) {
                return false;
            }

            // Esperar un poco para asegurar que Socket.IO esté completamente cargado
            await this.waitForSocketIO();

            // Inicializar cliente WebSocket
            this.websocketClient = new WebSocketClient();
            const wsSuccess = this.websocketClient.init();
            
            if (!wsSuccess) {
                console.error('No se pudo inicializar WebSocket');
                return false;
            }

            // Inicializar UI
            this.notificationUI = new NotificationUI(this.websocketClient);
            this.notificationUI.init();

            this.initialized = true;
            console.log('Aplicación de notificaciones inicializada correctamente');
            return true;

        } catch (error) {
            console.error('Error inicializando la aplicación:', error);
            return false;
        }
    }

    /**
     * Verificar disponibilidad de Socket.IO
     */
    checkSocketIOAvailability() {
        if (typeof io === 'undefined') {
            console.warn('Socket.IO no está disponible. Verificando...');
            return false;
        }
        return true;
    }

    /**
     * Esperar a que Socket.IO esté disponible
     */
    async waitForSocketIO() {
        return new Promise((resolve) => {
            if (typeof io !== 'undefined') {
                resolve();
                return;
            }

            // Intentar cargar Socket.IO manualmente
            const script = document.createElement('script');
            script.src = '/socket.io/socket.io.js';
            
            script.onload = () => {
                if (typeof io !== 'undefined') {
                    console.log('Socket.IO cargado manualmente');
                    resolve();
                } else {
                    console.error('Socket.IO aún no disponible después de cargar');
                    resolve();
                }
            };
            
            script.onerror = () => {
                console.error('No se pudo cargar Socket.IO');
                resolve();
            };
            
            document.head.appendChild(script);
        });
    }

    /**
     * Verificar si la aplicación está inicializada
     */
    isInitialized() {
        return this.initialized;
    }

    /**
     * Obtener el cliente WebSocket
     */
    getWebSocketClient() {
        return this.websocketClient;
    }

    /**
     * Obtener la UI de notificaciones
     */
    getNotificationUI() {
        return this.notificationUI;
    }

    /**
     * Destruir la aplicación
     */
    destroy() {
        if (this.websocketClient) {
            this.websocketClient.destroy();
        }
        this.websocketClient = null;
        this.notificationUI = null;
        this.initialized = false;
    }
}

// Función global para inicializar la aplicación
window.initNotificationApp = async function() {
    const app = new NotificationApp();
    const success = await app.init();
    
    if (success) {
        window.notificationApp = app;
        console.log('Aplicación de notificaciones lista');
    } else {
        console.error('No se pudo inicializar la aplicación de notificaciones');
    }
    
    return app;
};

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationApp;
}
