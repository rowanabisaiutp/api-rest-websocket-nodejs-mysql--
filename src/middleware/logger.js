const { SystemLog, AuthLog, ErrorLog } = require('../models/SystemLog');
const { getClientIP, sanitizeData } = require('../utils/utils');

/**
 * Middleware principal de logging que registra todas las peticiones
 */
const loggerMiddleware = (req, res, next) => {
    // Capturar información básica de la request
    const startTime = Date.now();
    const originalSend = res.send;
    
    // Obtener información del cliente
    req.logData = {
        method: req.method,
        endpoint: req.originalUrl || req.url,
        ip_address: getClientIP(req),
        user_agent: req.get('User-Agent'),
        user_id: req.user?.id || null,
        session_id: req.sessionID || req.headers['x-session-id'] || null,
        device_info: extractDeviceInfo(req.get('User-Agent')),
        start_time: startTime
    };

    // Interceptar la respuesta para capturar datos de salida
    res.send = function(data) {
        const responseTime = Date.now() - startTime;
        
        // Determinar el tipo de entidad y acción basado en el endpoint
        const { entity_type, action, entity_id } = parseEndpoint(req.method, req.originalUrl);
        
        // Determinar el nivel de log basado en el status code
        const level = getLogLevel(res.statusCode);
        
        // Preparar datos para el log (sin información sensible)
        const requestData = sanitizeRequestData(req.body, req.query, req.params);
        const responseData = sanitizeResponseData(data, res.statusCode);
        
        // Crear el log de sistema de forma asíncrona
        SystemLog.create({
            user_id: req.logData.user_id,
            action: action,
            entity_type: entity_type,
            entity_id: entity_id,
            method: req.logData.method,
            endpoint: req.logData.endpoint,
            ip_address: req.logData.ip_address,
            user_agent: req.logData.user_agent,
            status_code: res.statusCode,
            response_time: responseTime,
            request_data: requestData,
            response_data: responseData,
            level: level,
            session_id: req.logData.session_id,
            device_info: req.logData.device_info
        }).catch(err => {
            console.error('Error logging system activity:', err);
        });

        // Llamar al método original
        originalSend.call(this, data);
    };

    next();
};

/**
 * Middleware específico para logs de autenticación
 */
const authLoggerMiddleware = (action, options = {}) => {
    return async (req, res, next) => {
        try {
            const logData = {
                user_id: req.user?.id || options.user_id || null,
                email: req.body?.email || req.user?.email || options.email,
                username: req.body?.username || req.user?.username || options.username,
                action: action,
                ip_address: getClientIP(req),
                user_agent: req.get('User-Agent'),
                device_info: extractDeviceInfo(req.get('User-Agent')),
                remember_me: req.body?.remember_me || req.body?.rememberMe || false,
                ...options
            };

            // Para logout, calcular duración de sesión si está disponible
            if (action === 'LOGOUT' && req.user?.login_time) {
                logData.session_duration = Math.floor((Date.now() - req.user.login_time) / 1000);
            }

            await AuthLog.create(logData);
        } catch (error) {
            console.error('Error creating auth log:', error);
        }
        
        next();
    };
};

/**
 * Middleware para capturar y loggear errores
 */
const errorLoggerMiddleware = (err, req, res, next) => {
    // Solo loggear errores significativos (500+)
    if (res.statusCode >= 500) {
        const errorData = {
            user_id: req.user?.id || null,
            endpoint: req.originalUrl || req.url,
            method: req.method,
            error_type: err.name || 'UnknownError',
            error_message: err.message,
            stack_trace: err.stack,
            request_data: sanitizeRequestData(req.body, req.query, req.params),
            environment: process.env.NODE_ENV || 'development',
            severity: getSeverityLevel(err, res.statusCode),
            ip_address: getClientIP(req),
            user_agent: req.get('User-Agent')
        };

        ErrorLog.create(errorData).catch(logErr => {
            console.error('Error logging critical error:', logErr);
        });
    }

    next(err);
};

/**
 * Función helper para loggear actividades específicas manualmente
 */
const logActivity = async (req, action, entityType, entityId = null, additionalData = {}) => {
    try {
        await SystemLog.create({
            user_id: req.user?.id || null,
            action: action,
            entity_type: entityType,
            entity_id: entityId,
            method: req.method,
            endpoint: req.originalUrl || req.url,
            ip_address: getClientIP(req),
            user_agent: req.get('User-Agent'),
            status_code: 200, // Default success
            level: 'INFO',
            session_id: req.sessionID || req.headers['x-session-id'],
            device_info: extractDeviceInfo(req.get('User-Agent')),
            ...additionalData
        });
    } catch (error) {
        console.error('Error logging manual activity:', error);
    }
};

/**
 * Función helper para loggear intentos de login fallidos
 */
