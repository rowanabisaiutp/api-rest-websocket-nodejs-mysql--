const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const {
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
} = require('../controllers/patientController');

/**
 * @swagger
 * /api/patients:
 *   get:
 *     tags:
 *       - Pacientes
 *     summary: Obtener lista de pacientes
 *     description: |
 *       Obtiene una lista paginada de pacientes con filtros opcionales.
 *       Esta ruta es pública y no requiere autenticación.
 *     operationId: getAllPatients
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Número de página
 *         example: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Número de pacientes por página
 *         example: 10
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *         description: Término de búsqueda (nombre, apellido, email)
 *         example: "Juan"
 *       - name: gender
 *         in: query
 *         schema:
 *           type: string
 *           enum: [male, female, other]
 *         description: Filtrar por género
 *         example: "male"
 *       - name: insurance_provider
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por proveedor de seguro
 *         example: "Blue Cross"
 *     responses:
 *       '200':
 *         description: Lista de pacientes obtenida exitosamente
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
 *                     patients:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Patient'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           description: Página actual
 *                         limit:
 *                           type: integer
 *                           description: Elementos por página
 *                         total:
 *                           type: integer
 *                           description: Total de pacientes
 *                         pages:
 *                           type: integer
 *                           description: Total de páginas
 *             example:
 *               success: true
 *               message: "Pacientes obtenidos exitosamente"
 *               data:
 *                 patients:
 *                   - id: 1
 *                     user_id: 5
 *                     first_name: "Juan"
 *                     last_name: "Pérez"
 *                     date_of_birth: "1990-05-15"
 *                     gender: "male"
 *                     phone: "+1234567890"
 *                     email: "juan.perez@email.com"
 *                     address: "Calle Principal 123"
 *                     emergency_contact: "María Pérez"
 *                     emergency_phone: "+1234567891"
 *                     medical_history: "Hipertensión"
 *                     allergies: "Penicilina"
 *                     current_medications: "Lisinopril"
 *                     insurance_provider: "Blue Cross"
 *                     insurance_number: "BC123456789"
 *                     is_active: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 25
 *                   pages: 3
 */
router.get('/', getAllPatients); // Listar pacientes con filtros

