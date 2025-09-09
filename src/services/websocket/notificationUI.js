/**
 * Manejo de la interfaz de usuario para notificaciones
 * Separa la lógica de presentación de la lógica de WebSocket
 */

class NotificationUI {
    constructor(websocketClient) {
        this.websocketClient = websocketClient;
        this.notifications = [];
        this.setupEventListeners();
    }

    /**
     * Configurar los event listeners de la UI
     */
    setupEventListeners() {
        // Eventos del WebSocket
        this.websocketClient.on('connectionStatus', (connected) => {
            this.updateConnectionStatus(connected);
        });

        this.websocketClient.on('authenticated', (data) => {
            this.showNotification('Sistema', 'Autenticación exitosa', 'success');
        });

        this.websocketClient.on('new_notification', (notification) => {
            this.showNotification('Nueva Notificación', notification.title, 'info');
        });

        this.websocketClient.on('notification_updated', (notification) => {
            this.showNotification('Notificación Actualizada', notification.title, 'info');
        });

        this.websocketClient.on('notification_read', (notification) => {
            this.showNotification('Notificación Leída', notification.title, 'success');
        });

        this.websocketClient.on('notifications_updated', (notifications) => {
            this.notifications = notifications;
            this.renderNotifications();
            this.updateStats();
        });

        this.websocketClient.on('error', (message) => {
            this.showNotification('Error', message, 'error');
        });

        this.websocketClient.on('reconnecting', () => {
            this.showNotification('Sistema', 'Reconectando...', 'info');
        });

        this.websocketClient.on('reconnect_error', () => {
            this.showNotification('Error', 'Error al reconectar', 'error');
        });

        // Eventos de notificaciones específicas
        this.websocketClient.on('appointment_notification', (data) => {
            this.showNotification('Cita', data.message, 'info');
        });

        this.websocketClient.on('reminder_notification', (data) => {
            this.showNotification('Recordatorio', data.message, 'warning');
        });

        this.websocketClient.on('system_notification', (data) => {
            this.showNotification('Sistema', data.message, 'info');
        });

        this.websocketClient.on('medical_notification', (data) => {
            this.showNotification('Médica', data.message, 'warning');
        });
    }

    /**
     * Actualizar estado de conexión en la UI
     */
    updateConnectionStatus(connected) {
        const status = document.getElementById('connectionStatus');
        if (connected) {
            status.className = 'status connected';
            status.textContent = '✅ Conectado al servidor';
        } else {
            status.className = 'status disconnected';
            status.textContent = '❌ Desconectado del servidor';
        }
    }

    /**
     * Renderizar notificaciones en la UI
     */
    renderNotifications() {
        const container = document.getElementById('notificationsList');
        container.innerHTML = '';
        
        this.notifications.forEach(notification => {
            const div = document.createElement('div');
            div.className = `notification ${notification.is_read ? '' : 'unread'}`;
            div.innerHTML = `
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-meta">
                    Tipo: ${notification.type} | 
                    Fecha: ${new Date(notification.created_at).toLocaleString()} |
                    ${notification.is_read ? 'Leída' : 'No leída'}
                </div>
            `;
            container.appendChild(div);
        });
    }

    /**
     * Actualizar estadísticas en la UI
     */
    updateStats(stats = null) {
        if (stats) {
            document.getElementById('totalNotifications').textContent = stats.total || 0;
            document.getElementById('unreadNotifications').textContent = stats.unread || 0;
        } else {
            const total = this.notifications.length;
            const unread = this.notifications.filter(n => !n.is_read).length;
            document.getElementById('totalNotifications').textContent = total;
            document.getElementById('unreadNotifications').textContent = unread;
        }
    }

