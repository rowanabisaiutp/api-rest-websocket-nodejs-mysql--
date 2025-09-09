const Joi = require('joi');
const { createValidationMiddleware } = require('./validation');

// Esquemas de validación para relaciones hospital-doctor
const hospitalDoctorSchemas = {
    // Asignar doctor a hospital
    assignDoctor: Joi.object({
        hospital_id: Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                'number.base': 'El ID del hospital debe ser un número',
                'number.integer': 'El ID del hospital debe ser un número entero',
                'number.positive': 'El ID del hospital debe ser positivo',
                'any.required': 'El ID del hospital es obligatorio'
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
        specialty_in_hospital: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La especialidad en el hospital no puede exceder 100 caracteres'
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
        department: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El departamento no puede exceder 100 caracteres'
            }),
        position: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La posición no puede exceder 100 caracteres'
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
        specialty_in_hospital: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La especialidad en el hospital no puede exceder 100 caracteres'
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
        department: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'El departamento no puede exceder 100 caracteres'
            }),
        position: Joi.string()
            .max(100)
            .optional()
            .allow('')
            .messages({
                'string.max': 'La posición no puede exceder 100 caracteres'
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

    // Parámetros de consulta para doctores por hospital
    getDoctorsByHospital: Joi.object({
        specialty: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'La especialidad no puede exceder 100 caracteres'
            }),
        department: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El departamento no puede exceder 100 caracteres'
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

    // Parámetros de consulta para hospitales por doctor
    getHospitalsByDoctor: Joi.object({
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
        department: Joi.string()
            .max(100)
            .optional()
            .messages({
                'string.max': 'El departamento no puede exceder 100 caracteres'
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
    }),

    // Departamento
    department: Joi.object({
        department: Joi.string()
            .max(100)
            .required()
            .messages({
                'string.base': 'El departamento debe ser una cadena de texto',
                'string.max': 'El departamento no puede exceder 100 caracteres',
                'any.required': 'El departamento es obligatorio'
            })
    }),

    // Posición
    position: Joi.object({
        position: Joi.string()
            .max(100)
            .required()
            .messages({
                'string.base': 'La posición debe ser una cadena de texto',
                'string.max': 'La posición no puede exceder 100 caracteres',
                'any.required': 'La posición es obligatoria'
            })
    })
};

// Middlewares de validación
const hospitalDoctorValidation = {
    validateAssign: createValidationMiddleware(hospitalDoctorSchemas.assignDoctor),
    validateUpdate: createValidationMiddleware(hospitalDoctorSchemas.updateRelation),
    validateGetDoctorsByHospital: createValidationMiddleware(hospitalDoctorSchemas.getDoctorsByHospital, 'query'),
    validateGetHospitalsByDoctor: createValidationMiddleware(hospitalDoctorSchemas.getHospitalsByDoctor, 'query'),
    validateFindAvailableDoctors: createValidationMiddleware(hospitalDoctorSchemas.findAvailableDoctors, 'query'),
    validateRelationId: createValidationMiddleware(hospitalDoctorSchemas.relationId, 'params'),
    validateHospitalId: createValidationMiddleware(hospitalDoctorSchemas.hospitalId, 'params'),
    validateDoctorId: createValidationMiddleware(hospitalDoctorSchemas.doctorId, 'params'),
    validateDepartment: createValidationMiddleware(hospitalDoctorSchemas.department, 'params'),
    validatePosition: createValidationMiddleware(hospitalDoctorSchemas.position, 'params')
};

module.exports = hospitalDoctorValidation;
