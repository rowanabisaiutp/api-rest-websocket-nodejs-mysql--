const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Iniciar sesión de usuario
 *     description: |
 *       Autentica un usuario en el sistema usando email/username y contraseña.
 *       Devuelve tokens de acceso y refresh para sesiones seguras.
 *       Soporte para múltiples tipos de usuarios (doctor, paciente, admin).
 *     operationId: login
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
 *                 description: Email del usuario (opcional si se envía username)
 *                 example: "doctor@hospital.com"
 *               username:
 *                 type: string
 *                 description: Username del usuario (opcional si se envía email)
 *                 example: "dr_garcia"
 *               password:
 *                 type: string
 *                 format: password
 *                 description: Contraseña del usuario
 *                 example: "password123"
 *               remember_me:
 *                 type: boolean
 *                 default: false
 *                 description: Mantener sesión activa por más tiempo
 *                 example: true
 *               device_info:
 *                 type: object
 *                 description: Información del dispositivo (opcional)
 *                 properties:
 *                   device_name:
 *                     type: string
 *                     example: "iPhone 13"
 *                   browser:
 *                     type: string
 *                     example: "Safari"
 *                   os:
 *                     type: string
 *                     example: "iOS 16.0"
 *             required:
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
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         email:
 *                           type: string
 *                         username:
 *                           type: string
 *                         role:
 *                           type: string
 *                           enum: [admin, doctor, patient, staff]
 *                         first_name:
 *                           type: string
 *                         last_name:
 *                           type: string
 *                         is_verified:
 *                           type: boolean
 *                         last_login:
 *                           type: string
 *                           format: date-time
 *                     tokens:
 *                       type: object
 *                       properties:
 *                         access_token:
 *                           type: string
 *                           description: JWT token para acceso a la API
 *                         refresh_token:
 *                           type: string
 *                           description: Token para renovar el access_token
 *                         token_type:
 *                           type: string
 *                           example: "Bearer"
 *                         expires_in:
 *                           type: integer
 *                           description: Tiempo de expiración en segundos
 *                           example: 3600
 *             example:
 *               success: true
 *               message: "Login exitoso"
 *               data:
 *                 user:
 *                   id: 1
 *                   email: "doctor@hospital.com"
 *                   username: "dr_garcia"
 *                   role: "doctor"
 *                   first_name: "María"
 *                   last_name: "García"
 *                   is_verified: true
 *                   last_login: "2024-01-15T10:30:00Z"
 *                 tokens:
 *                   access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   refresh_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   token_type: "Bearer"
 *                   expires_in: 3600
 *       '400':
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Datos de entrada inválidos"
 *               error: "INVALID_CREDENTIALS"
 *       '401':
 *         description: Credenciales incorrectas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Email o contraseña incorrectos"
 *               error: "INVALID_CREDENTIALS"
 *       '403':
 *         description: Cuenta no verificada o bloqueada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Cuenta no verificada. Revisa tu email."
 *               error: "ACCOUNT_NOT_VERIFIED"
 *       '429':
 *         description: Demasiados intentos de login
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Demasiados intentos. Intenta de nuevo en 15 minutos"
 *               error: "TOO_MANY_ATTEMPTS"
 */
router.post('/login', AuthController.login);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Renovar token de acceso
 *     description: |
 *       Renueva el access token usando un refresh token válido.
 *       Permite mantener la sesión del usuario sin requerir nuevo login.
 *       El refresh token debe ser válido y no expirado.
 *     operationId: refreshToken
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refresh_token:
 *                 type: string
 *                 description: Refresh token válido obtenido en el login
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *             required:
 *               - refresh_token
 *     responses:
 *       '200':
 *         description: Token renovado exitosamente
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
 *                     tokens:
 *                       type: object
 *                       properties:
 *                         access_token:
 *                           type: string
 *                           description: Nuevo JWT token para acceso a la API
 *                         refresh_token:
 *                           type: string
 *                           description: Nuevo refresh token (opcional)
 *                         token_type:
 *                           type: string
 *                           example: "Bearer"
 *                         expires_in:
 *                           type: integer
 *                           description: Tiempo de expiración en segundos
 *                           example: 3600
 *             example:
 *               success: true
 *               message: "Token renovado exitosamente"
 *               data:
 *                 tokens:
 *                   access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   refresh_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   token_type: "Bearer"
 *                   expires_in: 3600
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         description: Refresh token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Refresh token inválido o expirado"
 *               error: "INVALID_REFRESH_TOKEN"
 */