/**
 * @swagger
 * /api/patients/search:
 *   get:
 *     tags:
 *       - Pacientes
 *     summary: Buscar pacientes
 *     description: |
 *       Busca pacientes con criterios específicos.
 *       Esta ruta es pública y no requiere autenticación.
 *     operationId: searchPatients
 *     parameters:
 *       - name: q
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda (nombre, apellido, email, dirección)
 *         example: "Juan Pérez"
 *       - name: gender
 *         in: query
 *         schema:
 *           type: string
 *           enum: [male, female, other]
 *         description: Filtrar por género
 *         example: "male"
 *       - name: insurance_provider
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por proveedor de seguro
 *         example: "Blue Cross"
 *       - name: city
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por ciudad
 *         example: "Madrid"
 *     responses:
 *       '200':
 *         description: Búsqueda de pacientes completada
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
 *                     patients:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Patient'
 *                     count:
 *                       type: integer
 *                       description: Número de pacientes encontrados
 *             example:
 *               success: true
 *               message: "Búsqueda completada"
 *               data:
 *                 patients:
 *                   - id: 1
 *                     user_id: 5
 *                     first_name: "Juan"
 *                     last_name: "Pérez"
 *                     date_of_birth: "1990-05-15"
 *                     gender: "male"
 *                     phone: "+1234567890"
 *                     email: "juan.perez@email.com"
 *                     address: "Calle Principal 123, Madrid"
 *                     emergency_contact: "María Pérez"
 *                     emergency_phone: "+1234567891"
 *                     medical_history: "Hipertensión"
 *                     allergies: "Penicilina"
 *                     current_medications: "Lisinopril"
 *                     insurance_provider: "Blue Cross"
 *                     insurance_number: "BC123456789"
 *                     is_active: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/search', searchPatients); // Buscar pacientes

/**
 * @swagger
 * /api/patients/stats:
 *   get:
 *     tags:
 *       - Pacientes
 *     summary: Obtener estadísticas de pacientes
 *     description: |
 *       Obtiene estadísticas detalladas sobre los pacientes registrados.
 *       Esta ruta es pública y no requiere autenticación.
 *     operationId: getPatientStats
 *     responses:
 *       '200':
 *         description: Estadísticas de pacientes obtenidas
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
 *                     stats:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           description: Total de pacientes
 *                         byGender:
 *                           type: object
 *                           properties:
 *                             gender:
 *                               type: string
 *                             count:
 *                               type: integer
 *                           description: Distribución por género
 *                         byInsurance:
 *                           type: object
 *                           properties:
 *                             insurance_provider:
 *                               type: string
 *                             count:
 *                               type: integer
 *                           description: Distribución por proveedor de seguro
 *                         byStatus:
 *                           type: object
 *                           properties:
 *                             active:
 *                               type: integer
 *                               description: Pacientes activos
 *                             inactive:
 *                               type: integer
 *                               description: Pacientes inactivos
 *             example:
 *               success: true
 *               message: "Estadísticas obtenidas exitosamente"
 *               data:
 *                 stats:
 *                   total: 150
 *                   byGender:
 *                     - gender: "male"
 *                       count: 75
 *                     - gender: "female"
 *                       count: 70
 *                     - gender: "other"
 *                       count: 5
 *                   byInsurance:
 *                     - insurance_provider: "Blue Cross"
 *                       count: 45
 *                     - insurance_provider: "Aetna"
 *                       count: 30
 *                     - insurance_provider: "Cigna"
 *                       count: 25
 *                   byStatus:
 *                     active: 140
 *                     inactive: 10
 */
router.get('/stats', getPatientStats); // Estadísticas de pacientes

