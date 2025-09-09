const Hospital = require('../models/Hospital');

/**
 * Valida si un hospital puede ser eliminado
 * @param {number} hospitalId - ID del hospital
 * @returns {Promise<{canDelete: boolean, reason?: string}>}
 */
const canDeleteHospital = async (hospitalId) => {
    try {
        // Verificar si tiene doctores asociados
        const hospitalWithDoctors = await Hospital.findWithDoctors({ limit: 1 });
        const hasDoctors = hospitalWithDoctors.some(h => h.id === hospitalId && h.doctor_count > 0);
        
        if (hasDoctors) {
            return {
                canDelete: false,
                reason: 'El hospital tiene doctores asociados. Debe desvincularlos primero.'
            };
        }

        return { canDelete: true };
    } catch (error) {
        throw new Error(`Error validando eliminación del hospital: ${error.message}`);
    }
};

/**
 * Formatea la información del hospital para mostrar
 * @param {Object} hospital - Objeto del hospital
 * @returns {Object} Hospital formateado
 */
const formatHospitalForDisplay = (hospital) => {
    return {
        id: hospital.id,
        name: hospital.name,
        address: hospital.address,
        city: hospital.city || 'No especificada',
        state: hospital.state || 'No especificado',
        country: hospital.country || 'No especificado',
        postal_code: hospital.postal_code || 'No especificado',
        phone: hospital.phone || 'No especificado',
        email: hospital.email || 'No especificado',
        website: hospital.website || 'No especificado',
        description: hospital.description || 'Sin descripción',
        is_active: hospital.is_active,
        created_at: hospital.created_at,
        updated_at: hospital.updated_at
    };
};

/**
 * Valida la información de contacto del hospital
 * @param {Object} hospitalData - Datos del hospital
 * @returns {Object} Resultado de la validación
 */
const validateHospitalContact = (hospitalData) => {
    const errors = [];
    const warnings = [];

    // Validar que al menos tenga teléfono o email
    if (!hospitalData.phone && !hospitalData.email) {
        errors.push('El hospital debe tener al menos un teléfono o email de contacto');
    }

    // Validar formato de email si existe
    if (hospitalData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(hospitalData.email)) {
            errors.push('El formato del email no es válido');
        }
    }

    // Validar formato de teléfono si existe
    if (hospitalData.phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{7,20}$/;
        if (!phoneRegex.test(hospitalData.phone)) {
            warnings.push('El formato del teléfono podría no ser válido');
        }
    }

    // Validar formato de website si existe
    if (hospitalData.website) {
        try {
            new URL(hospitalData.website);
        } catch {
            warnings.push('El formato del sitio web podría no ser válido');
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};

/**
 * Obtiene estadísticas resumidas de hospitales
 * @returns {Promise<Object>} Estadísticas
 */
const getHospitalSummaryStats = async () => {
    try {
        const totalActive = await Hospital.countActive();
        const statsByCity = await Hospital.getStatsByCity();
        
        // Calcular totales
        const totalHospitals = statsByCity.reduce((sum, stat) => sum + stat.total, 0);
        const totalActiveByCity = statsByCity.reduce((sum, stat) => sum + stat.active, 0);
        
        // Top 5 ciudades con más hospitales
        const topCities = statsByCity.slice(0, 5);
        
        return {
            total: totalHospitals,
            active: totalActive,
            inactive: totalHospitals - totalActive,
            topCities,
            statsByCity
        };
    } catch (error) {
        throw new Error(`Error obteniendo estadísticas resumidas: ${error.message}`);
    }
};

/**
 * Busca hospitales por texto (nombre, ciudad, dirección)
 * @param {string} searchText - Texto a buscar
 * @param {Object} options - Opciones de búsqueda
 * @returns {Promise<Array>} Hospitales encontrados
 */
const searchHospitals = async (searchText, options = {}) => {
    try {
        const allHospitals = await Hospital.findAll(options);
        
        if (!searchText) return allHospitals;
        
        const searchLower = searchText.toLowerCase();
        
        return allHospitals.filter(hospital => 
            hospital.name.toLowerCase().includes(searchLower) ||
            (hospital.city && hospital.city.toLowerCase().includes(searchLower)) ||
            (hospital.address && hospital.address.toLowerCase().includes(searchLower)) ||
            (hospital.state && hospital.state.toLowerCase().includes(searchLower))
        );
    } catch (error) {
        throw new Error(`Error buscando hospitales: ${error.message}`);
    }
};

module.exports = {
    canDeleteHospital,
    formatHospitalForDisplay,
    validateHospitalContact,
    getHospitalSummaryStats,
    searchHospitals
};
