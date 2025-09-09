const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para doctores
const doctorSchemas = {
    // Crear doctor
    createDoctor: Joi.object({
        user_id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID de usuario debe ser un número',
                'number.integer': 'El ID de usuario debe ser un número entero',
                'number.positive': 'El ID de usuario debe ser positivo',
                'any.required': 'El ID de usuario es obligatorio'
            }),
        first_name: Joi.string()
            .min(2)
            .max(50)
            .required()
            .messages({
                'string.min': 'El nombre debe tener al menos 2 caracteres',
                'string.max': 'El nombre no puede exceder 50 caracteres',
                'any.required': 'El nombre es obligatorio'
            }),
        last_name: Joi.string()
            .min(2)
            .max(50)
            .required()
            .messages({
                'string.min': 'El apellido debe tener al menos 2 caracteres',
                'string.max': 'El apellido no puede exceder 50 caracteres',
                'any.required': 'El apellido es obligatorio'
            }),
        date_of_birth: Joi.date()
            .iso()
            .max('now')
            .optional()
            .messages({
                'date.base': 'La fecha de nacimiento debe ser una fecha válida',
                'date.format': 'La fecha debe estar en formato ISO',
                'date.max': 'La fecha de nacimiento no puede ser futura'
            }),
        gender: Joi.string()
            .valid('male', 'female', 'other')
            .optional()
            .messages({
                'any.only': 'El género debe ser male, female u other'
            }),
        phone: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El teléfono no puede exceder 20 caracteres'
            }),
        email: Joi.string()
            .email()
            .max(100)
            .required()
            .messages({
                'string.email': 'El email debe tener un formato válido',
                'string.max': 'El email no puede exceder 100 caracteres',
                'any.required': 'El email es obligatorio'
            }),
        license_number: Joi.string()
            .min(5)
            .max(50)
            .required()
            .messages({
                'string.min': 'El número de licencia debe tener al menos 5 caracteres',
                'string.max': 'El número de licencia no puede exceder 50 caracteres',
                'any.required': 'El número de licencia es obligatorio'
            }),
        specialty_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID de especialidad debe ser un número',
                'number.integer': 'El ID de especialidad debe ser un número entero',
                'number.positive': 'El ID de especialidad debe ser positivo'
            }),
        experience_years: Joi.number()
            .integer()
            .min(0)
            .max(50)
            .optional()
            .messages({
                'number.base': 'Los años de experiencia deben ser un número',
                'number.integer': 'Los años de experiencia deben ser un número entero',
                'number.min': 'Los años de experiencia no pueden ser negativos',
                'number.max': 'Los años de experiencia no pueden exceder 50'
            }),
        education: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La educación no puede exceder 1000 caracteres'
            }),
        certifications: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Las certificaciones no pueden exceder 1000 caracteres'
            }),
        bio: Joi.string()
            .max(2000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La biografía no puede exceder 2000 caracteres'
            }),
        consultation_fee: Joi.number()
            .precision(2)
            .min(0)
            .max(10000)
            .optional()
            .messages({
                'number.base': 'La tarifa de consulta debe ser un número',
                'number.min': 'La tarifa de consulta no puede ser negativa',
                'number.max': 'La tarifa de consulta no puede exceder 10000'
            }),
        is_available: Joi.boolean()
            .default(true)
            .optional(),
        working_hours: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los horarios de trabajo no pueden exceder 500 caracteres'
            }),
        languages: Joi.string()
            .max(200)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los idiomas no pueden exceder 200 caracteres'
            }),
        insurance_accepted: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los seguros aceptados no pueden exceder 500 caracteres'
            }),
        office_address: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La dirección de la oficina no puede exceder 500 caracteres'
            }),
        emergency_contact: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El contacto de emergencia no puede exceder 100 caracteres'
            }),
        emergency_phone: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El teléfono de emergencia no puede exceder 20 caracteres'
            })
    }),

    // Actualizar doctor
    updateDoctor: Joi.object({
        first_name: Joi.string()
            .min(2)
            .max(50)
            .optional()
            .messages({
                'string.min': 'El nombre debe tener al menos 2 caracteres',
                'string.max': 'El nombre no puede exceder 50 caracteres'
            }),
        last_name: Joi.string()
            .min(2)
            .max(50)
            .optional()
            .messages({
                'string.min': 'El apellido debe tener al menos 2 caracteres',
                'string.max': 'El apellido no puede exceder 50 caracteres'
            }),
        date_of_birth: Joi.date()
            .iso()
            .max('now')
            .optional()
            .messages({
                'date.base': 'La fecha de nacimiento debe ser una fecha válida',
                'date.format': 'La fecha debe estar en formato ISO',
                'date.max': 'La fecha de nacimiento no puede ser futura'
            }),
        gender: Joi.string()
            .valid('male', 'female', 'other')
            .optional()
            .messages({
                'any.only': 'El género debe ser male, female u other'
            }),
        phone: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El teléfono no puede exceder 20 caracteres'
            }),
        email: Joi.string()
            .email()
            .max(100)
            .optional()
            .messages({
                'string.email': 'El email debe tener un formato válido',
                'string.max': 'El email no puede exceder 100 caracteres'
            }),
        license_number: Joi.string()
            .min(5)
            .max(50)
            .optional()
            .messages({
                'string.min': 'El número de licencia debe tener al menos 5 caracteres',
                'string.max': 'El número de licencia no puede exceder 50 caracteres'
            }),
        specialty_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID de especialidad debe ser un número',
                'number.integer': 'El ID de especialidad debe ser un número entero',
                'number.positive': 'El ID de especialidad debe ser positivo'
            }),
        experience_years: Joi.number()
            .integer()
            .min(0)
            .max(50)
            .optional()
            .messages({
                'number.base': 'Los años de experiencia deben ser un número',
                'number.integer': 'Los años de experiencia deben ser un número entero',
                'number.min': 'Los años de experiencia no pueden ser negativos',
                'number.max': 'Los años de experiencia no pueden exceder 50'
            }),
        education: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La educación no puede exceder 1000 caracteres'
            }),
        certifications: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Las certificaciones no pueden exceder 1000 caracteres'
            }),
        bio: Joi.string()
            .max(2000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La biografía no puede exceder 2000 caracteres'
            }),
        consultation_fee: Joi.number()
            .precision(2)
            .min(0)
            .max(10000)
            .optional()
            .messages({
                'number.base': 'La tarifa de consulta debe ser un número',
                'number.min': 'La tarifa de consulta no puede ser negativa',
                'number.max': 'La tarifa de consulta no puede exceder 10000'
            }),
        is_available: Joi.boolean()
            .optional(),
        working_hours: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los horarios de trabajo no pueden exceder 500 caracteres'
            }),
        languages: Joi.string()
            .max(200)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los idiomas no pueden exceder 200 caracteres'
            }),
        insurance_accepted: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Los seguros aceptados no pueden exceder 500 caracteres'
            }),
        office_address: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La dirección de la oficina no puede exceder 500 caracteres'
            }),
        emergency_contact: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El contacto de emergencia no puede exceder 100 caracteres'
            }),
        emergency_phone: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El teléfono de emergencia no puede exceder 20 caracteres'
            })
    }),

    // Parámetros de consulta para listar
    listDoctors: Joi.object({
        specialty_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID de especialidad debe ser un número',
                'number.integer': 'El ID de especialidad debe ser un número entero',
                'number.positive': 'El ID de especialidad debe ser positivo'
            }),
        is_available: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_available debe ser true o false'
            }),
        is_verified: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_verified debe ser true o false'
            }),
        status: Joi.string()
            .valid('active', 'inactive', 'suspended')
            .optional()
            .messages({
                'any.only': 'El estado debe ser active, inactive o suspended'
            }),
        limit: Joi.number()
            .integer()
            .min(1)
            .max(100)
            .optional()
            .messages({
                'number.base': 'El límite debe ser un número',
                'number.integer': 'El límite debe ser un número entero',
                'number.min': 'El límite mínimo es 1',
                'number.max': 'El límite máximo es 100'
            }),
        offset: Joi.number()
            .integer()
            .min(0)
            .optional()
            .messages({
                'number.base': 'El offset debe ser un número',
                'number.integer': 'El offset debe ser un número entero',
                'number.min': 'El offset mínimo es 0'
            })
    }),

    // ID de doctor
    doctorId: Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID debe ser un número',
                'number.integer': 'El ID debe ser un número entero',
                'number.positive': 'El ID debe ser positivo',
                'any.required': 'El ID es obligatorio'
            })
    }),

    // ID de especialidad para buscar doctores
    specialtyId: Joi.object({
        specialtyId: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID de especialidad debe ser un número',
                'number.integer': 'El ID de especialidad debe ser un número entero',
                'number.positive': 'El ID de especialidad debe ser positivo',
                'any.required': 'El ID de especialidad es obligatorio'
            })
    })
};

// Middlewares de validación
const doctorValidation = {
    validateCreate: createValidationMiddleware(doctorSchemas.createDoctor),
    validateUpdate: createValidationMiddleware(doctorSchemas.updateDoctor),
    validateList: createValidationMiddleware(doctorSchemas.listDoctors, 'query'),
    validateId: createValidationMiddleware(doctorSchemas.doctorId, 'params'),
    validateSpecialtyId: createValidationMiddleware(doctorSchemas.specialtyId, 'params')
};

module.exports = doctorValidation;
