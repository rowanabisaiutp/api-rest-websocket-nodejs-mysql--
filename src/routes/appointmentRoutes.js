const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/appointmentController');

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     tags:
 *       - Citas Médicas
 *     summary: Crear nueva cita médica
 *     description: |
 *       Crea una nueva cita médica entre un paciente y un doctor.
 *       Valida disponibilidad del doctor y horarios disponibles.
 *       Requiere autenticación.
 *     operationId: createAppointment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patient_id:
 *                 type: integer
 *                 description: ID del paciente
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 2
 *               appointment_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de la cita (YYYY-MM-DD)
 *                 example: "2024-02-15"
 *               appointment_time:
 *                 type: string
 *                 format: time
 *                 description: Hora de la cita (HH:MM)
 *                 example: "14:30"
 *               duration:
 *                 type: integer
 *                 description: Duración de la cita en minutos
 *                 default: 30
 *                 example: 30
 *               notes:
 *                 type: string
 *                 description: Notas adicionales para la cita
 *                 example: "Consulta de rutina"
 *               symptoms:
 *                 type: string
 *                 description: Síntomas del paciente
 *                 example: "Dolor de cabeza frecuente"
 *               reason:
 *                 type: string
 *                 description: Razón de la consulta
 *                 example: "Consulta de rutina"
 *             required:
 *               - patient_id
 *               - doctor_id
 *               - appointment_date
 *               - appointment_time
 *     responses:
 *       '201':
 *         description: Cita creada exitosamente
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
 *                     appointment:
 *                       $ref: '#/components/schemas/Appointment'
 *             example:
 *               success: true
 *               message: "Cita creada exitosamente"
 *               data:
 *                 appointment:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_date: "2024-02-15"
 *                   appointment_time: "14:30"
 *                   duration: 30
 *                   status: "scheduled"
 *                   notes: "Consulta de rutina"
 *                   symptoms: "Dolor de cabeza frecuente"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '409':
 *         description: Conflicto - Horario no disponible
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El doctor no está disponible en el horario solicitado"
 *               error: "TIME_NOT_AVAILABLE"
 */
router.post('/', AppointmentController.createAppointment);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener cita por ID
 *     description: |
 *       Obtiene los detalles completos de una cita médica específica.
 *       Incluye información del paciente y doctor.
 *       Requiere autenticación.
 *     operationId: getAppointment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la cita
 *         example: 1
 *     responses:
 *       '200':
 *         description: Cita encontrada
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
 *                     appointment:
 *                       $ref: '#/components/schemas/Appointment'
 *             example:
 *               success: true
 *               message: "Cita encontrada"
 *               data:
 *                 appointment:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   patient_name: "Juan Pérez"
 *                   doctor_name: "Dr. María García"
 *                   appointment_date: "2024-02-15"
 *                   appointment_time: "14:30"
 *                   duration: 30
 *                   status: "scheduled"
 *                   notes: "Consulta de rutina"
 *                   symptoms: "Dolor de cabeza frecuente"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', AppointmentController.getAppointment);

