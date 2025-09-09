const { createError, handleDatabaseError, handleJWTError } = require('../utils/errorHandler');

// Middleware de manejo de errores
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    let errorResponse;

    // Manejar errores específicos
    if (err.code && err.code.startsWith('ER_')) {
        errorResponse = handleDatabaseError(err);
    } else if (err.name && err.name.includes('Token')) {
        errorResponse = handleJWTError(err);
    } else if (err.code === 'ECONNREFUSED') {
        errorResponse = createError('INTERNAL_ERROR', 'Error de conexión a la base de datos');
    } else {
        // Error por defecto
        errorResponse = createError('INTERNAL_ERROR', err.message || 'Error interno del servidor');
    }

    // Respuesta de error
    res.status(errorResponse.status).json({
        success: false,
        message: errorResponse.message,
        code: errorResponse.code,
        timestamp: errorResponse.timestamp,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = errorHandler;
