const Patient = require('../models/Patient');
const User = require('../models/User');
const { successResponse, errorResponse, createdResponse, notFoundResponse } = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');
const { sendWelcomeEmail } = require('../config/email');
const bcrypt = require('bcryptjs');

// Crear nuevo paciente (usuario + perfil)
const createPatient = async (req, res) => {
    try {
        const { username, email, password, patientData } = req.body;
        
        // Validar datos requeridos
        if (!username || !email || !password || !patientData) {
            return errorResponse(res, 'username, email, password y patientData son obligatorios', 400);
        }

        if (!patientData.first_name || !patientData.last_name) {
            return errorResponse(res, 'first_name y last_name son obligatorios en patientData', 400);
        }

        // Verificar si el usuario ya existe
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return errorResponse(res, 'El email ya está registrado', 400);
        }

        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return errorResponse(res, 'El username ya está en uso', 400);
        }

        // Crear el usuario primero
        const hashedPassword = await bcrypt.hash(password, 10);
        const userData = {
            username,
            email,
            password: hashedPassword,
            role: 'patient'
        };

        const userId = await User.create(userData);
        console.log('✅ Usuario creado con ID:', userId);

        // Crear el perfil del paciente con TODA la información
        const completePatientData = {
            user_id: userId,
            first_name: patientData.first_name,
            last_name: patientData.last_name,
            date_of_birth: patientData.date_of_birth || null,
            gender: patientData.gender || null,
            phone: patientData.phone || null,
            email: email, // Usar el email del usuario
            address: patientData.address || null,
            emergency_contact: patientData.emergency_contact || null,
            emergency_phone: patientData.emergency_phone || null,
            medical_history: patientData.medical_history || null,
            allergies: patientData.allergies || null,
            current_medications: patientData.current_medications || null,
            insurance_provider: patientData.insurance_provider || null,
            insurance_number: patientData.insurance_number || null
        };

        console.log('🔍 Datos del paciente a crear:', JSON.stringify(completePatientData, null, 2));
        
        const patientId = await Patient.create(completePatientData);
        console.log('✅ Perfil de paciente creado con ID:', patientId);

        // Obtener el paciente completo
        const newPatient = await Patient.findById(patientId);

        // Enviar email de bienvenida
        try {
            await sendWelcomeEmail({
                email: newPatient.email,
                username: `${newPatient.first_name} ${newPatient.last_name}`,
                role: 'patient'
            });
            console.log('✅ Email de bienvenida enviado');
        } catch (emailError) {
            console.log('⚠️ Error enviando email de bienvenida:', emailError.message);
        }

        return createdResponse(res, { 
            user: { id: userId, username, email, role: 'patient' },
            patient: newPatient 
        }, 'Paciente creado exitosamente con usuario y perfil completo');

    } catch (error) {
        return handleError(res, error, 'Error creando paciente');
    }
};

// Crear solo perfil de paciente (para usuarios existentes)
const createPatientProfile = async (req, res) => {
    try {
        const patientData = req.body;
        
        // Validar datos requeridos
        if (!patientData.user_id || !patientData.first_name || !patientData.last_name || !patientData.email) {
            return errorResponse(res, 'user_id, first_name, last_name y email son obligatorios', 400);
        }

        // Verificar que el usuario existe
        const existingUser = await User.findById(patientData.user_id);
        if (!existingUser) {
            return errorResponse(res, 'El usuario especificado no existe', 400);
        }

        // Verificar que no tenga ya un perfil de paciente
        const existingPatient = await Patient.findByUserId(patientData.user_id);
        if (existingPatient) {
            return errorResponse(res, 'El usuario ya tiene un perfil de paciente', 400);
        }

        // Crear perfil del paciente
        const patientId = await Patient.create(patientData);
        const newPatient = await Patient.findById(patientId);

        // Enviar email de bienvenida
        try {
            await sendWelcomeEmail({
                email: newPatient.email,
                username: `${newPatient.first_name} ${newPatient.last_name}`,
                role: 'patient'
            });
        } catch (emailError) {
            console.log('⚠️ Error enviando email de bienvenida:', emailError.message);
        }

        return createdResponse(res, { patient: newPatient }, 'Perfil de paciente creado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando perfil de paciente');
    }
};

