const ClinicDoctor = require('../models/ClinicDoctor');

/**
 * Verifica si un doctor puede ser asignado a una clínica
 * @param {number} clinicId - ID de la clínica
 * @param {number} doctorId - ID del doctor
 * @returns {Promise<Object>} - Resultado de la verificación
 */
const canAssignDoctorToClinic = async (clinicId, doctorId) => {
    try {
        // Verificar si ya existe la relación
        const existingRelation = await ClinicDoctor.findByClinicAndDoctor(clinicId, doctorId);
        if (existingRelation) {
            return {
                canAssign: false,
                reason: 'El doctor ya está asignado a esta clínica',
                existingRelation
            };
        }

        // Aquí puedes agregar más validaciones de negocio
        // Por ejemplo, verificar horarios disponibles, capacidad de la clínica, etc.

        return {
            canAssign: true,
            reason: 'El doctor puede ser asignado a la clínica'
        };
    } catch (error) {
        console.error('Error verificando si se puede asignar doctor:', error);
        return {
            canAssign: false,
            reason: 'Error en la verificación'
        };
    }
};

/**
 * Formatea una relación clínica-doctor para mostrar
 * @param {Object} relation - Objeto de relación
 * @returns {Object} - Relación formateada
 */
const formatRelationForDisplay = (relation) => {
    if (!relation) return null;

    return {
        id: relation.id,
        clinic_id: relation.clinic_id,
        doctor_id: relation.doctor_id,
        clinic_name: relation.clinic_name,
        doctor_name: relation.doctor_name,
        doctor_email: relation.doctor_email,
        start_date: relation.start_date,
        end_date: relation.end_date,
        schedule_info: relation.schedule_info || 'No especificado',
        specialty_in_clinic: relation.specialty_in_clinic || 'No especificada',
        consultation_fee: relation.consultation_fee || 'No especificada',
        notes: relation.notes || 'Sin notas',
        is_active: relation.is_active,
        created_at: relation.created_at,
        updated_at: relation.updated_at,
        // Campos calculados
        has_schedule: !!relation.schedule_info,
        has_specialty: !!relation.specialty_in_clinic,
        has_fee: !!relation.consultation_fee,
        is_current: !relation.end_date || new Date(relation.end_date) >= new Date(),
        duration_days: relation.start_date && relation.end_date ? 
            Math.ceil((new Date(relation.end_date) - new Date(relation.start_date)) / (1000 * 60 * 60 * 24)) : null
    };
};

/**
 * Valida la información de horarios de un doctor
 * @param {Object} relationData - Datos de la relación
 * @returns {Object} - Resultado de la validación
 */
