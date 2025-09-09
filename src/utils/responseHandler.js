// Utilidades para manejar respuestas estandarizadas

// Respuesta base
const createResponse = (res, success, message, statusCode, data = null, errors = null) => {
    const response = {
        success,
        message,
        timestamp: new Date().toISOString()
    };
    
    if (data) response.data = data;
    if (errors) response.errors = errors;
    
    return res.status(statusCode).json(response);
};

// Respuestas exitosas
const successResponse = (res, data = null, message = 'Operación exitosa', statusCode = 200) => 
    createResponse(res, true, message, statusCode, data);

const createdResponse = (res, data, message = 'Recurso creado exitosamente') => 
    successResponse(res, data, message, 201);

// Respuestas de error
const errorResponse = (res, message = 'Error en la operación', statusCode = 400, errors = null) => 
    createResponse(res, false, message, statusCode, null, errors);

const notFoundResponse = (res, message = 'Recurso no encontrado') => 
    errorResponse(res, message, 404);

const validationResponse = (res, errors, message = 'Error de validación') => 
    errorResponse(res, message, 400, errors);

const serverErrorResponse = (res, message = 'Error interno del servidor') => 
    errorResponse(res, message, 500);

module.exports = {
    successResponse, errorResponse, createdResponse, notFoundResponse,
    validationResponse, serverErrorResponse
};
