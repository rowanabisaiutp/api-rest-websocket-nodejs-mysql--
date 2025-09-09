const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para relaciones clínica-doctor
const clinicDoctorSchemas = {
    // Asignar doctor a clínica
    assignDoctor: Joi.object({
        clinic_id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID de la clínica debe ser un número',
                'number.integer': 'El ID de la clínica debe ser un número entero',
                'number.positive': 'El ID de la clínica debe ser positivo',
                'any.required': 'El ID de la clínica es obligatorio'
            }),
        doctor_id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID del doctor debe ser un número',
                'number.integer': 'El ID del doctor debe ser un número entero',
                'number.positive': 'El ID del doctor debe ser positivo',
                'any.required': 'El ID del doctor es obligatorio'
            }),
        start_date: Joi.date()
            .optional()
            .messages({
                'date.base': 'La fecha de inicio debe ser una fecha válida'
            }),
        end_date: Joi.date()
            .min(Joi.ref('start_date'))
            .optional()
            .messages({
                'date.base': 'La fecha de fin debe ser una fecha válida',
                'date.min': 'La fecha de fin debe ser posterior a la fecha de inicio'
            }),
        schedule_info: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La información de horarios no puede exceder 500 caracteres'
            }),
        specialty_in_clinic: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La especialidad en la clínica no puede exceder 100 caracteres'
            }),
        consultation_fee: Joi.number()
            .precision(2)
            .positive()
            .optional()
            .messages({
                'number.base': 'La tarifa de consulta debe ser un número',
                'number.precision': 'La tarifa de consulta debe tener máximo 2 decimales',
                'number.positive': 'La tarifa de consulta debe ser positiva'
            }),
        notes: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Las notas no pueden exceder 1000 caracteres'
            })
    }),

    // Actualizar relación
    updateRelation: Joi.object({
        start_date: Joi.date()
            .optional()
            .messages({
                'date.base': 'La fecha de inicio debe ser una fecha válida'
            }),
        end_date: Joi.date()
            .min(Joi.ref('start_date'))
            .optional()
            .messages({
                'date.base': 'La fecha de fin debe ser una fecha válida',
                'date.min': 'La fecha de fin debe ser posterior a la fecha de inicio'
            }),
        schedule_info: Joi.string()
            .max(500)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La información de horarios no puede exceder 500 caracteres'
            }),
        specialty_in_clinic: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La especialidad en la clínica no puede exceder 100 caracteres'
            }),
        consultation_fee: Joi.number()
            .precision(2)
            .positive()
            .optional()
            .messages({
                'number.base': 'La tarifa de consulta debe ser un número',
                'number.precision': 'La tarifa de consulta debe tener máximo 2 decimales',
                'number.positive': 'La tarifa de consulta debe ser positiva'
            }),
        notes: Joi.string()
            .max(1000)
            .optional()
            .allow('')
            .messages({
                'string.max': 'Las notas no pueden exceder 1000 caracteres'
            }),
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active debe ser true o false'
            })
    }),

    // Parámetros de consulta para doctores por clínica
    getDoctorsByClinic: Joi.object({
        specialty: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'La especialidad no puede exceder 100 caracteres'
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

    // Parámetros de consulta para clínicas por doctor
    getClinicsByDoctor: Joi.object({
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
            })
    }),

    // Parámetros de consulta para doctores disponibles
    findAvailableDoctors: Joi.object({
        specialty: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'La especialidad no puede exceder 100 caracteres'
            }),
        available_dates: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'available_dates debe ser true o false'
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

    // ID de relación
    relationId: Joi.object({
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

    // ID de clínica
    clinicId: Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID de la clínica debe ser un número',
                'number.integer': 'El ID de la clínica debe ser un número entero',
                'number.positive': 'El ID de la clínica debe ser positivo',
                'any.required': 'El ID de la clínica es obligatorio'
            })
    }),

    // ID de doctor
    doctorId: Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID del doctor debe ser un número',
                'number.integer': 'El ID del doctor debe ser un número entero',
                'number.positive': 'El ID del doctor debe ser positivo',
                'any.required': 'El ID del doctor es obligatorio'
            })
    })
};

// Middlewares de validación
const clinicDoctorValidation = {
    validateAssign: createValidationMiddleware(clinicDoctorSchemas.assignDoctor),
    validateUpdate: createValidationMiddleware(clinicDoctorSchemas.updateRelation),
    validateGetDoctorsByClinic: createValidationMiddleware(clinicDoctorSchemas.getDoctorsByClinic, 'query'),
    validateGetClinicsByDoctor: createValidationMiddleware(clinicDoctorSchemas.getClinicsByDoctor, 'query'),
    validateFindAvailableDoctors: createValidationMiddleware(clinicDoctorSchemas.findAvailableDoctors, 'query'),
    validateRelationId: createValidationMiddleware(clinicDoctorSchemas.relationId, 'params'),
    validateClinicId: createValidationMiddleware(clinicDoctorSchemas.clinicId, 'params'),
    validateDoctorId: createValidationMiddleware(clinicDoctorSchemas.doctorId, 'params')
};

module.exports = clinicDoctorValidation;
