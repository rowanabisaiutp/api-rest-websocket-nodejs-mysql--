const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/paymentController');

/**
 * @swagger
 * /api/payments:
 *   post:
 *     tags:
 *       - Pagos
 *     summary: Crear nuevo pago
 *     description: |
 *       Crea un nuevo registro de pago para una cita médica.
 *       Requiere autenticación.
 *     operationId: createPayment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appointment_id:
 *                 type: integer
 *                 description: ID de la cita médica
 *                 example: 15
 *               patient_id:
 *                 type: integer
 *                 description: ID del paciente
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 2
 *               amount:
 *                 type: number
 *                 format: float
 *                 minimum: 0
 *                 description: Monto del pago
 *                 example: 150.00
 *               payment_method:
 *                 type: string
 *                 enum: [credit_card, debit_card, cash, bank_transfer, digital_wallet]
 *                 description: Método de pago utilizado
 *                 example: "credit_card"
 *               status:
 *                 type: string
 *                 enum: [pending, completed, failed, cancelled, refunded]
 *                 description: Estado del pago
 *                 default: "pending"
 *                 example: "pending"
 *               transaction_id:
 *                 type: string
 *                 description: ID de transacción del procesador de pagos (opcional)
 *                 example: "txn_123456789"
 *               payment_date:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha y hora del pago (opcional)
 *                 example: "2024-01-15T10:30:00Z"
 *             required:
 *               - appointment_id
 *               - patient_id
 *               - doctor_id
 *               - amount
 *               - payment_method
 *     responses:
 *       '201':
 *         description: Pago creado exitosamente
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
 *                     payment:
 *                       $ref: '#/components/schemas/Payment'
 *             example:
 *               success: true
 *               message: "Pago creado exitosamente"
 *               data:
 *                 payment:
 *                   id: 1
 *                   appointment_id: 15
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   amount: 150.00
 *                   payment_method: "credit_card"
 *                   status: "pending"
 *                   transaction_id: "txn_123456789"
 *                   payment_date: null
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', PaymentController.createPayment);

/**
 * @swagger
 * /api/payments/{id}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pago por ID
 *     description: |
 *       Obtiene los detalles de un pago específico por su ID.
 *       Requiere autenticación.
 *     operationId: getPayment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *         example: 1
 *     responses:
 *       '200':
 *         description: Pago encontrado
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
 *                     payment:
 *                       $ref: '#/components/schemas/Payment'
 *             example:
 *               success: true
 *               message: "Pago encontrado"
 *               data:
 *                 payment:
 *                   id: 1
 *                   appointment_id: 15
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   amount: 150.00
 *                   payment_method: "credit_card"
 *                   status: "completed"
 *                   transaction_id: "txn_123456789"
 *                   payment_date: "2024-01-15T10:30:00Z"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', PaymentController.getPayment);

/**
 * @swagger
 * /api/payments/appointment/{appointment_id}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos de una cita
 *     description: |
 *       Obtiene todos los pagos asociados a una cita médica específica,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPaymentsByAppointment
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
 *         description: Pagos de la cita obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos de la cita obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/appointment/:appointment_id', PaymentController.getPaymentsByAppointment);

/**
 * @swagger
 * /api/payments/patient/{patient_id}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos de un paciente
 *     description: |
 *       Obtiene todos los pagos realizados por un paciente específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPatientPayments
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
 *         description: Pagos del paciente obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos del paciente obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id', PaymentController.getPatientPayments);

/**
 * @swagger
 * /api/payments/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos de un doctor
 *     description: |
 *       Obtiene todos los pagos recibidos por un doctor específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getDoctorPayments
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
 *         description: Pagos del doctor obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos del doctor obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id', PaymentController.getDoctorPayments);

/**
 * @swagger
 * /api/payments/status/{status}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos por estado
 *     description: |
 *       Obtiene todos los pagos con un estado específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPaymentsByStatus
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: status
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pending, completed, failed, cancelled, refunded]
 *         description: Estado del pago
 *         example: "completed"
 *     responses:
 *       '200':
 *         description: Pagos por estado obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos por estado obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/status/:status', PaymentController.getPaymentsByStatus);

/**
 * @swagger
 * /api/payments/method/{payment_method}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos por método de pago
 *     description: |
 *       Obtiene todos los pagos realizados con un método de pago específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPaymentsByMethod
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: payment_method
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [credit_card, debit_card, cash, bank_transfer, digital_wallet]
 *         description: Método de pago
 *         example: "credit_card"
 *     responses:
 *       '200':
 *         description: Pagos por método obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos por método obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/method/:payment_method', PaymentController.getPaymentsByMethod);

/**
 * @swagger
 * /api/payments/transaction/{transaction_id}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pago por ID de transacción
 *     description: |
 *       Obtiene un pago específico por su ID de transacción del procesador de pagos.
 *       Requiere autenticación.
 *     operationId: getPaymentByTransaction
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: transaction_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de transacción del procesador de pagos
 *         example: "txn_123456789"
 *     responses:
 *       '200':
 *         description: Pago encontrado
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
 *                     payment:
 *                       $ref: '#/components/schemas/Payment'
 *             example:
 *               success: true
 *               message: "Pago encontrado"
 *               data:
 *                 payment:
 *                   id: 1
 *                   appointment_id: 15
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   amount: 150.00
 *                   payment_method: "credit_card"
 *                   status: "completed"
 *                   transaction_id: "txn_123456789"
 *                   payment_date: "2024-01-15T10:30:00Z"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/transaction/:transaction_id', PaymentController.getPaymentByTransaction);

/**
 * @swagger
 * /api/payments/date-range/{start_date}/{end_date}:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos por rango de fechas
 *     description: |
 *       Obtiene todos los pagos realizados dentro de un rango de fechas específico,
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPaymentsByDateRange
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: start_date
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - name: end_date
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *         example: "2024-01-31"
 *     responses:
 *       '200':
 *         description: Pagos por rango de fechas obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos por rango de fechas obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/date-range/:start_date/:end_date', PaymentController.getPaymentsByDateRange);

/**
 * @swagger
 * /api/payments/pending/list:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos pendientes
 *     description: |
 *       Obtiene todos los pagos con estado "pending",
 *       ordenados por fecha de creación (más antiguos primero).
 *       Requiere autenticación.
 *     operationId: getPendingPayments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de pagos a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Pagos pendientes obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos pendientes obtenidos"
 *               data:
 *                 payments:
 *                   - id: 2
 *                     appointment_id: 16
 *                     patient_id: 3
 *                     doctor_id: 2
 *                     amount: 200.00
 *                     payment_method: "debit_card"
 *                     status: "pending"
 *                     transaction_id: null
 *                     payment_date: null
 *                     created_at: "2024-01-16T09:15:00Z"
 *                 count: 1
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/pending/list', PaymentController.getPendingPayments);

/**
 * @swagger
 * /api/payments/completed/list:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener pagos completados
 *     description: |
 *       Obtiene todos los pagos con estado "completed",
 *       ordenados por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getCompletedPayments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de pagos a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Pagos completados obtenidos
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Payment'
 *                     count:
 *                       type: integer
 *                       description: Número de pagos encontrados
 *             example:
 *               success: true
 *               message: "Pagos completados obtenidos"
 *               data:
 *                 payments:
 *                   - id: 1
 *                     appointment_id: 15
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     amount: 150.00
 *                     payment_method: "credit_card"
 *                     status: "completed"
 *                     transaction_id: "txn_123456789"
 *                     payment_date: "2024-01-15T10:30:00Z"
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/completed/list', PaymentController.getCompletedPayments);

/**
 * @swagger
 * /api/payments/stats/summary:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener estadísticas de pagos
 *     description: |
 *       Obtiene estadísticas detalladas de pagos,
 *       incluyendo conteos por estado y método de pago.
 *       Requiere autenticación.
 *     operationId: getPaymentStats
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: ID del doctor (opcional, para filtrar por doctor)
 *         example: 2
 *       - name: patient_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: ID del paciente (opcional, para filtrar por paciente)
 *         example: 1
 *     responses:
 *       '200':
 *         description: Estadísticas de pagos obtenidas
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
 *                     stats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                             description: Estado del pago
 *                           payment_method:
 *                             type: string
 *                             description: Método de pago
 *                           count:
 *                             type: integer
 *                             description: Número de pagos
 *                           total_amount:
 *                             type: number
 *                             format: float
 *                             description: Monto total
 *                           avg_amount:
 *                             type: number
 *                             format: float
 *                             description: Monto promedio
 *             example:
 *               success: true
 *               message: "Estadísticas de pagos obtenidas"
 *               data:
 *                 stats:
 *                   - status: "completed"
 *                     payment_method: "credit_card"
 *                     count: 25
 *                     total_amount: 3750.00
 *                     avg_amount: 150.00
 *                   - status: "pending"
 *                     payment_method: "debit_card"
 *                     count: 5
 *                     total_amount: 750.00
 *                     avg_amount: 150.00
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats/summary', PaymentController.getPaymentStats);

/**
 * @swagger
 * /api/payments/revenue/total:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener ingresos totales
 *     description: |
 *       Obtiene el total de ingresos de pagos completados,
 *       opcionalmente filtrado por doctor y rango de fechas.
 *       Requiere autenticación.
 *     operationId: getTotalRevenue
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: ID del doctor (opcional)
 *         example: 2
 *       - name: start_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD, opcional)
 *         example: "2024-01-01"
 *       - name: end_date
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD, opcional)
 *         example: "2024-01-31"
 *     responses:
 *       '200':
 *         description: Ingresos totales obtenidos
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
 *                     total_revenue:
 *                       type: number
 *                       format: float
 *                       description: Total de ingresos
 *             example:
 *               success: true
 *               message: "Ingresos totales obtenidos"
 *               data:
 *                 total_revenue: 3750.00
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/revenue/total', PaymentController.getTotalRevenue);

/**
 * @swagger
 * /api/payments/pending/amount:
 *   get:
 *     tags:
 *       - Pagos
 *     summary: Obtener monto pendiente
 *     description: |
 *       Obtiene el total de montos pendientes de pago,
 *       opcionalmente filtrado por doctor.
 *       Requiere autenticación.
 *     operationId: getPendingAmount
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: ID del doctor (opcional)
 *         example: 2
 *     responses:
 *       '200':
 *         description: Monto pendiente obtenido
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
 *                     pending_amount:
 *                       type: number
 *                       format: float
 *                       description: Monto total pendiente
 *             example:
 *               success: true
 *               message: "Monto pendiente obtenido"
 *               data:
 *                 pending_amount: 750.00
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/pending/amount', PaymentController.getPendingAmount);

/**
 * @swagger
 * /api/payments/{id}:
 *   put:
 *     tags:
 *       - Pagos
 *     summary: Actualizar pago completo
 *     description: |
 *       Actualiza todos los campos de un pago existente.
 *       Requiere autenticación.
 *     operationId: updatePayment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appointment_id:
 *                 type: integer
 *                 description: ID de la cita médica
 *                 example: 15
 *               patient_id:
 *                 type: integer
 *                 description: ID del paciente
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 2
 *               amount:
 *                 type: number
 *                 format: float
 *                 minimum: 0
 *                 description: Monto del pago
 *                 example: 150.00
 *               payment_method:
 *                 type: string
 *                 enum: [credit_card, debit_card, cash, bank_transfer, digital_wallet]
 *                 description: Método de pago utilizado
 *                 example: "credit_card"
 *               status:
 *                 type: string
 *                 enum: [pending, completed, failed, cancelled, refunded]
 *                 description: Estado del pago
 *                 example: "completed"
 *               transaction_id:
 *                 type: string
 *                 description: ID de transacción del procesador de pagos
 *                 example: "txn_123456789"
 *               payment_date:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha y hora del pago
 *                 example: "2024-01-15T10:30:00Z"
 *     responses:
 *       '200':
 *         description: Pago actualizado exitosamente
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
 *                     payment:
 *                       $ref: '#/components/schemas/Payment'
 *             example:
 *               success: true
 *               message: "Pago actualizado exitosamente"
 *               data:
 *                 payment:
 *                   id: 1
 *                   appointment_id: 15
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   amount: 150.00
 *                   payment_method: "credit_card"
 *                   status: "completed"
 *                   transaction_id: "txn_123456789"
 *                   payment_date: "2024-01-15T10:30:00Z"
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', PaymentController.updatePayment);

/**
 * @swagger
 * /api/payments/{id}/status:
 *   patch:
 *     tags:
 *       - Pagos
 *     summary: Actualizar solo el estado del pago
 *     description: |
 *       Actualiza únicamente el estado de un pago existente.
 *       Requiere autenticación.
 *     operationId: updatePaymentStatus
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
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
 *                 enum: [pending, completed, failed, cancelled, refunded]
 *                 description: Nuevo estado del pago
 *                 example: "completed"
 *             required:
 *               - status
 *     responses:
 *       '200':
 *         description: Estado del pago actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Estado del pago actualizado exitosamente"
 *               data:
 *                 id: 1
 *                 status: "completed"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/status', PaymentController.updatePaymentStatus);

/**
 * @swagger
 * /api/payments/{id}/payment-date:
 *   patch:
 *     tags:
 *       - Pagos
 *     summary: Actualizar solo la fecha de pago
 *     description: |
 *       Actualiza únicamente la fecha de pago de un pago existente.
 *       Requiere autenticación.
 *     operationId: updatePaymentDate
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               payment_date:
 *                 type: string
 *                 format: date-time
 *                 description: Nueva fecha y hora del pago
 *                 example: "2024-01-15T10:30:00Z"
 *             required:
 *               - payment_date
 *     responses:
 *       '200':
 *         description: Fecha de pago actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Fecha de pago actualizada exitosamente"
 *               data:
 *                 id: 1
 *                 payment_date: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/payment-date', PaymentController.updatePaymentDate);

/**
 * @swagger
 * /api/payments/{id}/refund:
 *   patch:
 *     tags:
 *       - Pagos
 *     summary: Procesar reembolso
 *     description: |
 *       Procesa un reembolso para un pago existente,
 *       cambiando su estado a "refunded".
 *       Requiere autenticación.
 *     operationId: refundPayment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *         example: 1
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refund_reason:
 *                 type: string
 *                 description: Razón del reembolso (opcional)
 *                 example: "Paciente canceló la cita"
 *     responses:
 *       '200':
 *         description: Reembolso procesado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Reembolso procesado exitosamente"
 *               data:
 *                 id: 1
 *                 status: "refunded"
 *                 refund_reason: "Paciente canceló la cita"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/refund', PaymentController.refundPayment);

/**
 * @swagger
 * /api/payments/{id}:
 *   delete:
 *     tags:
 *       - Pagos
 *     summary: Eliminar pago
 *     description: |
 *       Elimina permanentemente un pago del sistema.
 *       Requiere autenticación.
 *     operationId: deletePayment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pago
 *         example: 1
 *     responses:
 *       '200':
 *         description: Pago eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Pago eliminado exitosamente"
 *               data:
 *                 id: 1
 *                 deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', PaymentController.deletePayment);

module.exports = router;
