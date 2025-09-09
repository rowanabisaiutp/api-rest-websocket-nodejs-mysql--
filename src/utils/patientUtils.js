const { sanitizeString } = require('./validators');

// Campos por defecto para paciente
const DEFAULT_PATIENT_FIELDS = {
    date_of_birth: null, gender: null, phone: null, address: null,
    emergency_contact: null, emergency_phone: null, medical_history: null,
    allergies: null, current_medications: null, insurance_provider: null,
    insurance_number: null
};

// Procesar datos del paciente
const processPatientData = (rawData, userId, userEmail) => ({
    user_id: userId,
    first_name: sanitizeString(rawData.first_name),
    last_name: sanitizeString(rawData.last_name),
    email: userEmail,
    ...DEFAULT_PATIENT_FIELDS,
    ...Object.fromEntries(
        Object.entries(rawData)
            .filter(([key]) => !['first_name', 'last_name', 'email'].includes(key))
            .map(([key, value]) => [key, value ? sanitizeString(value) : null])
    )
});

// Validar datos requeridos del paciente
const validatePatientData = (data) => {
    const required = ['first_name', 'last_name'];
    const missing = required.filter(field => !data[field]);
    
    if (missing.length > 0) {
        throw new Error(`Campos requeridos faltantes: ${missing.join(', ')}`);
    }
    
    return true;
};

module.exports = { processPatientData, validatePatientData };
