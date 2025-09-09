// Utilidad centralizada para manejo de errores
const { errorResponse, serverErrorResponse } = require('./responseHandler');

// Manejador de errores común
const handleError = (res, error, defaultMessage = 'Error interno del servidor', statusCode = 500) => {
    console.error(`❌ ${defaultMessage}:`, error.message);
    
    // Si es un error de validación, usar status 400
    if (error.name === 'ValidationError' || error.message.includes('validación')) {
        return errorResponse(res, error.message, 400);
    }
    
    // Si es un error de autenticación, usar status 401
    if (error.name === 'UnauthorizedError' || error.message.includes('acceso')) {
        return errorResponse(res, error.message, 401);
    }
    
    // Si es un error de permisos, usar status 403
    if (error.message.includes('permisos') || error.message.includes('denegado')) {
        return errorResponse(res, error.message, 403);
    }
    
    // Si es un error de recurso no encontrado, usar status 404
    if (error.message.includes('no encontrado') || error.message.includes('no existe')) {
        return errorResponse(res, error.message, 404);
    }
    
    // Para otros errores, usar el status code por defecto
    return statusCode === 500 ? 
        serverErrorResponse(res, defaultMessage) : 
        errorResponse(res, defaultMessage, statusCode);
};

// Manejador de errores de base de datos
const handleDatabaseError = (res, error, operation = 'operación') => {
    if (error.code === 'ER_DUP_ENTRY') {
        return errorResponse(res, 'El registro ya existe', 400);
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        return errorResponse(res, 'Referencia inválida', 400);
    }
    return handleError(res, error, `Error en ${operation}`);
};

// Manejador de errores de validación
const handleValidationError = (res, error) => {
    return errorResponse(res, error.message, 400);
};

module.exports = {
    handleError,
    handleDatabaseError,
    handleValidationError
};