const validateScheduleInfo = (relationData) => {
    const errors = [];
    const warnings = [];

    // Validar fechas
    if (relationData.start_date && relationData.end_date) {
        const startDate = new Date(relationData.start_date);
        const endDate = new Date(relationData.end_date);
        
        if (startDate >= endDate) {
            errors.push('La fecha de fin debe ser posterior a la fecha de inicio');
        }

        if (startDate < new Date()) {
            warnings.push('La fecha de inicio es anterior a hoy');
        }
    }

    // Validar horarios
    if (relationData.schedule_info) {
        if (relationData.schedule_info.length < 10) {
            warnings.push('La información de horarios parece ser muy corta');
        }
    }

    // Validar tarifa
    if (relationData.consultation_fee) {
        if (relationData.consultation_fee < 0) {
            errors.push('La tarifa de consulta no puede ser negativa');
        }
        if (relationData.consultation_fee > 10000) {
            warnings.push('La tarifa de consulta parece ser muy alta');
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};

/**
 * Obtiene estadísticas resumidas de relaciones por clínica
 * @param {number} clinicId - ID de la clínica
 * @returns {Promise<Object>} - Estadísticas de la clínica
 */
const getClinicSummaryStats = async (clinicId) => {
    try {
        const totalDoctors = await ClinicDoctor.countDoctorsByClinic(clinicId);
        const specialtyStats = await ClinicDoctor.getSpecialtyStatsByClinic(clinicId);
        
        return {
            totalDoctors,
            totalSpecialties: specialtyStats.length,
            specialtyStats,
            topSpecialties: specialtyStats.slice(0, 5),
            hasData: totalDoctors > 0
        };
    } catch (error) {
        console.error('Error obteniendo estadísticas de clínica:', error);
        return {
            totalDoctors: 0,
            totalSpecialties: 0,
            specialtyStats: [],
            topSpecialties: [],
            hasData: false
        };
    }
};

/**
 * Busca relaciones con filtros avanzados
 * @param {Object} filters - Filtros de búsqueda
 * @returns {Promise<Array>} - Relaciones encontradas
 */
const searchRelations = async (filters = {}) => {
    try {
        const {
            clinic_id,
            doctor_id,
            specialty,
            is_active,
            has_schedule,
            has_fee,
            limit = 50,
            offset = 0
        } = filters;

        let sql = `
            SELECT cd.*, c.name as clinic_name, d.name as doctor_name, 
                   d.email as doctor_email, d.specialty as doctor_specialty
            FROM clinics_doctors cd
            JOIN clinics c ON cd.clinic_id = c.id
            JOIN doctors d ON cd.doctor_id = d.id
            WHERE 1=1
        `;
        const params = [];

        if (clinic_id) {
            sql += ' AND cd.clinic_id = ?';
            params.push(clinic_id);
        }

        if (doctor_id) {
            sql += ' AND cd.doctor_id = ?';
            params.push(doctor_id);
        }

        if (specialty) {
            sql += ' AND (cd.specialty_in_clinic = ? OR d.specialty = ?)';
            params.push(specialty, specialty);
        }

        if (is_active !== undefined) {
            sql += ' AND cd.is_active = ?';
            params.push(is_active);
        }

        if (has_schedule === true) {
            sql += ' AND cd.schedule_info IS NOT NULL AND cd.schedule_info != ""';
        } else if (has_schedule === false) {
            sql += ' AND (cd.schedule_info IS NULL OR cd.schedule_info = "")';
        }

        if (has_fee === true) {
            sql += ' AND cd.consultation_fee IS NOT NULL AND cd.consultation_fee > 0';
        } else if (has_fee === false) {
            sql += ' AND (cd.consultation_fee IS NULL OR cd.consultation_fee = 0)';
        }

        sql += ' ORDER BY c.name ASC, d.name ASC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const { query } = require('../config/database');
        const result = await query(sql, params);
        
        return result;
    } catch (error) {
        console.error('Error buscando relaciones:', error);
        return [];
    }
};

/**
 * Obtiene doctores con mejor cobertura (más clínicas)
 * @param {number} limit - Límite de resultados
 * @returns {Promise<Array>} - Doctores con mejor cobertura
 */
const getDoctorsWithBestCoverage = async (limit = 10) => {
    try {
        const sql = `
            SELECT d.id, d.name, d.specialty, COUNT(cd.clinic_id) as clinic_count
            FROM doctors d
            JOIN clinics_doctors cd ON d.id = cd.doctor_id
            WHERE cd.is_active = TRUE
            GROUP BY d.id
            ORDER BY clinic_count DESC
            LIMIT ?
        `;
        
        const { query } = require('../config/database');
        const result = await query(sql, [limit]);
        
        return result;
    } catch (error) {
        console.error('Error obteniendo doctores con mejor cobertura:', error);
        return [];
    }
};

/**
 * Verifica si una relación tiene información completa
 * @param {Object} relation - Objeto de relación
 * @returns {Object} - Resultado de la verificación
 */
const checkRelationCompleteness = (relation) => {
    if (!relation) return { score: 0, missing: [], complete: false };

    const requiredFields = ['clinic_id', 'doctor_id'];
    const recommendedFields = ['start_date', 'schedule_info', 'specialty_in_clinic', 'consultation_fee'];
    
    const missing = [];
    let score = 0;
    const totalFields = requiredFields.length + recommendedFields.length;

    // Verificar campos requeridos
    requiredFields.forEach(field => {
        if (!relation[field]) {
            missing.push(field);
        } else {
            score++;
        }
    });

    // Verificar campos recomendados
    recommendedFields.forEach(field => {
        if (relation[field] && relation[field].toString().trim() !== '') {
            score++;
        }
    });

    const percentage = Math.round((score / totalFields) * 100);
    
    return {
        score: percentage,
        missing,
        complete: percentage >= 80,
        hasRequired: missing.length === 0
    };
};

module.exports = {
    canAssignDoctorToClinic,
    formatRelationForDisplay,
    validateScheduleInfo,
    getClinicSummaryStats,
    searchRelations,
    getDoctorsWithBestCoverage,
    checkRelationCompleteness
};
