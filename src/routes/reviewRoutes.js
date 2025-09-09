const express = require('express');
const router = express.Router();
const ReviewController = require('../controllers/reviewController');

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     tags:
 *       - Reseñas
 *     summary: Crear nueva reseña
 *     description: |
 *       Crea una nueva reseña para un doctor.
 *       Los pacientes pueden crear reseñas anónimas o con su identidad.
 *       Requiere autenticación.
 *     operationId: createReview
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
 *                 description: ID del paciente que crea la reseña
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor evaluado
 *                 example: 2
 *               appointment_id:
 *                 type: integer
 *                 description: ID de la cita (opcional)
 *                 example: 15
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Calificación de 1 a 5 estrellas
 *                 example: 5
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Comentario de la reseña (opcional)
 *                 example: "Excelente atención médica, muy profesional y empático."
 *               is_anonymous:
 *                 type: boolean
 *                 description: Si la reseña es anónima
 *                 default: false
 *                 example: false
 *             required:
 *               - patient_id
 *               - doctor_id
 *               - rating
 *     responses:
 *       '201':
 *         description: Reseña creada exitosamente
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
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *             example:
 *               success: true
 *               message: "Reseña creada exitosamente"
 *               data:
 *                 review:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   rating: 5
 *                   comment: "Excelente atención médica, muy profesional y empático."
 *                   is_anonymous: false
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', ReviewController.createReview);

