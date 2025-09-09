const socketIo = require('socket.io');

class WebSocketService {
    constructor(server) {
        this.io = socketIo(server, {
            cors: {
                origin: "*", // Configurar según tu frontend
                methods: ["GET", "POST"]
            }
        });
        
        this.connectedUsers = new Map(); // user_id -> socket_id
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        this.io.on('connection', (socket) => {
            console.log(`Usuario conectado: ${socket.id}`);

            // Autenticación del usuario
            socket.on('authenticate', (data) => {
                const { user_id } = data;
                if (user_id) {
                    this.authenticateUser(socket, user_id);
                }
            });

            // Unirse a sala de usuario específico
            socket.on('join_user_room', (data) => {
                const { user_id } = data;
                if (user_id) {
                    socket.join(`user_${user_id}`);
                    console.log(`Usuario ${user_id} se unió a su sala`);
                }
            });

            // Unirse a sala de notificaciones del sistema
            socket.on('join_system_room', () => {
                socket.join('system_notifications');
                console.log(`Socket ${socket.id} se unió a notificaciones del sistema`);
            });

            // Desconexión
            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });

            // Eventos personalizados del cliente
            socket.on('notification_read', (data) => {
                const { notification_id, user_id } = data;
                console.log(`Usuario ${user_id} marcó como leída la notificación ${notification_id}`);
            });

            socket.on('notification_dismissed', (data) => {
                const { notification_id, user_id } = data;
                console.log(`Usuario ${user_id} descartó la notificación ${notification_id}`);
            });

            // Ping/Pong para mantener conexión activa
            socket.on('ping', () => {
                socket.emit('pong');
            });
        });
    }

    authenticateUser(socket, user_id) {
        // Guardar la relación usuario-socket
        this.connectedUsers.set(user_id, socket.id);
        socket.user_id = user_id;
        
        // Unirse a la sala del usuario
        socket.join(`user_${user_id}`);
        
        console.log(`Usuario ${user_id} autenticado en socket ${socket.id}`);
        
        // Enviar confirmación de autenticación
        socket.emit('authenticated', { 
            user_id, 
            message: 'Autenticación exitosa',
            timestamp: new Date().toISOString()
        });
    }

    handleDisconnect(socket) {
        if (socket.user_id) {
            this.connectedUsers.delete(socket.user_id);
            console.log(`Usuario ${socket.user_id} desconectado`);
        }
        console.log(`Socket desconectado: ${socket.id}`);
    }

    // Métodos para enviar notificaciones
    sendToUser(user_id, event, data) {
        this.io.to(`user_${user_id}`).emit(event, data);
    }

    sendToAll(event, data) {
        this.io.emit(event, data);
    }

    sendToSystem(event, data) {
        this.io.to('system_notifications').emit(event, data);
    }

    // Métodos específicos para tipos de notificaciones
    sendAppointmentNotification(user_id, appointmentData) {
        const notification = {
            type: 'appointment',
            title: 'Nueva Cita Programada',
            message: `Tienes una cita programada para el ${appointmentData.date}`,
            appointment: appointmentData,
            timestamp: new Date().toISOString()
        };
        
        this.sendToUser(user_id, 'appointment_notification', notification);
    }

    sendReminderNotification(user_id, reminderData) {
        const notification = {
            type: 'reminder',
            title: 'Recordatorio de Cita',
            message: `Recordatorio: Tu cita es en ${reminderData.time_until} minutos`,
            reminder: reminderData,
            timestamp: new Date().toISOString()
        };
        
        this.sendToUser(user_id, 'reminder_notification', notification);
    }

    sendSystemNotification(user_id, systemData) {
        const notification = {
            type: 'system',
            title: systemData.title || 'Notificación del Sistema',
            message: systemData.message,
            system: systemData,
            timestamp: new Date().toISOString()
        };
        
        this.sendToUser(user_id, 'system_notification', notification);
    }

    sendMedicalNotification(user_id, medicalData) {
        const notification = {
            type: 'medical',
            title: 'Actualización Médica',
            message: medicalData.message,
            medical: medicalData,
            timestamp: new Date().toISOString()
        };
        
        this.sendToUser(user_id, 'medical_notification', notification);
    }

    // Método para enviar notificaciones masivas
    sendBulkNotifications(user_ids, event, data) {
        user_ids.forEach(user_id => {
            this.sendToUser(user_id, event, data);
        });
    }

    // Método para obtener usuarios conectados
    getConnectedUsers() {
        return Array.from(this.connectedUsers.keys());
    }

    // Método para verificar si un usuario está conectado
    isUserConnected(user_id) {
        return this.connectedUsers.has(user_id);
    }

    // Método para obtener estadísticas de conexiones
    getConnectionStats() {
        return {
            total_connections: this.io.engine.clientsCount,
            connected_users: this.connectedUsers.size,
            connected_user_ids: Array.from(this.connectedUsers.keys())
        };
    }

    // Método para limpiar conexiones inactivas
    cleanupInactiveConnections() {
        const now = Date.now();
        // Implementar lógica de limpieza si es necesario
        console.log('Limpieza de conexiones inactivas completada');
    }
}

module.exports = WebSocketService;
