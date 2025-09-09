const { errorResponse } = require('./responseHandler');

// Validaciones comunes reutilizables
const validators = {
    // Validar que un campo existe y no está vacío
    required: (value, fieldName) => {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            throw new Error(`${fieldName} es requerido`);
        }
        return true;
    },

    // Validar longitud mínima
    minLength: (value, min, fieldName) => {
        if (value && value.length < min) {
            throw new Error(`${fieldName} debe tener al menos ${min} caracteres`);
        }
        return true;
    },

    // Validar longitud máxima
    maxLength: (value, max, fieldName) => {
        if (value && value.length > max) {
            throw new Error(`${fieldName} no puede exceder ${max} caracteres`);
        }
        return true;
    },

    // Validar formato de email
    email: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value && !emailRegex.test(value)) {
            throw new Error('Formato de email inválido');
        }
        return true;
    },

    // Validar que dos valores coincidan
    match: (value1, value2, fieldName) => {
        if (value1 !== value2) {
            throw new Error(`${fieldName} no coinciden`);
        }
        return true;
    }
};

// Sanitizar string (eliminar espacios y caracteres especiales)
const sanitizeString = (str) => {
    if (!str || typeof str !== 'string') return str;
    return str.trim().replace(/[<>]/g, '');
};

// Validar y sanitizar datos de entrada
const validateAndSanitize = (data, rules) => {
    const sanitized = {};
    const errors = [];

    for (const [field, rule] of Object.entries(rules)) {
        try {
            const value = data[field];
            
            // Aplicar validaciones
            if (rule.required) {
                validators.required(value, rule.fieldName || field);
            }
            
            if (value) {
                if (rule.minLength) {
                    validators.minLength(value, rule.minLength, rule.fieldName || field);
                }
                if (rule.maxLength) {
                    validators.maxLength(value, rule.maxLength, rule.fieldName || field);
                }
                if (rule.email) {
                    validators.email(value);
                }
                
                // Sanitizar si es string
                sanitized[field] = typeof value === 'string' ? sanitizeString(value) : value;
            } else {
                sanitized[field] = value;
            }
        } catch (error) {
            errors.push({ field, message: error.message });
        }
    }

    if (errors.length > 0) {
        throw new Error(`Errores de validación: ${errors.map(e => e.message).join(', ')}`);
    }

    return sanitized;
};

// Middleware para validar permisos
const validatePermissions = (requiredRole = null, allowSelf = false) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return errorResponse(res, 'No autenticado', 401);
            }

            if (requiredRole && req.user.role !== requiredRole) {
                if (allowSelf && req.user.id === parseInt(req.params.id)) {
                    return next();
                }
                return errorResponse(res, 'Acceso denegado', 403);
            }

            next();
        } catch (error) {
            return errorResponse(res, 'Error de permisos', 403);
        }
    };
};

module.exports = {
    validators,
    sanitizeString,
    validateAndSanitize,
    validatePermissions
};
