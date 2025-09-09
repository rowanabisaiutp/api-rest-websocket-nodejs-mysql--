/**
 * Configuración para JWT (JSON Web Tokens)
 * Incluye configuración para access tokens y refresh tokens
 */

module.exports = {
    // Configuración para Access Token
    accessToken: {
        secret: process.env.JWT_SECRET || 'your-super-secret-access-token-key-change-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h', // 1 hora por defecto
        algorithm: 'HS256'
    },

    // Configuración para Refresh Token
    refreshToken: {
        secret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-token-key-change-in-production',
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d', // 7 días por defecto
        algorithm: 'HS256',
        // Opciones para "recordarme"
        rememberMe: {
            expiresIn: '30d', // 30 días si el usuario marca "recordarme"
            cookieMaxAge: 30 * 24 * 60 * 60 * 1000 // 30 días en milisegundos
        }
    },

    // Configuración de cookies
    cookies: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // Solo HTTPS en producción
        sameSite: 'strict',
        domain: process.env.COOKIE_DOMAIN || undefined,
        path: '/'
    },

    // Configuración de seguridad
    security: {
        // Versión del token para invalidar todos los tokens al cambiar contraseña
        tokenVersion: true,
        // Rotación de refresh tokens
        refreshTokenRotation: true,
        // Número máximo de dispositivos activos por usuario
        maxActiveDevices: 5
    },

    // Configuración de rate limiting para endpoints de autenticación
    rateLimit: {
        login: {
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: 5 // máximo 5 intentos de login por ventana
        },
        refresh: {
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: 10 // máximo 10 renovaciones por ventana
        },
        passwordReset: {
            windowMs: 60 * 60 * 1000, // 1 hora
            max: 3 // máximo 3 solicitudes por hora
        }
    }
};