/**
 * @swagger
 * /api/appointments/patient/{patient_id}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener citas de un paciente
 *     description: |
 *       Obtiene todas las citas médicas de un paciente específico,
 *       ordenadas por fecha de cita (más recientes primero).
 *       Permite filtrar por estado y fechas.
 *       Requiere autenticación.
 *     operationId: getPatientAppointments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: patient_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del paciente
 *         example: 1
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, completed, cancelled, no_show]
 *         description: Filtrar por estado de la cita
 *         example: "scheduled"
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
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Número máximo de citas a obtener
 *         example: 10
 *     responses:
 *       '200':
 *         description: Citas del paciente obtenidas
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
 *                     appointments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Appointment'
 *                     count:
 *                       type: integer
 *                       description: Número de citas encontradas
 *             example:
 *               success: true
 *               message: "Citas del paciente obtenidas"
 *               data:
 *                 appointments:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     doctor_name: "Dr. María García"
 *                     appointment_date: "2024-02-15"
 *                     appointment_time: "14:30"
 *                     duration: 30
 *                     status: "scheduled"
 *                     notes: "Consulta de rutina"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id', AppointmentController.getPatientAppointments);

/**
 * @swagger
 * /api/appointments/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener citas de un doctor
 *     description: |
 *       Obtiene todas las citas médicas de un doctor específico,
 *       ordenadas por fecha de cita (más próximas primero).
 *       Permite filtrar por estado y fechas.
 *       Requiere autenticación.
 *     operationId: getDoctorAppointments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 2
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, completed, cancelled, no_show]
 *         description: Filtrar por estado de la cita
 *         example: "scheduled"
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
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Número máximo de citas a obtener
 *         example: 10
 *     responses:
 *       '200':
 *         description: Citas del doctor obtenidas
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
 *                     appointments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Appointment'
 *                     count:
 *                       type: integer
 *                       description: Número de citas encontradas
 *             example:
 *               success: true
 *               message: "Citas del doctor obtenidas"
 *               data:
 *                 appointments:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     patient_name: "Juan Pérez"
 *                     appointment_date: "2024-02-15"
 *                     appointment_time: "14:30"
 *                     duration: 30
 *                     status: "scheduled"
 *                     notes: "Consulta de rutina"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id', AppointmentController.getDoctorAppointments);

/**
 * @swagger
 * /api/appointments/upcoming/{doctor_id}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener citas próximas de un doctor
 *     description: |
 *       Obtiene las citas próximas de un doctor para los próximos días.
 *       Útil para dashboards y vista de agenda del doctor.
 *       Requiere autenticación.
 *     operationId: getUpcomingAppointments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 2
 *       - name: days
 *         in: query
 *         schema:
 *           type: integer
 *           default: 7
 *           maximum: 30
 *         description: Número de días próximos a consultar
 *         example: 7
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Número máximo de citas a obtener
 *         example: 10
 *     responses:
 *       '200':
 *         description: Citas próximas obtenidas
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
 *                     appointments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Appointment'
 *                     count:
 *                       type: integer
 *                       description: Número de citas próximas
 *             example:
 *               success: true
 *               message: "Citas próximas obtenidas"
 *               data:
 *                 appointments:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     patient_name: "Juan Pérez"
 *                     appointment_date: "2024-02-15"
 *                     appointment_time: "14:30"
 *                     duration: 30
 *                     status: "scheduled"
 *                     notes: "Consulta de rutina"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/upcoming/:doctor_id', AppointmentController.getUpcomingAppointments);

/**
 * @swagger
 * /api/appointments/range/{doctor_id}/{start_date}/{end_date}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener citas por rango de fechas
 *     description: |
 *       Obtiene todas las citas de un doctor en un rango específico de fechas.
 *       Útil para generar reportes y planificación de horarios.
 *       Requiere autenticación.
 *     operationId: getAppointmentsByDateRange
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 2
 *       - name: start_date
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del rango (YYYY-MM-DD)
 *         example: "2024-02-01"
 *       - name: end_date
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del rango (YYYY-MM-DD)
 *         example: "2024-02-29"
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, completed, cancelled, no_show]
 *         description: Filtrar por estado de la cita
 *         example: "scheduled"
 *     responses:
 *       '200':
 *         description: Citas en el rango obtenidas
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
 *                     appointments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Appointment'
 *                     count:
 *                       type: integer
 *                       description: Número de citas en el rango
 *             example:
 *               success: true
 *               message: "Citas en el rango obtenidas"
 *               data:
 *                 appointments:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     patient_name: "Juan Pérez"
 *                     appointment_date: "2024-02-15"
 *                     appointment_time: "14:30"
 *                     duration: 30
 *                     status: "scheduled"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/range/:doctor_id/:start_date/:end_date', AppointmentController.getAppointmentsByDateRange);

/**
 * @swagger
 * /api/appointments/status/{status}:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener citas por estado
 *     description: |
 *       Obtiene todas las citas con un estado específico.
 *       Útil para gestión y seguimiento de citas.
 *       Requiere autenticación.
 *     operationId: getAppointmentsByStatus
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: status
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, completed, cancelled, no_show]
 *         description: Estado de las citas a obtener
 *         example: "scheduled"
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por doctor específico
 *         example: 2
 *       - name: patient_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por paciente específico
 *         example: 1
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
 *         description: Número máximo de citas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Citas por estado obtenidas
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
 *                     appointments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Appointment'
 *                     count:
 *                       type: integer
 *                       description: Número de citas encontradas
 *             example:
 *               success: true
 *               message: "Citas por estado obtenidas"
 *               data:
 *                 appointments:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     patient_name: "Juan Pérez"
 *                     doctor_name: "Dr. María García"
 *                     appointment_date: "2024-02-15"
 *                     appointment_time: "14:30"
 *                     duration: 30
 *                     status: "scheduled"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/status/:status', AppointmentController.getAppointmentsByStatus);

/**
 * @swagger
 * /api/appointments/check/availability:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Verificar disponibilidad de horarios
 *     description: |
 *       Verifica la disponibilidad de un doctor en una fecha y hora específica.
 *       También puede mostrar horarios disponibles para una fecha completa.
 *       Útil para el proceso de agendamiento de citas.
 *     operationId: checkAvailability
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 2
 *       - name: date
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha a verificar (YYYY-MM-DD)
 *         example: "2024-02-15"
 *       - name: time
 *         in: query
 *         schema:
 *           type: string
 *           format: time
 *         description: Hora específica a verificar (HH:MM) - opcional
 *         example: "14:30"
 *       - name: duration
 *         in: query
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Duración de la cita en minutos
 *         example: 30
 *     responses:
 *       '200':
 *         description: Información de disponibilidad obtenida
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
 *                     available:
 *                       type: boolean
 *                       description: Si el horario está disponible
 *                     doctor:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         name:
 *                           type: string
 *                         specialty:
 *                           type: string
 *                     available_slots:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           time:
 *                             type: string
 *                             format: time
 *                           available:
 *                             type: boolean
 *             example:
 *               success: true
 *               message: "Disponibilidad verificada"
 *               data:
 *                 available: true
 *                 doctor:
 *                   id: 2
 *                   name: "Dr. María García"
 *                   specialty: "Cardiología"
 *                 available_slots:
 *                   - time: "09:00"
 *                     available: true
 *                   - time: "14:30"
 *                     available: true
 *                   - time: "16:00"
 *                     available: false
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/check/availability', AppointmentController.checkAvailability);

/**
 * @swagger
 * /api/appointments/stats/summary:
 *   get:
 *     tags:
 *       - Citas Médicas
 *     summary: Obtener estadísticas de citas
 *     description: |
 *       Obtiene estadísticas detalladas sobre las citas médicas del sistema.
 *       Incluye conteos por estado, tendencias y métricas de rendimiento.
 *       Requiere autenticación.
 *     operationId: getAppointmentStats
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar estadísticas por doctor específico
 *         example: 2
 *       - name: patient_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar estadísticas por paciente específico
 *         example: 1
 *       - name: period
 *         in: query
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *           default: month
 *         description: Período de tiempo para las estadísticas
 *         example: "month"
 *     responses:
 *       '200':
 *         description: Estadísticas de citas obtenidas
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
 *                         total_appointments:
 *                           type: integer
 *                           description: Total de citas
 *                         by_status:
 *                           type: object
 *                           additionalProperties:
 *                             type: integer
 *                           description: Conteo por estado
 *                         completion_rate:
 *                           type: number
 *                           format: float
 *                           description: Tasa de completación (%)
 *             example:
 *               success: true
 *               message: "Estadísticas de citas obtenidas"
 *               data:
 *                 summary:
 *                   total_appointments: 1250
 *                   by_status:
 *                     scheduled: 180
 *                     completed: 850
 *                     cancelled: 85
 *                   completion_rate: 68.0
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats/summary', AppointmentController.getAppointmentStats);

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     tags:
 *       - Citas Médicas
 *     summary: Actualizar cita completa
 *     description: |
 *       Actualiza todos los campos de una cita médica existente.
 *       Puede cambiar fecha, hora, doctor, paciente y otros detalles.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: updateAppointment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la cita
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patient_id:
 *                 type: integer
 *                 description: ID del paciente
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 2
 *               appointment_date:
 *                 type: string
 *                 format: date
 *                 description: Nueva fecha de la cita (YYYY-MM-DD)
 *                 example: "2024-02-20"
 *               appointment_time:
 *                 type: string
 *                 format: time
 *                 description: Nueva hora de la cita (HH:MM)
 *                 example: "15:00"
 *               duration:
 *                 type: integer
 *                 description: Duración de la cita en minutos
 *                 example: 45
 *               status:
 *                 type: string
 *                 enum: [scheduled, confirmed, completed, cancelled, no_show]
 *                 description: Estado de la cita
 *                 example: "confirmed"
 *               notes:
 *                 type: string
 *                 description: Notas actualizadas para la cita
 *                 example: "Consulta de seguimiento"
 *               symptoms:
 *                 type: string
 *                 description: Síntomas actualizados del paciente
 *                 example: "Mejoría en dolor de cabeza"
 *               diagnosis:
 *                 type: string
 *                 description: Diagnóstico médico
 *                 example: "Migraña tensional"
 *               treatment:
 *                 type: string
 *                 description: Tratamiento prescrito
 *                 example: "Ibuprofeno 400mg cada 8 horas"
 *     responses:
 *       '200':
 *         description: Cita actualizada exitosamente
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
 *                     appointment:
 *                       $ref: '#/components/schemas/Appointment'
 *             example:
 *               success: true
 *               message: "Cita actualizada exitosamente"
 *               data:
 *                 appointment:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_date: "2024-02-20"
 *                   appointment_time: "15:00"
 *                   duration: 45
 *                   status: "confirmed"
 *                   notes: "Consulta de seguimiento"
 *                   symptoms: "Mejoría en dolor de cabeza"
 *                   diagnosis: "Migraña tensional"
 *                   treatment: "Ibuprofeno 400mg cada 8 horas"
 *                   updated_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '409':
 *         description: Conflicto - Nuevo horario no disponible
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El nuevo horario no está disponible"
 *               error: "SCHEDULE_CONFLICT"
 */
