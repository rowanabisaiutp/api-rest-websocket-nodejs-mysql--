const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para especialidades
const specialtySchemas = {
    // Crear especialidad
    createSpecialty: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .required()
            .messages({
                'string.min': 'El nombre debe tener al menos 2 caracteres',
                'string.max': 'El nombre no puede exceder 100 caracteres',
                'any.required': 'El nombre es obligatorio'
            }),
        description: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La descripción no puede exceder 500 caracteres'
            }),
        is_active: Joi.boolean()
            .default(true)
            .optional()
    }),

    // Actualizar especialidad
    updateSpecialty: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .messages({
                'string.min': 'El nombre debe tener al menos 2 caracteres',
                'string.max': 'El nombre no puede exceder 100 caracteres'
            }),
        description: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La descripción no puede exceder 500 caracteres'
            }),
        is_active: Joi.boolean()
            .optional()
    }),

    // Parámetros de consulta para listar
    listSpecialties: Joi.object({
        page: Joi.number()
            .integer()
            .min(1)
            .optional()
            .default(1)
            .messages({
                'number.base': 'La página debe ser un número',
                'number.integer': 'La página debe ser un número entero',
                'number.min': 'La página mínima es 1'
            }),
        limit: Joi.number()
            .integer()
            .min(1)
            .max(100)
            .optional()
            .default(10)
            .messages({
                'number.base': 'El límite debe ser un número',
                'number.integer': 'El límite debe ser un número entero',
                'number.min': 'El límite mínimo es 1',
                'number.max': 'El límite máximo es 100'
            }),
        search: Joi.string()
            .min(1)
            .max(100)
            .optional()
            .messages({
                'string.min': 'El término de búsqueda debe tener al menos 1 carácter',
                'string.max': 'El término de búsqueda no puede exceder 100 caracteres'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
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

    // ID de especialidad
    specialtyId: Joi.object({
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
    })
};

// Middlewares de validación
const specialtyValidation = {
    validateCreate: createValidationMiddleware(specialtySchemas.createSpecialty),
    validateUpdate: createValidationMiddleware(specialtySchemas.updateSpecialty),
    validateList: createValidationMiddleware(specialtySchemas.listSpecialties, 'query'),
    validateId: createValidationMiddleware(specialtySchemas.specialtyId, 'params')
};

module.exports = specialtyValidation;
