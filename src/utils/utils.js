/**
 * Archivo consolidado de utilidades para el sistema de citas médicas
 * Contiene todas las funciones de utilidad organizadas por categorías
 */

// ============================================================================
// UTILIDADES DE BASE DE DATOS
// ============================================================================

/**
 * Ejecutar consulta SQL con manejo de errores
 */
const executeQuery = async (query, params = []) => {
    try {
        const [results] = await db.execute(query, params);
        return results;
    } catch (error) {
        console.error('Error ejecutando consulta:', error);
        throw new Error(`Error de base de datos: ${error.message}`);
    }
};

/**
 * Verificar si una tabla existe
 */
const tableExists = async (tableName) => {
    try {
        const query = `SHOW TABLES LIKE '${tableName}'`;
        const results = await executeQuery(query);
        return results.length > 0;
    } catch (error) {
        return false;
    }
};

/**
 * Obtener información de columnas de una tabla
 */
const getTableColumns = async (tableName) => {
    try {
        const query = `DESCRIBE ${tableName}`;
        return await executeQuery(query);
    } catch (error) {
        throw new Error(`No se pudo obtener información de la tabla ${tableName}`);
    }
};

// ============================================================================
// UTILIDADES DE VALIDACIÓN
// ============================================================================

/**
 * Validar campos requeridos
 */
const validateRequiredFields = (fields, data) => {
    const missing = fields.filter(field => !data[field]);
    if (missing.length > 0) {
        return `Campos requeridos: ${missing.join(', ')}`;
    }
    return null;
};

/**
 * Validar formato de email
 */
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validar formato de teléfono
 */
const validatePhone = (phone) => {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,15}$/;
    return phoneRegex.test(phone);
};

/**
 * Validar formato de fecha
 */
const validateDate = (date) => {
    const dateObj = new Date(date);
    return dateObj instanceof Date && !isNaN(dateObj);
};

/**
 * Validar formato de hora
 */
const validateTime = (time) => {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time);
};

/**
 * Validar longitud de texto
 */
const validateTextLength = (text, minLength = 1, maxLength = 255) => {
    if (!text || text.length < minLength) {
        return `El texto debe tener al menos ${minLength} caracteres`;
    }
    if (text.length > maxLength) {
        return `El texto no puede exceder ${maxLength} caracteres`;
    }
    return null;
};

// ============================================================================
// UTILIDADES DE RESPUESTA HTTP
// ============================================================================

/**
 * Enviar respuesta de éxito
 */
const sendSuccess = (res, status = 200, data = null, message = 'Operación exitosa') => {
    const response = { success: true, message };
    if (data !== null) response.data = data;
    return res.status(status).json(response);
};

/**
 * Enviar respuesta de error
 */
const sendError = (res, status = 500, message = 'Error interno del servidor', details = null) => {
    const response = { success: false, error: message };
    if (details) response.details = details;
    return res.status(status).json(response);
};

/**
 * Enviar respuesta de validación
 */
const sendValidationError = (res, errors) => {
    return res.status(400).json({
        success: false,
        error: 'Error de validación',
        details: errors
    });
};

// ============================================================================
// UTILIDADES DE MANEJO DE ERRORES
// ============================================================================

/**
 * Manejar errores de manera consistente
 */
const handleError = (error, req, res, next) => {
    console.error('Error:', error);
    
    if (error.name === 'ValidationError') {
        return sendValidationError(res, error.details);
    }
    
    if (error.name === 'UnauthorizedError') {
        return sendError(res, 401, 'No autorizado');
    }
    
    if (error.name === 'NotFoundError') {
        return sendError(res, 404, 'Recurso no encontrado');
    }
    
    return sendError(res, 500, error.message);
};

/**
 * Crear error personalizado
 */
const createError = (name, message, status = 500) => {
    const error = new Error(message);
    error.name = name;
    error.status = status;
    return error;
};

// ============================================================================
// UTILIDADES DE JWT
// ============================================================================

/**
 * Generar token JWT
 */
const generateToken = (payload, secret, options = {}) => {
    const jwt = require('jsonwebtoken');
    const defaultOptions = { expiresIn: '24h' };
    return jwt.sign(payload, secret, { ...defaultOptions, ...options });
};

/**
 * Verificar token JWT
 */
