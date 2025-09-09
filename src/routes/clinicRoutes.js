const express = require('express');
const router = express.Router();
const clinicController = require('../controllers/clinicController');
const clinicValidation = require('../middleware/clinicValidation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// ============================================================================
// RUTAS PÚBLICAS (solo lectura)
// ============================================================================

/**
 * @swagger
 * /api/clinics:
 *   get:
 *     tags:
 *       - Clínicas
 *     summary: Obtener todas las clínicas con filtros opcionales
 *     description: |
 *       Obtiene una lista de todas las clínicas registradas en el sistema.
 *       Permite filtrar por ciudad, estado, país y estado activo.
 *       Incluye paginación con límite y desplazamiento.
 *     parameters:
 *       - name: city
 *         in: query
 *         description: Filtrar por ciudad
 *         required: false
 *         schema:
 *           type: string
 *           example: Madrid
 *       - name: state
 *         in: query
 *         description: Filtrar por estado
 *         required: false
 *         schema:
 *           type: string
 *           example: Madrid
 *       - name: country
 *         in: query
 *         description: Filtrar por país
 *         required: false
 *         schema:
 *           type: string
 *           example: España
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: limit
 *         in: query
 *         description: Límite de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 10
 *       - name: offset
 *         in: query
 *         description: Desplazamiento para paginación
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           example: 0
 *     responses:
 *       200:
 *         description: Lista de clínicas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínicas obtenidas exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinics:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Clinic'
 *                     total:
 *                       type: integer
 *                       example: 25
 *                     count:
 *                       type: integer
 *                       example: 10
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', clinicValidation.validateList, clinicController.getAllClinics);

/**
 * @swagger
 * /api/clinics/stats:
 *   get:
 *     tags:
 *       - Clínicas
 *     summary: Obtener estadísticas de clínicas
 *     description: |
 *       Obtiene estadísticas generales de las clínicas registradas,
 *       incluyendo total de clínicas activas y distribución por ciudad.
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Estadísticas de clínicas obtenidas exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalActive:
 *                       type: integer
 *                       example: 15
 *                     statsByCity:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           city:
 *                             type: string
 *                             example: Madrid
 *                           count:
 *                             type: integer
 *                             example: 5
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/stats', clinicController.getClinicStats);

/**
 * @swagger
 * /api/clinics/city/{city}:
 *   get:
 *     tags:
 *       - Clínicas
 *     summary: Obtener clínicas por ciudad
 *     description: |
 *       Obtiene todas las clínicas ubicadas en una ciudad específica.
 *       Permite filtros adicionales y paginación.
 *     parameters:
 *       - name: city
 *         in: path
 *         description: Nombre de la ciudad
 *         required: true
 *         schema:
 *           type: string
 *           example: Madrid
 *       - name: limit
 *         in: query
 *         description: Límite de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 5
 *       - name: offset
 *         in: query
 *         description: Desplazamiento para paginación
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           example: 0
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *     responses:
 *       200:
 *         description: Clínicas por ciudad obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínicas por ciudad obtenidas exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinics:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Clinic'
 *                     city:
 *                       type: string
 *                       example: Madrid
 *                     count:
 *                       type: integer
 *                       example: 3
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/city/:city', clinicValidation.validateCity, clinicController.getClinicsByCity);

/**
 * @swagger
 * /api/clinics/with-doctors:
 *   get:
 *     tags:
 *       - Clínicas
 *     summary: Obtener clínicas que tienen doctores asignados
 *     description: |
 *       Obtiene una lista de clínicas que tienen doctores asignados.
 *       Útil para mostrar solo clínicas operativas.
 *     parameters:
 *       - name: city
 *         in: query
 *         description: Filtrar por ciudad
 *         required: false
 *         schema:
 *           type: string
 *           example: Barcelona
 *       - name: limit
 *         in: query
 *         description: Límite de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 10
 *     responses:
 *       200:
 *         description: Clínicas con doctores obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínicas con doctores obtenidas exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinics:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/Clinic'
 *                           - type: object
 *                             properties:
 *                               doctor_count:
 *                                 type: integer
 *                                 example: 5
 *                     count:
 *                       type: integer
 *                       example: 8
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/with-doctors', clinicController.getClinicsWithDoctors);

/**
 * @swagger
 * /api/clinics/{id}:
 *   get:
 *     tags:
 *       - Clínicas
 *     summary: Obtener clínica por ID
 *     description: |
 *       Obtiene los datos completos de una clínica específica por su ID.
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Clínica obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica obtenida exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinic:
 *                       $ref: '#/components/schemas/Clinic'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', clinicValidation.validateId, clinicController.getClinicById);

// ============================================================================
// RUTAS PROTEGIDAS (solo admin)
// ============================================================================

/**
 * @swagger
 * /api/clinics:
 *   post:
 *     tags:
 *       - Clínicas
 *     summary: Crear nueva clínica
 *     description: |
 *       Crea una nueva clínica en el sistema.
 *       Requiere autenticación de administrador.
 *       Envía un email de bienvenida si se proporciona email.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateClinic'
 *           example:
 *             name: Clínica San José
 *             address: Calle Mayor 123
 *             city: Madrid
 *             phone: +34 91 123 4567
 *             email: info@clinicasanjose.com
 *     responses:
 *       201:
 *         description: Clínica creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica creada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinic:
 *                       $ref: '#/components/schemas/Clinic'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/',
    authenticateToken,
    authorizeRole('admin'),
    clinicValidation.validateCreate,
    clinicController.createClinic
);

/**
 * @swagger
 * /api/clinics/{id}:
 *   put:
 *     tags:
 *       - Clínicas
 *     summary: Actualizar clínica existente
 *     description: |
 *       Actualiza los datos de una clínica existente.
 *       Requiere autenticación de administrador.
 *       Verifica que el nuevo nombre no esté en uso por otra clínica.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateClinic'
 *           example:
 *             phone: +34 91 987 6543
 *             email: nuevo@clinicasanjose.com
 *     responses:
 *       200:
 *         description: Clínica actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica actualizada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinic:
 *                       $ref: '#/components/schemas/Clinic'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.put('/:id',
    authenticateToken,
    authorizeRole('admin'),
    clinicValidation.validateId,
    clinicValidation.validateUpdate,
    clinicController.updateClinic
);

/**
 * @swagger
 * /api/clinics/{id}:
 *   delete:
 *     tags:
 *       - Clínicas
 *     summary: Eliminar clínica (soft delete)
 *     description: |
 *       Elimina una clínica del sistema (soft delete).
 *       La clínica se marca como inactiva pero no se elimina permanentemente.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Clínica eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica eliminada exitosamente
 *                 data:
 *                   type: null
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:id',
    authenticateToken,
    authorizeRole('admin'),
    clinicValidation.validateId,
    clinicController.deleteClinic
);

/**
 * @swagger
 * /api/clinics/{id}/permanent:
 *   delete:
 *     tags:
 *       - Clínicas
 *     summary: Eliminar clínica permanentemente
 *     description: |
 *       Elimina permanentemente una clínica del sistema.
 *       Esta acción no se puede deshacer.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Clínica eliminada permanentemente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica eliminada permanentemente
 *                 data:
 *                   type: null
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:id/permanent',
    authenticateToken,
    authorizeRole('admin'),
    clinicValidation.validateId,
    clinicController.destroyClinic
);

/**
 * @swagger
 * /api/clinics/{id}/activate:
 *   patch:
 *     tags:
 *       - Clínicas
 *     summary: Activar clínica
 *     description: |
 *       Activa una clínica que estaba desactivada.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Clínica activada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Clínica activada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinic:
 *                       $ref: '#/components/schemas/Clinic'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.patch('/:id/activate',
    authenticateToken,
    authorizeRole('admin'),
    clinicValidation.validateId,
    clinicController.activateClinic
);

module.exports = router;