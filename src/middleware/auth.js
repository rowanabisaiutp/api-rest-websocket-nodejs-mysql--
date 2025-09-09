const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/utils');
const jwtConfig = require('../config/jwt');

/**
 * Middleware para autenticar tokens JWT
 * Soporta tokens en headers Authorization y en cookies
 */
const authenticateToken = async (req, res, next) => {
    try {
        let token = null;

        // Buscar token en el header Authorization
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        // Si no hay token en header, buscar en cookies
        if (!token) {
            token = req.cookies?.accessToken;
        }

        if (!token) {
            return sendError(res, 401, 'Token de acceso requerido');
        }

        // Verificar y decodificar token
        const decoded = jwt.verify(token, jwtConfig.accessToken.secret);
        
        // Verificar que el token tiene el ID del usuario
        if (!decoded.id) {
            return sendError(res, 401, 'Token inválido: ID de usuario no encontrado');
        }
        
        const userId = decoded.id;
        
        // Verificar que el usuario existe y está activo
        const user = await User.findById(userId);
        if (!user || !user.is_active) {
            return sendError(res, 401, 'Usuario no encontrado o inactivo');
        }

        // Agregar información del usuario al request
        req.user = {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
            isActive: user.is_active
        };

        // Actualizar última actividad
        await User.updateLastActivity(user.id);

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return sendError(res, 401, 'Token inválido');
        }
        
        if (error.name === 'TokenExpiredError') {
            return sendError(res, 401, 'Token expirado');
        }

        console.error('Error en autenticación:', error);
        return sendError(res, 500, 'Error interno del servidor');
    }
};

/**
 * Middleware para verificar roles específicos
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return sendError(res, 401, 'No autenticado');
        }

        if (!roles.includes(req.user.role)) {
            return sendError(res, 403, 'Acceso denegado. Rol insuficiente');
        }

        next();
    };
};

/**
 * Middleware para verificar si es el propietario o admin
 */
const requireOwnershipOrAdmin = (resourceIdParam = 'id') => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return sendError(res, 401, 'No autenticado');
            }

            const resourceId = req.params[resourceIdParam];
            
            // Los admins pueden acceder a todo
            if (req.user.role === 'admin') {
                return next();
            }

            // Los usuarios solo pueden acceder a sus propios recursos
            if (req.user.id.toString() === resourceId) {
                return next();
            }

            return sendError(res, 403, 'Acceso denegado. Solo puedes acceder a tus propios recursos');
        } catch (error) {
            console.error('Error verificando propiedad:', error);
            return sendError(res, 500, 'Error interno del servidor');
        }
    };
};

/**
 * Middleware para verificar si es el propietario o admin (alias para compatibilidad)
 */
const authorizeUserOrAdmin = (resourceIdParam = 'id') => {
    return requireOwnershipOrAdmin(resourceIdParam);
};

/**
 * Middleware para verificar si el usuario está activo
 */
const requireActiveUser = async (req, res, next) => {
    try {
        if (!req.user) {
            return sendError(res, 401, 'No autenticado');
        }

        // Verificar que el usuario esté activo
        const user = await User.findById(req.user.id);
        if (!user || !user.is_active) {
            return sendError(res, 401, 'Usuario inactivo');
        }

        next();
    } catch (error) {
        console.error('Error verificando usuario activo:', error);
        return sendError(res, 500, 'Error interno del servidor');
    }
};

/**
 * Middleware opcional de autenticación
 * No falla si no hay token, pero agrega usuario si existe
 */
const optionalAuth = async (req, res, next) => {
    try {
        let token = null;

        // Buscar token en el header Authorization
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        // Si no hay token en header, buscar en cookies
        if (!token) {
            token = req.cookies?.accessToken;
        }

        if (token) {
            try {
                // Verificar y decodificar token
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                
                // Verificar que el usuario existe y está activo
                const user = await User.findById(decoded.userId);
                if (user && user.is_active) {
                    req.user = {
                        id: user.id,
                        email: user.email,
                        username: user.username,
                        role: user.role,
                        isActive: user.is_active
                    };

                    // Actualizar última actividad
                    await User.updateLastActivity(user.id);
                }
            } catch (tokenError) {
                // Si hay error con el token, simplemente continuar sin usuario
                console.log('Token inválido en autenticación opcional:', tokenError.message);
            }
        }

        next();
    } catch (error) {
        console.error('Error en autenticación opcional:', error);
        // En autenticación opcional, no fallamos por errores
        next();
    }
};

/**
 * Middleware para verificar refresh token
 */
const verifyRefreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        
        if (!refreshToken) {
            return sendError(res, 400, 'Refresh token requerido');
        }

        // Verificar refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        
        // Verificar que el token esté en la base de datos
        const isValidToken = await User.verifyRefreshToken(decoded.userId, refreshToken);
        if (!isValidToken) {
            return sendError(res, 401, 'Refresh token inválido o expirado');
        }

        // Obtener usuario
        const user = await User.findById(decoded.userId);
        if (!user || !user.is_active) {
            return sendError(res, 401, 'Usuario no encontrado o inactivo');
        }

        // Agregar usuario al request para uso posterior
        req.refreshUser = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return sendError(res, 401, 'Refresh token inválido');
        }
        
        if (error.name === 'TokenExpiredError') {
            return sendError(res, 401, 'Refresh token expirado');
        }

        console.error('Error verificando refresh token:', error);
        return sendError(res, 500, 'Error interno del servidor');
    }
};

module.exports = {
    authenticateToken,
    requireRole,
    authorizeRole: requireRole, // Alias para mantener compatibilidad
    requireOwnershipOrAdmin,
    authorizeUserOrAdmin, // Alias para compatibilidad
    requireActiveUser,
    optionalAuth,
    verifyRefreshToken
};
