const User = require('../models/User');
const { 
    sendSuccess, 
    sendError, 
    sendValidationError,
    getClientIP,
    parseUserAgent
} = require('../utils/utils');
const { AuthLog, ErrorLog } = require('../models/SystemLog');
const jwt = require('jsonwebtoken');

class AuthController {
    /**
     * Login de usuario con generación de tokens
     * Permite iniciar sesión con email o username
     */
    static async login(req, res) {
        try {
            const { email, username, password, rememberMe = false } = req.body;
            
            // Validar campos requeridos
            if (!password) {
                return sendValidationError(res, ['Contraseña es requerida']);
            }
            
            // Debe proporcionar email O username
            if (!email && !username) {
                return sendValidationError(res, ['Debe proporcionar email o nombre de usuario']);
            }

            // Verificar credenciales (puede ser email o username)
            const loginIdentifier = email || username;
            const result = await User.login(loginIdentifier, password);
            if (!result.success) {
                // Log del intento de login fallido
                await AuthLog.create({
                    email: email,
                    username: username,
                    action: 'LOGIN_FAILED',
                    ip_address: getClientIP(req),
                    user_agent: req.get('User-Agent'),
                    device_info: parseUserAgent(req.get('User-Agent')),
                    failure_reason: result.message
                });
                
                return sendError(res, 401, result.message);
            }

            // Generar tokens
            const accessToken = this.generateAccessToken(result.user);
            const refreshToken = this.generateRefreshToken(result.user);
            
            // Configurar expiración del refresh token
            const refreshExpiresIn = rememberMe ? '30d' : '7d';
            const refreshTokenExpiry = new Date();
            refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + (rememberMe ? 30 : 7));

            // Guardar refresh token en la base de datos
            await User.saveRefreshToken(result.user.id, refreshToken, refreshTokenExpiry);

            // Configurar cookies seguras
            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000 // 30 días o 7 días
            };

            // Enviar tokens en cookies
            res.cookie('accessToken', accessToken, cookieOptions);
            res.cookie('refreshToken', refreshToken, cookieOptions);

            // Log del login exitoso
            await AuthLog.create({
                user_id: result.user.id,
                email: result.user.email,
                username: result.user.username,
                action: 'LOGIN_SUCCESS',
                ip_address: getClientIP(req),
                user_agent: req.get('User-Agent'),
                device_info: parseUserAgent(req.get('User-Agent')),
                remember_me: rememberMe
            });

