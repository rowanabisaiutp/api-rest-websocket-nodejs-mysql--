const express = require('express');
const router = express.Router();
const MedicalRecordController = require('../controllers/medicalRecordController');

/**
 * @swagger
 * /api/medical-records:
 *   post:
 *     tags:
 *       - Historiales Médicos
 *     summary: Crear nuevo historial médico
 *     description: |
 *       Crea un nuevo registro de historial médico para una consulta o cita.
 *       Requiere autenticación.
 *     operationId: createMedicalRecord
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
 *               appointment_id:
 *                 type: integer
 *                 description: ID de la cita (opcional)
 *                 example: 15
 *               diagnosis:
 *                 type: string
 *                 description: Diagnóstico médico
 *                 example: "Hipertensión arterial grado 1"
 *               treatment:
 *                 type: string
 *                 description: Tratamiento prescrito
 *                 example: "Lisinopril 10mg diario, dieta baja en sodio"
 *               prescription:
 *                 type: string
 *                 description: Prescripción de medicamentos
 *                 example: "Lisinopril 10mg - 1 tableta por día"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales del doctor
 *                 example: "Paciente debe monitorear presión arterial diariamente"
 *               follow_up_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de seguimiento (YYYY-MM-DD, opcional)
 *                 example: "2024-02-15"
 *             required:
 *               - patient_id
 *               - doctor_id
 *     responses:
 *       '201':
 *         description: Historial médico creado exitosamente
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
 *                     medical_record:
 *                       $ref: '#/components/schemas/MedicalRecord'
 *             example:
 *               success: true
 *               message: "Historial médico creado exitosamente"
 *               data:
 *                 medical_record:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   diagnosis: "Hipertensión arterial grado 1"
 *                   treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                   prescription: "Lisinopril 10mg - 1 tableta por día"
 *                   notes: "Paciente debe monitorear presión arterial diariamente"
 *                   follow_up_date: "2024-02-15"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', MedicalRecordController.createMedicalRecord);

/**
 * @swagger
 * /api/medical-records/{id}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial médico por ID
 *     description: |
 *       Obtiene los detalles completos de un historial médico específico.
 *       Requiere autenticación.
 *     operationId: getMedicalRecord
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del historial médico
 *         example: 1
 *     responses:
 *       '200':
 *         description: Historial médico encontrado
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
 *                     medical_record:
 *                       $ref: '#/components/schemas/MedicalRecord'
 *             example:
 *               success: true
 *               message: "Historial médico encontrado"
 *               data:
 *                 medical_record:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   diagnosis: "Hipertensión arterial grado 1"
 *                   treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                   prescription: "Lisinopril 10mg - 1 tableta por día"
 *                   notes: "Paciente debe monitorear presión arterial diariamente"
 *                   follow_up_date: "2024-02-15"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', MedicalRecordController.getMedicalRecord);

/**
 * @swagger
 * /api/medical-records/patient/{patient_id}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial de un paciente
 *     description: |
 *       Obtiene todos los historiales médicos de un paciente específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPatientMedicalRecords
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
 *     responses:
 *       '200':
 *         description: Historiales del paciente obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales del paciente obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     patient_id: 1
 *                     doctor_id: 3
 *                     appointment_id: 16
 *                     diagnosis: "Diabetes tipo 2"
 *                     treatment: "Metformin 500mg dos veces al día"
 *                     prescription: "Metformin 500mg - 1 tableta cada 12 horas"
 *                     notes: "Control de glucosa en ayunas"
 *                     follow_up_date: "2024-02-20"
 *                     created_at: "2024-01-10T14:20:00Z"
 *                 count: 2
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id', MedicalRecordController.getPatientMedicalRecords);

/**
 * @swagger
 * /api/medical-records/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial de un doctor
 *     description: |
 *       Obtiene todos los historiales médicos creados por un doctor específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getDoctorMedicalRecords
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
 *     responses:
 *       '200':
 *         description: Historiales del doctor obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales del doctor obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 3
 *                     patient_id: 4
 *                     doctor_id: 2
 *                     appointment_id: 17
 *                     diagnosis: "Asma bronquial"
 *                     treatment: "Salbutamol inhalador según necesidad"
 *                     prescription: "Salbutamol 100mcg - 2 inhalaciones cada 4-6 horas"
 *                     notes: "Evitar exposición a alérgenos"
 *                     follow_up_date: "2024-02-25"
 *                     created_at: "2024-01-12T09:15:00Z"
 *                 count: 2
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id', MedicalRecordController.getDoctorMedicalRecords);

/**
 * @swagger
 * /api/medical-records/appointment/{appointment_id}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial por cita
 *     description: |
 *       Obtiene el historial médico asociado a una cita específica.
 *       Requiere autenticación.
 *     operationId: getMedicalRecordByAppointment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: appointment_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la cita
 *         example: 15
 *     responses:
 *       '200':
 *         description: Historial de la cita encontrado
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
 *                     medical_record:
 *                       $ref: '#/components/schemas/MedicalRecord'
 *             example:
 *               success: true
 *               message: "Historial de la cita encontrado"
 *               data:
 *                 medical_record:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   diagnosis: "Hipertensión arterial grado 1"
 *                   treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                   prescription: "Lisinopril 10mg - 1 tableta por día"
 *                   notes: "Paciente debe monitorear presión arterial diariamente"
 *                   follow_up_date: "2024-02-15"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/appointment/:appointment_id', MedicalRecordController.getMedicalRecordByAppointment);

/**
 * @swagger
 * /api/medical-records/patient/{patient_id}/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial de un paciente con un doctor específico
 *     description: |
 *       Obtiene todos los historiales médicos de un paciente específico
 *       con un doctor específico, ordenados por fecha de creación.
 *       Requiere autenticación.
 *     operationId: getPatientDoctorRecords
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
 *       - name: doctor_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 2
 *     responses:
 *       '200':
 *         description: Historiales paciente-doctor obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales paciente-doctor obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 4
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 18
 *                     diagnosis: "Control de hipertensión"
 *                     treatment: "Continuar con Lisinopril, agregar ejercicio moderado"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Presión arterial mejor controlada"
 *                     follow_up_date: "2024-03-15"
 *                     created_at: "2024-01-08T11:45:00Z"
 *                 count: 2
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id/doctor/:doctor_id', MedicalRecordController.getPatientDoctorRecords);

/**
 * @swagger
 * /api/medical-records/followup/{follow_up_date}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial por fecha de seguimiento
 *     description: |
 *       Obtiene todos los historiales médicos con una fecha de seguimiento específica,
 *       ordenados por fecha de creación.
 *       Requiere autenticación.
 *     operationId: getRecordsByFollowUpDate
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: follow_up_date
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de seguimiento (YYYY-MM-DD)
 *         example: "2024-02-15"
 *     responses:
 *       '200':
 *         description: Historiales por fecha de seguimiento obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales por fecha de seguimiento obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 5
 *                     patient_id: 3
 *                     doctor_id: 4
 *                     appointment_id: 19
 *                     diagnosis: "Diabetes tipo 1"
 *                     treatment: "Insulina NPH y regular"
 *                     prescription: "Insulina NPH 20U por la mañana, 10U por la noche"
 *                     notes: "Control estricto de glucosa"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-05T16:20:00Z"
 *                 count: 2
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/followup/:follow_up_date', MedicalRecordController.getRecordsByFollowUpDate);

/**
 * @swagger
 * /api/medical-records/followup/upcoming/list:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener seguimientos próximos
 *     description: |
 *       Obtiene todos los historiales médicos con fechas de seguimiento futuras,
 *       ordenados por fecha de seguimiento (más próximos primero).
 *       Requiere autenticación.
 *     operationId: getUpcomingFollowUps
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         description: Número máximo de seguimientos a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Seguimientos próximos obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de seguimientos encontrados
 *             example:
 *               success: true
 *               message: "Seguimientos próximos obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     patient_id: 1
 *                     doctor_id: 3
 *                     appointment_id: 16
 *                     diagnosis: "Diabetes tipo 2"
 *                     treatment: "Metformin 500mg dos veces al día"
 *                     prescription: "Metformin 500mg - 1 tableta cada 12 horas"
 *                     notes: "Control de glucosa en ayunas"
 *                     follow_up_date: "2024-02-20"
 *                     created_at: "2024-01-10T14:20:00Z"
 *                 count: 2
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/followup/upcoming/list', MedicalRecordController.getUpcomingFollowUps);

/**
 * @swagger
 * /api/medical-records/diagnosis/{diagnosis}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial por diagnóstico
 *     description: |
 *       Busca historiales médicos que contengan un diagnóstico específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getRecordsByDiagnosis
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: diagnosis
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de diagnóstico a buscar
 *         example: "hipertensión"
 *     responses:
 *       '200':
 *         description: Historiales por diagnóstico obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales por diagnóstico obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 6
 *                     patient_id: 5
 *                     doctor_id: 2
 *                     appointment_id: 20
 *                     diagnosis: "Hipertensión arterial grado 2"
 *                     treatment: "Amlodipino 5mg + Losartán 50mg"
 *                     prescription: "Amlodipino 5mg - 1 tableta por día, Losartán 50mg - 1 tableta por día"
 *                     notes: "Control estricto de presión arterial"
 *                     follow_up_date: "2024-02-25"
 *                     created_at: "2024-01-03T13:45:00Z"
 *                 count: 2
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/diagnosis/:diagnosis', MedicalRecordController.getRecordsByDiagnosis);

/**
 * @swagger
 * /api/medical-records/treatment/{treatment}:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener historial por tratamiento
 *     description: |
 *       Busca historiales médicos que contengan un tratamiento específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getRecordsByTreatment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: treatment
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de tratamiento a buscar
 *         example: "lisinopril"
 *     responses:
 *       '200':
 *         description: Historiales por tratamiento obtenidos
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Historiales por tratamiento obtenidos"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 4
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 18
 *                     diagnosis: "Control de hipertensión"
 *                     treatment: "Continuar con Lisinopril, agregar ejercicio moderado"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Presión arterial mejor controlada"
 *                     follow_up_date: "2024-03-15"
 *                     created_at: "2024-01-08T11:45:00Z"
 *                 count: 2
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/treatment/:treatment', MedicalRecordController.getRecordsByTreatment);

/**
 * @swagger
 * /api/medical-records/patient/{patient_id}/summary:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener resumen de un paciente
 *     description: |
 *       Obtiene estadísticas y resumen de los historiales médicos de un paciente.
 *       Requiere autenticación.
 *     operationId: getPatientSummary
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
 *     responses:
 *       '200':
 *         description: Resumen del paciente obtenido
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
 *                         total_records:
 *                           type: integer
 *                           description: Total de historiales médicos
 *                         doctors_seen:
 *                           type: integer
 *                           description: Número de doctores diferentes consultados
 *                         visits_count:
 *                           type: integer
 *                           description: Número de visitas únicas
 *                         last_visit:
 *                           type: string
 *                           format: date-time
 *                           description: Fecha de la última visita
 *                         first_visit:
 *                           type: string
 *                           format: date-time
 *                           description: Fecha de la primera visita
 *             example:
 *               success: true
 *               message: "Resumen del paciente obtenido"
 *               data:
 *                 summary:
 *                   total_records: 5
 *                   doctors_seen: 3
 *                   visits_count: 5
 *                   last_visit: "2024-01-15T10:30:00Z"
 *                   first_visit: "2023-06-10T09:15:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id/summary', MedicalRecordController.getPatientSummary);

/**
 * @swagger
 * /api/medical-records/doctor/{doctor_id}/summary:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Obtener resumen de un doctor
 *     description: |
 *       Obtiene estadísticas y resumen de los historiales médicos creados por un doctor.
 *       Requiere autenticación.
 *     operationId: getDoctorSummary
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
 *     responses:
 *       '200':
 *         description: Resumen del doctor obtenido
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
 *                         total_records:
 *                           type: integer
 *                           description: Total de historiales médicos creados
 *                         patients_seen:
 *                           type: integer
 *                           description: Número de pacientes diferentes atendidos
 *                         work_days:
 *                           type: integer
 *                           description: Número de días de trabajo
 *                         last_record:
 *                           type: string
 *                           format: date-time
 *                           description: Fecha del último historial creado
 *                         first_record:
 *                           type: string
 *                           format: date-time
 *                           description: Fecha del primer historial creado
 *             example:
 *               success: true
 *               message: "Resumen del doctor obtenido"
 *               data:
 *                 summary:
 *                   total_records: 25
 *                   patients_seen: 18
 *                   work_days: 15
 *                   last_record: "2024-01-15T10:30:00Z"
 *                   first_record: "2023-08-05T14:20:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id/summary', MedicalRecordController.getDoctorSummary);

/**
 * @swagger
 * /api/medical-records/search/records:
 *   get:
 *     tags:
 *       - Historiales Médicos
 *     summary: Buscar en historiales médicos
 *     description: |
 *       Busca en todos los campos de texto de los historiales médicos
 *       (diagnóstico, tratamiento, prescripción, notas).
 *       Requiere autenticación.
 *     operationId: searchMedicalRecords
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: q
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *         example: "hipertensión"
 *       - name: patient_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: Filtrar por paciente específico (opcional)
 *         example: 1
 *     responses:
 *       '200':
 *         description: Búsqueda en historiales completada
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
 *                     medical_records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MedicalRecord'
 *                     count:
 *                       type: integer
 *                       description: Número de historiales encontrados
 *             example:
 *               success: true
 *               message: "Búsqueda en historiales completada"
 *               data:
 *                 medical_records:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     diagnosis: "Hipertensión arterial grado 1"
 *                     treatment: "Lisinopril 10mg diario, dieta baja en sodio"
 *                     prescription: "Lisinopril 10mg - 1 tableta por día"
 *                     notes: "Paciente debe monitorear presión arterial diariamente"
 *                     follow_up_date: "2024-02-15"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 6
 *                     patient_id: 5
 *                     doctor_id: 2
 *                     appointment_id: 20
 *                     diagnosis: "Hipertensión arterial grado 2"
 *                     treatment: "Amlodipino 5mg + Losartán 50mg"
 *                     prescription: "Amlodipino 5mg - 1 tableta por día, Losartán 50mg - 1 tableta por día"
 *                     notes: "Control estricto de presión arterial"
 *                     follow_up_date: "2024-02-25"
 *                     created_at: "2024-01-03T13:45:00Z"
 *                 count: 2
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/search/records', MedicalRecordController.searchMedicalRecords);

/**
 * @swagger
 * /api/medical-records/{id}:
 *   put:
 *     tags:
 *       - Historiales Médicos
 *     summary: Actualizar historial médico completo
 *     description: |
 *       Actualiza todos los campos de un historial médico existente.
 *       Requiere autenticación.
 *     operationId: updateMedicalRecord
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del historial médico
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
 *               appointment_id:
 *                 type: integer
 *                 description: ID de la cita (opcional)
 *                 example: 15
 *               diagnosis:
 *                 type: string
 *                 description: Diagnóstico médico
 *                 example: "Hipertensión arterial grado 1 controlada"
 *               treatment:
 *                 type: string
 *                 description: Tratamiento prescrito
 *                 example: "Lisinopril 10mg diario, dieta baja en sodio, ejercicio moderado"
 *               prescription:
 *                 type: string
 *                 description: Prescripción de medicamentos
 *                 example: "Lisinopril 10mg - 1 tableta por día"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales del doctor
 *                 example: "Paciente debe monitorear presión arterial diariamente. Mejoría notable."
 *               follow_up_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de seguimiento (YYYY-MM-DD, opcional)
 *                 example: "2024-03-15"
 *     responses:
 *       '200':
 *         description: Historial médico actualizado exitosamente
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
 *                     medical_record:
 *                       $ref: '#/components/schemas/MedicalRecord'
 *             example:
 *               success: true
 *               message: "Historial médico actualizado exitosamente"
 *               data:
 *                 medical_record:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   diagnosis: "Hipertensión arterial grado 1 controlada"
 *                   treatment: "Lisinopril 10mg diario, dieta baja en sodio, ejercicio moderado"
 *                   prescription: "Lisinopril 10mg - 1 tableta por día"
 *                   notes: "Paciente debe monitorear presión arterial diariamente. Mejoría notable."
 *                   follow_up_date: "2024-03-15"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', MedicalRecordController.updateMedicalRecord);

/**
 * @swagger
 * /api/medical-records/{id}/followup:
 *   patch:
 *     tags:
 *       - Historiales Médicos
 *     summary: Actualizar solo fecha de seguimiento
 *     description: |
 *       Actualiza únicamente la fecha de seguimiento de un historial médico.
 *       Requiere autenticación.
 *     operationId: updateFollowUpDate
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del historial médico
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               follow_up_date:
 *                 type: string
 *                 format: date
 *                 description: Nueva fecha de seguimiento (YYYY-MM-DD)
 *                 example: "2024-03-15"
 *             required:
 *               - follow_up_date
 *     responses:
 *       '200':
 *         description: Fecha de seguimiento actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Fecha de seguimiento actualizada exitosamente"
 *               data:
 *                 id: 1
 *                 follow_up_date: "2024-03-15"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/followup', MedicalRecordController.updateFollowUpDate);

/**
 * @swagger
 * /api/medical-records/{id}:
 *   delete:
 *     tags:
 *       - Historiales Médicos
 *     summary: Eliminar historial médico
 *     description: |
 *       Elimina permanentemente un historial médico del sistema.
 *       Esta acción no se puede deshacer.
 *       Requiere autenticación.
 *     operationId: deleteMedicalRecord
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del historial médico
 *         example: 1
 *     responses:
 *       '200':
 *         description: Historial médico eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Historial médico eliminado exitosamente"
 *               data:
 *                 id: 1
 *                 deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', MedicalRecordController.deleteMedicalRecord);

module.exports = router;