const verifyToken = (token, secret) => {
    const jwt = require('jsonwebtoken');
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        throw createError('UnauthorizedError', 'Token inválido', 401);
    }
};

// ============================================================================
// UTILIDADES DE FECHAS Y TIEMPO
// ============================================================================

/**
 * Formatear fecha para base de datos
 */
const formatDateForDB = (date) => {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    return date.toISOString().split('T')[0];
};

/**
 * Formatear fecha y hora para base de datos
 */
const formatDateTimeForDB = (date) => {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    return date.toISOString().slice(0, 19).replace('T', ' ');
};

/**
 * Verificar si una fecha es futura
 */
const isFutureDate = (date) => {
    const inputDate = new Date(date);
    const now = new Date();
    return inputDate > now;
};

/**
 * Calcular diferencia en días entre dos fechas
 */
const daysDifference = (date1, date2) => {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((new Date(date1) - new Date(date2)) / oneDay));
};

// ============================================================================
// UTILIDADES DE CLÍNICAS
// ============================================================================

/**
 * Validar datos de clínica
 */
const validateClinicData = (data) => {
    const errors = [];
    
    if (!data.name) errors.push('Nombre de clínica es requerido');
    if (!data.address) errors.push('Dirección es requerida');
    if (!data.phone) errors.push('Teléfono es requerido');
    if (data.phone && !validatePhone(data.phone)) errors.push('Formato de teléfono inválido');
    if (data.email && !validateEmail(data.email)) errors.push('Formato de email inválido');
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de clínica para base de datos
 */
const prepareClinicData = (data) => {
    return {
        name: data.name?.trim(),
        address: data.address?.trim(),
        phone: data.phone?.trim(),
        email: data.email?.trim() || null,
        description: data.description?.trim() || null,
        status: data.status || 'active'
    };
};

// ============================================================================
// UTILIDADES DE HOSPITALES
// ============================================================================

/**
 * Validar datos de hospital
 */
const validateHospitalData = (data) => {
    const errors = [];
    
    if (!data.name) errors.push('Nombre de hospital es requerido');
    if (!data.address) errors.push('Dirección es requerida');
    if (!data.phone) errors.push('Teléfono es requerido');
    if (data.phone && !validatePhone(data.phone)) errors.push('Formato de teléfono inválido');
    if (data.email && !validateEmail(data.email)) errors.push('Formato de email inválido');
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de hospital para base de datos
 */
const prepareHospitalData = (data) => {
    return {
        name: data.name?.trim(),
        address: data.address?.trim(),
        phone: data.phone?.trim(),
        email: data.email?.trim() || null,
        description: data.description?.trim() || null,
        status: data.status || 'active'
    };
};

// ============================================================================
// UTILIDADES DE DOCTORES
// ============================================================================

/**
 * Validar datos de doctor
 */
const validateDoctorData = (data) => {
    const errors = [];
    
    if (!data.first_name) errors.push('Nombre es requerido');
    if (!data.last_name) errors.push('Apellido es requerido');
    if (!data.email) errors.push('Email es requerido');
    if (!validateEmail(data.email)) errors.push('Formato de email inválido');
    if (!data.phone) errors.push('Teléfono es requerido');
    if (!validatePhone(data.phone)) errors.push('Formato de teléfono inválido');
    if (!data.specialty_id) errors.push('Especialidad es requerida');
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de doctor para base de datos
 */
const prepareDoctorData = (data) => {
    return {
        first_name: data.first_name?.trim(),
        last_name: data.last_name?.trim(),
        email: data.email?.trim().toLowerCase(),
        phone: data.phone?.trim(),
        specialty_id: data.specialty_id,
        license_number: data.license_number?.trim() || null,
        status: data.status || 'active'
    };
};

// ============================================================================
// UTILIDADES DE PACIENTES
// ============================================================================

/**
 * Validar datos de paciente
 */
const validatePatientData = (data) => {
    const errors = [];
    
    if (!data.first_name) errors.push('Nombre es requerido');
    if (!data.last_name) errors.push('Apellido es requerido');
    if (!data.email) errors.push('Email es requerido');
    if (!validateEmail(data.email)) errors.push('Formato de email inválido');
    if (!data.phone) errors.push('Teléfono es requerido');
    if (!validatePhone(data.phone)) errors.push('Formato de teléfono inválido');
    if (!data.birth_date) errors.push('Fecha de nacimiento es requerida');
    if (!validateDate(data.birth_date)) errors.push('Formato de fecha inválido');
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de paciente para base de datos
 */
const preparePatientData = (data) => {
    return {
        first_name: data.first_name?.trim(),
        last_name: data.last_name?.trim(),
        email: data.email?.trim().toLowerCase(),
        phone: data.phone?.trim(),
        birth_date: formatDateForDB(data.birth_date),
        gender: data.gender || null,
        address: data.address?.trim() || null,
        status: data.status || 'active'
    };
};

// ============================================================================
// UTILIDADES DE CITAS
// ============================================================================

/**
 * Validar datos de cita
 */
const validateAppointmentData = (data) => {
    const errors = [];
    
    if (!data.patient_id) errors.push('ID de paciente es requerido');
    if (!data.doctor_id) errors.push('ID de doctor es requerido');
    if (!data.appointment_date) errors.push('Fecha de cita es requerida');
    if (!data.appointment_time) errors.push('Hora de cita es requerida');
    
    if (data.appointment_date && !validateDate(data.appointment_date)) {
        errors.push('Formato de fecha inválido');
    }
    
    if (data.appointment_time && !validateTime(data.appointment_time)) {
        errors.push('Formato de hora inválido');
    }
    
    if (data.duration && (data.duration < 15 || data.duration > 480)) {
        errors.push('Duración debe estar entre 15 y 480 minutos');
    }
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de cita para base de datos
 */
const prepareAppointmentData = (data) => {
    return {
        patient_id: data.patient_id,
        doctor_id: data.doctor_id,
        appointment_date: formatDateForDB(data.appointment_date),
        appointment_time: data.appointment_time,
        duration: data.duration || 30,
        notes: data.notes?.trim() || null,
        symptoms: data.symptoms?.trim() || null,
        status: data.status || 'scheduled'
    };
};

// ============================================================================
// UTILIDADES DE NOTIFICACIONES
// ============================================================================

/**
 * Validar datos de notificación
 */
const validateNotificationData = (data) => {
    const errors = [];
    
    if (!data.user_id) errors.push('ID de usuario es requerido');
    if (!data.title) errors.push('Título es requerido');
    if (!data.message) errors.push('Mensaje es requerido');
    if (!data.type) errors.push('Tipo es requerido');
    
    if (data.title && !validateTextLength(data.title, 1, 100)) {
        errors.push('Título debe tener entre 1 y 100 caracteres');
    }
    
    if (data.message && !validateTextLength(data.message, 1, 500)) {
        errors.push('Mensaje debe tener entre 1 y 500 caracteres');
    }
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de notificación para base de datos
 */
const prepareNotificationData = (data) => {
    return {
        user_id: data.user_id,
        title: data.title?.trim(),
        message: data.message?.trim(),
        type: data.type,
        is_read: data.is_read || false,
        status: data.status || 'active'
    };
};

// ============================================================================
// UTILIDADES DE PAGOS
// ============================================================================

/**
 * Validar datos de pago
 */
const validatePaymentData = (data) => {
    const errors = [];
    
    if (!data.appointment_id) errors.push('ID de cita es requerido');
    if (!data.amount) errors.push('Monto es requerido');
    if (!data.payment_method) errors.push('Método de pago es requerido');
    
    if (data.amount && (data.amount <= 0)) {
        errors.push('Monto debe ser mayor a 0');
    }
    
    return errors.length === 0 ? null : errors;
};

/**
 * Preparar datos de pago para base de datos
 */
const preparePaymentData = (data) => {
    return {
        appointment_id: data.appointment_id,
        amount: data.amount,
        payment_method: data.payment_method,
        status: data.status || 'pending',
        transaction_id: data.transaction_id || null,
        notes: data.notes?.trim() || null
    };
};

// ============================================================================
// UTILIDADES DE RESETEO DE CONTRASEÑA
// ============================================================================

/**
 * Generar token de reseteo de contraseña
 */
const generatePasswordResetToken = () => {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Generar hash de contraseña
 */
const hashPassword = async (password) => {
    const bcrypt = require('bcrypt');
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
};

/**
 * Verificar contraseña
 */
const verifyPassword = async (password, hash) => {
    const bcrypt = require('bcrypt');
    return await bcrypt.compare(password, hash);
};

// ============================================================================
// UTILIDADES DE TEMPLATES
// ============================================================================

/**
 * Renderizar template HTML
 */
const renderTemplate = (template, data) => {
    let html = template;
    
    Object.keys(data).forEach(key => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        html = html.replace(regex, data[key] || '');
    });
    
    return html;
};

// ============================================================================
// EXPORTACIÓN DE TODAS LAS UTILIDADES
// ============================================================================

module.exports = {
    // Base de datos
    executeQuery,
    tableExists,
    getTableColumns,
    
    // Validación
    validateRequiredFields,
    validateEmail,
    validatePhone,
    validateDate,
    validateTime,
    validateTextLength,
    
    // Respuestas HTTP
    sendSuccess,
    sendError,
    sendValidationError,
    
    // Manejo de errores
    handleError,
    createError,
    
    // JWT
    generateToken,
    verifyToken,
    
    // Fechas y tiempo
    formatDateForDB,
    formatDateTimeForDB,
    isFutureDate,
    daysDifference,
    
    // Clínicas
    validateClinicData,
    prepareClinicData,
    
    // Hospitales
    validateHospitalData,
    prepareHospitalData,
    
    // Doctores
    validateDoctorData,
    prepareDoctorData,
    
    // Pacientes
    validatePatientData,
    preparePatientData,
    
    // Citas
    validateAppointmentData,
    prepareAppointmentData,
    
    // Notificaciones
    validateNotificationData,
    prepareNotificationData,
    
    // Pagos
    validatePaymentData,
    preparePaymentData,
    
    // Contraseñas
    generatePasswordResetToken,
    hashPassword,
    verifyPassword,
    
    // Templates
    renderTemplate,
    
    // Utilidades de logging
    getClientIP,
    sanitizeData,
    generateUUID,
    formatErrorForLog,
    isIPBlacklisted,
    parseUserAgent
};

// ============================================================================
// UTILIDADES DE LOGGING
// ============================================================================

// Función para obtener la IP del cliente
function getClientIP(req) {
    return req.headers['x-forwarded-for'] ||
           req.headers['x-real-ip'] ||
           req.connection?.remoteAddress ||
           req.socket?.remoteAddress ||
           req.connection?.socket?.remoteAddress ||
           req.ip ||
           'unknown';
}

// Función para sanitizar datos sensibles para logging
function sanitizeData(data, sensitiveFields = ['password', 'token', 'secret', 'authorization']) {
    if (!data || typeof data !== 'object') return data;
    
    const sanitized = Array.isArray(data) ? [] : {};
    
    for (const [key, value] of Object.entries(data)) {
        if (sensitiveFields.some(field => 
            key.toLowerCase().includes(field.toLowerCase())
        )) {
            sanitized[key] = '[REDACTED]';
        } else if (typeof value === 'object' && value !== null) {
            sanitized[key] = sanitizeData(value, sensitiveFields);
        } else {
            sanitized[key] = value;
        }
    }
    
    return sanitized;
}

// Función para generar un UUID simple (sin dependencias externas)
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Función para formatear errores para logging
function formatErrorForLog(error) {
    return {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: error.code,
        errno: error.errno,
        sqlState: error.sqlState,
        sqlMessage: error.sqlMessage
    };
}

// Función para detectar si una IP está en lista negra (básico)
function isIPBlacklisted(ip) {
    const blacklistedIPs = [
        '0.0.0.0',
        // Agregar más IPs según sea necesario
    ];
    
    return blacklistedIPs.includes(ip);
}

// Función para extraer información del User-Agent
function parseUserAgent(userAgent) {
    if (!userAgent) return { browser: 'Unknown', os: 'Unknown', device: 'Unknown' };
    
    let browser = 'Unknown';
    let os = 'Unknown';
    let device = 'Desktop';
    
    // Detectar navegador
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    else if (userAgent.includes('Opera')) browser = 'Opera';
    
    // Detectar OS
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    // Detectar dispositivo
    if (userAgent.includes('Mobile')) device = 'Mobile';
    else if (userAgent.includes('Tablet')) device = 'Tablet';
    
    return { browser, os, device };
}
