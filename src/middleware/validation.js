const Joi = require('joi');

// Esquemas de validación
const userRegisterSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required()
        .messages({
            'string.alphanum': 'Username solo puede contener letras y números',
            'string.min': 'Username debe tener al menos 3 caracteres',
            'string.max': 'Username no puede exceder 30 caracteres',
            'any.required': 'Username es requerido'
        }),
    
    email: Joi.string().email().required()
        .messages({
            'string.email': 'Email debe tener un formato válido',
            'any.required': 'Email es requerido'
        }),
    
    password: Joi.string().min(6).required()
        .messages({
            'string.min': 'Contraseña debe tener al menos 6 caracteres',
            'any.required': 'Contraseña es requerida'
        }),
    
    role: Joi.string().valid('patient', 'doctor', 'admin').default('patient')
        .messages({
            'any.only': 'Rol debe ser patient, doctor o admin'
        }),
    
    patientData: Joi.object({
        first_name: Joi.string().min(2).max(50).required(),
        last_name: Joi.string().min(2).max(50).required(),
        date_of_birth: Joi.date().iso().optional(),
        gender: Joi.string().valid('male', 'female', 'other').optional(),
        phone: Joi.string().max(20).optional(),
        address: Joi.string().max(500).optional(),
        emergency_contact: Joi.string().max(100).optional(),
        emergency_phone: Joi.string().max(20).optional(),
        medical_history: Joi.string().max(1000).optional(),
        allergies: Joi.string().max(500).optional(),
        current_medications: Joi.string().max(500).optional(),
        insurance_provider: Joi.string().max(100).optional(),
        insurance_number: Joi.string().max(50).optional()
    }).optional(),
    doctorData: Joi.object({
        first_name: Joi.string().min(2).max(50).required(),
        last_name: Joi.string().min(2).max(50).required(),
        date_of_birth: Joi.date().iso().optional(),
        gender: Joi.string().valid('male', 'female', 'other').optional(),
        phone: Joi.string().max(20).optional(),
        license_number: Joi.string().min(5).max(50).required(),
        specialty_id: Joi.number().integer().positive().optional(),
        experience_years: Joi.number().integer().min(0).max(50).optional(),
        education: Joi.string().max(1000).optional(),
        certifications: Joi.string().max(1000).optional(),
        bio: Joi.string().max(2000).optional(),
        consultation_fee: Joi.number().precision(2).min(0).max(10000).optional(),
        is_available: Joi.boolean().optional(),
        working_hours: Joi.string().max(500).optional(),
        languages: Joi.string().max(200).optional(),
        insurance_accepted: Joi.string().max(500).optional(),
        office_address: Joi.string().max(500).optional(),
        emergency_contact: Joi.string().max(100).optional(),
        emergency_phone: Joi.string().max(20).optional()
    }).optional()
});

const userLoginSchema = Joi.object({
    email: Joi.string().email().required()
        .messages({
            'string.email': 'Email debe tener un formato válido',
            'any.required': 'Email es requerido'
        }),
    password: Joi.string().required()
        .messages({
            'any.required': 'Contraseña es requerida'
        })
});

const changePasswordSchema = Joi.object({
    newPassword: Joi.string().min(6).required()
        .messages({
            'string.min': 'Nueva contraseña debe tener al menos 6 caracteres',
            'any.required': 'Nueva contraseña es requerida'
        }),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required()
        .messages({
            'any.only': 'Las contraseñas no coinciden',
            'any.required': 'Confirmación de contraseña es requerida'
        })
});

const requestPasswordResetSchema = Joi.object({
    email: Joi.string().email().required()
        .messages({
            'string.email': 'Email debe tener un formato válido',
            'any.required': 'Email es requerido'
        })
});

const resetPasswordWithTokenSchema = Joi.object({
    token: Joi.string().required()
        .messages({
            'any.required': 'Token de recuperación es requerido'
        }),
    newPassword: Joi.string().min(6).required()
        .messages({
            'string.min': 'Nueva contraseña debe tener al menos 6 caracteres',
            'any.required': 'Nueva contraseña es requerida'
        }),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required()
        .messages({
            'any.only': 'Las contraseñas no coinciden',
            'any.required': 'Confirmación de contraseña es requerida'
        })
});

// Helper para crear middleware de validación
const createValidationMiddleware = (schema, source = 'body') => (req, res, next) => {
    const { error } = schema.validate(req[source]);
    
    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Error de validación',
            errors: error.details.map(detail => ({
                field: detail.path[0],
                message: detail.message
            }))
        });
    }
    
    next();
};

// Middlewares de validación
const validateUserRegister = createValidationMiddleware(userRegisterSchema);
const validateUserLogin = createValidationMiddleware(userLoginSchema);
const validateChangePassword = createValidationMiddleware(changePasswordSchema);
const validateRequestPasswordReset = createValidationMiddleware(requestPasswordResetSchema);
const validateResetPasswordWithToken = createValidationMiddleware(resetPasswordWithTokenSchema);

module.exports = {
    validateUserRegister,
    validateUserLogin,
    validateChangePassword,
    validateRequestPasswordReset,
    validateResetPasswordWithToken,
    createValidationMiddleware
};