// Obtener paciente por ID
const getPatientById = async (req, res) => {
    try {
        const { id } = req.params;
        const patient = await Patient.findById(id);
        
        if (!patient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        return successResponse(res, { patient }, 'Paciente obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo paciente');
    }
};

// Obtener paciente por ID de usuario
const getPatientByUserId = async (req, res) => {
    try {
        const { userId } = req.params;
        const patient = await Patient.findByUserId(userId);
        
        if (!patient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        return successResponse(res, { patient }, 'Paciente obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo paciente');
    }
};

// Listar todos los pacientes con paginación y filtros
const getAllPatients = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, gender, insurance_provider } = req.query;
        
        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            search,
            gender,
            insurance_provider
        };

        const patients = await Patient.findAll(options);
        
        return successResponse(res, { 
            patients: patients.data, 
            pagination: patients.pagination 
        }, 'Pacientes obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error listando pacientes');
    }
};

// Buscar pacientes
const searchPatients = async (req, res) => {
    try {
        const { q, gender, insurance_provider, city } = req.query;
        
        if (!q && !gender && !insurance_provider && !city) {
            return errorResponse(res, 'Debe proporcionar al menos un criterio de búsqueda', 400);
        }

        const patients = await Patient.search({ q, gender, insurance_provider, city });
        
        return successResponse(res, { 
            patients, 
            count: patients.length 
        }, 'Búsqueda completada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error buscando pacientes');
    }
};

// Actualizar paciente
const updatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        
        // Verificar que el paciente existe
        const existingPatient = await Patient.findById(id);
        if (!existingPatient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        // Actualizar paciente
        const success = await Patient.update(id, updateData);
        
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar el paciente', 400);
        }

        // Obtener paciente actualizado
        const updatedPatient = await Patient.findById(id);
        
        return successResponse(res, { patient: updatedPatient }, 'Paciente actualizado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando paciente');
    }
};

// Eliminar paciente (soft delete)
const deletePatient = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar que el paciente existe
        const existingPatient = await Patient.findById(id);
        if (!existingPatient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        // Soft delete
        const success = await Patient.delete(id);
        
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar el paciente', 400);
        }

        return successResponse(res, null, 'Paciente eliminado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando paciente');
    }
};

// Eliminar paciente permanentemente
const destroyPatient = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar que el paciente existe
        const existingPatient = await Patient.findById(id);
        if (!existingPatient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        // Eliminación permanente
        const success = await Patient.destroy(id);
        
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar permanentemente el paciente', 400);
        }

        return successResponse(res, null, 'Paciente eliminado permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando permanentemente paciente');
    }
};

// Activar paciente
const activatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar que el paciente existe
        const existingPatient = await Patient.findById(id);
        if (!existingPatient) {
            return notFoundResponse(res, 'Paciente no encontrado');
        }

        // Activar paciente
        const success = await Patient.activate(id);
        
        if (!success) {
            return errorResponse(res, 'No se pudo activar el paciente', 400);
        }

        return successResponse(res, null, 'Paciente activado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando paciente');
    }
};

// Obtener estadísticas de pacientes
const getPatientStats = async (req, res) => {
    try {
        const stats = await Patient.getStats();
        
        return successResponse(res, { stats }, 'Estadísticas obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas');
    }
};

module.exports = {
    createPatient,           // Crear usuario + perfil completo
    createPatientProfile,    // Solo perfil para usuario existente
    getPatientById,
    getPatientByUserId,
    getAllPatients,
    searchPatients,
    updatePatient,
    deletePatient,
    destroyPatient,
    activatePatient,
    getPatientStats
};
