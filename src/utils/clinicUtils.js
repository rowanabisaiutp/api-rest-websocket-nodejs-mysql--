const Clinic = require('../models/Clinic');

/**
 * Verifica si una clínica puede ser eliminada
 * @param {number} clinicId - ID de la clínica
 * @returns {Promise<boolean>} - true si puede ser eliminada
 */
const canDeleteClinic = async (clinicId) => {
    try {
        // Aquí puedes agregar lógica para verificar si hay doctores asociados
        // Por ejemplo, verificar la tabla clinic_doctors
        // Por ahora retornamos true
        return true;
    } catch (error) {
        console.error('Error verificando si se puede eliminar la clínica:', error);
        return false;
    }
};

/**
 * Formatea una clínica para mostrar en la interfaz
 * @param {Object} clinic - Objeto de clínica
 * @returns {Object} - Clínica formateada
 */
const formatClinicForDisplay = (clinic) => {
    if (!clinic) return null;

    return {
        id: clinic.id,
        name: clinic.name,
        address: clinic.address,
        city: clinic.city || 'No especificada',
        state: clinic.state || 'No especificado',
        country: clinic.country || 'No especificado',
        postal_code: clinic.postal_code || 'No especificado',
        phone: clinic.phone || 'No especificado',
        email: clinic.email || 'No especificado',
        website: clinic.website || 'No especificado',
        description: clinic.description || 'Sin descripción',
        is_active: clinic.is_active,
        created_at: clinic.created_at,
        updated_at: clinic.updated_at,
        // Campos calculados
        has_contact: !!(clinic.phone || clinic.email),
        has_website: !!clinic.website,
        location: [clinic.city, clinic.state, clinic.country]
            .filter(Boolean)
            .join(', ') || 'Ubicación no especificada'
    };
};

/**
 * Valida la información de contacto de una clínica
 * @param {Object} clinicData - Datos de la clínica
 * @returns {Object} - Resultado de la validación
 */
const validateClinicContact = (clinicData) => {
    const errors = [];
    const warnings = [];

    // Validar email si existe
    if (clinicData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clinicData.email)) {
            errors.push('Email inválido');
        }
    }

    // Validar teléfono si existe
    if (clinicData.phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{7,20}$/;
        if (!phoneRegex.test(clinicData.phone)) {
            errors.push('Teléfono inválido');
        }
    }

    // Validar website si existe
    if (clinicData.website) {
        try {
            new URL(clinicData.website);
        } catch {
            errors.push('URL del sitio web inválida');
        }
    }

    // Advertencias
    if (!clinicData.email && !clinicData.phone) {
        warnings.push('Se recomienda proporcionar al menos un método de contacto');
    }

    if (!clinicData.city) {
        warnings.push('Se recomienda especificar la ciudad para mejor ubicación');
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};

/**
 * Obtiene estadísticas resumidas de clínicas
 * @returns {Promise<Object>} - Estadísticas de clínicas
 */
const getClinicSummaryStats = async () => {
    try {
        const totalActive = await Clinic.countActive();
        const statsByCity = await Clinic.getStatsByCity();
        
        return {
            totalActive,
            totalInactive: 0, // Esto se puede calcular si es necesario
            statsByCity,
            topCities: statsByCity.slice(0, 5),
            hasData: totalActive > 0
        };
    } catch (error) {
        console.error('Error obteniendo estadísticas de clínicas:', error);
        return {
            totalActive: 0,
            totalInactive: 0,
            statsByCity: [],
            topCities: [],
            hasData: false
        };
    }
};

/**
 * Busca clínicas con filtros avanzados
 * @param {Object} filters - Filtros de búsqueda
 * @returns {Promise<Array>} - Clínicas encontradas
 */
const searchClinics = async (filters = {}) => {
    try {
        const {
            name,
            city,
            state,
            country,
            hasEmail,
            hasPhone,
            hasWebsite,
            is_active,
            limit = 50,
            offset = 0
        } = filters;

        let sql = 'SELECT * FROM clinics WHERE 1=1';
        const params = [];

        if (name) {
            sql += ' AND name LIKE ?';
            params.push(`%${name}%`);
        }

        if (city) {
            sql += ' AND city LIKE ?';
            params.push(`%${city}%`);
        }

        if (state) {
            sql += ' AND state LIKE ?';
            params.push(`%${state}%`);
        }

        if (country) {
            sql += ' AND country LIKE ?';
            params.push(`%${country}%`);
        }

        if (hasEmail === true) {
            sql += ' AND email IS NOT NULL AND email != ""';
        } else if (hasEmail === false) {
            sql += ' AND (email IS NULL OR email = "")';
        }

        if (hasPhone === true) {
            sql += ' AND phone IS NOT NULL AND phone != ""';
        } else if (hasPhone === false) {
            sql += ' AND (phone IS NULL OR phone = "")';
        }

        if (hasWebsite === true) {
            sql += ' AND website IS NOT NULL AND website != ""';
        } else if (hasWebsite === false) {
            sql += ' AND (website IS NULL OR website = "")';
        }

        if (is_active !== undefined) {
            sql += ' AND is_active = ?';
            params.push(is_active);
        }

        sql += ' ORDER BY name ASC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const { query } = require('../config/database');
        const result = await query(sql, params);
        
        return result;
    } catch (error) {
        console.error('Error buscando clínicas:', error);
        return [];
    }
};

/**
 * Obtiene clínicas cercanas por ubicación
 * @param {string} city - Ciudad de referencia
 * @param {number} limit - Límite de resultados
 * @returns {Promise<Array>} - Clínicas cercanas
 */
const getNearbyClinics = async (city, limit = 10) => {
    try {
        const clinics = await Clinic.findByCity(city, { limit });
        return clinics.map(clinic => formatClinicForDisplay(clinic));
    } catch (error) {
        console.error('Error obteniendo clínicas cercanas:', error);
        return [];
    }
};

/**
 * Verifica si una clínica tiene información completa
 * @param {Object} clinic - Objeto de clínica
 * @returns {Object} - Resultado de la verificación
 */
const checkClinicCompleteness = (clinic) => {
    if (!clinic) return { score: 0, missing: [], complete: false };

    const requiredFields = ['name', 'address'];
    const recommendedFields = ['city', 'phone', 'email', 'website', 'description'];
    
    const missing = [];
    let score = 0;
    const totalFields = requiredFields.length + recommendedFields.length;

    // Verificar campos requeridos
    requiredFields.forEach(field => {
        if (!clinic[field] || clinic[field].trim() === '') {
            missing.push(field);
        } else {
            score++;
        }
    });

    // Verificar campos recomendados
    recommendedFields.forEach(field => {
        if (clinic[field] && clinic[field].trim() !== '') {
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
    canDeleteClinic,
    formatClinicForDisplay,
    validateClinicContact,
    getClinicSummaryStats,
    searchClinics,
    getNearbyClinics,
    checkClinicCompleteness
};