router.put('/:id', AppointmentController.updateAppointment);

/**
 * @swagger
 * /api/appointments/{id}/status:
 *   patch:
 *     tags:
 *       - Citas Médicas
 *     summary: Actualizar solo el estado de la cita
 *     description: |
 *       Actualiza únicamente el estado de una cita médica.
 *       Útil para flujos de trabajo específicos como confirmar, completar o cancelar citas.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: updateAppointmentStatus
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la cita
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [scheduled, confirmed, completed, cancelled, no_show]
 *                 description: Nuevo estado de la cita
 *                 example: "confirmed"
 *               reason:
 *                 type: string
 *                 description: Razón del cambio de estado (opcional)
 *                 example: "Paciente confirmó asistencia"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales sobre el cambio
 *                 example: "Confirmado por teléfono"
 *             required:
 *               - status
 *     responses:
 *       '200':
 *         description: Estado de cita actualizado exitosamente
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
 *                     appointment:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         status:
 *                           type: string
 *                         previous_status:
 *                           type: string
 *                         updated_at:
 *                           type: string
 *                           format: date-time
 *                         reason:
 *                           type: string
 *             example:
 *               success: true
 *               message: "Estado de cita actualizado exitosamente"
 *               data:
 *                 appointment:
 *                   id: 1
 *                   status: "confirmed"
 *                   previous_status: "scheduled"
 *                   updated_at: "2024-01-15T10:30:00Z"
 *                   reason: "Paciente confirmó asistencia"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/status', AppointmentController.updateAppointmentStatus);

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     tags:
 *       - Citas Médicas
 *     summary: Eliminar cita médica
 *     description: |
 *       Elimina una cita médica del sistema.
 *       Puede ser eliminación lógica (cancelación) o física según configuración.
 *       Requiere autenticación y permisos apropiados.
 *     operationId: deleteAppointment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la cita
 *         example: 1
 *       - name: reason
 *         in: query
 *         schema:
 *           type: string
 *         description: Razón de la eliminación
 *         example: "Paciente canceló por enfermedad"
 *       - name: permanent
 *         in: query
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Si true, eliminación permanente; si false, marcado como cancelado
 *         example: false
 *     responses:
 *       '200':
 *         description: Cita eliminada exitosamente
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
 *                     appointment:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         status:
 *                           type: string
 *                         deleted_at:
 *                           type: string
 *                           format: date-time
 *                         reason:
 *                           type: string
 *             example:
 *               success: true
 *               message: "Cita eliminada exitosamente"
 *               data:
 *                 appointment:
 *                   id: 1
 *                   status: "cancelled"
 *                   deleted_at: "2024-01-15T10:30:00Z"
 *                   reason: "Paciente canceló por enfermedad"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', AppointmentController.deleteAppointment);

module.exports = router;
