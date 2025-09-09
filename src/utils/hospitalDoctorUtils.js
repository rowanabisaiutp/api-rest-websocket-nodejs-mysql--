const HospitalDoctor = require('../models/HospitalDoctor');

/**
 * Verifica si un doctor puede ser asignado a un hospital
 * @param {number} hospitalId - ID del hospital
 * @param {number} doctorId - ID del doctor
 * @returns {Promise<Object>} - Resultado de la verificación
 */
const canAssignDoctorToHospital = async (hospitalId, doctorId) => {
    try {
        // Verificar si ya existe la relación
        const existingRelation = await HospitalDoctor.findByHospitalAndDoctor(hospitalId, doctorId);
        if (existingRelation) {
            return {
                canAssign: false,
                reason: 'El doctor ya está asignado a este hospital',
                existingRelation
            };
        }

        // Aquí puedes agregar más validaciones de negocio
        // Por ejemplo, verificar horarios disponibles, capacidad del hospital, etc.

        return {
            canAssign: true,
            reason: 'El doctor puede ser asignado al hospital'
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
 * Formatea una relación hospital-doctor para mostrar
 * @param {Object} relation - Objeto de relación
 * @returns {Object} - Relación formateada
 */
const formatRelationForDisplay = (relation) => {
    if (!relation) return null;

    return {
        id: relation.id,
        hospital_id: relation.hospital_id,
        doctor_id: relation.doctor_id,
        hospital_name: relation.hospital_name,
        doctor_name: relation.doctor_name,
        doctor_email: relation.doctor_email,
        start_date: relation.start_date,
        end_date: relation.end_date,
        schedule_info: relation.schedule_info || 'No especificado',
        specialty_in_hospital: relation.specialty_in_hospital || 'No especificada',
        consultation_fee: relation.consultation_fee || 'No especificada',
        department: relation.department || 'No especificado',
        position: relation.position || 'No especificada',
        notes: relation.notes || 'Sin notas',
        is_active: relation.is_active,
        created_at: relation.created_at,
        updated_at: relation.updated_at,
        // Campos calculados
        has_schedule: !!relation.schedule_info,
        has_specialty: !!relation.specialty_in_hospital,
        has_fee: !!relation.consultation_fee,
        has_department: !!relation.department,
        has_position: !!relation.position,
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

    // Validar departamento
    if (relationData.department) {
        if (relationData.department.length < 3) {
            warnings.push('El nombre del departamento parece ser muy corto');
        }
    }

    // Validar posición
    if (relationData.position) {
        if (relationData.position.length < 3) {
            warnings.push('El nombre de la posición parece ser muy corto');
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};

/**
 * Obtiene estadísticas resumidas de relaciones por hospital
 * @param {number} hospitalId - ID del hospital
 * @returns {Promise<Object>} - Estadísticas del hospital
 */
const getHospitalSummaryStats = async (hospitalId) => {
    try {
        const totalDoctors = await HospitalDoctor.countDoctorsByHospital(hospitalId);
        const specialtyStats = await HospitalDoctor.getSpecialtyStatsByHospital(hospitalId);
        const departmentStats = await HospitalDoctor.getDepartmentStatsByHospital(hospitalId);
        
        return {
            totalDoctors,
            totalSpecialties: specialtyStats.length,
            totalDepartments: departmentStats.length,
            specialtyStats,
            departmentStats,
            topSpecialties: specialtyStats.slice(0, 5),
            topDepartments: departmentStats.slice(0, 5),
            hasData: totalDoctors > 0
        };
    } catch (error) {
        console.error('Error obteniendo estadísticas de hospital:', error);
        return {
            totalDoctors: 0,
            totalSpecialties: 0,
            totalDepartments: 0,
            specialtyStats: [],
            departmentStats: [],
            topSpecialties: [],
            topDepartments: [],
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
            hospital_id,
            doctor_id,
            specialty,
            department,
            position,
            is_active,
            has_schedule,
            has_fee,
            limit = 50,
            offset = 0
        } = filters;

        let sql = `
            SELECT hd.*, h.name as hospital_name, d.name as doctor_name, 
                   d.email as doctor_email, d.specialty as doctor_specialty
            FROM hospital_doctors hd
            JOIN hospitals h ON hd.hospital_id = h.id
            JOIN doctors d ON hd.doctor_id = d.id
            WHERE 1=1
        `;
        const params = [];

        if (hospital_id) {
            sql += ' AND hd.hospital_id = ?';
            params.push(hospital_id);
        }

        if (doctor_id) {
            sql += ' AND hd.doctor_id = ?';
            params.push(doctor_id);
        }

        if (specialty) {
            sql += ' AND (hd.specialty_in_hospital = ? OR d.specialty = ?)';
            params.push(specialty, specialty);
        }

        if (department) {
            sql += ' AND hd.department = ?';
            params.push(department);
        }

        if (position) {
            sql += ' AND hd.position = ?';
            params.push(position);
        }

        if (is_active !== undefined) {
            sql += ' AND hd.is_active = ?';
            params.push(is_active);
        }

        if (has_schedule === true) {
            sql += ' AND hd.schedule_info IS NOT NULL AND hd.schedule_info != ""';
        } else if (has_schedule === false) {
            sql += ' AND (hd.schedule_info IS NULL OR hd.schedule_info = "")';
        }

        if (has_fee === true) {
            sql += ' AND hd.consultation_fee IS NOT NULL AND hd.consultation_fee > 0';
        } else if (has_fee === false) {
            sql += ' AND (hd.consultation_fee IS NULL OR hd.consultation_fee = 0)';
        }

        sql += ' ORDER BY h.name ASC, d.name ASC LIMIT ? OFFSET ?';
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
 * Obtiene doctores con mejor cobertura (más hospitales)
 * @param {number} limit - Límite de resultados
 * @returns {Promise<Array>} - Doctores con mejor cobertura
 */
const getDoctorsWithBestCoverage = async (limit = 10) => {
    try {
        const sql = `
            SELECT d.id, d.name, d.specialty, COUNT(hd.hospital_id) as hospital_count
            FROM doctors d
            JOIN hospital_doctors hd ON d.id = hd.doctor_id
            WHERE hd.is_active = TRUE
            GROUP BY d.id
            ORDER BY hospital_count DESC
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

    const requiredFields = ['hospital_id', 'doctor_id'];
    const recommendedFields = ['start_date', 'schedule_info', 'specialty_in_hospital', 'consultation_fee', 'department', 'position'];
    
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

/**
 * Obtiene estadísticas de departamentos por especialidad
 * @param {number} hospitalId - ID del hospital
 * @returns {Promise<Object>} - Estadísticas de departamentos por especialidad
 */
const getDepartmentSpecialtyStats = async (hospitalId) => {
    try {
        const sql = `
            SELECT 
                hd.department,
                hd.specialty_in_hospital,
                COUNT(*) as total_doctors
            FROM hospital_doctors hd
            WHERE hd.hospital_id = ? 
                AND hd.is_active = TRUE 
                AND hd.department IS NOT NULL 
                AND hd.specialty_in_hospital IS NOT NULL
            GROUP BY hd.department, hd.specialty_in_hospital
            ORDER BY hd.department ASC, total_doctors DESC
        `;
        
        const { query } = require('../config/database');
        const result = await query(sql, [hospitalId]);
        
        // Agrupar por departamento
        const groupedStats = {};
        result.forEach(row => {
            if (!groupedStats[row.department]) {
                groupedStats[row.department] = [];
            }
            groupedStats[row.department].push({
                specialty: row.specialty_in_hospital,
                total_doctors: row.total_doctors
            });
        });
        
        return groupedStats;
    } catch (error) {
        console.error('Error obteniendo estadísticas de departamentos por especialidad:', error);
        return {};
    }
};

module.exports = {
    canAssignDoctorToHospital,
    formatRelationForDisplay,
    validateScheduleInfo,
    getHospitalSummaryStats,
    searchRelations,
    getDoctorsWithBestCoverage,
    checkRelationCompleteness,
    getDepartmentSpecialtyStats
};