            // Respuesta exitosa
            sendSuccess(res, 200, {
                user: {
                    id: result.user.id,
                    username: result.user.username,
                    email: result.user.email,
                    role: result.user.role,
                    isActive: result.user.is_active
                },
                tokens: {
                    accessToken,
                    refreshToken,
                    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
                    refreshExpiresIn
                }
            }, 'Login exitoso');

        } catch (error) {
            console.error('Error en login:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Logout del usuario
     */
    static async logout(req, res) {
        try {
            const userId = req.user?.id;
            
            if (userId) {
                // Invalidar refresh token en la base de datos
                await User.invalidateRefreshToken(userId);
            }

            // Limpiar cookies
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');

            sendSuccess(res, 200, {}, 'Logout exitoso');

        } catch (error) {
            console.error('Error en logout:', error);
            // Aún así limpiar cookies
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');
            sendSuccess(res, 200, {}, 'Logout exitoso');
        }
    }

    /**
     * Logout de todos los dispositivos
     */
    static async logoutAllDevices(req, res) {
        try {
            const userId = req.user?.id;
            
            if (userId) {
                // Invalidar todos los refresh tokens del usuario
                await User.invalidateAllRefreshTokens(userId);
            }

            // Limpiar cookies
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');

            sendSuccess(res, 200, {}, 'Logout de todos los dispositivos exitoso');

        } catch (error) {
            console.error('Error en logout de todos los dispositivos:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Renovar access token usando refresh token
     */
    static async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            
            if (!refreshToken) {
                return sendError(res, 400, 'Refresh token requerido');
            }

            // Verificar refresh token
            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            
            // Verificar que el token esté en la base de datos y sea válido
            const isValidToken = await User.verifyRefreshToken(decoded.userId, refreshToken);
            if (!isValidToken) {
                return sendError(res, 401, 'Refresh token inválido o expirado');
            }

            // Obtener usuario
            const user = await User.findById(decoded.userId);
            if (!user || !user.is_active) {
                return sendError(res, 401, 'Usuario no encontrado o inactivo');
            }

            // Generar nuevo access token
            const newAccessToken = this.generateAccessToken(user);

            // Actualizar cookie del access token
            res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 60 * 60 * 1000 // 1 hora
            });

            sendSuccess(res, 200, {
                accessToken: newAccessToken,
                expiresIn: process.env.JWT_EXPIRES_IN || '1h'
            }, 'Token renovado exitosamente');

        } catch (error) {
            console.error('Error renovando token:', error);
            
            if (error.name === 'JsonWebTokenError') {
                return sendError(res, 401, 'Refresh token inválido');
            }
            
            if (error.name === 'TokenExpiredError') {
                return sendError(res, 401, 'Refresh token expirado');
            }

            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Verificar si el usuario está autenticado
     */
    static async verifyAuth(req, res) {
        try {
            const user = req.user;
            
            if (!user) {
                return sendError(res, 401, 'No autenticado');
            }

            // Obtener información actualizada del usuario
            const currentUser = await User.findById(user.id);
            if (!currentUser || !currentUser.is_active) {
                return sendError(res, 401, 'Usuario no encontrado o inactivo');
            }

            sendSuccess(res, 200, {
                user: {
                    id: currentUser.id,
                    username: currentUser.username,
                    email: currentUser.email,
                    role: currentUser.role,
                    isActive: currentUser.is_active,
                    lastLogin: currentUser.last_login,
                    createdAt: currentUser.created_at
                }
            }, 'Usuario autenticado');

        } catch (error) {
            console.error('Error verificando autenticación:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Obtener información de sesión actual
     */
    static async getSessionInfo(req, res) {
        try {
            const user = req.user;
            
            if (!user) {
                return sendError(res, 401, 'No autenticado');
            }

            // Obtener información de sesión
            const sessionInfo = await User.getSessionInfo(user.id);
            
            sendSuccess(res, 200, {
                session: {
                    userId: user.id,
                    lastActivity: sessionInfo.last_activity,
                    deviceInfo: sessionInfo.device_info,
                    ipAddress: sessionInfo.ip_address,
                    userAgent: sessionInfo.user_agent
                }
            }, 'Información de sesión obtenida');

        } catch (error) {
            console.error('Error obteniendo información de sesión:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Generar access token
     */
    static generateAccessToken(user) {
        return jwt.sign(
            { 
                userId: user.id, 
                email: user.email, 
                role: user.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );
    }

    /**
     * Generar refresh token
     */
    static generateRefreshToken(user) {
        return jwt.sign(
            { 
                userId: user.id,
                tokenVersion: user.token_version || 0
            },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
        );
    }

    /**
     * Cambiar contraseña (requiere autenticación)
     */
    static async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            const userId = req.user.id;

            // Validar campos
            if (!currentPassword || !newPassword) {
                return sendValidationError(res, ['Contraseña actual y nueva contraseña son requeridas']);
            }

            // Verificar contraseña actual
            const isValidPassword = await User.verifyPassword(userId, currentPassword);
            if (!isValidPassword) {
                return sendError(res, 400, 'Contraseña actual incorrecta');
            }

            // Validar nueva contraseña
            if (newPassword.length < 8) {
                return sendValidationError(res, ['La nueva contraseña debe tener al menos 8 caracteres']);
            }

            // Cambiar contraseña
            await User.updatePassword(userId, newPassword);
            
            // Invalidar todos los refresh tokens (forzar logout de todos los dispositivos)
            await User.invalidateAllRefreshTokens(userId);

            sendSuccess(res, 200, {}, 'Contraseña cambiada exitosamente. Se ha cerrado sesión en todos los dispositivos.');

        } catch (error) {
            console.error('Error cambiando contraseña:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Solicitar recuperación de contraseña
     */
    static async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return sendValidationError(res, ['Email es requerido']);
            }

            const user = await User.findByEmail(email);
            if (!user) {
                // Por seguridad, no revelar si el email existe o no
                return sendSuccess(res, 200, {}, 'Si el email existe, recibirás un correo de recuperación');
            }

            // Generar token de reseteo
            const resetToken = this.generatePasswordResetToken();
            const resetExpiry = new Date();
            resetExpiry.setHours(resetExpiry.getHours() + 1); // Expira en 1 hora

            // Guardar token en la base de datos
            await User.savePasswordResetToken(user.id, resetToken, resetExpiry);

            // TODO: Enviar email con token de reseteo
            // await sendPasswordResetEmail(user, resetToken);

            sendSuccess(res, 200, {}, 'Si el email existe, recibirás un correo de recuperación');

        } catch (error) {
            console.error('Error solicitando reseteo de contraseña:', error);
            sendError(res, 500, 'Error interno del servidor');
        }
    }

    /**
     * Generar token de reseteo de contraseña
     */
    static generatePasswordResetToken() {
        const crypto = require('crypto');
        return crypto.randomBytes(32).toString('hex');
    }
}

module.exports = AuthController;
