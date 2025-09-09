const express = require('express');
const router = express.Router();
const { SystemLog, AuthLog, ErrorLog } = require('../models/SystemLog');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @swagger
 * /api/logs/system:
 *   get:
 *     tags:
 *       - Logs del Sistema
 *     summary: Obtener logs del sistema
 *     description: |
 *       Obtiene los logs de actividad del sistema con filtros opcionales.
 *       Solo disponible para administradores.
 *       Útil para auditoría, debugging y monitoreo.
 *     operationId: getSystemLogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de usuario específico
 *         example: 1
 *       - name: action
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por acción específica
 *         example: "CREATE"
 *       - name: entity_type
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por tipo de entidad
 *         example: "appointments"
 *       - name: level
 *         in: query
 *         schema:
 *           type: string
 *           enum: [INFO, WARNING, ERROR, CRITICAL]
 *         description: Filtrar por nivel de severidad
 *         example: "ERROR"
 *       - name: start_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio del filtro
 *         example: "2024-01-01T00:00:00Z"
 *       - name: end_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin del filtro
 *         example: "2024-01-31T23:59:59Z"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 100
 *           maximum: 1000
 *         description: Número máximo de logs a obtener
 *         example: 50
 *       - name: offset
 *         in: query
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Número de logs a omitir (paginación)
 *         example: 0
 *     responses:
 *       '200':
 *         description: Logs del sistema obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 data:
 *                   type: object
 *                   properties:
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           user_id:
 *                             type: integer
 *                           username:
 *                             type: string
 *                           email:
 *                             type: string
 *                           action:
 *                             type: string
 *                           entity_type:
 *                             type: string
 *                           entity_id:
 *                             type: integer
 *                           method:
 *                             type: string
 *                           endpoint:
 *                             type: string
 *                           ip_address:
 *                             type: string
 *                           status_code:
 *                             type: integer
 *                           response_time:
 *                             type: integer
 *                           level:
 *                             type: string
 *                           device_info:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                     count:
 *                       type: integer
 *                       description: Número total de logs devueltos
 *             example:
 *               success: true
 *               message: "Logs del sistema obtenidos exitosamente"
 *               timestamp: "2024-01-15T10:30:00Z"
 *               data:
 *                 logs:
 *                   - id: 1
 *                     user_id: 1
 *                     username: "dr_garcia"
 *                     email: "doctor@hospital.com"
 *                     action: "CREATE"
 *                     entity_type: "appointments"
 *                     entity_id: 123
 *                     method: "POST"
 *                     endpoint: "/api/appointments"
 *                     ip_address: "192.168.1.100"
 *                     status_code: 201
 *                     response_time: 150
 *                     level: "INFO"
 *                     device_info: "Chrome on Windows"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/system', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const {
            user_id,
            action,
            entity_type,
            level,
            start_date,
            end_date,
            limit = 100,
            offset = 0
        } = req.query;

        const logs = await SystemLog.findAll({
            user_id: user_id ? parseInt(user_id) : null,
            action,
            entity_type,
            level,
            start_date,
            end_date,
            limit: Math.min(parseInt(limit), 1000),
            offset: parseInt(offset)
        });

        return successResponse(res, {
            logs,
            count: logs.length
        }, 'Logs del sistema obtenidos exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al obtener logs del sistema', 500, error.message);
    }
});

