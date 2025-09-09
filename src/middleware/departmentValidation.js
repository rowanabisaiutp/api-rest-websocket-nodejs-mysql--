const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para departamentos
const departmentSchemas = {
    // Crear departamento
    createDepartment: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .required()
            .messages({
                'string.base': 'El nombre debe ser una cadena de texto',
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
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            })
    }),

    // Actualizar departamento
    updateDepartment: Joi.object({
        name: Joi.string()
            .min(2)
            .max(100)
            .optional()
            .messages({
                'string.base': 'El nombre debe ser una cadena de texto',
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
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            })
    }),

    // Parámetros de consulta para listar departamentos
    listDepartments: Joi.object({
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            }),
        search: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El término de búsqueda no puede exceder 100 caracteres'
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

    // Parámetros de consulta para departamentos por hospital
    departmentsByHospital: Joi.object({
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            }),
        search: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El término de búsqueda no puede exceder 100 caracteres'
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
            })
    }),

    // Parámetros de consulta para estadísticas
    departmentStats: Joi.object({
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            })
    }),

    // Parámetros de consulta para búsqueda
    searchDepartments: Joi.object({
        name: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El nombre no puede exceder 100 caracteres'
            }),
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            }),
        search: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El término de búsqueda no puede exceder 100 caracteres'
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

    // Parámetros de consulta para departamentos top
    topDepartments: Joi.object({
        hospital_id: Joi.number()
            .integer()
            .positive()
            .optional()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo'
            }),
        limit: Joi.number()
            .integer()
            .min(1)
            .max(50)
            .optional()
            .messages({
                'number.base': 'El límite debe ser un número',
                'number.integer': 'El límite debe ser un número entero',
                'number.min': 'El límite mínimo es 1',
                'number.max': 'El límite máximo es 50'
            })
    }),

    // ID de departamento
    departmentId: Joi.object({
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

    // ID de hospital
    hospitalId: Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo',
                'any.required': 'El ID del hospital es obligatorio'
            })
    })
};

// Middlewares de validación
const departmentValidation = {
    validateCreate: createValidationMiddleware(departmentSchemas.createDepartment),
    validateUpdate: createValidationMiddleware(departmentSchemas.updateDepartment),
    validateList: createValidationMiddleware(departmentSchemas.listDepartments, 'query'),
    validateDepartmentsByHospital: createValidationMiddleware(departmentSchemas.departmentsByHospital, 'query'),
    validateStats: createValidationMiddleware(departmentSchemas.departmentStats, 'query'),
    validateSearch: createValidationMiddleware(departmentSchemas.searchDepartments, 'query'),
    validateTopDepartments: createValidationMiddleware(departmentSchemas.topDepartments, 'query'),
    validateDepartmentId: createValidationMiddleware(departmentSchemas.departmentId, 'params'),
    validateHospitalId: createValidationMiddleware(departmentSchemas.hospitalId, 'params')
};

module.exports = departmentValidation;
