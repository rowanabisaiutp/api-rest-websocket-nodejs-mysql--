const express = require('express');
const { 
    register, 
    login, 
    getAllUsers, 
    getUserById, 
    getPatientProfile, 
    updateUser, 
    changePassword,
    requestPasswordReset,
    resetPasswordWithToken
} = require('../controllers/userController');
const { 
    validateUserRegister, 
    validateUserLogin, 
    validateChangePassword,
    validateRequestPasswordReset,
    validateResetPasswordWithToken
} = require('../middleware/validation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

/** 
 * @swagger
 * /api/users/register:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Registrar nuevo usuario
 *     description: |
 *       Crea una nueva cuenta de usuario en el sistema.
 *       Permite registrar pacientes, doctores y administradores.
 *       Para pacientes, se puede incluir información completa del perfil médico.
 *     operationId: registerUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 maxLength: 50
 *                 description: Nombre de usuario único
 *                 example: "juan_perez"
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *                 description: Email del usuario
 *                 example: "juan@ejemplo.com"
 *               password:
 *                 type: string
 *                 description: Contraseña (mínimo 6 caracteres)
 *                 example: "password123"
 *               role:
 *                 type: string
 *                 enum: [patient, doctor, admin]
 *                 description: Rol del usuario
 *                 default: "patient"
 *                 example: "patient"
 *               patientData:
 *                 type: object
 *                 description: |
 *                   Datos específicos del paciente (solo requerido para role patient).
 *                   Si no se proporciona, se creará un perfil básico usando el username.
 *                 properties:
 *                   first_name:
 *                     type: string
 *                     maxLength: 50
 *                     description: Nombre del paciente
 *                     example: "Juan"
 *                   last_name:
 *                     type: string
 *                     maxLength: 50
 *                     description: Apellido del paciente
 *                     example: "Pérez"
 *                   date_of_birth:
 *                     type: string
 *                     format: date
 *                     description: Fecha de nacimiento
 *                     example: "1990-05-15"
 *                   gender:
 *                     type: string
 *                     enum: [male, female, other]
 *                     description: Género del paciente
 *                     example: "male"
 *                   phone:
 *                     type: string
 *                     maxLength: 20
 *                     description: Teléfono de contacto
 *                     example: "+1-555-0123"
 *                   address:
 *                     type: string
 *                     description: Dirección de residencia
 *                     example: "Calle Principal 123, Ciudad"
 *                   emergency_contact:
 *                     type: string
 *                     maxLength: 100
 *                     description: Contacto de emergencia
 *                     example: "María Pérez"
 *                   emergency_phone:
 *                     type: string
 *                     maxLength: 20
 *                     description: Teléfono de emergencia
 *                     example: "+1-555-0456"
 *                   medical_history:
 *                     type: string
 *                     description: Historial médico
 *                     example: "Hipertensión controlada"
 *                   allergies:
 *                     type: string
 *                     description: Alergias conocidas
 *                     example: "Penicilina"
 *                   current_medications:
 *                     type: string
 *                     description: Medicamentos actuales
 *                     example: "Losartan 50mg"
 *                   insurance_provider:
 *                     type: string
 *                     maxLength: 100
 *                     description: Proveedor de seguro médico
 *                     example: "Seguro Nacional"
 *                   insurance_number:
 *                     type: string
 *                     maxLength: 50
 *                     description: Número de póliza de seguro
 *                     example: "SN123456789"
 *               doctorData:
 *                 type: object
 *                 description: Datos específicos del doctor (solo requerido para role doctor)
 *                 properties:
 *                   first_name:
 *                     type: string
 *                     description: Nombre del doctor
 *                   last_name:
 *                     type: string
 *                     description: Apellido del doctor
 *                   license_number:
 *                     type: string
 *                     description: Número de licencia médica
 *                   specialty_id:
 *                     type: integer
 *                     description: ID de la especialidad médica
 *             required:
 *               - username
 *               - email
 *               - password
 *     responses:
 *       '201':
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Usuario registrado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *                     access_token:
 *                       type: string
 *                       description: Token JWT para autenticación
 *                     refresh_token:
 *                       type: string
 *                       description: Token para renovar el access token
 *             examples:
 *               registro_basico:
 *                 summary: Registro básico de paciente
 *                 description: Ejemplo de registro mínimo que crea perfil automático
 *                 value:
 *                   username: "maria_garcia"
 *                   email: "maria@ejemplo.com"
 *                   password: "password123"
 *                   role: "patient"
 *               registro_completo:
 *                 summary: Registro completo de paciente
 *                 description: Ejemplo con toda la información del paciente
 *                 value:
 *                   username: "juan_perez"
 *                   email: "juan@ejemplo.com"
 *                   password: "password123"
 *                   role: "patient"
 *                   patientData:
 *                     first_name: "Juan"
 *                     last_name: "Pérez"
 *                     date_of_birth: "1990-05-15"
 *                     gender: "male"
 *                     phone: "+1-555-0123"
 *                     address: "Calle Principal 123, Ciudad"
 *                     emergency_contact: "María Pérez"
 *                     emergency_phone: "+1-555-0456"
 *                     medical_history: "Hipertensión controlada"
 *                     allergies: "Penicilina"
 *                     current_medications: "Losartan 50mg"
 *                     insurance_provider: "Seguro Nacional"
 *                     insurance_number: "SN123456789"
 *             example:
 *               success: true
 *               message: "Usuario registrado exitosamente"
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "juan_perez"
 *                   email: "juan@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *                 patientProfile:
 *                   id: 1
 *                   user_id: 1
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   email: "juan@ejemplo.com"
 *                   phone: "+1-555-0123"
 *                   gender: "male"
 *                 access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refresh_token: "refresh_token_here"
 *       '400':
 *         description: Datos inválidos o usuario ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El email ya está registrado"
 *               error: "EMAIL_ALREADY_EXISTS"
 */
router.post('/register', validateUserRegister, register);

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Iniciar sesión de usuario
 *     description: |
 *       Permite a un usuario iniciar sesión usando su email o nombre de usuario.
 *       Retorna tokens de autenticación.
 *     operationId: loginUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               identifier:
 *                 type: string
 *                 description: Email o nombre de usuario
 *                 example: "usuario@ejemplo.com"
 *               password:
 *                 type: string
 *                 description: Contraseña del usuario
 *                 example: "contraseña123"
 *             required:
 *               - identifier
 *               - password
 *     responses:
 *       '200':
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *                     access_token:
 *                       type: string
 *                     refresh_token:
 *                       type: string
 *                     expires_in:
 *                       type: integer
 *             example:
 *               success: true
 *               message: "Login exitoso"
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "usuario123"
 *                   email: "usuario@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *                 access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refresh_token: "refresh_token_here"
 *                 expires_in: 3600
 *       '400':
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Credenciales inválidas"
 *               error: "INVALID_CREDENTIALS"
 */
router.post('/login', validateUserLogin, login);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener todos los usuarios
 *     description: |
 *       Obtiene una lista paginada de todos los usuarios del sistema.
 *       Requiere autenticación.
 *     operationId: getAllUsers
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/page'
 *       - $ref: '#/components/parameters/limit'
 *       - $ref: '#/components/parameters/search'
 *       - name: role
 *         in: query
 *         schema:
 *           type: string
 *           enum: [patient, doctor, admin]
 *         description: Filtrar por rol
 *         example: "patient"
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *         example: true
 *     responses:
 *       '200':
 *         description: Lista de usuarios obtenida
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         pages:
 *                           type: integer
 *             example:
 *               success: true
 *               message: "Usuarios obtenidos exitosamente"
 *               data:
 *                 users:
 *                   - id: 1
 *                     username: "usuario123"
 *                     email: "usuario@ejemplo.com"
 *                     role: "patient"
 *                     is_active: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 25
 *                   pages: 3
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', authenticateToken, getAllUsers);

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener perfil del usuario autenticado
 *     description: |
 *       Obtiene el perfil del usuario que está actualmente autenticado.
 *     operationId: getMyProfile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Perfil del usuario obtenido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "usuario123"
 *                   email: "usuario@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/profile', authenticateToken, (req, res) => {
    res.json({
        success: true,
        data: {
            user: req.user
        }
    });
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener usuario por ID
 *     description: |
 *       Obtiene los detalles de un usuario específico por su ID.
 *       Solo el usuario propietario o administradores pueden acceder.
 *     operationId: getUserById
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/userId'
 *     responses:
 *       '200':
 *         description: Usuario encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *             example:
 *               success: true
 *               message: "Usuario encontrado"
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "usuario123"
 *                   email: "usuario@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/:id', authenticateToken, getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags:
 *       - Usuarios
 *     summary: Actualizar usuario
 *     description: |
 *       Actualiza la información de un usuario existente.
 *       Solo el usuario propietario o administradores pueden actualizar.
 *     operationId: updateUser
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/userId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: Nuevo nombre de usuario
 *                 example: "nuevo_usuario"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Nuevo email
 *                 example: "nuevo@ejemplo.com"
 *               first_name:
 *                 type: string
 *                 description: Nuevo nombre
 *                 example: "Juan Carlos"
 *               last_name:
 *                 type: string
 *                 description: Nuevo apellido
 *                 example: "Pérez García"
 *               phone:
 *                 type: string
 *                 description: Nuevo teléfono
 *                 example: "+1234567891"
 *               is_active:
 *                 type: boolean
 *                 description: Estado activo del usuario
 *                 example: true
 *     responses:
 *       '200':
 *         description: Usuario actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *             example:
 *               success: true
 *               message: "Usuario actualizado exitosamente"
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "nuevo_usuario"
 *                   email: "nuevo@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', authenticateToken, updateUser);

/**
 * @swagger
 * /api/users/change-password/{id}:
 *   put:
 *     tags:
 *       - Usuarios
 *     summary: Cambiar contraseña de usuario
 *     description: |
 *       Permite cambiar la contraseña de un usuario.
 *       Requiere la contraseña actual para verificación.
 *     operationId: changeUserPassword
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/userId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               current_password:
 *                 type: string
 *                 description: Contraseña actual
 *                 example: "contraseña123"
 *               new_password:
 *                 type: string
 *                 description: Nueva contraseña
 *                 example: "nuevaContraseña456"
 *               confirm_password:
 *                 type: string
 *                 description: Confirmación de la nueva contraseña
 *                 example: "nuevaContraseña456"
 *             required:
 *               - current_password
 *               - new_password
 *               - confirm_password
 *     responses:
 *       '200':
 *         description: Contraseña cambiada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Contraseña cambiada exitosamente"
 *       '400':
 *         description: Contraseña actual incorrecta o nueva contraseña inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Contraseña actual incorrecta"
 *               error: "INVALID_CURRENT_PASSWORD"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.put('/change-password/:id', authenticateToken, validateChangePassword, changePassword);

/**
 * @swagger
 * /api/users/forgot-password:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Solicitar recuperación de contraseña
 *     description: |
 *       Envía un email con un enlace para restablecer la contraseña.
 *       El enlace expira en 1 hora.
 *     operationId: requestPasswordReset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del usuario
 *                 example: "usuario@ejemplo.com"
 *             required:
 *               - email
 *     responses:
 *       '200':
 *         description: Email de recuperación enviado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Email de recuperación enviado exitosamente"
 *               data:
 *                 email: "usuario@ejemplo.com"
 *       '404':
 *         description: Usuario no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Usuario no encontrado"
 *               error: "USER_NOT_FOUND"
 */
router.post('/forgot-password', validateRequestPasswordReset, requestPasswordReset);

/**
 * @swagger
 * /api/users/reset-password:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Restablecer contraseña con token
 *     description: |
 *       Restablece la contraseña usando un token de recuperación válido.
 *       El token se envía por email.
 *     operationId: resetPasswordWithToken
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *                 description: Token de recuperación
 *                 example: "reset_token_here"
 *               new_password:
 *                 type: string
 *                 description: Nueva contraseña
 *                 example: "nuevaContraseña456"
 *               confirm_password:
 *                 type: string
 *                 description: Confirmación de la nueva contraseña
 *                 example: "nuevaContraseña456"
 *             required:
 *               - token
 *               - new_password
 *               - confirm_password
 *     responses:
 *       '200':
 *         description: Contraseña restablecida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Contraseña restablecida exitosamente"
 *       '400':
 *         description: Token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Token inválido o expirado"
 *               error: "INVALID_TOKEN"
 */
router.post('/reset-password', validateResetPasswordWithToken, resetPasswordWithToken);

/**
 * @swagger
 * /api/users/patient/profile:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener perfil completo del paciente
 *     description: |
 *       Obtiene el perfil completo de un paciente, incluyendo información médica.
 *       Solo pacientes pueden acceder a su propio perfil.
 *     operationId: getPatientProfile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Perfil del paciente obtenido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *                     patient:
 *                       $ref: '#/components/schemas/Patient'
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           diagnosis:
 *                             type: string
 *                           treatment:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *             example:
 *               success: true
 *               message: "Perfil del paciente obtenido"
 *               data:
 *                 user:
 *                   id: 1
 *                   username: "usuario123"
 *                   email: "usuario@ejemplo.com"
 *                   role: "patient"
 *                   is_active: true
 *                 patient:
 *                   id: 1
 *                   user_id: 1
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   date_of_birth: "1990-05-15"
 *                   phone: "+1234567890"
 *                   address: "Calle Principal 123"
 *                   medical_history: "Sin antecedentes importantes"
 *                   allergies: "Ninguna"
 *                 medical_records:
 *                   - id: 1
 *                     diagnosis: "Gripe común"
 *                     treatment: "Reposo y paracetamol"
 *                     created_at: "2024-01-10T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/patient/profile', authenticateToken, getPatientProfile);

module.exports = router;
