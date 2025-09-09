const { pool, handleDatabaseError } = require('../config/database');
const { generateUUID } = require('../utils/utils');

class SystemLog {
    /**
     * Crear un nuevo log del sistema
     */
    static async create({
        user_id = null,
        action,
        entity_type,
        entity_id = null,
        method,
        endpoint,
        ip_address,
        user_agent = null,
        status_code,
        response_time = null,
        request_data = null,
        response_data = null,
        error_message = null,
        level = 'INFO',
        session_id = null,
        device_info = null,
        location = null
    }) {
        try {
            // Validar y limitar campos según esquema de DB
            action = action?.substring(0, 100) || '';
            entity_type = entity_type?.substring(0, 50) || 'unknown';
            method = method?.substring(0, 10) || '';
            endpoint = endpoint?.substring(0, 255) || '';
            ip_address = ip_address?.substring(0, 45) || '';
            level = level?.substring(0, 20) || 'INFO';
            session_id = session_id?.substring(0, 100) || null;
            device_info = device_info?.substring(0, 255) || null;
            location = location?.substring(0, 100) || null;
            
            const query = `
                INSERT INTO system_logs (
                    user_id, action, entity_type, entity_id, method, endpoint,
                    ip_address, user_agent, status_code, response_time,
                    request_data, response_data, error_message, level,
                    session_id, device_info, location
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const [result] = await pool.execute(query, [
                user_id, action, entity_type, entity_id, method, endpoint,
                ip_address, user_agent, status_code, response_time,
                request_data ? JSON.stringify(request_data) : null,
                response_data ? JSON.stringify(response_data) : null,
                error_message, level, session_id, device_info, location
            ]);
            
            return result.insertId;
        } catch (error) {
            console.error('Error creating system log:', error);
            // No lanzamos error para evitar ciclos infinitos de logging
            return null;
        }
    }

    /**
     * Obtener logs del sistema con filtros
     */
    static async findAll({
        user_id = null,
        action = null,
        entity_type = null,
        level = null,
        start_date = null,
        end_date = null,
        limit = 100,
        offset = 0
    } = {}) {
        try {
            let query = `
                SELECT sl.*, u.username, u.email
                FROM system_logs sl
                LEFT JOIN users u ON sl.user_id = u.id
                WHERE 1=1
            `;
            const params = [];

            if (user_id) {
                query += ' AND sl.user_id = ?';
                params.push(user_id);
            }

            if (action) {
                query += ' AND sl.action = ?';
                params.push(action);
            }

            if (entity_type) {
                query += ' AND sl.entity_type = ?';
                params.push(entity_type);
            }

            if (level) {
                query += ' AND sl.level = ?';
                params.push(level);
            }

            if (start_date) {
                query += ' AND sl.created_at >= ?';
                params.push(start_date);
            }

            if (end_date) {
                query += ' AND sl.created_at <= ?';
                params.push(end_date);
            }

            query += ' ORDER BY sl.created_at DESC LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [rows] = await pool.execute(query, params);
            return rows.map(row => ({
                ...row,
                request_data: row.request_data ? JSON.parse(row.request_data) : null,
                response_data: row.response_data ? JSON.parse(row.response_data) : null
            }));
        } catch (error) {
            handleDatabaseError(error);
        }
    }

    /**
     * Obtener estadísticas de logs
     */
    static async getStats(days = 7) {
        try {
            const query = `
                SELECT 
                    level,
                    COUNT(*) as count,
                    DATE(created_at) as date
                FROM system_logs 
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                GROUP BY level, DATE(created_at)
                ORDER BY date DESC, level
            `;
            
            const [rows] = await pool.execute(query, [days]);
            return rows;
        } catch (error) {
            handleDatabaseError(error);
        }
    }

    /**
     * Limpiar logs antiguos
     */
    static async cleanup(days = 90) {
        try {
            const query = `
                DELETE FROM system_logs 
                WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)
                AND level IN ('INFO', 'WARNING')
            `;
            
            const [result] = await pool.execute(query, [days]);
            return result.affectedRows;
        } catch (error) {
            handleDatabaseError(error);
        }
    }
}

class AuthLog {
    /**
     * Crear un log de autenticación
     */
    static async create({
        user_id = null,
        email = null,
        username = null,
        action,
        ip_address,
        user_agent = null,
        device_info = null,
        location = null,
        failure_reason = null,
        session_duration = null,
        two_factor_used = false,
        remember_me = false
    }) {
        try {
            const query = `
                INSERT INTO auth_logs (
                    user_id, email, username, action, ip_address, user_agent,
                    device_info, location, failure_reason, session_duration,
                    two_factor_used, remember_me
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const [result] = await pool.execute(query, [
                user_id, email, username, action, ip_address, user_agent,
                device_info, location, failure_reason, session_duration,
                two_factor_used, remember_me
            ]);
            
            return result.insertId;
        } catch (error) {
            console.error('Error creating auth log:', error);
            return null;
        }
    }

