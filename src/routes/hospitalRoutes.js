const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const hospitalValidation = require('../middleware/hospitalValidation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * @swagger
 * /api/hospitals:
 *   get:
 *     tags:
 *       - Hospitals
 *     summary: Obtener todos los hospitales
 *     description: |
 *       Obtiene la lista de todos los hospitales registrados en el sistema.
 *       Permite filtrar por ciudad, estado, país y estado activo.
 *       Incluye paginación opcional.
 *     operationId: getAllHospitals
 *     parameters:
 *       - name: city
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por ciudad
 *         example: "Ciudad de México"
 *       - name: state
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por estado/provincia
 *         example: "CDMX"
 *       - name: country
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por país
 *         example: "México"
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *         example: true
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Número máximo de resultados
 *         example: 10
 *       - name: offset
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Número de resultados a omitir
 *         example: 0
 *     responses:
 *       200:
 *         description: Lista de hospitales obtenida exitosamente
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
 *                   example: "Hospitales obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     hospitals:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Hospital'
 *                     total:
 *                       type: integer
 *                       description: Total de hospitales activos
 *                       example: 25
 *                     count:
 *                       type: integer
 *                       description: Número de hospitales en la respuesta actual
 *                       example: 10
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', hospitalValidation.validateList, hospitalController.getAllHospitals);

/**
 * @swagger
 * /api/hospitals/stats:
 *   get:
 *     tags:
 *       - Hospitals
 *     summary: Obtener estadísticas de hospitales
 *     description: |
 *       Obtiene estadísticas generales de los hospitales registrados.
 *       Incluye total de hospitales, distribución por ciudad y estado activo.
 *     operationId: getHospitalStats
 *     responses:
 *       200:
 *         description: Estadísticas de hospitales obtenidas exitosamente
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
 *                   example: "Estadísticas de hospitales obtenidas exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       description: Total de hospitales
 *                       example: 25
 *                     active:
 *                       type: integer
 *                       description: Hospitales activos
 *                       example: 23
 *                     inactive:
 *                       type: integer
 *                       description: Hospitales inactivos
 *                       example: 2
 *                     byCity:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           city:
 *                             type: string
 *                             example: "Ciudad de México"
 *                           total:
 *                             type: integer
 *                             example: 8
 *                           active:
 *                             type: integer
 *                             example: 7
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/stats', hospitalController.getHospitalStats);

/**
 * @swagger
 * /api/hospitals/city/{city}:
 *   get:
 *     tags:
 *       - Hospitals
 *     summary: Obtener hospitales por ciudad
 *     description: |
 *       Obtiene la lista de hospitales ubicados en una ciudad específica.
 *       Permite filtrar por estado activo y paginación.
 *     operationId: getHospitalsByCity
 *     parameters:
 *       - name: city
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre de la ciudad
 *         example: "Ciudad de México"
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *         example: true
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Número máximo de resultados
 *         example: 10
 *       - name: offset
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Número de resultados a omitir
 *         example: 0
 *     responses:
 *       200:
 *         description: Hospitales de la ciudad obtenidos exitosamente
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
 *                   example: "Hospitales de la ciudad obtenidos exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Hospital'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/city/:city', hospitalValidation.validateCity, hospitalController.getHospitalsByCity);

/**
 * @swagger
 * /api/hospitals/with-doctors:
 *   get:
 *     tags:
 *       - Hospitals
 *     summary: Obtener hospitales con doctores
 *     description: |
 *       Obtiene la lista de hospitales que tienen doctores asignados.
 *       Incluye el conteo de doctores por hospital.
 *       Útil para mostrar hospitales con capacidad de atención.
 *     operationId: getHospitalsWithDoctors
 *     parameters:
 *       - name: city
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por ciudad
 *         example: "Ciudad de México"
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Número máximo de resultados
 *         example: 10
 *     responses:
 *       200:
 *         description: Hospitales con doctores obtenidos exitosamente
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
 *                   example: "Hospitales con doctores obtenidos exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Hospital'
 *                       - type: object
 *                         properties:
 *                           doctor_count:
 *                             type: integer
 *                             description: Número de doctores en el hospital
 *                             example: 15
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/with-doctors', hospitalController.getHospitalsWithDoctors);

/**
 * @swagger
 * /api/hospitals/{id}:
 *   get:
 *     tags:
 *       - Hospitals
 *     summary: Obtener hospital por ID
 *     description: |
 *       Obtiene los detalles completos de un hospital específico por su ID.
 *       Incluye toda la información del hospital.
 *     operationId: getHospitalById
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *     responses:
 *       200:
 *         description: Hospital obtenido exitosamente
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
 *                   example: "Hospital obtenido exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     hospital:
 *                       $ref: '#/components/schemas/Hospital'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', hospitalValidation.validateId, hospitalController.getHospitalById);

/**
 * @swagger
 * /api/hospitals:
 *   post:
 *     tags:
 *       - Hospitals
 *     summary: Crear nuevo hospital
 *     description: |
 *       Crea un nuevo hospital en el sistema.
 *       Permite especificar toda la información del hospital incluyendo ubicación y contacto.
 *       Solo administradores pueden realizar esta operación.
 *       Se envía un email de bienvenida si se proporciona una dirección de correo.
 *     operationId: createHospital
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - address
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 200
 *                 description: Nombre del hospital
 *                 example: "Hospital General de México"
 *               address:
 *                 type: string
 *                 description: Dirección completa del hospital
 *                 example: "Dr. Balmis 148, Col. Doctores, Cuauhtémoc"
 *               city:
 *                 type: string
 *                 maxLength: 100
 *                 description: Ciudad donde se ubica el hospital
 *                 example: "Ciudad de México"
 *               state:
 *                 type: string
 *                 maxLength: 100
 *                 description: Estado o provincia
 *                 example: "CDMX"
 *               country:
 *                 type: string
 *                 maxLength: 100
 *                 description: País
 *                 example: "México"
 *               postal_code:
 *                 type: string
 *                 maxLength: 20
 *                 description: Código postal
 *                 example: "06720"
 *               phone:
 *                 type: string
 *                 maxLength: 20
 *                 description: Número de teléfono
 *                 example: "+52 55 2789 2000"
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *                 description: Dirección de correo electrónico
 *                 example: "contacto@hospitalgeneral.gob.mx"
 *               website:
 *                 type: string
 *                 maxLength: 200
 *                 description: Sitio web del hospital
 *                 example: "https://www.hospitalgeneral.gob.mx"
 *               description:
 *                 type: string
 *                 description: Descripción del hospital
 *                 example: "Hospital público de alta especialidad con más de 100 años de servicio"
 *               is_active:
 *                 type: boolean
 *                 description: Estado activo del hospital
 *                 example: true
 *     responses:
 *       201:
 *         description: Hospital creado exitosamente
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
 *                   example: "Hospital creado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     hospital:
 *                       $ref: '#/components/schemas/Hospital'
 *       400:
 *         description: Error de validación o hospital ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Ya existe un hospital con ese nombre"
 *               error: "VALIDATION_ERROR"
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
    hospitalValidation.validateCreate, 
    hospitalController.createHospital
);

/**
 * @swagger
 * /api/hospitals/{id}:
 *   put:
 *     tags:
 *       - Hospitals
 *     summary: Actualizar hospital
 *     description: |
 *       Actualiza la información de un hospital existente.
 *       Permite modificar cualquier campo del hospital.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: updateHospital
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 200
 *                 description: Nombre del hospital
 *                 example: "Hospital General de México"
 *               address:
 *                 type: string
 *                 description: Dirección completa del hospital
 *                 example: "Dr. Balmis 148, Col. Doctores, Cuauhtémoc"
 *               city:
 *                 type: string
 *                 maxLength: 100
 *                 description: Ciudad donde se ubica el hospital
 *                 example: "Ciudad de México"
 *               state:
 *                 type: string
 *                 maxLength: 100
 *                 description: Estado o provincia
 *                 example: "CDMX"
 *               country:
 *                 type: string
 *                 maxLength: 100
 *                 description: País
 *                 example: "México"
 *               postal_code:
 *                 type: string
 *                 maxLength: 20
 *                 description: Código postal
 *                 example: "06720"
 *               phone:
 *                 type: string
 *                 maxLength: 20
 *                 description: Número de teléfono
 *                 example: "+52 55 2789 2000"
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 100
 *                 description: Dirección de correo electrónico
 *                 example: "contacto@hospitalgeneral.gob.mx"
 *               website:
 *                 type: string
 *                 maxLength: 200
 *                 description: Sitio web del hospital
 *                 example: "https://www.hospitalgeneral.gob.mx"
 *               description:
 *                 type: string
 *                 description: Descripción del hospital
 *                 example: "Hospital público de alta especialidad con más de 100 años de servicio"
 *               is_active:
 *                 type: boolean
 *                 description: Estado activo del hospital
 *                 example: true
 *     responses:
 *       200:
 *         description: Hospital actualizado exitosamente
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
 *                   example: "Hospital actualizado exitosamente"
 *                 data:
 *                   $ref: '#/components/schemas/Hospital'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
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
    hospitalValidation.validateId,
    hospitalValidation.validateUpdate, 
    hospitalController.updateHospital
);

/**
 * @swagger
 * /api/hospitals/{id}:
 *   delete:
 *     tags:
 *       - Hospitals
 *     summary: Eliminar hospital (soft delete)
 *     description: |
 *       Desactiva temporalmente un hospital (soft delete).
 *       El hospital se mantiene en la base de datos pero se marca como inactivo.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: deleteHospital
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *     responses:
 *       200:
 *         description: Hospital eliminado exitosamente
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
 *                   example: "Hospital eliminado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     is_active:
 *                       type: boolean
 *                       example: false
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
    hospitalValidation.validateId, 
    hospitalController.deleteHospital
);

/**
 * @swagger
 * /api/hospitals/{id}/permanent:
 *   delete:
 *     tags:
 *       - Hospitals
 *     summary: Eliminar hospital permanentemente
 *     description: |
 *       Elimina permanentemente un hospital de la base de datos.
 *       Esta operación no se puede deshacer.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: destroyHospital
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *     responses:
 *       200:
 *         description: Hospital eliminado permanentemente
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
 *                   example: "Hospital eliminado permanentemente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     deleted:
 *                       type: boolean
 *                       example: true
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
    hospitalValidation.validateId, 
    hospitalController.destroyHospital
);

/**
 * @swagger
 * /api/hospitals/{id}/activate:
 *   patch:
 *     tags:
 *       - Hospitals
 *     summary: Activar hospital
 *     description: |
 *       Reactiva un hospital previamente desactivado.
 *       El hospital vuelve a estar activo y disponible.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: activateHospital
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *     responses:
 *       200:
 *         description: Hospital activado exitosamente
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
 *                   example: "Hospital activado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     is_active:
 *                       type: boolean
 *                       example: true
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
    hospitalValidation.validateId, 
    hospitalController.activateHospital
);

module.exports = router;
    