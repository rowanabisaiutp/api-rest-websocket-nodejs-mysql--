const Department = require('../models/Department');

/**
 * Verifica si un departamento puede ser creado
 * @param {Object} departmentData - Datos del departamento
 * @returns {Promise<Object>} - Resultado de la verificación
 */
const canCreateDepartment = async (departmentData) => {
    try {
        const { name, hospital_id } = departmentData;

        // Verificar si ya existe un departamento con ese nombre
        const existingDepartment = await Department.findByName(name, hospital_id);
        if (existingDepartment) {
            return {
                canCreate: false,
                reason: 'Ya existe un departamento con ese nombre',
                existingDepartment
            };
        }

        return {
            canCreate: true,
            reason: 'El departamento puede ser creado'
        };
    } catch (error) {
        console.error('Error verificando si se puede crear departamento:', error);
        return {
            canCreate: false,
            reason: 'Error en la verificación'
        };
    }
};

/**
 * Formatea un departamento para mostrar
 * @param {Object} department - Objeto de departamento
 * @returns {Object} - Departamento formateado
 */
const formatDepartmentForDisplay = (department) => {
    if (!department) return null;

    return {
        id: department.id,
        name: department.name,
        description: department.description || 'Sin descripción',
        hospital_id: department.hospital_id,
        hospital_name: department.hospital_name || 'Sin hospital asignado',
        is_active: department.is_active,
        created_at: department.created_at,
        updated_at: department.updated_at,
        // Campos calculados
        has_description: !!department.description,
        has_hospital: !!department.hospital_id,
        is_general: !department.hospital_id, // Departamento general si no tiene hospital
        status_text: department.is_active ? 'Activo' : 'Inactivo',
        status_color: department.is_active ? 'green' : 'red'
    };
};

/**
 * Valida la información de un departamento
 * @param {Object} departmentData - Datos del departamento
 * @returns {Object} - Resultado de la validación
 */