/**
 * @swagger
 * /api/patients/{id}:
 *   get:
 *     tags:
 *       - Pacientes
 *     summary: Obtener paciente por ID
 *     description: |
 *       Obtiene los detalles completos de un paciente específico por su ID.
 *       Esta ruta es pública y no requiere autenticación.
 *     operationId: getPatientById
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *     responses:
 *       '200':
 *         description: Paciente encontrado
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
 *                     patient:
 *                       $ref: '#/components/schemas/Patient'
 *             example:
 *               success: true
 *               message: "Paciente encontrado"
 *               data:
 *                 patient:
 *                   id: 1
 *                   user_id: 5
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   date_of_birth: "1990-05-15"
 *                   gender: "male"
 *                   phone: "+1234567890"
 *                   email: "juan.perez@email.com"
 *                   address: "Calle Principal 123"
 *                   emergency_contact: "María Pérez"
 *                   emergency_phone: "+1234567891"
 *                   medical_history: "Hipertensión"
 *                   allergies: "Penicilina"
 *                   current_medications: "Lisinopril"
 *                   insurance_provider: "Blue Cross"
 *                   insurance_number: "BC123456789"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', getPatientById); // Obtener paciente por ID

/**
 * @swagger
 * /api/patients/user/{userId}:
 *   get:
 *     tags:
 *       - Pacientes
 *     summary: Obtener paciente por ID de usuario
 *     description: |
 *       Obtiene los detalles completos de un paciente específico por el ID de su usuario.
 *       Esta ruta es pública y no requiere autenticación.
 *     operationId: getPatientByUserId
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 5
 *     responses:
 *       '200':
 *         description: Paciente encontrado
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
 *                     patient:
 *                       $ref: '#/components/schemas/Patient'
 *             example:
 *               success: true
 *               message: "Paciente encontrado"
 *               data:
 *                 patient:
 *                   id: 1
 *                   user_id: 5
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   date_of_birth: "1990-05-15"
 *                   gender: "male"
 *                   phone: "+1234567890"
 *                   email: "juan.perez@email.com"
 *                   address: "Calle Principal 123"
 *                   emergency_contact: "María Pérez"
 *                   emergency_phone: "+1234567891"
 *                   medical_history: "Hipertensión"
 *                   allergies: "Penicilina"
 *                   current_medications: "Lisinopril"
 *                   insurance_provider: "Blue Cross"
 *                   insurance_number: "BC123456789"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/user/:userId', getPatientByUserId); // Obtener paciente por ID de usuario

// Rutas protegidas (requieren autenticación)
router.use(authenticateToken);

/**
 * @swagger
 * /api/patients:
 *   post:
 *     tags:
 *       - Pacientes
 *     summary: Crear paciente completo
 *     description: |
 *       Crea un nuevo usuario y su perfil de paciente completo.
 *       Requiere autenticación y rol de administrador.
 *     operationId: createPatient
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: Nombre de usuario único
 *                 example: "juan.perez"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del usuario
 *                 example: "juan.perez@email.com"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Contraseña del usuario
 *                 example: "password123"
 *               first_name:
 *                 type: string
 *                 description: Nombre del paciente
 *                 example: "Juan"
 *               last_name:
 *                 type: string
 *                 description: Apellido del paciente
 *                 example: "Pérez"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Fecha de nacimiento (YYYY-MM-DD)
 *                 example: "1990-05-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Género del paciente
 *                 example: "male"
 *               phone:
 *                 type: string
 *                 description: Número de teléfono
 *                 example: "+1234567890"
 *               address:
 *                 type: string
 *                 description: Dirección del paciente
 *                 example: "Calle Principal 123"
 *               emergency_contact:
 *                 type: string
 *                 description: Contacto de emergencia
 *                 example: "María Pérez"
 *               emergency_phone:
 *                 type: string
 *                 description: Teléfono de emergencia
 *                 example: "+1234567891"
 *               medical_history:
 *                 type: string
 *                 description: Historial médico
 *                 example: "Hipertensión, diabetes tipo 2"
 *               allergies:
 *                 type: string
 *                 description: Alergias conocidas
 *                 example: "Penicilina, polen"
 *               current_medications:
 *                 type: string
 *                 description: Medicamentos actuales
 *                 example: "Lisinopril, Metformin"
 *               insurance_provider:
 *                 type: string
 *                 description: Proveedor de seguro médico
 *                 example: "Blue Cross"
 *               insurance_number:
 *                 type: string
 *                 description: Número de seguro médico
 *                 example: "BC123456789"
 *             required:
 *               - username
 *               - email
 *               - password
 *               - first_name
 *               - last_name
 *     responses:
 *       '201':
 *         description: Paciente creado exitosamente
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
 *             example:
 *               success: true
 *               message: "Paciente creado exitosamente"
 *               data:
 *                 user:
 *                   id: 5
 *                   username: "juan.perez"
 *                   email: "juan.perez@email.com"
 *                   role: "patient"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *                 patient:
 *                   id: 1
 *                   user_id: 5
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   date_of_birth: "1990-05-15"
 *                   gender: "male"
 *                   phone: "+1234567890"
 *                   email: "juan.perez@email.com"
 *                   address: "Calle Principal 123"
 *                   emergency_contact: "María Pérez"
 *                   emergency_phone: "+1234567891"
 *                   medical_history: "Hipertensión"
 *                   allergies: "Penicilina"
 *                   current_medications: "Lisinopril"
 *                   insurance_provider: "Blue Cross"
 *                   insurance_number: "BC123456789"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '409':
 *         description: Conflicto - Usuario ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El usuario ya existe"
 *               error: "USER_EXISTS"
 */
router.post('/', authorizeRole('admin'), createPatient); // Crear usuario + perfil completo