const logFailedLogin = async (req, email, username, reason) => {
    try {
        await AuthLog.create({
            email: email,
            username: username,
            action: 'LOGIN_FAILED',
            ip_address: getClientIP(req),
            user_agent: req.get('User-Agent'),
            device_info: extractDeviceInfo(req.get('User-Agent')),
            failure_reason: reason
        });
    } catch (error) {
        console.error('Error logging failed login:', error);
    }
};

// ============================================================================
// FUNCIONES HELPER
// ============================================================================

/**
 * Extraer información del dispositivo del User-Agent
 */
function extractDeviceInfo(userAgent) {
    if (!userAgent) return null;
    
    // Detectar dispositivo móvil
    const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent);
    
    // Detectar sistema operativo
    let os = 'Unknown';
    if (/Windows/.test(userAgent)) os = 'Windows';
    else if (/Mac/.test(userAgent)) os = 'macOS';
    else if (/Linux/.test(userAgent)) os = 'Linux';
    else if (/Android/.test(userAgent)) os = 'Android';
    else if (/iPhone|iPad/.test(userAgent)) os = 'iOS';
    
    // Detectar navegador
    let browser = 'Unknown';
    if (/Chrome/.test(userAgent)) browser = 'Chrome';
    else if (/Firefox/.test(userAgent)) browser = 'Firefox';
    else if (/Safari/.test(userAgent)) browser = 'Safari';
    else if (/Edge/.test(userAgent)) browser = 'Edge';
    
    return `${browser} on ${os}${isMobile ? ' (Mobile)' : ''}`;
}

/**
 * Parsear endpoint para extraer entidad y acción
 */
function parseEndpoint(method, url) {
    const parts = url.split('/').filter(p => p && p !== 'api');
    
    let entity_type = 'unknown';
    let action = method.toLowerCase();
    let entity_id = null;
    
    if (parts.length > 0) {
        entity_type = parts[0].substring(0, 50); // Limitar a 50 caracteres para DB
        
        // Extraer ID si existe
        const idMatch = url.match(/\/(\d+)(?:\/|$)/);
        if (idMatch) {
            entity_id = parseInt(idMatch[1]);
        }
        
        // Mapear método HTTP a acción
        switch (method) {
            case 'POST':
                action = 'CREATE';
                break;
            case 'GET':
                action = entity_id ? 'READ' : 'LIST';
                break;
            case 'PUT':
                action = 'UPDATE';
                break;
            case 'PATCH':
                action = 'PARTIAL_UPDATE';
                break;
            case 'DELETE':
                action = 'DELETE';
                break;
        }
        
        // Acciones específicas basadas en el endpoint
        if (url.includes('/login')) action = 'LOGIN';
        else if (url.includes('/logout')) action = 'LOGOUT';
        else if (url.includes('/register')) action = 'REGISTER';
        else if (url.includes('/reset-password')) action = 'PASSWORD_RESET';
        else if (url.includes('/verify')) action = 'VERIFY';
    }
    
    return { entity_type, action, entity_id };
}

/**
 * Determinar nivel de log basado en status code
 */
function getLogLevel(statusCode) {
    if (statusCode >= 500) return 'ERROR';
    if (statusCode >= 400) return 'WARNING';
    return 'INFO';
}

/**
 * Determinar severidad de error
 */
function getSeverityLevel(error, statusCode) {
    if (statusCode >= 500) {
        if (error.name === 'DatabaseError' || error.name === 'ConnectionError') {
            return 'CRITICAL';
        }
        return 'HIGH';
    }
    if (statusCode >= 400) return 'MEDIUM';
    return 'LOW';
}

/**
 * Sanitizar datos de request para logging (remover información sensible)
 */
function sanitizeRequestData(body, query, params) {
    const sensitive = ['password', 'token', 'secret', 'key', 'authorization'];
    
    const sanitize = (obj) => {
        if (!obj || typeof obj !== 'object') return obj;
        
        const sanitized = {};
        for (const [key, value] of Object.entries(obj)) {
            if (sensitive.some(s => key.toLowerCase().includes(s))) {
                sanitized[key] = '[REDACTED]';
            } else {
                sanitized[key] = value;
            }
        }
        return sanitized;
    };
    
    return {
        body: sanitize(body),
        query: sanitize(query),
        params: sanitize(params)
    };
}

/**
 * Sanitizar datos de response para logging
 */
function sanitizeResponseData(data, statusCode) {
    if (statusCode >= 400) {
        // Para errores, solo guardar el mensaje
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            return {
                success: parsed.success || false,
                message: parsed.message || parsed.error,
                status: statusCode
            };
        } catch {
            return { status: statusCode, data: 'Invalid JSON response' };
        }
    }
    
    // Para respuestas exitosas, guardar estructura básica sin datos sensibles
    try {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        return {
            success: parsed.success !== undefined ? parsed.success : true,
            has_data: !!parsed.data,
            status: statusCode
        };
    } catch {
        return { status: statusCode, has_data: !!data };
    }
}

module.exports = {
    loggerMiddleware,
    authLoggerMiddleware,
    errorLoggerMiddleware,
    logActivity,
    logFailedLogin
};