    /**
     * Mostrar notificación del sistema
     */
    showNotification(title, message, type = 'info') {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 15px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            max-width: 300px;
        `;
        
        notification.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px;">${title}</div>
            <div>${message}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    /**
     * Limpiar notificaciones de la UI
     */
    clearNotifications() {
        this.websocketClient.clearNotifications();
    }

    /**
     * Obtener estadísticas desde la API
     */
    async getStats() {
        const currentUserId = this.websocketClient.getCurrentUserId();
        if (!currentUserId) {
            this.showNotification('Error', 'Primero debes autenticarte', 'error');
            return;
        }
        
        try {
            const response = await fetch(`/api/notifications/user/${currentUserId}/stats`);
            if (response.ok) {
                const stats = await response.json();
                this.updateStats(stats);
            }
        } catch (error) {
            console.error('Error obteniendo estadísticas:', error);
            this.showNotification('Error', 'Error al obtener estadísticas', 'error');
        }
    }

    /**
     * Crear notificación a través de la API
     */
    async createNotification() {
        const title = document.getElementById('notificationTitle').value;
        const message = document.getElementById('notificationMessage').value;
        const type = document.getElementById('notificationType').value;
        
        if (!title || !message) {
            this.showNotification('Error', 'Por favor completa todos los campos', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/notifications', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: this.websocketClient.getCurrentUserId() || 1,
                    title,
                    message,
                    type
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                this.showNotification('Sistema', 'Notificación creada exitosamente', 'success');
                document.getElementById('notificationTitle').value = '';
                document.getElementById('notificationMessage').value = '';
            } else {
                const error = await response.json();
                this.showNotification('Error', error.error, 'error');
            }
        } catch (error) {
            this.showNotification('Error', 'Error al crear la notificación', 'error');
        }
    }

    /**
     * Configurar los botones de la UI
     */
    setupButtons() {
        // Botón de autenticación
        const authenticateBtn = document.querySelector('button[onclick="authenticate()"]');
        if (authenticateBtn) {
            authenticateBtn.onclick = () => this.authenticate();
        }

        // Botón de reconexión
        const reconnectBtn = document.querySelector('button[onclick="reconnectWebSocket()"]');
        if (reconnectBtn) {
            reconnectBtn.onclick = () => this.reconnectWebSocket();
        }

        // Botón de unirse a sala de usuario
        const joinUserBtn = document.querySelector('button[onclick="joinUserRoom()"]');
        if (joinUserBtn) {
            joinUserBtn.onclick = () => this.joinUserRoom();
        }

        // Botón de unirse a notificaciones del sistema
        const joinSystemBtn = document.querySelector('button[onclick="joinSystemRoom()"]');
        if (joinSystemBtn) {
            joinSystemBtn.onclick = () => this.joinSystemRoom();
        }

        // Botón de obtener estadísticas
        const statsBtn = document.querySelector('button[onclick="getStats()"]');
        if (statsBtn) {
            statsBtn.onclick = () => this.getStats();
        }

        // Botón de limpiar notificaciones
        const clearBtn = document.querySelector('button[onclick="clearNotifications()"]');
        if (clearBtn) {
            clearBtn.onclick = () => this.clearNotifications();
        }

        // Botón de crear notificación
        const createBtn = document.querySelector('button[onclick="createNotification()"]');
        if (createBtn) {
            createBtn.onclick = () => this.createNotification();
        }
    }

    /**
     * Autenticar usuario
     */
    authenticate() {
        const userId = document.getElementById('userId').value;
        const success = this.websocketClient.authenticate(userId);
        if (!success) {
            this.showNotification('Error', 'Por favor ingresa un ID de usuario', 'error');
        }
    }

    /**
     * Reconectar WebSocket
     */
    reconnectWebSocket() {
        this.websocketClient.reconnect();
    }

    /**
     * Unirse a sala de usuario
     */
    joinUserRoom() {
        const success = this.websocketClient.joinUserRoom();
        if (success) {
            this.showNotification('Sistema', 'Te has unido a tu sala de notificaciones', 'success');
        }
    }

    /**
     * Unirse a notificaciones del sistema
     */
    joinSystemRoom() {
        const success = this.websocketClient.joinSystemRoom();
        if (success) {
            this.showNotification('Sistema', 'Te has unido a las notificaciones del sistema', 'success');
        }
    }

    /**
     * Inicializar la UI
     */
    init() {
        this.setupButtons();
        
        // Configurar ping automático
        setInterval(() => {
            this.websocketClient.ping();
        }, 30000);
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationUI;
}
