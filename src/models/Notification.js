const { query } = require('../config/database');

class Notification {
    static async create(notificationData) {
        try {
            const { user_id, title, message, type } = notificationData;
            
            const sql = `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`;
            const result = await query(sql, [user_id, title, message, type]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando notificación: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM notifications WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando notificación: ${error.message}`);
        }
    }

    static async findByUser(user_id, limit = 50) {
        try {
            const sql = 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [user_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando notificaciones del usuario: ${error.message}`);
        }
    }

    static async findByType(type, limit = 50) {
        try {
            const sql = 'SELECT * FROM notifications WHERE type = ? ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [type, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando notificaciones por tipo: ${error.message}`);
        }
    }

    static async findUnread(user_id, limit = 50) {
        try {
            const sql = 'SELECT * FROM notifications WHERE user_id = ? AND is_read = FALSE ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [user_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando notificaciones no leídas: ${error.message}`);
        }
    }

    static async findRead(user_id, limit = 50) {
        try {
            const sql = 'SELECT * FROM notifications WHERE user_id = ? AND is_read = TRUE ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [user_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando notificaciones leídas: ${error.message}`);
        }
    }

    static async findRecent(user_id, hours = 24, limit = 50) {
        try {
            const sql = `
                SELECT * FROM notifications 
                WHERE user_id = ? 
                AND created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
                ORDER BY created_at DESC 
                LIMIT ?
            `;
            const result = await query(sql, [user_id, hours, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando notificaciones recientes: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { user_id, title, message, type, is_read } = updateData;
            
            const sql = `UPDATE notifications SET user_id = ?, title = ?, message = ?, type = ?, is_read = ? WHERE id = ?`;
            const result = await query(sql, [user_id, title, message, type, is_read, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando notificación: ${error.message}`);
        }
    }

    static async markAsRead(id) {
        try {
            const sql = 'UPDATE notifications SET is_read = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error marcando notificación como leída: ${error.message}`);
        }
    }

    static async markAllAsRead(user_id) {
        try {
            const sql = 'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE';
            const result = await query(sql, [user_id]);
            return result.affectedRows;
        } catch (error) {
            throw new Error(`Error marcando todas las notificaciones como leídas: ${error.message}`);
        }
    }

    static async markAsUnread(id) {
        try {
            const sql = 'UPDATE notifications SET is_read = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error marcando notificación como no leída: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM notifications WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando notificación: ${error.message}`);
        }
    }

    static async deleteOld(user_id, days = 30) {
        try {
            const sql = `
                DELETE FROM notifications 
                WHERE user_id = ? 
                AND created_at < DATE_SUB(NOW(), INTERVAL ? DAY)
                AND is_read = TRUE
            `;
            const result = await query(sql, [user_id, days]);
            return result.affectedRows;
        } catch (error) {
            throw new Error(`Error eliminando notificaciones antiguas: ${error.message}`);
        }
    }

    static async getUnreadCount(user_id) {
        try {
            const sql = 'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE';
            const result = await query(sql, [user_id]);
            return result[0]?.count || 0;
        } catch (error) {
            throw new Error(`Error obteniendo conteo de notificaciones no leídas: ${error.message}`);
        }
    }

    static async getNotificationStats(user_id) {
        try {
            const sql = `
                SELECT 
                    type,
                    COUNT(*) as total,
                    COUNT(CASE WHEN is_read = TRUE THEN 1 END) as read_count,
                    COUNT(CASE WHEN is_read = FALSE THEN 1 END) as unread_count
                FROM notifications 
                WHERE user_id = ?
                GROUP BY type
            `;
            const result = await query(sql, [user_id]);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de notificaciones: ${error.message}`);
        }
    }

    static async createBulk(notifications) {
        try {
            if (notifications.length === 0) return [];

            const placeholders = notifications.map(() => '(?, ?, ?, ?)').join(', ');
            const sql = `INSERT INTO notifications (user_id, title, message, type) VALUES ${placeholders}`;
            
            const values = notifications.flatMap(n => [n.user_id, n.title, n.message, n.type]);
            const result = await query(sql, values);
            
            return Array.from({ length: notifications.length }, (_, i) => result.insertId + i);
        } catch (error) {
            throw new Error(`Error creando notificaciones en lote: ${error.message}`);
        }
    }
}

module.exports = Notification;
