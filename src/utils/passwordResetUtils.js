const crypto = require('crypto');
const { query } = require('../config/database');

// Constantes
const TOKEN_EXPIRY = 15 * 60 * 1000; // 15 minutos

// Generar token único para recuperación
const generateResetToken = () => crypto.randomBytes(32).toString('hex');

// Generar hash del token para almacenar en DB
const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Crear registro de solicitud de recuperación
const createPasswordResetRequest = async (email, hashedToken) => {
    try {
        const user = await query('SELECT id FROM users WHERE email = ?', [email]);
        if (user.length === 0) throw new Error('Usuario no encontrado');

        const userId = user[0].id;
        const expiresAt = new Date(Date.now() + TOKEN_EXPIRY);

        // Eliminar solicitudes anteriores y crear nueva
        await query('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);
        
        const result = await query(`
            INSERT INTO password_reset_tokens (user_id, token_hash, expires_at, created_at) 
            VALUES (?, ?, ?, NOW())
        `, [userId, hashedToken, expiresAt]);
        
        return result.insertId;
    } catch (error) {
        throw new Error(`Error creando solicitud de recuperación: ${error.message}`);
    }
};

// Verificar token de recuperación
const verifyResetToken = async (token) => {
    try {
        const hashedToken = hashResetToken(token);
        const tokens = await query(`
            SELECT prt.*, u.email, u.username 
            FROM password_reset_tokens prt
            JOIN users u ON prt.user_id = u.id
            WHERE prt.token_hash = ? AND prt.expires_at > NOW() AND prt.used = 0
        `, [hashedToken]);
        
        return tokens[0] || null;
    } catch (error) {
        throw new Error(`Error verificando token: ${error.message}`);
    }
};

// Marcar token como usado
const markTokenAsUsed = async (tokenId) => {
    try {
        await query('UPDATE password_reset_tokens SET used = 1 WHERE id = ?', [tokenId]);
        return true;
    } catch (error) {
        throw new Error(`Error marcando token como usado: ${error.message}`);
    }
};

// Limpiar tokens expirados
const cleanupExpiredTokens = async () => {
    try {
        await query('DELETE FROM password_reset_tokens WHERE expires_at < NOW()');
        return true;
    } catch (error) {
        console.error('Error limpiando tokens expirados:', error.message);
        return false;
    }
};

module.exports = {
    generateResetToken,
    hashResetToken,
    createPasswordResetRequest,
    verifyResetToken,
    markTokenAsUsed,
    cleanupExpiredTokens
};
