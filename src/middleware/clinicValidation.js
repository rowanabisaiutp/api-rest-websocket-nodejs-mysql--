const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para clínicas
const clinicSchemas = {
    // Crear clínica
    createClinic: Joi.object({
        name: Joi.string()
            .min(3)
            .max(200)
            .required()
            .messages({
                'string.min': 'El nombre de la clínica debe tener al menos 3 caracteres',
                'string.max': 'El nombre de la clínica no puede exceder 200 caracteres',
                'any.required': 'El nombre de la clínica es obligatorio'
            }),
        address: Joi.string()
            .min(10)
            .max(500)
            .required()
            .messages({
                'string.min': 'La dirección debe tener al menos 10 caracteres',
                'string.max': 'La dirección no puede exceder 500 caracteres',
                'any.required': 'La dirección es obligatoria'
            }),
        city: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'La ciudad debe tener al menos 2 caracteres',
                'string.max': 'La ciudad no puede exceder 100 caracteres'
            }),
        state: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'El estado debe tener al menos 2 caracteres',
                'string.max': 'El estado no puede exceder 100 caracteres'
            }),
        country: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'El país debe tener al menos 2 caracteres',
                'string.max': 'El país no puede exceder 100 caracteres'
            }),
        postal_code: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El código postal no puede exceder 20 caracteres'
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
            .allow('')
            .messages({
                'string.email': 'El email debe tener un formato válido',
                'string.max': 'El email no puede exceder 100 caracteres'
            }),
        website: Joi.string()
            .uri()
            .max(200)
            .optional()
            .allow('')
            .messages({
                'string.uri': 'El sitio web debe ser una URL válida',
                'string.max': 'El sitio web no puede exceder 200 caracteres'
            }),
        description: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La descripción no puede exceder 1000 caracteres'
            }),
        is_active: Joi.boolean()
            .default(true)
            .optional()
    }),

    // Actualizar clínica
    updateClinic: Joi.object({
        name: Joi.string()
            .min(3)
            .max(200)
            .optional()
            .messages({
                'string.min': 'El nombre de la clínica debe tener al menos 3 caracteres',
                'string.max': 'El nombre de la clínica no puede exceder 200 caracteres'
            }),
        address: Joi.string()
            .min(10)
            .max(500)
            .optional()
            .messages({
                'string.min': 'La dirección debe tener al menos 10 caracteres',
                'string.max': 'La dirección no puede exceder 500 caracteres'
            }),
        city: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'La ciudad debe tener al menos 2 caracteres',
                'string.max': 'La ciudad no puede exceder 100 caracteres'
            }),
        state: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'El estado debe tener al menos 2 caracteres',
                'string.max': 'El estado no puede exceder 100 caracteres'
            }),
        country: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.min': 'El país debe tener al menos 2 caracteres',
                'string.max': 'El país no puede exceder 100 caracteres'
            }),
        postal_code: Joi.string()
            .max(20)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El código postal no puede exceder 20 caracteres'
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
            .allow('')
            .messages({
                'string.email': 'El email debe tener un formato válido',
                'string.max': 'El email no puede exceder 100 caracteres'
            }),
        website: Joi.string()
            .uri()
            .max(200)
            .optional()
            .allow('')
            .messages({
                'string.uri': 'El sitio web debe ser una URL válida',
                'string.max': 'El sitio web no puede exceder 200 caracteres'
            }),
        description: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La descripción no puede exceder 1000 caracteres'
            }),
        is_active: Joi.boolean()
            .optional()
    }),

    // Parámetros de consulta para listar
    listClinics: Joi.object({
        city: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .messages({
                'string.min': 'La ciudad debe tener al menos 2 caracteres',
                'string.max': 'La ciudad no puede exceder 100 caracteres'
            }),
        state: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .messages({
                'string.min': 'El estado debe tener al menos 2 caracteres',
                'string.max': 'El estado no puede exceder 100 caracteres'
            }),
        country: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .messages({
                'string.min': 'El país debe tener al menos 2 caracteres',
                'string.max': 'El país no puede exceder 100 caracteres'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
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

    // ID de clínica
    clinicId: Joi.object({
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

    // Ciudad para buscar clínicas
    city: Joi.object({
        city: Joi.string()
            .min(2)
            .max(100)
            .required()
            .messages({
                'string.min': 'La ciudad debe tener al menos 2 caracteres',
                'string.max': 'La ciudad no puede exceder 100 caracteres',
                'any.required': 'La ciudad es obligatoria'
            })
    })
};

// Middlewares de validación
const clinicValidation = {
    validateCreate: createValidationMiddleware(clinicSchemas.createClinic),
    validateUpdate: createValidationMiddleware(clinicSchemas.updateClinic),
    validateList: createValidationMiddleware(clinicSchemas.listClinics, 'query'),
    validateId: createValidationMiddleware(clinicSchemas.clinicId, 'params'),
    validateCity: createValidationMiddleware(clinicSchemas.city, 'params')
};

module.exports = clinicValidation;
