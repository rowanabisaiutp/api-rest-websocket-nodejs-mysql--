const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notificationController');

/**
 * @swagger
 * /api/notifications:
 *   post:
 *     tags:
 *       - Notificaciones
 *     summary: Crear nueva notificación
 *     description: |
 *       Crea una nueva notificación para un usuario específico.
 *       Permite configurar tipo, prioridad y opciones de entrega.
 *       Requiere autenticación.
 *     operationId: createNotification
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: integer
 *                 description: ID del usuario destinatario
 *                 example: 1
 *               title:
 *                 type: string
 *                 description: Título de la notificación
 *                 example: "Nueva cita programada"
 *               message:
 *                 type: string
 *                 description: Contenido del mensaje
 *                 example: "Su cita con Dr. García ha sido confirmada para el 15/02/2024 a las 14:30"
 *               type:
 *                 type: string
 *                 enum: [appointment, reminder, system, medical]
 *                 description: |
 *                   Tipo de notificación:
 *                   - appointment: Relacionada con citas médicas
 *                   - reminder: Recordatorios generales
 *                   - system: Notificaciones del sistema
 *                   - medical: Información médica importante
 *                 example: "appointment"
 *               priority:
 *                 type: string
 *                 enum: [low, normal, high, urgent]
 *                 default: normal
 *                 description: Prioridad de la notificación
 *                 example: "normal"
 *               data:
 *                 type: object
 *                 description: Datos adicionales relacionados
 *                 example: {"appointment_id": 123, "doctor_name": "Dr. García"}
 *               send_email:
 *                 type: boolean
 *                 default: false
 *                 description: Enviar también por email
 *                 example: true
 *               send_push:
 *                 type: boolean
 *                 default: true
 *                 description: Enviar notificación push
 *                 example: true
 *               scheduled_for:
 *                 type: string
 *                 format: date-time
 *                 description: Programar para envío futuro (opcional)
 *                 example: "2024-02-15T13:30:00Z"
 *             required:
 *               - user_id
 *               - title
 *               - message
 *               - type
 *     responses:
 *       '201':
 *         description: Notificación creada exitosamente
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
 *                     notification:
 *                       $ref: '#/components/schemas/Notification'
 *             example:
 *               success: true
 *               message: "Notificación creada exitosamente"
 *               data:
 *                 notification:
 *                   id: 1
 *                   user_id: 1
 *                   title: "Nueva cita programada"
 *                   message: "Su cita con Dr. García ha sido confirmada para el 15/02/2024 a las 14:30"
 *                   type: "appointment"
 *                   priority: "normal"
 *                   is_read: false
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', NotificationController.createNotification);

/**
 * @swagger
 * /api/notifications/bulk:
 *   post:
 *     tags:
 *       - Notificaciones
 *     summary: Crear múltiples notificaciones
 *     description: |
 *       Crea múltiples notificaciones de forma masiva.
 *       Útil para envíos masivos, recordatorios grupales o notificaciones del sistema.
 *       Requiere autenticación y permisos administrativos.
 *     operationId: createBulkNotifications
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notifications:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                       description: ID del usuario destinatario
 *                       example: 1
 *                     title:
 *                       type: string
 *                       description: Título de la notificación
 *                       example: "Recordatorio de cita"
 *                     message:
 *                       type: string
 *                       description: Contenido del mensaje
 *                       example: "Recuerde su cita de mañana a las 14:30"
 *                     type:
 *                       type: string
 *                       enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *                       description: Tipo de notificación
 *                       example: "appointment_reminder"
 *                     priority:
 *                       type: string
 *                       enum: [low, normal, high, urgent]
 *                       default: normal
 *                       description: Prioridad de la notificación
 *                       example: "normal"
 *                   required:
 *                     - user_id
 *                     - title
 *                     - message
 *                     - type
 *               send_email:
 *                 type: boolean
 *                 default: false
 *                 description: Enviar también por email
 *                 example: false
 *               send_push:
 *                 type: boolean
 *                 default: true
 *                 description: Enviar notificación push
 *                 example: true
 *             required:
 *               - notifications
 *     responses:
 *       '201':
 *         description: Notificaciones masivas creadas exitosamente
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
 *                     created_count:
 *                       type: integer
 *                       description: Número de notificaciones creadas
 *                     failed_count:
 *                       type: integer
 *                       description: Número de notificaciones que fallaron
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *             example:
 *               success: true
 *               message: "Notificaciones masivas creadas exitosamente"
 *               data:
 *                 created_count: 5
 *                 failed_count: 0
 *                 notifications:
 *                   - id: 1
 *                     user_id: 1
 *                     title: "Recordatorio de cita"
 *                     message: "Recuerde su cita de mañana a las 14:30"
 *                     type: "appointment_reminder"
 *                     priority: "normal"
 *                     is_read: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/bulk', NotificationController.createBulkNotifications);

/**
 * @swagger
 * /api/notifications/{id}:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener notificación por ID
 *     description: |
 *       Obtiene los detalles completos de una notificación específica.
 *       Incluye metadatos y datos relacionados.
 *       Requiere autenticación.
 *     operationId: getNotification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *         example: 1
 *     responses:
 *       '200':
 *         description: Notificación encontrada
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
 *                     notification:
 *                       $ref: '#/components/schemas/Notification'
 *             example:
 *               success: true
 *               message: "Notificación encontrada"
 *               data:
 *                 notification:
 *                   id: 1
 *                   user_id: 1
 *                   title: "Nueva cita programada"
 *                   message: "Su cita con Dr. García ha sido confirmada para el 15/02/2024 a las 14:30"
 *                   type: "appointment"
 *                   priority: "normal"
 *                   is_read: false
 *                   data: {"appointment_id": 123, "doctor_name": "Dr. García"}
 *                   created_at: "2024-01-15T10:30:00Z"
 *                   read_at: null
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', NotificationController.getNotification);

/**
 * @swagger
 * /api/notifications/user/{user_id}:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener notificaciones de un usuario
 *     description: |
 *       Obtiene todas las notificaciones de un usuario específico.
 *       Permite filtrar por tipo, estado y fecha.
 *       Incluye paginación para grandes volúmenes.
 *       Requiere autenticación.
 *     operationId: getUserNotifications
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Filtrar por tipo de notificación
 *         example: "appointment"
 *       - name: is_read
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de lectura
 *         example: false
 *       - name: priority
 *         in: query
 *         schema:
 *           type: string
 *           enum: [low, normal, high, urgent]
 *         description: Filtrar por prioridad
 *         example: "high"
 *       - name: from_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del filtro (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - name: to_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del filtro (YYYY-MM-DD)
 *         example: "2024-12-31"
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *         example: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Número de notificaciones por página
 *         example: 20
 *     responses:
 *       '200':
 *         description: Notificaciones del usuario obtenidas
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
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         pages:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                     summary:
 *                       type: object
 *                       properties:
 *                         unread_count:
 *                           type: integer
 *                         total_count:
 *                           type: integer
 *             example:
 *               success: true
 *               message: "Notificaciones del usuario obtenidas"
 *               data:
 *                 notifications:
 *                   - id: 1
 *                     user_id: 1
 *                     title: "Nueva cita programada"
 *                     message: "Su cita con Dr. García ha sido confirmada"
 *                     type: "appointment"
 *                     priority: "normal"
 *                     is_read: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 pagination:
 *                   total: 45
 *                   page: 1
 *                   pages: 3
 *                   limit: 20
 *                 summary:
 *                   unread_count: 5
 *                   total_count: 45
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user/:user_id', NotificationController.getUserNotifications);

/**
 * @swagger
 * /api/notifications/user/{user_id}/unread:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener notificaciones no leídas de un usuario
 *     description: |
 *       Obtiene todas las notificaciones no leídas de un usuario específico.
 *       Ordenadas por prioridad y fecha de creación.
 *       Útil para mostrar alertas pendientes.
 *       Requiere autenticación.
 *     operationId: getUnreadNotifications
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: priority
 *         in: query
 *         schema:
 *           type: string
 *           enum: [low, normal, high, urgent]
 *         description: Filtrar por prioridad
 *         example: "high"
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Filtrar por tipo de notificación
 *         example: "appointment"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de notificaciones
 *         example: 20
 *     responses:
 *       '200':
 *         description: Notificaciones no leídas obtenidas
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
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *                     count:
 *                       type: integer
 *                       description: Número de notificaciones no leídas
 *                     priority_summary:
 *                       type: object
 *                       properties:
 *                         urgent:
 *                           type: integer
 *                         high:
 *                           type: integer
 *                         normal:
 *                           type: integer
 *                         low:
 *                           type: integer
 *             example:
 *               success: true
 *               message: "Notificaciones no leídas obtenidas"
 *               data:
 *                 notifications:
 *                   - id: 1
 *                     user_id: 1
 *                     title: "Recordatorio: Cita próxima"
 *                     message: "Su cita con Dr. García es en 2 horas (14:30). Por favor llegue 15 minutos antes."
 *                     type: "appointment_reminder"
 *                     priority: "high"
 *                     is_read: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 3
 *                 priority_summary:
 *                   urgent: 0
 *                   high: 1
 *                   normal: 2
 *                   low: 0
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user/:user_id/unread', NotificationController.getUnreadNotifications);

/**
 * @swagger
 * /api/notifications/user/{user_id}/recent:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener notificaciones recientes de un usuario
 *     description: |
 *       Obtiene las notificaciones más recientes de un usuario.
 *       Útil para dashboards y vistas de actividad reciente.
 *       Incluye tanto leídas como no leídas.
 *       Requiere autenticación.
 *     operationId: getRecentNotifications
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: hours
 *         in: query
 *         schema:
 *           type: integer
 *           default: 24
 *           maximum: 168
 *         description: Número de horas hacia atrás
 *         example: 24
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         description: Número máximo de notificaciones
 *         example: 10
 *     responses:
 *       '200':
 *         description: Notificaciones recientes obtenidas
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
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *                     count:
 *                       type: integer
 *                       description: Número de notificaciones recientes
 *                     time_range:
 *                       type: object
 *                       properties:
 *                         from:
 *                           type: string
 *                           format: date-time
 *                         to:
 *                           type: string
 *                           format: date-time
 *             example:
 *               success: true
 *               message: "Notificaciones recientes obtenidas"
 *               data:
 *                 notifications:
 *                   - id: 1
 *                     user_id: 1
 *                     title: "Pago procesado"
 *                     message: "Su pago de $150 ha sido procesado exitosamente"
 *                     type: "payment"
 *                     priority: "normal"
 *                     is_read: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                     read_at: "2024-01-15T10:35:00Z"
 *                 count: 1
 *                 time_range:
 *                   from: "2024-01-14T10:30:00Z"
 *                   to: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user/:user_id/recent', NotificationController.getRecentNotifications);

/**
 * @swagger
 * /api/notifications/type/{type}:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener notificaciones por tipo
 *     description: |
 *       Obtiene todas las notificaciones de un tipo específico.
 *       Útil para análisis y gestión por categorías.
 *       Requiere autenticación y permisos administrativos.
 *     operationId: getNotificationsByType
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: type
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Tipo de notificación
 *         example: "appointment"
 *       - name: user_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por usuario específico
 *         example: 1
 *       - name: is_read
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de lectura
 *         example: false
 *       - name: from_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del filtro (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 200
 *         description: Número máximo de notificaciones
 *         example: 50
 *     responses:
 *       '200':
 *         description: Notificaciones por tipo obtenidas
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
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *                     count:
 *                       type: integer
 *                       description: Número de notificaciones encontradas
 *                     type:
 *                       type: string
 *                       description: Tipo filtrado
 *             example:
 *               success: true
 *               message: "Notificaciones por tipo obtenidas"
 *               data:
 *                 notifications:
 *                   - id: 1
 *                     user_id: 1
 *                     title: "Nueva cita programada"
 *                     message: "Su cita con Dr. García ha sido confirmada"
 *                     type: "appointment"
 *                     priority: "normal"
 *                     is_read: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *                 type: "appointment"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/type/:type', NotificationController.getNotificationsByType);

/**
 * @swagger
 * /api/notifications/user/{user_id}/unread-count:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener conteo de notificaciones no leídas
 *     description: |
 *       Obtiene el número total de notificaciones no leídas de un usuario.
 *       Útil para badges y contadores en interfaces de usuario.
 *       Respuesta ligera y rápida.
 *       Requiere autenticación.
 *     operationId: getUnreadCount
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Contar solo notificaciones de un tipo específico
 *         example: "appointment"
 *       - name: priority
 *         in: query
 *         schema:
 *           type: string
 *           enum: [low, normal, high, urgent]
 *         description: Contar solo notificaciones de una prioridad específica
 *         example: "high"
 *     responses:
 *       '200':
 *         description: Conteo de notificaciones no leídas obtenido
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
 *                     unread_count:
 *                       type: integer
 *                       description: Número total de notificaciones no leídas
 *                     by_type:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *                       description: Conteo por tipo de notificación
 *                     by_priority:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *                       description: Conteo por prioridad
 *             example:
 *               success: true
 *               message: "Conteo de notificaciones no leídas obtenido"
 *               data:
 *                 unread_count: 5
 *                 by_type:
 *                   appointment: 2
 *                   payment: 1
 *                   reminder: 2
 *                 by_priority:
 *                   urgent: 0
 *                   high: 1
 *                   normal: 4
 *                   low: 0
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user/:user_id/unread-count', NotificationController.getUnreadCount);

/**
 * @swagger
 * /api/notifications/user/{user_id}/stats:
 *   get:
 *     tags:
 *       - Notificaciones
 *     summary: Obtener estadísticas de notificaciones
 *     description: |
 *       Obtiene estadísticas detalladas sobre las notificaciones de un usuario.
 *       Incluye métricas de lectura, distribución por tipo y tendencias.
 *       Útil para dashboards y análisis de comportamiento.
 *       Requiere autenticación.
 *     operationId: getNotificationStats
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: period
 *         in: query
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *           default: month
 *         description: Período de tiempo para las estadísticas
 *         example: "month"
 *       - name: from_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio personalizada (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - name: to_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin personalizada (YYYY-MM-DD)
 *         example: "2024-01-31"
 *     responses:
 *       '200':
 *         description: Estadísticas de notificaciones obtenidas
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
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_notifications:
 *                           type: integer
 *                           description: Total de notificaciones
 *                         read_notifications:
 *                           type: integer
 *                           description: Notificaciones leídas
 *                         unread_notifications:
 *                           type: integer
 *                           description: Notificaciones no leídas
 *                         read_rate:
 *                           type: number
 *                           format: float
 *                           description: Porcentaje de lectura
 *                     by_type:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *                       description: Distribución por tipo
 *                     by_priority:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *                       description: Distribución por prioridad
 *                     daily_trend:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           count:
 *                             type: integer
 *             example:
 *               success: true
 *               message: "Estadísticas de notificaciones obtenidas"
 *               data:
 *                 summary:
 *                   total_notifications: 45
 *                   read_notifications: 38
 *                   unread_notifications: 7
 *                   read_rate: 84.4
 *                 by_type:
 *                   appointment: 20
 *                   payment: 10
 *                   reminder: 8
 *                   system: 5
 *                   alert: 2
 *                 by_priority:
 *                   urgent: 1
 *                   high: 8
 *                   normal: 30
 *                   low: 6
 *                 daily_trend:
 *                   - date: "2024-01-01"
 *                     count: 3
 *                   - date: "2024-01-02"
 *                     count: 5
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user/:user_id/stats', NotificationController.getNotificationStats);

/**
 * @swagger
 * /api/notifications/{id}:
 *   put:
 *     tags:
 *       - Notificaciones
 *     summary: Actualizar notificación completa
 *     description: |
 *       Actualiza todos los campos de una notificación existente.
 *       Permite modificar título, mensaje, tipo, prioridad y configuraciones.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: updateNotification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Nuevo título de la notificación
 *                 example: "Cita reprogramada"
 *               message:
 *                 type: string
 *                 description: Nuevo contenido del mensaje
 *                 example: "Su cita ha sido reprogramada para el 20/02/2024 a las 15:00"
 *               type:
 *                 type: string
 *                 enum: [appointment, reminder, system, medical]
 *                 description: Nuevo tipo de notificación
 *                 example: "appointment"
 *               priority:
 *                 type: string
 *                 enum: [low, normal, high, urgent]
 *                 description: Nueva prioridad de la notificación
 *                 example: "high"
 *               data:
 *                 type: object
 *                 description: Nuevos datos adicionales relacionados
 *                 example: {"appointment_id": 123, "new_date": "2024-02-20", "new_time": "15:00"}
 *               is_read:
 *                 type: boolean
 *                 description: Estado de lectura
 *                 example: false
 *     responses:
 *       '200':
 *         description: Notificación actualizada exitosamente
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
 *                     notification:
 *                       $ref: '#/components/schemas/Notification'
 *             example:
 *               success: true
 *               message: "Notificación actualizada exitosamente"
 *               data:
 *                 notification:
 *                   id: 1
 *                   user_id: 1
 *                   title: "Cita reprogramada"
 *                   message: "Su cita ha sido reprogramada para el 20/02/2024 a las 15:00"
 *                   type: "appointment"
 *                   priority: "high"
 *                   is_read: false
 *                   data: {"appointment_id": 123, "new_date": "2024-02-20"}
 *                   updated_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', NotificationController.updateNotification);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     tags:
 *       - Notificaciones
 *     summary: Marcar notificación como leída
 *     description: |
 *       Marca una notificación específica como leída por el usuario.
 *       Registra la fecha y hora de lectura.
 *       Requiere autenticación.
 *     operationId: markAsRead
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *         example: 1
 *     responses:
 *       '200':
 *         description: Notificación marcada como leída exitosamente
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
 *                     notification:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         is_read:
 *                           type: boolean
 *                         read_at:
 *                           type: string
 *                           format: date-time
 *             example:
 *               success: true
 *               message: "Notificación marcada como leída"
 *               data:
 *                 notification:
 *                   id: 1
 *                   is_read: true
 *                   read_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/read', NotificationController.markAsRead);

/**
 * @swagger
 * /api/notifications/{id}/unread:
 *   patch:
 *     tags:
 *       - Notificaciones
 *     summary: Marcar notificación como no leída
 *     description: |
 *       Marca una notificación específica como no leída por el usuario.
 *       Elimina la fecha de lectura registrada.
 *       Requiere autenticación.
 *     operationId: markAsUnread
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *         example: 1
 *     responses:
 *       '200':
 *         description: Notificación marcada como no leída exitosamente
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
 *                     notification:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         is_read:
 *                           type: boolean
 *                         read_at:
 *                           type: string
 *                           nullable: true
 *             example:
 *               success: true
 *               message: "Notificación marcada como no leída"
 *               data:
 *                 notification:
 *                   id: 1
 *                   is_read: false
 *                   read_at: null
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/unread', NotificationController.markAsUnread);

/**
 * @swagger
 * /api/notifications/user/{user_id}/read-all:
 *   patch:
 *     tags:
 *       - Notificaciones
 *     summary: Marcar todas las notificaciones como leídas
 *     description: |
 *       Marca todas las notificaciones de un usuario como leídas.
 *       Permite filtrar por tipo o prioridad específica.
 *       Operación masiva útil para limpiar bandejas de entrada.
 *       Requiere autenticación.
 *     operationId: markAllAsRead
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Marcar solo notificaciones de un tipo específico
 *         example: "appointment"
 *       - name: priority
 *         in: query
 *         schema:
 *           type: string
 *           enum: [low, normal, high, urgent]
 *         description: Marcar solo notificaciones de una prioridad específica
 *         example: "high"
 *       - name: older_than
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Marcar solo notificaciones anteriores a esta fecha (YYYY-MM-DD)
 *         example: "2024-01-01"
 *     responses:
 *       '200':
 *         description: Notificaciones marcadas como leídas exitosamente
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
 *                     updated_count:
 *                       type: integer
 *                       description: Número de notificaciones marcadas como leídas
 *                     total_unread:
 *                       type: integer
 *                       description: Número total de notificaciones no leídas restantes
 *             example:
 *               success: true
 *               message: "Todas las notificaciones marcadas como leídas"
 *               data:
 *                 updated_count: 5
 *                 total_unread: 0
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/user/:user_id/read-all', NotificationController.markAllAsRead);

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     tags:
 *       - Notificaciones
 *     summary: Eliminar notificación
 *     description: |
 *       Elimina una notificación específica del sistema.
 *       Puede ser eliminación lógica o física según configuración.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: deleteNotification
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la notificación
 *         example: 1
 *       - name: permanent
 *         in: query
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Si true, eliminación permanente; si false, eliminación lógica
 *         example: false
 *     responses:
 *       '200':
 *         description: Notificación eliminada exitosamente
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
 *                     notification:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         deleted:
 *                           type: boolean
 *                         deleted_at:
 *                           type: string
 *                           format: date-time
 *             example:
 *               success: true
 *               message: "Notificación eliminada exitosamente"
 *               data:
 *                 notification:
 *                   id: 1
 *                   deleted: true
 *                   deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', NotificationController.deleteNotification);

/**
 * @swagger
 * /api/notifications/user/{user_id}/cleanup:
 *   delete:
 *     tags:
 *       - Notificaciones
 *     summary: Eliminar notificaciones antiguas
 *     description: |
 *       Elimina notificaciones antiguas de un usuario para mantener la base de datos limpia.
 *       Permite especificar criterios de antigüedad y tipo.
 *       Operación de mantenimiento útil para gestionar el volumen de datos.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: deleteOldNotifications
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: user_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *         example: 1
 *       - name: days_old
 *         in: query
 *         schema:
 *           type: integer
 *           default: 30
 *           minimum: 1
 *         description: Eliminar notificaciones más antiguas que X días
 *         example: 30
 *       - name: type
 *         in: query
 *         schema:
 *           type: string
 *           enum: [appointment_scheduled, appointment_reminder, appointment_enabled, appointment_accepted, appointment_cancelled, payment, system, reminder, alert, info]
 *         description: Eliminar solo notificaciones de un tipo específico
 *         example: "system"
 *       - name: only_read
 *         in: query
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Eliminar solo notificaciones ya leídas
 *         example: true
 *       - name: permanent
 *         in: query
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Si true, eliminación permanente; si false, eliminación lógica
 *         example: false
 *     responses:
 *       '200':
 *         description: Notificaciones antiguas eliminadas exitosamente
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
 *                     deleted_count:
 *                       type: integer
 *                       description: Número de notificaciones eliminadas
 *                     criteria:
 *                       type: object
 *                       properties:
 *                         days_old:
 *                           type: integer
 *                         type:
 *                           type: string
 *                         only_read:
 *                           type: boolean
 *                         permanent:
 *                           type: boolean
 *                     remaining_count:
 *                       type: integer
 *                       description: Número de notificaciones restantes del usuario
 *             example:
 *               success: true
 *               message: "Notificaciones antiguas eliminadas exitosamente"
 *               data:
 *                 deleted_count: 15
 *                 criteria:
 *                   days_old: 30
 *                   type: "system"
 *                   only_read: true
 *                   permanent: false
 *                 remaining_count: 8
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/user/:user_id/cleanup', NotificationController.deleteOldNotifications);

module.exports = router;

/**
 * TIPOS DE NOTIFICACIONES DEL SISTEMA DE CITAS MÉDICAS:
 * 
 * 1. appointment - "Notificaciones relacionadas con citas médicas"
 *    Se envía para cualquier evento relacionado con citas
 *    Ejemplo: "Su cita con Dr. García ha sido confirmada para el 15/02/2024 a las 14:30"
 * 
 * 2. reminder - "Recordatorios generales"  
 *    Se envía para recordatorios de citas próximas u otros eventos
 *    Ejemplo: "Su cita con Dr. García es en 2 horas (14:30). Por favor llegue 15 minutos antes."
 * 
 * 3. system - "Notificaciones del sistema"
 *    Se envía para información administrativa o del sistema
 *    Ejemplo: "El sistema estará en mantenimiento el 15/02/2024 de 2:00 AM a 4:00 AM"
 * 
 * 4. medical - "Información médica importante"
 *    Se envía para información médica relevante
 *    Ejemplo: "Resultados de laboratorio disponibles para su revisión"
 */
