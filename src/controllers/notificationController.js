const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationController {
    static async createNotification(req, res) {
        try {
            const { user_id, title, message, type } = req.body;
            
            if (!user_id || !title || !message || !type) {
                return res.status(400).json({ error: 'Campos requeridos: user_id, title, message, type' });
            }

            // Verificar que el usuario existe
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

            // Validar tipo de notificación
            const validTypes = ['appointment', 'reminder', 'system', 'medical'];
            if (!validTypes.includes(type)) {
                return res.status(400).json({ error: 'Tipo de notificación inválido' });
            }

            const notificationId = await Notification.create({ user_id, title, message, type });
            const notification = await Notification.findById(notificationId);
            
            // Emitir evento WebSocket para notificación en tiempo real
            req.app.get('io').to(`user_${user_id}`).emit('new_notification', notification);
            
            res.status(201).json({ message: 'Notificación creada exitosamente', notification });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getNotification(req, res) {
        try {
            const { id } = req.params;
            const notification = await Notification.findById(id);
            
            if (!notification) {
                return res.status(404).json({ error: 'Notificación no encontrada' });
            }
            
            res.json(notification);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getUserNotifications(req, res) {
        try {
            const { user_id } = req.params;
            const { limit = 50 } = req.query;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const notifications = await Notification.findByUser(user_id, parseInt(limit));
            res.json(notifications);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getUnreadNotifications(req, res) {
        try {
            const { user_id } = req.params;
            const { limit = 50 } = req.query;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const notifications = await Notification.findUnread(user_id, parseInt(limit));
            res.json(notifications);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getNotificationsByType(req, res) {
        try {
            const { type } = req.params;
            const { limit = 50 } = req.query;
            
            const validTypes = ['appointment', 'reminder', 'system', 'medical'];
            if (!validTypes.includes(type)) {
                return res.status(400).json({ error: 'Tipo de notificación inválido' });
            }
            
            const notifications = await Notification.findByType(type, parseInt(limit));
            res.json(notifications);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRecentNotifications(req, res) {
        try {
            const { user_id } = req.params;
            const { hours = 24, limit = 50 } = req.query;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const notifications = await Notification.findRecent(user_id, parseInt(hours), parseInt(limit));
            res.json(notifications);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateNotification(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const notification = await Notification.findById(id);
            if (!notification) {
                return res.status(404).json({ error: 'Notificación no encontrada' });
            }

            // Validar tipo si se está actualizando
            if (updateData.type) {
                const validTypes = ['appointment', 'reminder', 'system', 'medical'];
                if (!validTypes.includes(updateData.type)) {
                    return res.status(400).json({ error: 'Tipo de notificación inválido' });
                }
            }

            const success = await Notification.update(id, updateData);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando notificación' });
            }

            const updatedNotification = await Notification.findById(id);
            
            // Emitir evento WebSocket para actualización en tiempo real
            req.app.get('io').to(`user_${updatedNotification.user_id}`).emit('notification_updated', updatedNotification);
            
            res.json({ message: 'Notificación actualizada exitosamente', notification: updatedNotification });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async markAsRead(req, res) {
        try {
            const { id } = req.params;
            
            const notification = await Notification.findById(id);
            if (!notification) {
                return res.status(404).json({ error: 'Notificación no encontrada' });
            }

            const success = await Notification.markAsRead(id);
            if (!success) {
                return res.status(400).json({ error: 'Error marcando notificación como leída' });
            }

            const updatedNotification = await Notification.findById(id);
            
            // Emitir evento WebSocket para actualización en tiempo real
            req.app.get('io').to(`user_${updatedNotification.user_id}`).emit('notification_read', updatedNotification);
            
            res.json({ message: 'Notificación marcada como leída', notification: updatedNotification });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async markAllAsRead(req, res) {
        try {
            const { user_id } = req.params;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const count = await Notification.markAllAsRead(user_id);
            
            // Emitir evento WebSocket para actualización en tiempo real
            req.app.get('io').to(`user_${user_id}`).emit('all_notifications_read', { user_id, count });
            
            res.json({ message: `${count} notificaciones marcadas como leídas` });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async markAsUnread(req, res) {
        try {
            const { id } = req.params;
            
            const notification = await Notification.findById(id);
            if (!notification) {
                return res.status(404).json({ error: 'Notificación no encontrada' });
            }

            const success = await Notification.markAsUnread(id);
            if (!success) {
                return res.status(400).json({ error: 'Error marcando notificación como no leída' });
            }

            const updatedNotification = await Notification.findById(id);
            
            // Emitir evento WebSocket para actualización en tiempo real
            req.app.get('io').to(`user_${updatedNotification.user_id}`).emit('notification_unread', updatedNotification);
            
            res.json({ message: 'Notificación marcada como no leída', notification: updatedNotification });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteNotification(req, res) {
        try {
            const { id } = req.params;
            
            const notification = await Notification.findById(id);
            if (!notification) {
                return res.status(404).json({ error: 'Notificación no encontrada' });
            }

            const success = await Notification.delete(id);
            if (!success) {
                return res.status(400).json({ error: 'Error eliminando notificación' });
            }

            // Emitir evento WebSocket para eliminación en tiempo real
            req.app.get('io').to(`user_${notification.user_id}`).emit('notification_deleted', { id, user_id: notification.user_id });
            
            res.json({ message: 'Notificación eliminada exitosamente' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteOldNotifications(req, res) {
        try {
            const { user_id } = req.params;
            const { days = 30 } = req.query;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const count = await Notification.deleteOld(user_id, parseInt(days));
            
            // Emitir evento WebSocket para limpieza en tiempo real
            req.app.get('io').to(`user_${user_id}`).emit('old_notifications_cleaned', { user_id, count });
            
            res.json({ message: `${count} notificaciones antiguas eliminadas` });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getUnreadCount(req, res) {
        try {
            const { user_id } = req.params;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const count = await Notification.getUnreadCount(user_id);
            res.json({ unread_count: count });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getNotificationStats(req, res) {
        try {
            const { user_id } = req.params;
            
            const user = await User.findById(user_id);
            if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
            
            const stats = await Notification.getNotificationStats(user_id);
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async createBulkNotifications(req, res) {
        try {
            const { notifications } = req.body;
            
            if (!Array.isArray(notifications) || notifications.length === 0) {
                return res.status(400).json({ error: 'Se requiere un array de notificaciones' });
            }

            // Validar cada notificación
            for (const notification of notifications) {
                if (!notification.user_id || !notification.title || !notification.message || !notification.type) {
                    return res.status(400).json({ 
                        error: 'Todos los campos son requeridos en cada notificación',
                        invalid_notification: notification 
                    });
                }

                const validTypes = ['appointment', 'reminder', 'system', 'medical'];
                if (!validTypes.includes(notification.type)) {
                    return res.status(400).json({ 
                        error: 'Tipo de notificación inválido',
                        invalid_notification: notification 
                    });
                }
            }

            const notificationIds = await Notification.createBulk(notifications);
            
            // Emitir eventos WebSocket para cada notificación
            const io = req.app.get('io');
            for (let i = 0; i < notifications.length; i++) {
                const notification = await Notification.findById(notificationIds[i]);
                io.to(`user_${notification.user_id}`).emit('new_notification', notification);
            }
            
            res.status(201).json({ 
                message: 'Notificaciones creadas exitosamente', 
                count: notificationIds.length,
                ids: notificationIds 
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = NotificationController;