const validateDepartmentInfo = (departmentData) => {
    const errors = [];
    const warnings = [];

    // Validar nombre
    if (departmentData.name) {
        if (departmentData.name.length < 2) {
            errors.push('El nombre debe tener al menos 2 caracteres');
        }
        if (departmentData.name.length > 100) {
            errors.push('El nombre no puede exceder 100 caracteres');
        }
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(departmentData.name)) {
            warnings.push('El nombre contiene caracteres especiales');
        }
    }

    // Validar descripción
    if (departmentData.description) {
        if (departmentData.description.length > 500) {
            errors.push('La descripción no puede exceder 500 caracteres');
        }
        if (departmentData.description.length < 10) {
            warnings.push('La descripción parece ser muy corta');
        }
    }

    // Validar hospital_id
    if (departmentData.hospital_id) {
        if (departmentData.hospital_id <= 0) {
            errors.push('El ID del hospital debe ser positivo');
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};

/**
 * Obtiene estadísticas resumidas de departamentos
 * @param {number} hospitalId - ID del hospital (opcional)
 * @returns {Promise<Object>} - Estadísticas de departamentos
 */
const getDepartmentSummaryStats = async (hospitalId = null) => {
    try {
        const options = {};
        if (hospitalId) options.hospital_id = hospitalId;

        const stats = await Department.getStats(options);
        const topDepartments = await Department.getTopDepartmentsByDoctors(hospitalId, 5);
        
        return {
            stats,
            topDepartments,
            count: stats.length,
            hasData: stats.length > 0
        };
    } catch (error) {
        console.error('Error obteniendo estadísticas de departamentos:', error);
        return {
            stats: [],
            topDepartments: [],
            count: 0,
            hasData: false
        };
    }
};

/**
 * Busca departamentos con filtros avanzados
 * @param {Object} filters - Filtros de búsqueda
 * @returns {Promise<Array>} - Departamentos encontrados
 */
const searchDepartmentsAdvanced = async (filters = {}) => {
    try {
        const {
            name,
            hospital_id,
            is_active,
            search,
            limit = 50,
            offset = 0
        } = filters;

        const searchFilters = {};
        if (name) searchFilters.name = name;
        if (hospital_id) searchFilters.hospital_id = hospital_id;
        if (is_active !== undefined) searchFilters.is_active = is_active;
        if (search) searchFilters.search = search;
        if (limit) searchFilters.limit = limit;
        if (offset) searchFilters.offset = offset;

        const departments = await Department.search(searchFilters);
        
        return departments;
    } catch (error) {
        console.error('Error buscando departamentos:', error);
        return [];
    }
};

/**
 * Obtiene departamentos con mejor rendimiento
 * @param {number} hospitalId - ID del hospital (opcional)
 * @param {number} limit - Límite de resultados
 * @returns {Promise<Array>} - Departamentos con mejor rendimiento
 */
const getTopPerformingDepartments = async (hospitalId = null, limit = 10) => {
    try {
        const topDepartments = await Department.getTopDepartmentsByDoctors(hospitalId, limit);
        
        // Agregar métricas adicionales
        const enhancedDepartments = topDepartments.map(dept => ({
            ...dept,
            performance_score: Math.min(100, (dept.total_doctors / 10) * 100), // Score basado en doctores
            efficiency_level: dept.total_doctors > 5 ? 'Alto' : dept.total_doctors > 2 ? 'Medio' : 'Bajo'
        }));

        return enhancedDepartments.sort((a, b) => b.performance_score - a.performance_score);
    } catch (error) {
        console.error('Error obteniendo departamentos con mejor rendimiento:', error);
        return [];
    }
};

/**
 * Verifica si un departamento tiene información completa
 * @param {Object} department - Objeto de departamento
 * @returns {Object} - Resultado de la verificación
 */
const checkDepartmentCompleteness = (department) => {
    if (!department) return { score: 0, missing: [], complete: false };

    const requiredFields = ['name'];
    const recommendedFields = ['description', 'hospital_id'];
    
    const missing = [];
    let score = 0;
    const totalFields = requiredFields.length + recommendedFields.length;

    // Verificar campos requeridos
    requiredFields.forEach(field => {
        if (!department[field]) {
            missing.push(field);
        } else {
            score++;
        }
    });

    // Verificar campos recomendados
    recommendedFields.forEach(field => {
        if (department[field] && department[field].toString().trim() !== '') {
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
 * Obtiene sugerencias de nombres de departamentos comunes
 * @returns {Array} - Lista de nombres sugeridos
 */
const getCommonDepartmentNames = () => {
    return [
        'Medicina General',
        'Cardiología',
        'Pediatría',
        'Ginecología y Obstetricia',
        'Dermatología',
        'Ortopedia',
        'Neurología',
        'Psiquiatría',
        'Oftalmología',
        'Otorrinolaringología',
        'Oncología',
        'Endocrinología',
        'Gastroenterología',
        'Neumología',
        'Urología',
        'Radiología',
        'Anestesiología',
        'Cirugía General',
        'Traumatología',
        'Rehabilitación',
        'Laboratorio Clínico',
        'Farmacia',
        'Enfermería',
        'Administración',
        'Recursos Humanos',
        'Mantenimiento',
        'Limpieza',
        'Seguridad',
        'Cocina',
        'Lavandería'
    ];
};

/**
 * Genera un reporte de departamentos
 * @param {number} hospitalId - ID del hospital (opcional)
 * @returns {Promise<Object>} - Reporte de departamentos
 */
const generateDepartmentReport = async (hospitalId = null) => {
    try {
        const stats = await Department.getStats({ hospital_id: hospitalId });
        const topDepartments = await Department.getTopDepartmentsByDoctors(hospitalId, 10);
        const allDepartments = await Department.findAll({ hospital_id: hospitalId });
        
        const report = {
            summary: {
                total_departments: allDepartments.length,
                active_departments: allDepartments.filter(d => d.is_active).length,
                inactive_departments: allDepartments.filter(d => !d.is_active).length,
                general_departments: allDepartments.filter(d => !d.hospital_id).length,
                hospital_specific_departments: allDepartments.filter(d => d.hospital_id).length
            },
            top_departments: topDepartments,
            stats_by_hospital: stats,
            recommendations: []
        };

        // Generar recomendaciones
        if (report.summary.inactive_departments > 0) {
            report.recommendations.push('Considerar reactivar departamentos inactivos');
        }

        if (report.summary.general_departments === 0) {
            report.recommendations.push('Crear departamentos generales para el sistema');
        }

        if (topDepartments.length > 0 && topDepartments[0].total_doctors > 10) {
            report.recommendations.push('El departamento más grande podría beneficiarse de una división');
        }

        return report;
    } catch (error) {
        console.error('Error generando reporte de departamentos:', error);
        return {
            summary: {},
            top_departments: [],
            stats_by_hospital: [],
            recommendations: ['Error generando reporte']
        };
    }
};

module.exports = {
    canCreateDepartment,
    formatDepartmentForDisplay,
    validateDepartmentInfo,
    getDepartmentSummaryStats,
    searchDepartmentsAdvanced,
    getTopPerformingDepartments,
    checkDepartmentCompleteness,
    getCommonDepartmentNames,
    generateDepartmentReport
};
