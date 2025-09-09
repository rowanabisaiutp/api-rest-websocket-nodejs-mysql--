const express = require('express');
const router = express.Router();
const clinicDoctorController = require('../controllers/clinicDoctorController');
const clinicDoctorValidation = require('../middleware/clinicDoctorValidation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// ============================================================================
// RUTAS PÚBLICAS (solo lectura)
// ============================================================================

/**
 * @swagger
 * /api/clinic-doctors/clinics/{id}/doctors:
 *   get:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Obtener doctores de una clínica
 *     description: |
 *       Obtiene todos los doctores asignados a una clínica específica.
 *       Incluye información del doctor y detalles de la relación.
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo de la relación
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
 *     responses:
 *       200:
 *         description: Doctores de la clínica obtenidos exitosamente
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
 *                   example: Doctores de la clínica obtenidos exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctors:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/Doctor'
 *                           - type: object
 *                             properties:
 *                               relation_id:
 *                                 type: integer
 *                                 example: 1
 *                               start_date:
 *                                 type: string
 *                                 format: date
 *                                 example: 2024-01-01
 *                               end_date:
 *                                 type: string
 *                                 format: date
 *                                 example: 2024-12-31
 *                               specialty_in_clinic:
 *                                 type: string
 *                                 example: Cardiología
 *                               consultation_fee:
 *                                 type: number
 *                                 format: decimal
 *                                 example: 150.00
 *                               is_active:
 *                                 type: boolean
 *                                 example: true
 *                     clinic_id:
 *                       type: integer
 *                       example: 1
 *                     count:
 *                       type: integer
 *                       example: 5
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/clinics/:id/doctors', 
    clinicDoctorValidation.validateClinicId,
    clinicDoctorValidation.validateGetDoctorsByClinic,
    clinicDoctorController.getDoctorsByClinic
);

/**
 * @swagger
 * /api/clinic-doctors/doctors/{id}/clinics:
 *   get:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Obtener clínicas de un doctor
 *     description: |
 *       Obtiene todas las clínicas donde un doctor está asignado.
 *       Incluye información de la clínica y detalles de la relación.
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID del doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_active
 *         in: query
 *         description: Filtrar por estado activo de la relación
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
 *     responses:
 *       200:
 *         description: Clínicas del doctor obtenidas exitosamente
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
 *                   example: Clínicas del doctor obtenidas exitosamente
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
 *                               relation_id:
 *                                 type: integer
 *                                 example: 1
 *                               start_date:
 *                                 type: string
 *                                 format: date
 *                                 example: 2024-01-01
 *                               end_date:
 *                                 type: string
 *                                 format: date
 *                                 example: 2024-12-31
 *                               specialty_in_clinic:
 *                                 type: string
 *                                 example: Cardiología
 *                               consultation_fee:
 *                                 type: number
 *                                 format: decimal
 *                                 example: 150.00
 *                               is_active:
 *                                 type: boolean
 *                                 example: true
 *                     doctor_id:
 *                       type: integer
 *                       example: 1
 *                     count:
 *                       type: integer
 *                       example: 3
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/doctors/:id/clinics', 
    clinicDoctorValidation.validateDoctorId,
    clinicDoctorValidation.validateGetClinicsByDoctor,
    clinicDoctorController.getClinicsByDoctor
);

/**
 * @swagger
 * /api/clinic-doctors/clinics/{id}/doctors/available:
 *   get:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Buscar doctores disponibles para una clínica
 *     description: |
 *       Busca doctores que no están asignados a la clínica especificada
 *       y que están disponibles para ser asignados.
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la clínica
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: specialty_id
 *         in: query
 *         description: Filtrar por especialidad
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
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
 *         description: Doctores disponibles encontrados exitosamente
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
 *                   example: Doctores disponibles encontrados exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Doctor'
 *                     clinic_id:
 *                       type: integer
 *                       example: 1
 *                     count:
 *                       type: integer
 *                       example: 8
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/clinics/:id/doctors/available', 
    clinicDoctorValidation.validateClinicId,
    clinicDoctorValidation.validateFindAvailableDoctors,
    clinicDoctorController.findAvailableDoctors
);

/**
 * @swagger
 * /api/clinic-doctors/clinics/{id}/specialty-stats:
 *   get:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Obtener estadísticas de especialidades por clínica
 *     description: |
 *       Obtiene estadísticas de las especialidades de los doctores
 *       asignados a una clínica específica.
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
 *         description: Estadísticas de especialidades obtenidas exitosamente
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
 *                   example: Estadísticas de especialidades obtenidas exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     clinic_id:
 *                       type: integer
 *                       example: 1
 *                     specialty_stats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           specialty_id:
 *                             type: integer
 *                             example: 1
 *                           specialty_name:
 *                             type: string
 *                             example: Cardiología
 *                           doctor_count:
 *                             type: integer
 *                             example: 3
 *                           avg_consultation_fee:
 *                             type: number
 *                             format: decimal
 *                             example: 150.00
 *                     total_doctors:
 *                       type: integer
 *                       example: 8
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/clinics/:id/specialty-stats', 
    clinicDoctorValidation.validateClinicId,
    clinicDoctorController.getSpecialtyStatsByClinic
);

/**
 * @swagger
 * /api/clinic-doctors/{id}:
 *   get:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Obtener relación clínica-doctor por ID
 *     description: |
 *       Obtiene los detalles completos de una relación específica
 *       entre clínica y doctor.
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la relación clínica-doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Relación clínica-doctor obtenida exitosamente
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
 *                   example: Relación clínica-doctor obtenida exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/ClinicDoctor'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', 
    clinicDoctorValidation.validateRelationId,
    clinicDoctorController.getRelationById
);

// ============================================================================
// RUTAS PROTEGIDAS (solo admin)
// ============================================================================

/**
 * @swagger
 * /api/clinic-doctors:
 *   post:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Asignar doctor a clínica
 *     description: |
 *       Crea una nueva relación entre un doctor y una clínica.
 *       Requiere autenticación de administrador.
 *       Verifica que el doctor y la clínica existan y que no haya
 *       una relación duplicada.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateClinicDoctor'
 *           example:
 *             clinic_id: 1
 *             doctor_id: 5
 *             start_date: 2024-01-01
 *             end_date: 2024-12-31
 *             schedule_info: Lunes a Viernes 9:00-17:00
 *             specialty_in_clinic: Cardiología
 *             consultation_fee: 150.00
 *             notes: Doctor especialista en cardiología intervencionista
 *     responses:
 *       201:
 *         description: Doctor asignado a la clínica exitosamente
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
 *                   example: Doctor asignado a la clínica exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/ClinicDoctor'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       409:
 *         description: Conflicto - El doctor ya está asignado a esta clínica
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
 *                   example: El doctor ya está asignado a esta clínica
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/',
    authenticateToken,
    authorizeRole('admin'),
    clinicDoctorValidation.validateAssign,
    clinicDoctorController.assignDoctorToClinic
);

/**
 * @swagger
 * /api/clinic-doctors/{id}:
 *   put:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Actualizar relación clínica-doctor
 *     description: |
 *       Actualiza los datos de una relación existente entre clínica y doctor.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la relación clínica-doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateClinicDoctor'
 *           example:
 *             start_date: 2024-02-01
 *             end_date: 2024-11-30
 *             schedule_info: Lunes a Jueves 8:00-16:00
 *             specialty_in_clinic: Cardiología Pediátrica
 *             consultation_fee: 175.00
 *             notes: Actualización de horarios y especialización
 *     responses:
 *       200:
 *         description: Relación clínica-doctor actualizada exitosamente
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
 *                   example: Relación clínica-doctor actualizada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/ClinicDoctor'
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
    clinicDoctorValidation.validateRelationId,
    clinicDoctorValidation.validateUpdate,
    clinicDoctorController.updateRelation
);

/**
 * @swagger
 * /api/clinic-doctors/{id}/deactivate:
 *   patch:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Desactivar relación clínica-doctor
 *     description: |
 *       Desactiva una relación entre clínica y doctor (soft delete).
 *       La relación se marca como inactiva pero no se elimina permanentemente.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la relación clínica-doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Relación clínica-doctor desactivada exitosamente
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
 *                   example: Relación clínica-doctor desactivada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/ClinicDoctor'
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
    clinicDoctorValidation.validateRelationId,
    clinicDoctorController.deactivateRelation
);

/**
 * @swagger
 * /api/clinic-doctors/{id}/activate:
 *   patch:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Activar relación clínica-doctor
 *     description: |
 *       Reactiva una relación entre clínica y doctor que estaba desactivada.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la relación clínica-doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Relación clínica-doctor activada exitosamente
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
 *                   example: Relación clínica-doctor activada exitosamente
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/ClinicDoctor'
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
    clinicDoctorValidation.validateRelationId,
    clinicDoctorController.activateRelation
);

/**
 * @swagger
 * /api/clinic-doctors/{id}:
 *   delete:
 *     tags:
 *       - Relaciones Clínica-Doctor
 *     summary: Eliminar relación clínica-doctor permanentemente
 *     description: |
 *       Elimina permanentemente una relación entre clínica y doctor.
 *       Esta acción no se puede deshacer.
 *       Requiere autenticación de administrador.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID de la relación clínica-doctor
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Relación clínica-doctor eliminada permanentemente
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
 *                   example: Relación clínica-doctor eliminada permanentemente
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
    clinicDoctorValidation.validateRelationId,
    clinicDoctorController.destroyRelation
);

module.exports = router;