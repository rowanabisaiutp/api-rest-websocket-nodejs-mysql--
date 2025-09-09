const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const departmentValidation = require('../middleware/departmentValidation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * @swagger
 * /api/departments:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Obtener todos los departamentos
 *     description: Obtiene una lista de departamentos con filtros opcionales
 *     parameters:
 *       - name: hospital_id
 *         in: query
 *         description: ID del hospital para filtrar
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: search
 *         in: query
 *         description: Término de búsqueda en nombre y descripción
 *         required: false
 *         schema:
 *           type: string
 *           example: "cardiología"
 *       - name: limit
 *         in: query
 *         description: Número máximo de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *           example: 20
 *       - name: offset
 *         in: query
 *         description: Número de registros a omitir
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *           example: 0
 *     responses:
 *       200:
 *         description: Lista de departamentos obtenida exitosamente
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
 *                   example: "Departamentos obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     departments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Department'
 *                     count:
 *                       type: integer
 *                       example: 15
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', 
    departmentValidation.validateList,
    departmentController.getAllDepartments
);

/**
 * @swagger
 * /api/departments/search:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Buscar departamentos
 *     description: Busca departamentos con filtros avanzados
 *     parameters:
 *       - name: name
 *         in: query
 *         description: Nombre exacto del departamento
 *         required: false
 *         schema:
 *           type: string
 *           example: "Cardiología"
 *       - name: hospital_id
 *         in: query
 *         description: ID del hospital para filtrar
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: search
 *         in: query
 *         description: Término de búsqueda general
 *         required: false
 *         schema:
 *           type: string
 *           example: "cardio"
 *       - name: limit
 *         in: query
 *         description: Número máximo de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *           example: 20
 *       - name: offset
 *         in: query
 *         description: Número de registros a omitir
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *           example: 0
 *     responses:
 *       200:
 *         description: Búsqueda completada exitosamente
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
 *                   example: "Búsqueda de departamentos completada exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     departments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Department'
 *                     count:
 *                       type: integer
 *                       example: 5
 *                     filters:
 *                       type: object
 *                       description: Filtros aplicados en la búsqueda
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/search', 
    departmentValidation.validateSearch,
    departmentController.searchDepartments
);

/**
 * @swagger
 * /api/departments/stats:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Obtener estadísticas de departamentos
 *     description: Obtiene estadísticas generales de los departamentos
 *     parameters:
 *       - name: hospital_id
 *         in: query
 *         description: ID del hospital para filtrar estadísticas
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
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
 *                   example: "Estadísticas de departamentos obtenidas exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           department_name:
 *                             type: string
 *                             example: "Cardiología"
 *                           total_doctors:
 *                             type: integer
 *                             example: 15
 *                           active_doctors:
 *                             type: integer
 *                             example: 12
 *                           total_appointments:
 *                             type: integer
 *                             example: 150
 *                     count:
 *                       type: integer
 *                       example: 8
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/stats', 
    departmentValidation.validateStats,
    departmentController.getDepartmentStats
);

/**
 * @swagger
 * /api/departments/top-by-doctors:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Obtener departamentos top por doctores
 *     description: Obtiene los departamentos con más doctores asignados
 *     parameters:
 *       - name: hospital_id
 *         in: query
 *         description: ID del hospital para filtrar
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: limit
 *         in: query
 *         description: Número máximo de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *           example: 5
 *     responses:
 *       200:
 *         description: Departamentos top obtenidos exitosamente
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
 *                   example: "Departamentos top por doctores obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     topDepartments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           department_id:
 *                             type: integer
 *                             example: 1
 *                           department_name:
 *                             type: string
 *                             example: "Cardiología"
 *                           hospital_name:
 *                             type: string
 *                             example: "Hospital General"
 *                           total_doctors:
 *                             type: integer
 *                             example: 15
 *                           active_doctors:
 *                             type: integer
 *                             example: 12
 *                     count:
 *                       type: integer
 *                       example: 5
 *                     filters:
 *                       type: object
 *                       properties:
 *                         hospital_id:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 5
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/top-by-doctors', 
    departmentValidation.validateTopDepartments,
    departmentController.getTopDepartmentsByDoctors
);

/**
 * @swagger
 * /api/departments/hospitals/{id}:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Obtener departamentos por hospital
 *     description: Obtiene todos los departamentos de un hospital específico
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del hospital
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: search
 *         in: query
 *         description: Término de búsqueda
 *         required: false
 *         schema:
 *           type: string
 *           example: "cardio"
 *       - name: limit
 *         in: query
 *         description: Número máximo de resultados
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *           example: 20
 *     responses:
 *       200:
 *         description: Departamentos del hospital obtenidos exitosamente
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
 *                   example: "Departamentos del hospital obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     departments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Department'
 *                     total:
 *                       type: integer
 *                       example: 25
 *                     count:
 *                       type: integer
 *                       example: 10
 *                     hospital:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 1
 *                         name:
 *                           type: string
 *                           example: "Hospital General"
 *                         city:
 *                           type: string
 *                           example: "Ciudad de México"
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id', 
    departmentValidation.validateHospitalId,
    departmentValidation.validateDepartmentsByHospital,
    departmentController.getDepartmentsByHospital
);

/**
 * @swagger
 * /api/departments/{id}:
 *   get:
 *     tags:
 *       - Departments
 *     summary: Obtener departamento por ID
 *     description: Obtiene la información de un departamento específico
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del departamento
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Departamento obtenido exitosamente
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
 *                   example: "Departamento obtenido exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     department:
 *                       $ref: '#/components/schemas/Department'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', 
    departmentValidation.validateDepartmentId,
    departmentController.getDepartmentById
);

/**
 * @swagger
 * /api/departments:
 *   post:
 *     tags:
 *       - Departments
 *     summary: Crear nuevo departamento
 *     description: Crea un nuevo departamento (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nombre del departamento
 *                 example: "Cardiología"
 *               description:
 *                 type: string
 *                 description: Descripción del departamento
 *                 example: "Departamento especializado en el tratamiento de enfermedades del corazón"
 *               hospital_id:
 *                 type: integer
 *                 description: ID del hospital al que pertenece
 *                 example: 1
 *               is_active:
 *                 type: boolean
 *                 description: Estado del departamento
 *                 default: true
 *                 example: true
 *     responses:
 *       201:
 *         description: Departamento creado exitosamente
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
 *                   example: "Departamento creado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     department:
 *                       $ref: '#/components/schemas/Department'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       409:
 *         description: Conflicto - Ya existe un departamento con ese nombre
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Ya existe un departamento con ese nombre"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/',
    authenticateToken,
    authorizeRole('admin'),
    departmentValidation.validateCreate,
    departmentController.createDepartment
);

/**
 * @swagger
 * /api/departments/{id}:
 *   put:
 *     tags:
 *       - Departments
 *     summary: Actualizar departamento
 *     description: Actualiza la información de un departamento (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del departamento
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nombre del departamento
 *                 example: "Cardiología Avanzada"
 *               description:
 *                 type: string
 *                 description: Descripción del departamento
 *                 example: "Departamento especializado en el tratamiento avanzado de enfermedades del corazón"
 *               hospital_id:
 *                 type: integer
 *                 description: ID del hospital al que pertenece
 *                 example: 1
 *               is_active:
 *                 type: boolean
 *                 description: Estado del departamento
 *                 example: true
 *     responses:
 *       200:
 *         description: Departamento actualizado exitosamente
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
 *                   example: "Departamento actualizado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     department:
 *                       $ref: '#/components/schemas/Department'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       409:
 *         description: Conflicto - Ya existe un departamento con ese nombre
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Ya existe un departamento con ese nombre"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.put('/:id',
    authenticateToken,
    authorizeRole('admin'),
    departmentValidation.validateDepartmentId,
    departmentValidation.validateUpdate,
    departmentController.updateDepartment
);

/**
 * @swagger
 * /api/departments/{id}/deactivate:
 *   patch:
 *     tags:
 *       - Departments
 *     summary: Desactivar departamento
 *     description: Desactiva un departamento (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del departamento
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Departamento desactivado exitosamente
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
 *                   example: "Departamento desactivado exitosamente"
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
router.patch('/:id/deactivate',
    authenticateToken,
    authorizeRole('admin'),
    departmentValidation.validateDepartmentId,
    departmentController.deactivateDepartment
);

/**
 * @swagger
 * /api/departments/{id}/activate:
 *   patch:
 *     tags:
 *       - Departments
 *     summary: Activar departamento
 *     description: Activa un departamento (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del departamento
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Departamento activado exitosamente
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
 *                   example: "Departamento activado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     department:
 *                       $ref: '#/components/schemas/Department'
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
    departmentValidation.validateDepartmentId,
    departmentController.activateDepartment
);

/**
 * @swagger
 * /api/departments/{id}:
 *   delete:
 *     tags:
 *       - Departments
 *     summary: Eliminar departamento permanentemente
 *     description: Elimina permanentemente un departamento (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del departamento
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Departamento eliminado permanentemente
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
 *                   example: "Departamento eliminado permanentemente"
 *                 data:
 *                   type: null
 *       400:
 *         description: Error - No se puede eliminar porque tiene doctores asignados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No se puede eliminar el departamento porque tiene doctores asignados"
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
    departmentValidation.validateDepartmentId,
    departmentController.destroyDepartment
);

module.exports = router;