/**
 * @swagger
 * /api/reviews/{id}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseña por ID
 *     description: |
 *       Obtiene los detalles de una reseña específica por su ID.
 *       Requiere autenticación.
 *     operationId: getReview
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *         example: 1
 *     responses:
 *       '200':
 *         description: Reseña encontrada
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
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *             example:
 *               success: true
 *               message: "Reseña encontrada"
 *               data:
 *                 review:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   rating: 5
 *                   comment: "Excelente atención médica, muy profesional y empático."
 *                   is_anonymous: false
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', ReviewController.getReview);

/**
 * @swagger
 * /api/reviews/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseñas de un doctor
 *     description: |
 *       Obtiene todas las reseñas de un doctor específico,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getDoctorReviews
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
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Reseñas del doctor obtenidas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas del doctor obtenidas"
 *               data:
 *                 reviews:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     rating: 5
 *                     comment: "Excelente atención médica"
 *                     is_anonymous: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     patient_id: 3
 *                     doctor_id: 2
 *                     appointment_id: 18
 *                     rating: 4
 *                     comment: "Muy buen doctor"
 *                     is_anonymous: true
 *                     created_at: "2024-01-14T09:15:00Z"
 *                 count: 2
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/doctor/:doctor_id', ReviewController.getDoctorReviews);

/**
 * @swagger
 * /api/reviews/patient/{patient_id}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseñas de un paciente
 *     description: |
 *       Obtiene todas las reseñas creadas por un paciente específico,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getPatientReviews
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
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Reseñas del paciente obtenidas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas del paciente obtenidas"
 *               data:
 *                 reviews:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     rating: 5
 *                     comment: "Excelente atención médica"
 *                     is_anonymous: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/patient/:patient_id', ReviewController.getPatientReviews);

/**
 * @swagger
 * /api/reviews/appointment/{appointment_id}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseña de una cita específica
 *     description: |
 *       Obtiene la reseña asociada a una cita médica específica.
 *       Requiere autenticación.
 *     operationId: getAppointmentReview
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
 *         description: Reseña de la cita encontrada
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
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *             example:
 *               success: true
 *               message: "Reseña de la cita encontrada"
 *               data:
 *                 review:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   rating: 5
 *                   comment: "Excelente atención médica"
 *                   is_anonymous: false
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/appointment/:appointment_id', ReviewController.getAppointmentReview);

/**
 * @swagger
 * /api/reviews/rating/{rating}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseñas por calificación
 *     description: |
 *       Obtiene todas las reseñas con una calificación específica,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getReviewsByRating
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: rating
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Calificación de 1 a 5 estrellas
 *         example: 5
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Reseñas por calificación obtenidas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas por calificación obtenidas"
 *               data:
 *                 reviews:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     rating: 5
 *                     comment: "Excelente atención médica"
 *                     is_anonymous: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/rating/:rating', ReviewController.getReviewsByRating);

/**
 * @swagger
 * /api/reviews/anonymous/list:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseñas anónimas
 *     description: |
 *       Obtiene todas las reseñas anónimas del sistema,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getAnonymousReviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Reseñas anónimas obtenidas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas anónimas obtenidas"
 *               data:
 *                 reviews:
 *                   - id: 2
 *                     patient_id: 3
 *                     doctor_id: 2
 *                     appointment_id: 18
 *                     rating: 4
 *                     comment: "Muy buen doctor"
 *                     is_anonymous: true
 *                     created_at: "2024-01-14T09:15:00Z"
 *                 count: 1
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/anonymous/list', ReviewController.getAnonymousReviews);

/**
 * @swagger
 * /api/reviews/recent/list:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener reseñas recientes
 *     description: |
 *       Obtiene las reseñas más recientes del sistema,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: getRecentReviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 10
 *     responses:
 *       '200':
 *         description: Reseñas recientes obtenidas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas recientes obtenidas"
 *               data:
 *                 reviews:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     rating: 5
 *                     comment: "Excelente atención médica"
 *                     is_anonymous: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     patient_id: 3
 *                     doctor_id: 2
 *                     appointment_id: 18
 *                     rating: 4
 *                     comment: "Muy buen doctor"
 *                     is_anonymous: true
 *                     created_at: "2024-01-14T09:15:00Z"
 *                 count: 2
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/recent/list', ReviewController.getRecentReviews);

/**
 * @swagger
 * /api/reviews/stats/doctor/{doctor_id}:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener estadísticas de un doctor
 *     description: |
 *       Obtiene estadísticas detalladas de las reseñas de un doctor,
 *       incluyendo calificación promedio y distribución por estrellas.
 *       Requiere autenticación.
 *     operationId: getDoctorStats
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
 *         description: Estadísticas del doctor obtenidas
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
 *                       type: object
 *                       properties:
 *                         total_reviews:
 *                           type: integer
 *                           description: Total de reseñas
 *                         avg_rating:
 *                           type: number
 *                           format: float
 *                           description: Calificación promedio
 *                         five_star:
 *                           type: integer
 *                           description: Número de reseñas de 5 estrellas
 *                         four_star:
 *                           type: integer
 *                           description: Número de reseñas de 4 estrellas
 *                         three_star:
 *                           type: integer
 *                           description: Número de reseñas de 3 estrellas
 *                         two_star:
 *                           type: integer
 *                           description: Número de reseñas de 2 estrellas
 *                         one_star:
 *                           type: integer
 *                           description: Número de reseñas de 1 estrella
 *             example:
 *               success: true
 *               message: "Estadísticas del doctor obtenidas"
 *               data:
 *                 stats:
 *                   total_reviews: 25
 *                   avg_rating: 4.6
 *                   five_star: 15
 *                   four_star: 8
 *                   three_star: 2
 *                   two_star: 0
 *                   one_star: 0
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats/doctor/:doctor_id', ReviewController.getDoctorStats);

/**
 * @swagger
 * /api/reviews/stats/rating-distribution:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener distribución de calificaciones
 *     description: |
 *       Obtiene la distribución de calificaciones en todo el sistema
 *       o para un doctor específico, con porcentajes.
 *       Requiere autenticación.
 *     operationId: getRatingDistribution
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: doctor_id
 *         in: query
 *         schema:
 *           type: integer
 *         description: ID del doctor (opcional, para filtrar por doctor)
 *         example: 2
 *     responses:
 *       '200':
 *         description: Distribución de calificaciones obtenida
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
 *                     distribution:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           rating:
 *                             type: integer
 *                             description: Calificación (1-5)
 *                           count:
 *                             type: integer
 *                             description: Número de reseñas
 *                           percentage:
 *                             type: number
 *                             format: float
 *                             description: Porcentaje del total
 *             example:
 *               success: true
 *               message: "Distribución de calificaciones obtenida"
 *               data:
 *                 distribution:
 *                   - rating: 5
 *                     count: 150
 *                     percentage: 60.0
 *                   - rating: 4
 *                     count: 80
 *                     percentage: 32.0
 *                   - rating: 3
 *                     count: 15
 *                     percentage: 6.0
 *                   - rating: 2
 *                     count: 3
 *                     percentage: 1.2
 *                   - rating: 1
 *                     count: 2
 *                     percentage: 0.8
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats/rating-distribution', ReviewController.getRatingDistribution);

/**
 * @swagger
 * /api/reviews/search/query:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Buscar reseñas por texto
 *     description: |
 *       Busca reseñas que contengan el término especificado en el comentario,
 *       ordenadas por fecha de creación (más recientes primero).
 *       Requiere autenticación.
 *     operationId: searchReviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: q
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description: Término de búsqueda
 *         example: "excelente"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Número máximo de reseñas a obtener
 *         example: 20
 *     responses:
 *       '200':
 *         description: Reseñas encontradas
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     count:
 *                       type: integer
 *                       description: Número de reseñas encontradas
 *             example:
 *               success: true
 *               message: "Reseñas encontradas"
 *               data:
 *                 reviews:
 *                   - id: 1
 *                     patient_id: 1
 *                     doctor_id: 2
 *                     appointment_id: 15
 *                     rating: 5
 *                     comment: "Excelente atención médica"
 *                     is_anonymous: false
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 count: 1
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/search/query', ReviewController.searchReviews);

/**
 * @swagger
 * /api/reviews/stats/top-doctors:
 *   get:
 *     tags:
 *       - Reseñas
 *     summary: Obtener doctores mejor calificados
 *     description: |
 *       Obtiene la lista de doctores mejor calificados,
 *       ordenados por calificación promedio y número de reseñas.
 *       Solo incluye doctores con al menos 3 reseñas.
 *       Requiere autenticación.
 *     operationId: getTopRatedDoctors
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         description: Número máximo de doctores a obtener
 *         example: 5
 *     responses:
 *       '200':
 *         description: Doctores mejor calificados obtenidos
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
 *                     doctors:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           doctor_id:
 *                             type: integer
 *                             description: ID del doctor
 *                           avg_rating:
 *                             type: number
 *                             format: float
 *                             description: Calificación promedio
 *                           total_reviews:
 *                             type: integer
 *                             description: Total de reseñas
 *             example:
 *               success: true
 *               message: "Doctores mejor calificados obtenidos"
 *               data:
 *                 doctors:
 *                   - doctor_id: 2
 *                     avg_rating: 4.8
 *                     total_reviews: 25
 *                   - doctor_id: 5
 *                     avg_rating: 4.6
 *                     total_reviews: 18
 *                   - doctor_id: 8
 *                     avg_rating: 4.5
 *                     total_reviews: 12
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats/top-doctors', ReviewController.getTopRatedDoctors);

/**
 * @swagger
 * /api/reviews/{id}:
 *   put:
 *     tags:
 *       - Reseñas
 *     summary: Actualizar reseña completa
 *     description: |
 *       Actualiza todos los campos de una reseña existente.
 *       Solo el autor de la reseña puede actualizarla.
 *       Requiere autenticación.
 *     operationId: updateReview
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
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
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Calificación de 1 a 5 estrellas
 *                 example: 4
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Comentario de la reseña (opcional)
 *                 example: "Muy buena atención médica"
 *               is_anonymous:
 *                 type: boolean
 *                 description: Si la reseña es anónima
 *                 example: false
 *             required:
 *               - patient_id
 *               - doctor_id
 *               - rating
 *     responses:
 *       '200':
 *         description: Reseña actualizada exitosamente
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
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *             example:
 *               success: true
 *               message: "Reseña actualizada exitosamente"
 *               data:
 *                 review:
 *                   id: 1
 *                   patient_id: 1
 *                   doctor_id: 2
 *                   appointment_id: 15
 *                   rating: 4
 *                   comment: "Muy buena atención médica"
 *                   is_anonymous: false
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/:id', ReviewController.updateReview);

/**
 * @swagger
 * /api/reviews/{id}/rating:
 *   patch:
 *     tags:
 *       - Reseñas
 *     summary: Actualizar solo la calificación
 *     description: |
 *       Actualiza únicamente la calificación de una reseña existente.
 *       Solo el autor de la reseña puede actualizarla.
 *       Requiere autenticación.
 *     operationId: updateRating
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Nueva calificación de 1 a 5 estrellas
 *                 example: 4
 *             required:
 *               - rating
 *     responses:
 *       '200':
 *         description: Calificación actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Calificación actualizada exitosamente"
 *               data:
 *                 id: 1
 *                 rating: 4
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/rating', ReviewController.updateRating);

/**
 * @swagger
 * /api/reviews/{id}/comment:
 *   patch:
 *     tags:
 *       - Reseñas
 *     summary: Actualizar solo el comentario
 *     description: |
 *       Actualiza únicamente el comentario de una reseña existente.
 *       Solo el autor de la reseña puede actualizarla.
 *       Requiere autenticación.
 *     operationId: updateComment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Nuevo comentario de la reseña
 *                 example: "Actualizado: Excelente atención médica, muy profesional"
 *             required:
 *               - comment
 *     responses:
 *       '200':
 *         description: Comentario actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Comentario actualizado exitosamente"
 *               data:
 *                 id: 1
 *                 comment: "Actualizado: Excelente atención médica, muy profesional"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/comment', ReviewController.updateComment);

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     tags:
 *       - Reseñas
 *     summary: Eliminar reseña
 *     description: |
 *       Elimina permanentemente una reseña del sistema.
 *       Solo el autor de la reseña o un administrador puede eliminarla.
 *       Requiere autenticación.
 *     operationId: deleteReview
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reseña
 *         example: 1
 *     responses:
 *       '200':
 *         description: Reseña eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Reseña eliminada exitosamente"
 *               data:
 *                 id: 1
 *                 deleted_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', ReviewController.deleteReview);

module.exports = router;
