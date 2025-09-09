const jwt = require('jsonwebtoken');

// Configuración JWT
const JWT_CONFIG = {
    secret: process.env.JWT_SECRET || 'fallback_secret',
    accessExpiry: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiry: '7d'
};

// Generar token JWT
const generateToken = (payload, expiresIn = JWT_CONFIG.accessExpiry) => 
    jwt.sign(payload, JWT_CONFIG.secret, { expiresIn });

// Generar token de acceso
const generateAccessToken = (user) => generateToken({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role
});

// Generar token de refresco
const generateRefreshToken = (user) => generateToken(
    { id: user.id, type: 'refresh' },
    JWT_CONFIG.refreshExpiry
);

// Verificar token
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_CONFIG.secret);
    } catch (error) {
        throw error;
    }
};

// Decodificar token sin verificar
const decodeToken = (token) => jwt.decode(token);

// Obtener tiempo de expiración del token
const getTokenExpiration = (token) => {
    const decoded = decodeToken(token);
    return decoded?.exp ? new Date(decoded.exp * 1000) : null;
};

// Verificar si el token está próximo a expirar
const isTokenExpiringSoon = (token, thresholdMinutes = 30) => {
    const expiration = getTokenExpiration(token);
    if (!expiration) return false;
    
    const thresholdMs = thresholdMinutes * 60 * 1000;
    return (expiration.getTime() - Date.now()) < thresholdMs;
};

module.exports = {
    generateToken, generateAccessToken, generateRefreshToken,
    verifyToken, decodeToken, getTokenExpiration, isTokenExpiringSoon
};