/**
 * @swagger
 * /api/patients/profile:
 *   post:
 *     tags:
 *       - Pacientes
 *     summary: Crear perfil de paciente para usuario existente
 *     description: |
 *       Crea un perfil de paciente para un usuario que ya existe en el sistema.
 *       Requiere autenticación y rol de administrador.
 *     operationId: createPatientProfile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: integer
 *                 description: ID del usuario existente
 *                 example: 5
 *               first_name:
 *                 type: string
 *                 description: Nombre del paciente
 *                 example: "Juan"
 *               last_name:
 *                 type: string
 *                 description: Apellido del paciente
 *                 example: "Pérez"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Fecha de nacimiento (YYYY-MM-DD)
 *                 example: "1990-05-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Género del paciente
 *                 example: "male"
 *               phone:
 *                 type: string
 *                 description: Número de teléfono
 *                 example: "+1234567890"
 *               address:
 *                 type: string
 *                 description: Dirección del paciente
 *                 example: "Calle Principal 123"
 *               emergency_contact:
 *                 type: string
 *                 description: Contacto de emergencia
 *                 example: "María Pérez"
 *               emergency_phone:
 *                 type: string
 *                 description: Teléfono de emergencia
 *                 example: "+1234567891"
 *               medical_history:
 *                 type: string
 *                 description: Historial médico
 *                 example: "Hipertensión, diabetes tipo 2"
 *               allergies:
 *                 type: string
 *                 description: Alergias conocidas
 *                 example: "Penicilina, polen"
 *               current_medications:
 *                 type: string
 *                 description: Medicamentos actuales
 *                 example: "Lisinopril, Metformin"
 *               insurance_provider:
 *                 type: string
 *                 description: Proveedor de seguro médico
 *                 example: "Blue Cross"
 *               insurance_number:
 *                 type: string
 *                 description: Número de seguro médico
 *                 example: "BC123456789"
 *             required:
 *               - user_id
 *               - first_name
 *               - last_name
 *     responses:
 *       '201':
 *         description: Perfil de paciente creado exitosamente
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
 *                     patient:
 *                       $ref: '#/components/schemas/Patient'
 *             example:
 *               success: true
 *               message: "Perfil de paciente creado exitosamente"
 *               data:
 *                 patient:
 *                   id: 1
 *                   user_id: 5
 *                   first_name: "Juan"
 *                   last_name: "Pérez"
 *                   date_of_birth: "1990-05-15"
 *                   gender: "male"
 *                   phone: "+1234567890"
 *                   email: "juan.perez@email.com"
 *                   address: "Calle Principal 123"
 *                   emergency_contact: "María Pérez"
 *                   emergency_phone: "+1234567891"
 *                   medical_history: "Hipertensión"
 *                   allergies: "Penicilina"
 *                   current_medications: "Lisinopril"
 *                   insurance_provider: "Blue Cross"
 *                   insurance_number: "BC123456789"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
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
 *       '409':
 *         description: Conflicto - Perfil de paciente ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El usuario ya tiene un perfil de paciente"
 *               error: "PATIENT_PROFILE_EXISTS"
 */
router.post('/profile', authorizeRole('admin'), createPatientProfile); // Solo perfil para usuario existente

