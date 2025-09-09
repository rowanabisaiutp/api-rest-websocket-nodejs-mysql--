/**
 * Cliente WebSocket para el sistema de notificaciones
 * Maneja la conexión, autenticación y eventos del WebSocket
 */

class WebSocketClient {
    constructor() {
        this.socket = null;
        this.currentUserId = null;
        this.notifications = [];
        this.socketInitialized = false;
        this.eventHandlers = new Map();
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 1000;
    }

    /**
     * Inicializar la conexión WebSocket
     */
    init() {
        try {
            // Verificar que Socket.IO esté disponible
            if (typeof io === 'undefined') {
                console.error('Socket.IO no está disponible');
                this.emit('error', 'Socket.IO no está disponible. Recarga la página.');
                return false;
            }

            this.socket = io();
            console.log('Inicializando WebSocket...');
            this.socketInitialized = true;
            
            this.setupEventListeners();
            this.setupReconnection();
            
            return true;
        } catch (error) {
            console.error('Error inicializando WebSocket:', error);
            this.emit('error', 'Error inicializando WebSocket: ' + error.message);
            return false;
        }
    }

    /**
     * Configurar los listeners de eventos del WebSocket
     */
    setupEventListeners() {
        this.socket.on('connect', () => {
            console.log('Conectado al servidor WebSocket');
            this.emit('connectionStatus', true);
            this.reconnectAttempts = 0;
        });
        
        this.socket.on('disconnect', () => {
            console.log('Desconectado del servidor WebSocket');
            this.emit('connectionStatus', false);
        });

        this.socket.on('authenticated', (data) => {
            console.log('Autenticación exitosa:', data);
            this.currentUserId = data.user_id;
            this.emit('authenticated', data);
        });

        // Eventos de notificaciones
        this.socket.on('new_notification', (notification) => {
            this.addNotification(notification);
            this.emit('new_notification', notification);
        });
        
        this.socket.on('notification_updated', (notification) => {
            this.updateNotification(notification);
            this.emit('notification_updated', notification);
        });
        
        this.socket.on('notification_read', (notification) => {
            this.updateNotification(notification);
            this.emit('notification_read', notification);
        });
        
        this.socket.on('appointment_notification', (data) => {
            this.emit('appointment_notification', data);
        });
        
        this.socket.on('reminder_notification', (data) => {
            this.emit('reminder_notification', data);
        });
        
        this.socket.on('system_notification', (data) => {
            this.emit('system_notification', data);
        });
        
        this.socket.on('medical_notification', (data) => {
            this.emit('medical_notification', data);
        });
        
        this.socket.on('pong', () => {
            console.log('Pong recibido');
        });
        
        this.socket.on('connect_error', (error) => {
            console.error('Error de conexión WebSocket:', error);
            this.emit('connection_error', error);
        });
    }

    /**
     * Configurar reconexión automática
     */
    setupReconnection() {
        this.socket.on('disconnect', () => {
            if (this.reconnectAttempts < this.maxReconnectAttempts) {
                setTimeout(() => {
                    this.reconnectAttempts++;
                    console.log(`Intento de reconexión ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
                    this.reconnect();
                }, this.reconnectDelay * this.reconnectAttempts);
            }
        });
    }

    /**
     * Reconectar WebSocket
     */
    reconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
        this.socketInitialized = false;
        const success = this.init();
        if (success) {
            this.emit('reconnecting');
        } else {
            this.emit('reconnect_error');
        }
    }

    /**
     * Autenticar usuario
     */
    authenticate(userId) {
        if (!this.socket || !this.socket.connected) {
            this.emit('error', 'No hay conexión WebSocket. Intenta recargar la página.');
            return false;
        }
        
        if (!userId) {
            this.emit('error', 'Por favor ingresa un ID de usuario');
            return false;
        }
        
        this.socket.emit('authenticate', { user_id: parseInt(userId) });
        return true;
    }

    /**
     * Unirse a sala de usuario
     */
    joinUserRoom() {
        if (!this.socket || !this.socket.connected) {
            this.emit('error', 'No hay conexión WebSocket. Intenta recargar la página.');
            return false;
        }
        
        if (!this.currentUserId) {
            this.emit('error', 'Primero debes autenticarte');
            return false;
        }
        
        this.socket.emit('join_user_room', { user_id: this.currentUserId });
        return true;
    }

    /**
     * Unirse a notificaciones del sistema
     */
    joinSystemRoom() {
        if (!this.socket || !this.socket.connected) {
            this.emit('error', 'No hay conexión WebSocket. Intenta recargar la página.');
            return false;
        }
        
        this.socket.emit('join_system_room');
        return true;
    }

    /**
     * Enviar ping para mantener conexión activa
     */
    ping() {
        if (this.socket && this.socket.connected) {
            this.socket.emit('ping');
        }
    }

    /**
     * Agregar notificación
     */
    addNotification(notification) {
        this.notifications.unshift(notification);
        this.emit('notifications_updated', this.notifications);
    }

    /**
     * Actualizar notificación
     */
    updateNotification(updatedNotification) {
        const index = this.notifications.findIndex(n => n.id === updatedNotification.id);
        if (index !== -1) {
            this.notifications[index] = updatedNotification;
            this.emit('notifications_updated', this.notifications);
        }
    }

    /**
     * Limpiar notificaciones
     */
    clearNotifications() {
        this.notifications = [];
        this.emit('notifications_updated', this.notifications);
    }

    /**
     * Obtener notificaciones
     */
    getNotifications() {
        return this.notifications;
    }

    /**
     * Obtener estadísticas
     */
    getStats() {
        const total = this.notifications.length;
        const unread = this.notifications.filter(n => !n.is_read).length;
        return { total, unread };
    }

    /**
     * Obtener ID del usuario actual
     */
    getCurrentUserId() {
        return this.currentUserId;
    }

    /**
     * Verificar si está conectado
     */
    isConnected() {
        return this.socket && this.socket.connected;
    }

    /**
     * Verificar si está inicializado
     */
    isInitialized() {
        return this.socketInitialized;
    }

    /**
     * Agregar event listener personalizado
     */
    on(event, handler) {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, []);
        }
        this.eventHandlers.get(event).push(handler);
    }

    /**
     * Remover event listener
     */
    off(event, handler) {
        if (this.eventHandlers.has(event)) {
            const handlers = this.eventHandlers.get(event);
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }

    /**
     * Emitir evento personalizado
     */
    emit(event, data) {
        if (this.eventHandlers.has(event)) {
            this.eventHandlers.get(event).forEach(handler => {
                try {
                    handler(data);
                } catch (error) {
                    console.error(`Error en handler de evento ${event}:`, error);
                }
            });
        }
    }

    /**
     * Destruir instancia
     */
    destroy() {
        if (this.socket) {
            this.socket.disconnect();
        }
        this.eventHandlers.clear();
        this.notifications = [];
        this.currentUserId = null;
        this.socketInitialized = false;
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WebSocketClient;
}