router.post('/refresh-token', AuthController.refreshToken);

/**
 * @swagger
 * /api/auth/request-password-reset:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Solicitar reseteo de contraseña
 *     description: |
 *       Inicia el proceso de reseteo de contraseña enviando un email
 *       con un enlace seguro para cambiar la contraseña.
 *       El enlace tiene una expiración limitada por seguridad.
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
 *                 description: Email del usuario que solicita el reseteo
 *                 example: "doctor@hospital.com"
 *               redirect_url:
 *                 type: string
 *                 format: uri
 *                 description: URL base para el enlace de reseteo (opcional)
 *                 example: "https://app.citas-medicas.com/reset-password"
 *             required:
 *               - email
 *     responses:
 *       '200':
 *         description: Email de reseteo enviado exitosamente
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
 *                     email_sent:
 *                       type: boolean
 *                     expires_in:
 *                       type: integer
 *                       description: Tiempo de expiración del enlace en minutos
 *                       example: 30
 *             example:
 *               success: true
 *               message: "Email de reseteo enviado. Revisa tu bandeja de entrada."
 *               data:
 *                 email_sent: true
 *                 expires_in: 30
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '404':
 *         description: Email no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "No existe una cuenta con este email"
 *               error: "EMAIL_NOT_FOUND"
 *       '429':
 *         description: Demasiadas solicitudes de reseteo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Ya se envió un email hace poco. Intenta de nuevo en 5 minutos"
 *               error: "TOO_MANY_REQUESTS"
 */
router.post('/request-password-reset', AuthController.requestPasswordReset);