/**
 * @swagger
 * /api/patients/{id}:
 *   put:
 *     tags:
 *       - Pacientes
 *     summary: Actualizar paciente
 *     description: |
 *       Actualiza los datos de un paciente existente.
 *       Requiere autenticación y rol de administrador.
 *     operationId: updatePatient
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *                 description: Nombre del paciente
 *                 example: "Juan Carlos"
 *               last_name:
 *                 type: string
 *                 description: Apellido del paciente
 *                 example: "Pérez García"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Fecha de nacimiento (YYYY-MM-DD)
 *                 example: "1990-05-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Género del paciente
 *                 example: "male"
 *               phone:
 *                 type: string
 *                 description: Número de teléfono
 *                 example: "+1234567890"
 *               address:
 *                 type: string
 *                 description: Dirección del paciente
 *                 example: "Calle Principal 123, Madrid"
 *               emergency_contact:
 *                 type: string
 *                 description: Contacto de emergencia
 *                 example: "María Pérez"
 *               emergency_phone:
 *                 type: string
 *                 description: Teléfono de emergencia
 *                 example: "+1234567891"
 *               medical_history:
 *                 type: string
 *                 description: Historial médico
 *                 example: "Hipertensión, diabetes tipo 2"
 *               allergies:
 *                 type: string
 *                 description: Alergias conocidas
 *                 example: "Penicilina, polen"
 *               current_medications:
 *                 type: string
 *                 description: Medicamentos actuales
 *                 example: "Lisinopril, Metformin"
 *               insurance_provider:
 *                 type: string
 *                 description: Proveedor de seguro médico
 *                 example: "Blue Cross"
 *               insurance_number:
 *                 type: string
 *                 description: Número de seguro médico
 *                 example: "BC123456789"
 *     responses:
 *       '200':
 *         description: Paciente actualizado exitosamente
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
 *                     patient:
 *                       $ref: '#/components/schemas/Patient'
 *             example:
 *               success: true
 *               message: "Paciente actualizado exitosamente"
 *               data:
 *                 patient:
 *                   id: 1
 *                   user_id: 5
 *                   first_name: "Juan Carlos"
 *                   last_name: "Pérez García"
 *                   date_of_birth: "1990-05-15"
 *                   gender: "male"
 *                   phone: "+1234567890"
 *                   email: "juan.perez@email.com"
 *                   address: "Calle Principal 123, Madrid"
 *                   emergency_contact: "María Pérez"
 *                   emergency_phone: "+1234567891"
 *                   medical_history: "Hipertensión, diabetes tipo 2"
 *                   allergies: "Penicilina, polen"
 *                   current_medications: "Lisinopril, Metformin"
 *                   insurance_provider: "Blue Cross"
 *                   insurance_number: "BC123456789"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', authorizeRole('admin'), updatePatient); // Actualizar paciente

/**
 * @swagger
 * /api/patients/{id}:
 *   delete:
 *     tags:
 *       - Pacientes
 *     summary: Desactivar paciente (soft delete)
 *     description: |
 *       Desactiva un paciente cambiando su estado a inactivo.
 *       Los datos se mantienen en la base de datos.
 *       Requiere autenticación y rol de administrador.
 *     operationId: deletePatient
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *     responses:
 *       '200':
 *         description: Paciente desactivado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Paciente desactivado exitosamente"
 *               data:
 *                 id: 1
 *                 is_active: false
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', authorizeRole('admin'), deletePatient); // Soft delete

/**
 * @swagger
 * /api/patients/{id}/permanent:
 *   delete:
 *     tags:
 *       - Pacientes
 *     summary: Eliminar paciente permanentemente
 *     description: |
 *       Elimina permanentemente un paciente y todos sus datos de la base de datos.
 *       Esta acción no se puede deshacer.
 *       Requiere autenticación y rol de administrador.
 *     operationId: destroyPatient
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *     responses:
 *       '200':
 *         description: Paciente eliminado permanentemente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Paciente eliminado permanentemente"
 *               data:
 *                 id: 1
 *                 deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id/permanent', authorizeRole('admin'), destroyPatient); // Eliminación permanente

/**
 * @swagger
 * /api/patients/{id}/activate:
 *   patch:
 *     tags:
 *       - Pacientes
 *     summary: Activar paciente
 *     description: |
 *       Reactiva un paciente que estaba desactivado.
 *       Requiere autenticación y rol de administrador.
 *     operationId: activatePatient
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *     responses:
 *       '200':
 *         description: Paciente activado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Paciente activado exitosamente"
 *               data:
 *                 id: 1
 *                 is_active: true
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/activate', authorizeRole('admin'), activatePatient); // Activar paciente

module.exports = router;
