const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { createdResponse, errorResponse, successResponse } = require('../utils/responseHandler');
const { handleError, handleDatabaseError } = require('../utils/errorHandler');
const { sanitizeString } = require('../utils/validators');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwtUtils');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../config/email');
const { processPatientData, validatePatientData } = require('../utils/patientUtils');
const { generateResetToken, createPasswordResetRequest, verifyResetToken, markTokenAsUsed } = require('../utils/passwordResetUtils');
const { getInstance: getExternalNotificationService } = require('../services/externalNotificationService');

// Helper para verificar duplicados
const checkDuplicates = async (email, username) => {
    if (email && await User.findByEmail(email)) return 'Email ya registrado';
    if (username && await User.findByUsername(username)) return 'Username en uso';
    return null;
};

// Registro de usuario con perfil completo
const register = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        let { doctorData, patientData } = req.body;
        
        const sanitizedData = {
            username: sanitizeString(username).substring(0, 50), // Límite de DB: VARCHAR(50)
            email: sanitizeString(email).substring(0, 100),       // Límite de DB: VARCHAR(100)
            password,
            role: sanitizeString(role) || 'patient'
        };

        // Verificar duplicados
        const duplicateError = await checkDuplicates(sanitizedData.email, sanitizedData.username);
        if (duplicateError) return errorResponse(res, duplicateError, 400);

        // Crear usuario
        const userId = await User.create(sanitizedData);
        const newUser = await User.findById(userId);

        // Crear perfil de paciente si es necesario
        if (sanitizedData.role === 'patient') {
            try {
                console.log('🔍 Creando perfil de paciente para usuario:', userId);
                
                // Si no hay patientData, crear un perfil básico
                if (!patientData) {
                    const nameParts = sanitizedData.username.split(' ');
                    patientData = {
                        first_name: nameParts[0] || sanitizedData.username,
                        last_name: nameParts.slice(1).join(' ') || 'Usuario', // Default si no hay apellido
                        email: sanitizedData.email
                        // Todos los demás campos opcionales se pueden agregar después
                    };
                    console.log('📝 PatientData creado automáticamente:', patientData);
                } else {
                    console.log('📝 PatientData recibido:', patientData);
                }

                // Estructurar todos los campos de paciente según el esquema de DB
                const completePatientData = {
                    // Campos obligatorios (ya validados)
                    first_name: patientData.first_name,
                    last_name: patientData.last_name,
                    email: sanitizedData.email,
                    
                    // Campos opcionales de información personal
                    date_of_birth: patientData.date_of_birth || null,
                    gender: patientData.gender || null, // 'male', 'female', 'other'
                    phone: patientData.phone || null,
                    address: patientData.address || null,
                    
                    // Campos opcionales de contacto de emergencia
                    emergency_contact: patientData.emergency_contact || null,
                    emergency_phone: patientData.emergency_phone || null,
                    
                    // Campos opcionales de información médica
                    medical_history: patientData.medical_history || null,
                    allergies: patientData.allergies || null,
                    current_medications: patientData.current_medications || null,
                    
                    // Campos opcionales de seguro médico
                    insurance_provider: patientData.insurance_provider || null,
                    insurance_number: patientData.insurance_number || null
                };

                // Validar y limpiar datos del paciente (campos requeridos por DB)
                if (!completePatientData.first_name || !completePatientData.last_name || 
                    completePatientData.first_name.trim() === '' || completePatientData.last_name.trim() === '') {
                    console.error('❌ Faltan campos obligatorios:', { 
                        first_name: completePatientData.first_name, 
                        last_name: completePatientData.last_name 
                    });
                    throw new Error('Nombre y apellido son obligatorios para pacientes y no pueden estar vacíos');
                }

                // Validar enum de gender si se proporciona
                if (completePatientData.gender && !['male', 'female', 'other'].includes(completePatientData.gender)) {
                    console.warn('⚠️ Género inválido, se establecerá como null:', completePatientData.gender);
                    completePatientData.gender = null;
                }

                // Asegurar que los campos no excedan los límites de la DB
                completePatientData.first_name = completePatientData.first_name.trim().substring(0, 50);
                completePatientData.last_name = completePatientData.last_name.trim().substring(0, 50);
                completePatientData.email = sanitizedData.email.substring(0, 100);
                
                // Limitar campos VARCHAR
                if (completePatientData.phone) completePatientData.phone = completePatientData.phone.substring(0, 20);
                if (completePatientData.emergency_contact) completePatientData.emergency_contact = completePatientData.emergency_contact.substring(0, 100);
                if (completePatientData.emergency_phone) completePatientData.emergency_phone = completePatientData.emergency_phone.substring(0, 20);
                if (completePatientData.insurance_provider) completePatientData.insurance_provider = completePatientData.insurance_provider.substring(0, 100);
                if (completePatientData.insurance_number) completePatientData.insurance_number = completePatientData.insurance_number.substring(0, 50);

                // Crear perfil del paciente usando el método especializado
                console.log('🚀 Llamando Patient.createForRegistration con:', { userId, email: sanitizedData.email, patientData: completePatientData });
                const patientId = await Patient.createForRegistration(userId, sanitizedData.email, completePatientData);
                console.log('✅ Paciente creado con ID:', patientId);

                // Obtener el perfil creado
                newUser.patientProfile = await Patient.findByUserId(userId);
                console.log('✅ Perfil del paciente obtenido:', newUser.patientProfile ? 'Sí' : 'No');
            } catch (patientError) {
                console.error('❌ Error creando perfil de paciente:', patientError.message);
                // No fallar el registro si hay error en el perfil de paciente
            }
        }

        // Crear perfil de doctor si es necesario
        if (sanitizedData.role === 'doctor') {
            try {
                console.log('🔍 Creando perfil de doctor para usuario:', userId);
                
                // Si no hay doctorData, crear un perfil básico
                if (!doctorData) {
                    doctorData = {
                        first_name: sanitizedData.username.split(' ')[0] || sanitizedData.username,
                        last_name: sanitizedData.username.split(' ').slice(1).join(' ') || '',
                        license_number: `LIC-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
                        specialty_id: null,
                        is_available: true
                    };
                }

                // Validar datos del doctor (mínimos requeridos)
                if (!doctorData.first_name || !doctorData.last_name || !doctorData.license_number) {
                    throw new Error('Nombre, apellido y número de licencia son obligatorios para doctores');
                }

                // Verificar que no exista otro doctor con esa licencia
                const existingDoctor = await Doctor.findByLicense(doctorData.license_number);
                if (existingDoctor) {
                    throw new Error('Ya existe un doctor con ese número de licencia');
                }

                // Crear perfil del doctor usando el método especializado
                const doctorId = await Doctor.createForRegistration(userId, sanitizedData.email, doctorData);
                console.log('✅ Doctor creado con ID:', doctorId);

                // Obtener el perfil creado
                newUser.doctorProfile = await Doctor.findByUserId(userId);
                console.log('✅ Perfil del doctor obtenido');
            } catch (doctorError) {
                console.error('❌ Error creando perfil de doctor:', doctorError.message);
                // No fallar el registro si hay error en el perfil de doctor
            }
        }



        // Email de bienvenida en background
        sendWelcomeEmail(newUser).catch(err => console.log('⚠️ Error email:', err.message));
        
        // Notificar a aplicaciones externas sobre el nuevo usuario
        try {
            const externalNotifier = getExternalNotificationService();
            await externalNotifier.notifyUserCreated(newUser, newUser.patientProfile || newUser.doctorProfile);
        } catch (notificationError) {
            console.log('⚠️ Error notificación externa:', notificationError.message);
        }
        
        return createdResponse(res, { user: newUser }, 'Usuario registrado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error registrando usuario');
    }
};

// Login de usuario
const login = async (req, res) => {
    try {
        const { identifier, email, password } = req.body;
        
        // Aceptar tanto 'identifier' como 'email' para compatibilidad
        const loginIdentifier = identifier || email;
        
        if (!loginIdentifier || !password) {
            return errorResponse(res, 'Email/nombre de usuario y contraseña requeridos', 400);
        }
        
        const result = await User.login(loginIdentifier, password);
        if (!result.success) return errorResponse(res, result.message, 401);
        
        const tokens = {
            accessToken: generateAccessToken(result.user),
            refreshToken: generateRefreshToken(result.user),
            expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        };
        
        return successResponse(res, { user: result.user, tokens }, 'Login exitoso');
    } catch (error) {
        return handleError(res, error, 'Error en login');
    }
};

// Listar usuarios
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        return successResponse(res, { users, count: users.length });
    } catch (error) {
        return handleError(res, error, 'Error listando usuarios');
    }
};

// Obtener usuario por ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

        // Incluir perfil de paciente si es necesario
        if (user.role === 'patient') {
            user.patientProfile = await Patient.findByUserId(user.id);
        }

        return successResponse(res, { user });
    } catch (error) {
        return handleError(res, error, 'Error obteniendo usuario');
    }
};

// Obtener perfil completo del paciente
const getPatientProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);
        
        if (user.role !== 'patient') return errorResponse(res, 'Acceso denegado', 403);

        const patientProfile = await Patient.findByUserId(userId);
        if (!patientProfile) return errorResponse(res, 'Perfil de paciente no encontrado', 404);

        return successResponse(res, { 
            user: { ...user, patientProfile },
            message: 'Perfil de paciente obtenido exitosamente'
        });
    } catch (error) {
        return handleError(res, error, 'Error obteniendo perfil de paciente');
    }
};

// Actualizar usuario
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        
        // Verificar permisos
        const existingUser = await User.findById(id);
        if (!existingUser) return errorResponse(res, 'Usuario no encontrado', 404);
        if (req.user.id != id && req.user.role !== 'admin') {
            return errorResponse(res, 'No tienes permisos para actualizar este usuario', 403);
        }

        // Sanitizar y validar datos
        const sanitizedData = {};
        if (updateData.username) sanitizedData.username = sanitizeString(updateData.username);
        if (updateData.email) sanitizedData.email = sanitizeString(updateData.email);
        if (updateData.role && req.user.role === 'admin') sanitizedData.role = sanitizeString(updateData.role);

        // Verificar duplicados
        const duplicateError = await checkDuplicates(
            sanitizedData.email !== existingUser.email ? sanitizedData.email : null,
            sanitizedData.username !== existingUser.username ? sanitizedData.username : null
        );
        if (duplicateError) return errorResponse(res, duplicateError, 400);

        // Actualizar usuario
        await User.update(id, sanitizedData);
        const updatedUser = await User.findById(id);

        // Actualizar perfil de paciente si es necesario
        if (existingUser.role === 'patient' && updateData.patientData) {
            try {
                const patientProfile = await Patient.findByUserId(id);
                if (patientProfile) {
                    const processedData = processPatientData(updateData.patientData, id, updatedUser.email);
                    await Patient.update(id, processedData);
                    updatedUser.patientProfile = await Patient.findByUserId(id);
                }
            } catch (patientError) {
                console.error('⚠️ Error actualizando perfil de paciente:', patientError.message);
            }
        }

        return successResponse(res, { user: updatedUser }, 'Usuario actualizado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando usuario');
    }
};

// Cambiar contraseña
const changePassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

        await User.updatePassword(userId, newPassword);
        return successResponse(res, {}, 'Contraseña actualizada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error cambiando contraseña');
    }
};

// Solicitar recuperación de contraseña
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findByEmail(email);
        
        if (!user) return successResponse(res, {}, 'Si el email existe, recibirás un correo de recuperación');

        const resetToken = generateResetToken();
        await createPasswordResetRequest(email, resetToken);
        await sendPasswordResetEmail(user, resetToken);
        
        return successResponse(res, {}, 'Email de recuperación enviado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error enviando email de recuperación');
    }
};

// Restablecer contraseña con token
const resetPasswordWithToken = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        
        const resetRequest = await verifyResetToken(token);
        if (!resetRequest) return errorResponse(res, 'Token inválido o expirado', 400);
        
        await User.updatePassword(resetRequest.user_id, newPassword);
        await markTokenAsUsed(resetRequest.id);
        
        return successResponse(res, {}, 'Contraseña restablecida exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error restableciendo contraseña');
    }
};

module.exports = { 
    register, login, getAllUsers, getUserById, getPatientProfile, 
    updateUser, changePassword, requestPasswordReset, resetPasswordWithToken
};