/**
 * @swagger
 * /api/logs/auth:
 *   get:
 *     tags:
 *       - Logs del Sistema
 *     summary: Obtener logs de autenticación
 *     description: |
 *       Obtiene los logs de eventos de autenticación y seguridad.
 *       Solo disponible para administradores.
 *       Útil para detectar intentos de intrusión y análisis de seguridad.
 *     operationId: getAuthLogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de usuario específico
 *       - name: action
 *         in: query
 *         schema:
 *           type: string
 *           enum: [LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT, TOKEN_REFRESH, PASSWORD_RESET_REQUEST, PASSWORD_RESET_SUCCESS, PASSWORD_CHANGE, ACCOUNT_LOCKED, ACCOUNT_UNLOCKED]
 *         description: Filtrar por tipo de acción de autenticación
 *         example: "LOGIN_FAILED"
 *       - name: ip_address
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por dirección IP específica
 *         example: "192.168.1.100"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 100
 *           maximum: 500
 *         description: Número máximo de logs a obtener
 *       - name: offset
 *         in: query
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Número de logs a omitir (paginación)
 *     responses:
 *       '200':
 *         description: Logs de autenticación obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 data:
 *                   type: object
 *                   properties:
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           user_id:
 *                             type: integer
 *                           email:
 *                             type: string
 *                           username:
 *                             type: string
 *                           action:
 *                             type: string
 *                           ip_address:
 *                             type: string
 *                           device_info:
 *                             type: string
 *                           failure_reason:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/auth', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const {
            user_id,
            action,
            ip_address,
            limit = 100,
            offset = 0
        } = req.query;

        // Esta función necesitaría ser implementada en el modelo AuthLog
        const logs = await AuthLog.findAll({
            user_id: user_id ? parseInt(user_id) : null,
            action,
            ip_address,
            limit: Math.min(parseInt(limit), 500),
            offset: parseInt(offset)
        });

        return successResponse(res, {
            logs,
            count: logs.length
        }, 'Logs de autenticación obtenidos exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al obtener logs de autenticación', 500, error.message);
    }
});

/**
 * @swagger
 * /api/logs/errors:
 *   get:
 *     tags:
 *       - Logs del Sistema
 *     summary: Obtener logs de errores críticos
 *     description: |
 *       Obtiene los logs de errores críticos del sistema.
 *       Solo disponible para administradores.
 *       Útil para detectar y resolver problemas del sistema.
 *     operationId: getErrorLogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: severity
 *         in: query
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, CRITICAL]
 *         description: Filtrar por severidad del error
 *         example: "CRITICAL"
 *       - name: resolved
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por errores resueltos o no resueltos
 *         example: false
 *       - name: error_type
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por tipo de error
 *         example: "DatabaseError"
 *     responses:
 *       '200':
 *         description: Logs de errores obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 data:
 *                   type: object
 *                   properties:
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           error_id:
 *                             type: string
 *                           endpoint:
 *                             type: string
 *                           method:
 *                             type: string
 *                           error_type:
 *                             type: string
 *                           error_message:
 *                             type: string
 *                           severity:
 *                             type: string
 *                           resolved:
 *                             type: boolean
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/errors', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { severity, resolved, error_type } = req.query;

        const errors = await ErrorLog.getUnresolved(severity);

        return successResponse(res, {
            errors,
            count: errors.length
        }, 'Logs de errores obtenidos exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al obtener logs de errores', 500, error.message);
    }
});

/**
 * @swagger
 * /api/logs/stats:
 *   get:
 *     tags:
 *       - Logs del Sistema
 *     summary: Obtener estadísticas de logs
 *     description: |
 *       Obtiene estadísticas resumidas de la actividad del sistema.
 *       Solo disponible para administradores.
 *       Útil para dashboards y monitoreo general.
 *     operationId: getLogStats
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: days
 *         in: query
 *         schema:
 *           type: integer
 *           default: 7
 *           maximum: 90
 *         description: Número de días hacia atrás para las estadísticas
 *         example: 7
 *     responses:
 *       '200':
 *         description: Estadísticas de logs obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 data:
 *                   type: object
 *                   properties:
 *                     daily_stats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           level:
 *                             type: string
 *                           count:
 *                             type: integer
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/stats', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { days = 7 } = req.query;
        
        const stats = await SystemLog.getStats(Math.min(parseInt(days), 90));

        return successResponse(res, {
            daily_stats: stats
        }, 'Estadísticas de logs obtenidas exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al obtener estadísticas de logs', 500, error.message);
    }
});

/**
 * @swagger
 * /api/logs/errors/{error_id}/resolve:
 *   patch:
 *     tags:
 *       - Logs del Sistema
 *     summary: Marcar error como resuelto
 *     description: |
 *       Marca un error crítico como resuelto.
 *       Solo disponible para administradores.
 *       Útil para tracking de resolución de problemas.
 *     operationId: resolveError
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: error_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID del error a marcar como resuelto
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       '200':
 *         description: Error marcado como resuelto exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.patch('/errors/:error_id/resolve', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { error_id } = req.params;
        const resolved_by = req.user.id;

        const success = await ErrorLog.markAsResolved(error_id, resolved_by);

        if (!success) {
            return errorResponse(res, 'Error no encontrado', 404);
        }

        return successResponse(res, null, 'Error marcado como resuelto exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al marcar error como resuelto', 500, error.message);
    }
});

/**
 * @swagger
 * /api/logs/cleanup:
 *   delete:
 *     tags:
 *       - Logs del Sistema
 *     summary: Limpiar logs antiguos
 *     description: |
 *       Elimina logs antiguos del sistema para liberar espacio.
 *       Solo elimina logs de nivel INFO y WARNING.
 *       Solo disponible para administradores.
 *     operationId: cleanupLogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: days
 *         in: query
 *         schema:
 *           type: integer
 *           default: 90
 *           minimum: 30
 *         description: Eliminar logs más antiguos que X días
 *         example: 90
 *     responses:
 *       '200':
 *         description: Limpieza de logs completada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted_count:
 *                       type: integer
 *                       description: Número de logs eliminados
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.delete('/cleanup', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { days = 90 } = req.query;
        
        const deletedCount = await SystemLog.cleanup(Math.max(parseInt(days), 30));

        return successResponse(res, {
            deleted_count: deletedCount
        }, 'Limpieza de logs completada exitosamente');
    } catch (error) {
        return errorResponse(res, 'Error al limpiar logs', 500, error.message);
    }
});

module.exports = router;