/**
 * @swagger
 * /api/auth/verify-token:
 *   get:
 *     tags:
 *       - Autenticación
 *     summary: Verificar validez del token
 *     description: |
 *       Verifica si un token de autenticación es válido y está activo.
 *       Útil para verificar el estado de autenticación del usuario.
 *       Requiere token de autorización en el header.
 *     operationId: verifyToken
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Token válido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     email:
 *                       type: string
 *                     username:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [admin, doctor, patient, staff]
 *             example:
 *               success: true
 *               message: "Token válido"
 *               user:
 *                 id: 1
 *                 email: "doctor@hospital.com"
 *                 username: "dr_garcia"
 *                 role: "doctor"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/verify-token', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Token válido',
        user: {
            id: req.user.id,
            email: req.user.email,
            username: req.user.username,
            role: req.user.role
        }
    });
});

/**
 * @swagger
 * /api/auth/test-login:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Login de prueba (solo desarrollo)
 *     description: |
 *       Endpoint de login idéntico al principal, específicamente 
 *       para pruebas y desarrollo. Misma funcionalidad que /auth/login.
 *       NO USAR EN PRODUCCIÓN.
 *     operationId: testLogin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               identifier:
 *                 type: string
 *                 description: Email o username del usuario
 *                 example: "test@example.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 description: Contraseña del usuario
 *                 example: "password123"
 *             required:
 *               - password
 *     responses:
 *       '200':
 *         description: Login de prueba exitoso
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
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         email:
 *                           type: string
 *                         username:
 *                           type: string
 *                         role:
 *                           type: string
 *                     tokens:
 *                       type: object
 *                       properties:
 *                         access_token:
 *                           type: string
 *                         refresh_token:
 *                           type: string
 *                         token_type:
 *                           type: string
 *                         expires_in:
 *                           type: integer
 *             example:
 *               success: true
 *               message: "Login de prueba exitoso"
 *               data:
 *                 user:
 *                   id: 999
 *                   email: "test@example.com"
 *                   username: "test_user"
 *                   role: "patient"
 *                 tokens:
 *                   access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   refresh_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   token_type: "Bearer"
 *                   expires_in: 3600
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/test-login', AuthController.login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cerrar sesión en dispositivo actual
 *     description: |
 *       Cierra la sesión del usuario en el dispositivo actual.
 *       Invalida el token de acceso y el refresh token del dispositivo.
 *       El usuario deberá hacer login nuevamente en este dispositivo.
 *       Requiere autenticación.
 *     operationId: logout
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Logout exitoso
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
 *                     logged_out:
 *                       type: boolean
 *                     device_session_ended:
 *                       type: boolean
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *             example:
 *               success: true
 *               message: "Sesión cerrada exitosamente"
 *               data:
 *                 logged_out: true
 *                 device_session_ended: true
 *                 timestamp: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/logout', authenticateToken, AuthController.logout);

/**
 * @swagger
 * /api/auth/logout-all-devices:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cerrar sesión en todos los dispositivos
 *     description: |
 *       Cierra la sesión del usuario en TODOS los dispositivos donde esté conectado.
 *       Invalida todos los tokens de acceso y refresh del usuario.
 *       Útil para casos de seguridad o cuando se compromete una cuenta.
 *       Requiere autenticación.
 *     operationId: logoutAllDevices
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Logout de todos los dispositivos exitoso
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
 *                     logged_out_devices:
 *                       type: integer
 *                       description: Número de dispositivos desconectados
 *                     all_tokens_invalidated:
 *                       type: boolean
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *             example:
 *               success: true
 *               message: "Sesión cerrada en todos los dispositivos"
 *               data:
 *                 logged_out_devices: 3
 *                 all_tokens_invalidated: true
 *                 timestamp: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/logout-all-devices', authenticateToken, AuthController.logoutAllDevices);

/**
 * @swagger
 * /api/auth/verify:
 *   get:
 *     tags:
 *       - Autenticación
 *     summary: Verificar autenticación del usuario
 *     description: |
 *       Verifica si el usuario está correctamente autenticado y devuelve
 *       información básica del usuario. Útil para validar sesiones
 *       y obtener datos del usuario autenticado.
 *       Requiere autenticación.
 *     operationId: verifyAuth
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Usuario autenticado correctamente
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
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         email:
 *                           type: string
 *                         username:
 *                           type: string
 *                         role:
 *                           type: string
 *                           enum: [admin, doctor, patient, staff]
 *                         first_name:
 *                           type: string
 *                         last_name:
 *                           type: string
 *                         is_verified:
 *                           type: boolean
 *                         last_login:
 *                           type: string
 *                           format: date-time
 *                     auth_status:
 *                       type: object
 *                       properties:
 *                         authenticated:
 *                           type: boolean
 *                         token_valid:
 *                           type: boolean
 *                         session_active:
 *                           type: boolean
 *             example:
 *               success: true
 *               message: "Usuario autenticado correctamente"
 *               data:
 *                 user:
 *                   id: 1
 *                   email: "doctor@hospital.com"
 *                   username: "dr_garcia"
 *                   role: "doctor"
 *                   first_name: "María"
 *                   last_name: "García"
 *                   is_verified: true
 *                   last_login: "2024-01-15T10:30:00Z"
 *                 auth_status:
 *                   authenticated: true
 *                   token_valid: true
 *                   session_active: true
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/verify', authenticateToken, AuthController.verifyAuth);

/**
 * @swagger
 * /api/auth/session-info:
 *   get:
 *     tags:
 *       - Autenticación
 *     summary: Obtener información de la sesión actual
 *     description: |
 *       Obtiene información detallada sobre la sesión actual del usuario,
 *       incluyendo datos del dispositivo, tiempo de sesión, y estadísticas
 *       de actividad. Útil para dashboards de seguridad.
 *       Requiere autenticación.
 *     operationId: getSessionInfo
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       '200':
 *         description: Información de sesión obtenida exitosamente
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
 *                     session:
 *                       type: object
 *                       properties:
 *                         session_id:
 *                           type: string
 *                         user_id:
 *                           type: integer
 *                         started_at:
 *                           type: string
 *                           format: date-time
 *                         last_activity:
 *                           type: string
 *                           format: date-time
 *                         expires_at:
 *                           type: string
 *                           format: date-time
 *                         is_active:
 *                           type: boolean
 *                     device:
 *                       type: object
 *                       properties:
 *                         device_id:
 *                           type: string
 *                         device_name:
 *                           type: string
 *                         browser:
 *                           type: string
 *                         os:
 *                           type: string
 *                         ip_address:
 *                           type: string
 *                         location:
 *                           type: string
 *                     security:
 *                       type: object
 *                       properties:
 *                         token_type:
 *                           type: string
 *                         login_method:
 *                           type: string
 *                         two_factor_enabled:
 *                           type: boolean
 *                         remember_me:
 *                           type: boolean
 *             example:
 *               success: true
 *               message: "Información de sesión obtenida"
 *               data:
 *                 session:
 *                   session_id: "sess_abc123def456"
 *                   user_id: 1
 *                   started_at: "2024-01-15T09:00:00Z"
 *                   last_activity: "2024-01-15T10:30:00Z"
 *                   expires_at: "2024-01-15T13:00:00Z"
 *                   is_active: true
 *                 device:
 *                   device_id: "dev_xyz789"
 *                   device_name: "iPhone 13"
 *                   browser: "Safari 16.0"
 *                   os: "iOS 16.0"
 *                   ip_address: "192.168.1.100"
 *                   location: "Ciudad de México, México"
 *                 security:
 *                   token_type: "Bearer"
 *                   login_method: "password"
 *                   two_factor_enabled: false
 *                   remember_me: true
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/session-info', authenticateToken, AuthController.getSessionInfo);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cambiar contraseña del usuario autenticado
 *     description: |
 *       Permite al usuario autenticado cambiar su contraseña actual.
 *       Requiere la contraseña actual para validar la identidad
 *       y una nueva contraseña que cumpla los criterios de seguridad.
 *       Requiere autenticación.
 *     operationId: changePassword
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               current_password:
 *                 type: string
 *                 format: password
 *                 description: Contraseña actual del usuario
 *                 example: "currentPassword123"
 *               new_password:
 *                 type: string
 *                 format: password
 *                 description: Nueva contraseña (mín. 8 caracteres, incluir mayúsculas, minúsculas, números)
 *                 example: "newSecurePass456!"
 *               confirm_password:
 *                 type: string
 *                 format: password
 *                 description: Confirmación de la nueva contraseña
 *                 example: "newSecurePass456!"
 *               logout_all_devices:
 *                 type: boolean
 *                 default: false
 *                 description: Cerrar sesión en todos los dispositivos después del cambio
 *                 example: true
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
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     password_changed:
 *                       type: boolean
 *                     devices_logged_out:
 *                       type: integer
 *                       description: Número de dispositivos desconectados (si se solicitó)
 *                     changed_at:
 *                       type: string
 *                       format: date-time
 *                     security_note:
 *                       type: string
 *             example:
 *               success: true
 *               message: "Contraseña cambiada exitosamente"
 *               data:
 *                 password_changed: true
 *                 devices_logged_out: 2
 *                 changed_at: "2024-01-15T10:30:00Z"
 *                 security_note: "Se ha enviado una notificación de seguridad a tu email"
 *       '400':
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Las contraseñas no coinciden"
 *               error: "PASSWORD_MISMATCH"
 *       '401':
 *         description: Contraseña actual incorrecta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Contraseña actual incorrecta"
 *               error: "INVALID_CURRENT_PASSWORD"
 *       '422':
 *         description: Nueva contraseña no cumple criterios de seguridad
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "La contraseña debe tener al menos 8 caracteres, incluir mayúsculas, minúsculas y números"
 *               error: "WEAK_PASSWORD"
 */
router.post('/change-password', authenticateToken, AuthController.changePassword);

module.exports = router;
