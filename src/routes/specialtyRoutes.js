const express = require('express');
const router = express.Router();
const specialtyController = require('../controllers/specialtyController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const specialtyValidation = require('../middleware/specialtyValidation');

/**
 * @swagger
 * /api/specialties:
 *   get:
 *     tags:
 *       - Especialidades
 *     summary: Obtener todas las especialidades
 *     description: |
 *       Obtiene una lista paginada de todas las especialidades médicas del sistema.
 *       Requiere autenticación.
 *     operationId: getAllSpecialties
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/page'
 *       - $ref: '#/components/parameters/limit'
 *       - $ref: '#/components/parameters/search'
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *         example: true
 *     responses:
 *       '200':
 *         description: Lista de especialidades obtenida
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
 *                     specialties:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Specialty'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         pages:
 *                           type: integer
 *             example:
 *               success: true
 *               message: "Especialidades obtenidas exitosamente"
 *               data:
 *                 specialties:
 *                   - id: 1
 *                     name: "Cardiología"
 *                     description: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades del corazón"
 *                     is_active: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                   - id: 2
 *                     name: "Dermatología"
 *                     description: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades de la piel"
 *                     is_active: true
 *                     created_at: "2024-01-15T10:30:00Z"
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 15
 *                   pages: 2
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', 
    authenticateToken, 
    specialtyValidation.validateList, 
    specialtyController.getAllSpecialties
);

/**
 * @swagger
 * /api/specialties/{id}:
 *   get:
 *     tags:
 *       - Especialidades
 *     summary: Obtener especialidad por ID
 *     description: |
 *       Obtiene los detalles de una especialidad médica específica por su ID.
 *       Requiere autenticación.
 *     operationId: getSpecialtyById
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la especialidad
 *         example: 1
 *     responses:
 *       '200':
 *         description: Especialidad encontrada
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
 *                     specialty:
 *                       $ref: '#/components/schemas/Specialty'
 *             example:
 *               success: true
 *               message: "Especialidad encontrada"
 *               data:
 *                 specialty:
 *                   id: 1
 *                   name: "Cardiología"
 *                   description: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades del corazón"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', 
    authenticateToken, 
    specialtyValidation.validateId, 
    specialtyController.getSpecialtyById
);

/**
 * @swagger
 * /api/specialties:
 *   post:
 *     tags:
 *       - Especialidades
 *     summary: Crear nueva especialidad
 *     description: |
 *       Crea una nueva especialidad médica en el sistema.
 *       Solo administradores pueden crear especialidades.
 *     operationId: createSpecialty
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nombre de la especialidad
 *                 example: "Neurología"
 *               description:
 *                 type: string
 *                 description: Descripción detallada de la especialidad
 *                 example: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades del sistema nervioso"
 *               is_active:
 *                 type: boolean
 *                 description: Estado activo de la especialidad
 *                 default: true
 *                 example: true
 *             required:
 *               - name
 *               - description
 *     responses:
 *       '201':
 *         description: Especialidad creada exitosamente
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
 *                     specialty:
 *                       $ref: '#/components/schemas/Specialty'
 *             example:
 *               success: true
 *               message: "Especialidad creada exitosamente"
 *               data:
 *                 specialty:
 *                   id: 3
 *                   name: "Neurología"
 *                   description: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades del sistema nervioso"
 *                   is_active: true
 *                   created_at: "2024-01-15T10:30:00Z"
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/', 
    authenticateToken, 
    authorizeRole('admin'), 
    specialtyValidation.validateCreate, 
    specialtyController.createSpecialty
);

/**
 * @swagger
 * /api/specialties/{id}:
 *   put:
 *     tags:
 *       - Especialidades
 *     summary: Actualizar especialidad
 *     description: |
 *       Actualiza la información de una especialidad médica existente.
 *       Solo administradores pueden actualizar especialidades.
 *     operationId: updateSpecialty
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la especialidad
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
 *                 description: Nuevo nombre de la especialidad
 *                 example: "Cardiología Intervencionista"
 *               description:
 *                 type: string
 *                 description: Nueva descripción de la especialidad
 *                 example: "Especialidad médica que se encarga del diagnóstico y tratamiento invasivo de las enfermedades del corazón"
 *               is_active:
 *                 type: boolean
 *                 description: Nuevo estado activo de la especialidad
 *                 example: true
 *     responses:
 *       '200':
 *         description: Especialidad actualizada exitosamente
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
 *                     specialty:
 *                       $ref: '#/components/schemas/Specialty'
 *             example:
 *               success: true
 *               message: "Especialidad actualizada exitosamente"
 *               data:
 *                 specialty:
 *                   id: 1
 *                   name: "Cardiología Intervencionista"
 *                   description: "Especialidad médica que se encarga del diagnóstico y tratamiento invasivo de las enfermedades del corazón"
 *                   is_active: true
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
router.put('/:id', 
    authenticateToken, 
    authorizeRole('admin'), 
    specialtyValidation.validateId, 
    specialtyValidation.validateUpdate, 
    specialtyController.updateSpecialty
);

/**
 * @swagger
 * /api/specialties/{id}:
 *   delete:
 *     tags:
 *       - Especialidades
 *     summary: Eliminar especialidad (soft delete)
 *     description: |
 *       Elimina una especialidad médica del sistema (soft delete).
 *       Solo administradores pueden eliminar especialidades.
 *     operationId: deleteSpecialty
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la especialidad
 *         example: 1
 *     responses:
 *       '200':
 *         description: Especialidad eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Especialidad eliminada exitosamente"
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
router.delete('/:id', 
    authenticateToken, 
    authorizeRole('admin'), 
    specialtyValidation.validateId, 
    specialtyController.deleteSpecialty
);

/**
 * @swagger
 * /api/specialties/{id}/permanent:
 *   delete:
 *     tags:
 *       - Especialidades
 *     summary: Eliminar especialidad permanentemente
 *     description: |
 *       Elimina permanentemente una especialidad médica del sistema (hard delete).
 *       Solo administradores pueden realizar esta acción.
 *       ⚠️ Esta acción no se puede deshacer.
 *     operationId: destroySpecialty
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la especialidad
 *         example: 1
 *     responses:
 *       '200':
 *         description: Especialidad eliminada permanentemente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Especialidad eliminada permanentemente"
 *               data:
 *                 id: 1
 *                 permanently_deleted: true
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id/permanent', 
    authenticateToken, 
    authorizeRole('admin'), 
    specialtyValidation.validateId, 
    specialtyController.destroySpecialty
);

/**
 * @swagger
 * /api/specialties/{id}/reactivate:
 *   patch:
 *     tags:
 *       - Especialidades
 *     summary: Reactivar especialidad
 *     description: |
 *       Reactiva una especialidad médica que fue eliminada (soft delete).
 *       Solo administradores pueden reactivar especialidades.
 *     operationId: reactivateSpecialty
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la especialidad
 *         example: 1
 *     responses:
 *       '200':
 *         description: Especialidad reactivada exitosamente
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
 *                     specialty:
 *                       $ref: '#/components/schemas/Specialty'
 *             example:
 *               success: true
 *               message: "Especialidad reactivada exitosamente"
 *               data:
 *                 specialty:
 *                   id: 1
 *                   name: "Cardiología"
 *                   description: "Especialidad médica que se encarga del diagnóstico y tratamiento de las enfermedades del corazón"
 *                   is_active: true
 *                   reactivated_at: "2024-01-15T10:30:00Z"
 *       '401':
 *         $ref: '#/components/responses/UnauthorizedError'
 *       '403':
 *         $ref: '#/components/responses/ForbiddenError'
 *       '404':
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id/reactivate', 
    authenticateToken, 
    authorizeRole('admin'), 
    specialtyValidation.validateId, 
    specialtyController.reactivateSpecialty
);

module.exports = router;
