const express = require('express');
const router = express.Router();
const ScheduleController = require('../controllers/scheduleController');

/**
 * @swagger
 * /api/schedules:
 *   post:
 *     tags:
 *       - Horarios
 *     summary: Crear horario individual
 *     description: |
 *       Crea un nuevo horario para un doctor específico.
 *       Requiere autenticación.
 *     operationId: createSchedule
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 1
 *               day_of_week:
 *                 type: string
 *                 enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *                 description: Día de la semana
 *                 example: "monday"
 *               start_time:
 *                 type: string
 *                 format: time
 *                 description: Hora de inicio (formato HH:MM)
 *                 example: "09:00"
 *               end_time:
 *                 type: string
 *                 format: time
 *                 description: Hora de fin (formato HH:MM)
 *                 example: "17:00"
 *               is_available:
 *                 type: boolean
 *                 description: Si el horario está disponible
 *                 default: true
 *                 example: true
 *             required:
 *               - doctor_id
 *               - day_of_week
 *               - start_time
 *               - end_time
 *     responses:
 *       '201':
 *         description: Horario creado exitosamente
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
 *                     schedule:
 *                       $ref: '#/components/schemas/Schedule'
 *             example:
 *               success: true
 *               message: "Horario creado exitosamente"
 *               data:
 *                 schedule:
 *                   id: 1
 *                   doctor_id: 1
 *                   day_of_week: "monday"
 *                   start_time: "09:00"
 *                   end_time: "17:00"
 *                   is_available: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', ScheduleController.createSchedule);

/**
 * @swagger
 * /api/schedules/bulk:
 *   post:
 *     tags:
 *       - Horarios
 *     summary: Crear múltiples horarios
 *     description: |
 *       Crea múltiples horarios para un doctor en una sola operación.
 *       Requiere autenticación.
 *     operationId: bulkCreateSchedules
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               schedules:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     doctor_id:
 *                       type: integer
 *                       description: ID del doctor
 *                       example: 1
 *                     day_of_week:
 *                       type: string
 *                       enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *                       description: Día de la semana
 *                       example: "monday"
 *                     start_time:
 *                       type: string
 *                       format: time
 *                       description: Hora de inicio (formato HH:MM)
 *                       example: "09:00"
 *                     end_time:
 *                       type: string
 *                       format: time
 *                       description: Hora de fin (formato HH:MM)
 *                       example: "17:00"
 *                     is_available:
 *                       type: boolean
 *                       description: Si el horario está disponible
 *                       default: true
 *                       example: true
 *                   required:
 *                     - doctor_id
 *                     - day_of_week
 *                     - start_time
 *                     - end_time
 *                 minItems: 1
 *                 maxItems: 7
 *                 description: Array de horarios a crear (máximo 7 días)
 *             required:
 *               - schedules
 *           example:
 *             schedules:
 *               - doctor_id: 1
 *                 day_of_week: "monday"
 *                 start_time: "09:00"
 *                 end_time: "17:00"
 *                 is_available: true
 *               - doctor_id: 1
 *                 day_of_week: "tuesday"
 *                 start_time: "09:00"
 *                 end_time: "17:00"
 *                 is_available: true
 *     responses:
 *       '201':
 *         description: Horarios creados exitosamente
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
 *                     schedules:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Schedule'
 *                     count:
 *                       type: integer
 *                       description: Número de horarios creados
 *             example:
 *               success: true
 *               message: "Horarios creados exitosamente"
 *               data:
 *                 schedules:
 *                   - id: 1
 *                     doctor_id: 1
 *                     day_of_week: "monday"
 *                     start_time: "09:00"
 *                     end_time: "17:00"
 *                     is_available: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/bulk', ScheduleController.bulkCreateSchedules);

/**
 * @swagger
 * /api/schedules/{id}:
 *   get:
 *     tags:
 *       - Horarios
 *     summary: Obtener horario por ID
 *     description: |
 *       Obtiene los detalles de un horario específico por su ID.
 *       Requiere autenticación.
 *     operationId: getSchedule
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del horario
 *         example: 1
 *     responses:
 *       '200':
 *         description: Horario encontrado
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
 *                     schedule:
 *                       $ref: '#/components/schemas/Schedule'
 *             example:
 *               success: true
 *               message: "Horario encontrado"
 *               data:
 *                 schedule:
 *                   id: 1
 *                   doctor_id: 1
 *                   day_of_week: "monday"
 *                   start_time: "09:00"
 *                   end_time: "17:00"
 *                   is_available: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', ScheduleController.getSchedule);

/**
 * @swagger
 * /api/schedules/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Horarios
 *     summary: Obtener horarios de un doctor
 *     description: |
 *       Obtiene todos los horarios de un doctor específico,
 *       ordenados por día de la semana y hora de inicio.
 *       Requiere autenticación.
 *     operationId: getDoctorSchedules
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 1
 *     responses:
 *       '200':
 *         description: Horarios del doctor obtenidos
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
 *                     schedules:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Schedule'
 *                     count:
 *                       type: integer
 *                       description: Número de horarios encontrados
 *             example:
 *               success: true
 *               message: "Horarios del doctor obtenidos"
 *               data:
 *                 schedules:
 *                   - id: 1
 *                     doctor_id: 1
 *                     day_of_week: "monday"
 *                     start_time: "09:00"
 *                     end_time: "17:00"
 *                     is_available: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     doctor_id: 1
 *                     day_of_week: "tuesday"
 *                     start_time: "09:00"
 *                     end_time: "17:00"
 *                     is_available: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 2
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id', ScheduleController.getDoctorSchedules);

/**
 * @swagger
 * /api/schedules/day/{day_of_week}/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Horarios
 *     summary: Obtener horarios por día y doctor
 *     description: |
 *       Obtiene los horarios disponibles de un doctor para un día específico.
 *       Requiere autenticación.
 *     operationId: getSchedulesByDay
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: day_of_week
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *         description: Día de la semana
 *         example: "monday"
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 1
 *     responses:
 *       '200':
 *         description: Horarios del día obtenidos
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
 *                     schedules:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Schedule'
 *                     count:
 *                       type: integer
 *                       description: Número de horarios encontrados
 *             example:
 *               success: true
 *               message: "Horarios del día obtenidos"
 *               data:
 *                 schedules:
 *                   - id: 1
 *                     doctor_id: 1
 *                     day_of_week: "monday"
 *                     start_time: "09:00"
 *                     end_time: "17:00"
 *                     is_available: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/day/:day_of_week/doctor/:doctor_id', ScheduleController.getSchedulesByDay);

/**
 * @swagger
 * /api/schedules/{id}:
 *   put:
 *     tags:
 *       - Horarios
 *     summary: Actualizar horario
 *     description: |
 *       Actualiza la información de un horario existente.
 *       Requiere autenticación.
 *     operationId: updateSchedule
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del horario
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               day_of_week:
 *                 type: string
 *                 enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *                 description: Día de la semana
 *                 example: "monday"
 *               start_time:
 *                 type: string
 *                 format: time
 *                 description: Hora de inicio (formato HH:MM)
 *                 example: "10:00"
 *               end_time:
 *                 type: string
 *                 format: time
 *                 description: Hora de fin (formato HH:MM)
 *                 example: "18:00"
 *               is_available:
 *                 type: boolean
 *                 description: Si el horario está disponible
 *                 example: true
 *     responses:
 *       '200':
 *         description: Horario actualizado exitosamente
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
 *                     schedule:
 *                       $ref: '#/components/schemas/Schedule'
 *             example:
 *               success: true
 *               message: "Horario actualizado exitosamente"
 *               data:
 *                 schedule:
 *                   id: 1
 *                   doctor_id: 1
 *                   day_of_week: "monday"
 *                   start_time: "10:00"
 *                   end_time: "18:00"
 *                   is_available: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', ScheduleController.updateSchedule);

/**
 * @swagger
 * /api/schedules/{id}:
 *   delete:
 *     tags:
 *       - Horarios
 *     summary: Eliminar horario
 *     description: |
 *       Elimina permanentemente un horario del sistema.
 *       Requiere autenticación.
 *     operationId: deleteSchedule
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del horario
 *         example: 1
 *     responses:
 *       '200':
 *         description: Horario eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Horario eliminado exitosamente"
 *               data:
 *                 id: 1
 *                 deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', ScheduleController.deleteSchedule);

module.exports = router;