    /**
     * Obtener intentos de login fallidos por IP
     */
    static async getFailedAttempts(ip_address, minutes = 15) {
        try {
            const query = `
                SELECT COUNT(*) as attempts
                FROM auth_logs 
                WHERE ip_address = ? 
                AND action = 'LOGIN_FAILED'
                AND created_at >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
            `;
            
            const [rows] = await pool.execute(query, [ip_address, minutes]);
            return rows[0].attempts;
        } catch (error) {
            console.error('Error getting failed attempts:', error);
            return 0;
        }
    }
}

class ErrorLog {
    /**
     * Crear un log de error crítico
     */
    static async create({
        user_id = null,
        endpoint,
        method,
        error_type,
        error_message,
        stack_trace = null,
        request_data = null,
        environment = 'production',
        severity = 'MEDIUM',
        ip_address = null,
        user_agent = null
    }) {
        try {
            // Validar y limitar campos según esquema de DB
            endpoint = endpoint?.substring(0, 255) || '';
            method = method?.substring(0, 10) || '';
            error_type = error_type?.substring(0, 100) || '';
            environment = environment?.substring(0, 20) || 'production';
            severity = severity?.substring(0, 10) || 'MEDIUM';
            ip_address = ip_address?.substring(0, 45) || null;
            
            const error_id = generateUUID();
            const query = `
                INSERT INTO error_logs (
                    error_id, user_id, endpoint, method, error_type, error_message,
                    stack_trace, request_data, environment, severity,
                    ip_address, user_agent
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const [result] = await pool.execute(query, [
                error_id, user_id, endpoint, method, error_type, error_message,
                stack_trace, request_data ? JSON.stringify(request_data) : null,
                environment, severity, ip_address, user_agent
            ]);
            
            return { id: result.insertId, error_id };
        } catch (error) {
            console.error('Error creating error log:', error);
            return null;
        }
    }

    /**
     * Marcar error como resuelto
     */
    static async markAsResolved(error_id, resolved_by) {
        try {
            const query = `
                UPDATE error_logs 
                SET resolved = TRUE, resolved_at = NOW(), resolved_by = ?
                WHERE error_id = ?
            `;
            
            const [result] = await pool.execute(query, [resolved_by, error_id]);
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error marking error as resolved:', error);
            return false;
        }
    }

    /**
     * Obtener errores no resueltos
     */
    static async getUnresolved(severity = null) {
        try {
            let query = `
                SELECT * FROM error_logs 
                WHERE resolved = FALSE
            `;
            const params = [];

            if (severity) {
                query += ' AND severity = ?';
                params.push(severity);
            }

            query += ' ORDER BY severity DESC, created_at DESC';

            const [rows] = await pool.execute(query, params);
            return rows.map(row => ({
                ...row,
                request_data: row.request_data ? JSON.parse(row.request_data) : null
            }));
        } catch (error) {
            handleDatabaseError(error);
        }
    }
}

module.exports = {
    SystemLog,
    AuthLog,
    ErrorLog
};
