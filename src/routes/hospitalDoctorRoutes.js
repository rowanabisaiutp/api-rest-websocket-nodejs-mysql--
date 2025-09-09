const express = require('express');
const router = express.Router();
const hospitalDoctorController = require('../controllers/hospitalDoctorController');
const hospitalDoctorValidation = require('../middleware/hospitalDoctorValidation');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/doctors:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener doctores de un hospital
 *     description: |
 *       Obtiene la lista de doctores asignados a un hospital específico.
 *       Permite filtrar por especialidad, departamento y estado activo.
 *       Incluye información del doctor y su relación con el hospital.
 *     operationId: getDoctorsByHospital
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *       - name: specialty
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por especialidad en el hospital
 *         example: "Cardiología"
 *       - name: department
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por departamento
 *         example: "Cardiología"
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo de la relación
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
 *         description: Lista de doctores obtenida exitosamente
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
 *                   example: "Doctores del hospital obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/HospitalDoctor'
 *                     total:
 *                       type: integer
 *                       description: Total de doctores en el hospital
 *                       example: 25
 *                     count:
 *                       type: integer
 *                       description: Número de doctores en la respuesta actual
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
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/doctors', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorValidation.validateGetDoctorsByHospital,
    hospitalDoctorController.getDoctorsByHospital
);

/**
 * @swagger
 * /api/hospital-doctors/doctors/{id}/hospitals:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener hospitales de un doctor
 *     description: |
 *       Obtiene la lista de hospitales donde trabaja un doctor específico.
 *       Incluye información del hospital y detalles de la relación laboral.
 *     operationId: getHospitalsByDoctor
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del doctor
 *         example: 1
 *       - name: is_active
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo de la relación
 *         example: true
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
 *                   example: "Hospitales del doctor obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     hospitals:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/HospitalDoctor'
 *                     total:
 *                       type: integer
 *                       description: Total de hospitales del doctor
 *                       example: 3
 *                     doctor:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 1
 *                         name:
 *                           type: string
 *                           example: "Dr. Juan Pérez"
 *                         specialty:
 *                           type: string
 *                           example: "Cardiología"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/doctors/:id/hospitals', 
    hospitalDoctorValidation.validateDoctorId,
    hospitalDoctorValidation.validateGetHospitalsByDoctor,
    hospitalDoctorController.getHospitalsByDoctor
);

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/doctors/available:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Buscar doctores disponibles en un hospital
 *     description: |
 *       Busca doctores disponibles en un hospital específico.
 *       Permite filtrar por especialidad, departamento y fechas disponibles.
 *       Útil para agendar citas médicas.
 *     operationId: findAvailableDoctors
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *       - name: specialty
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por especialidad
 *         example: "Cardiología"
 *       - name: department
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por departamento
 *         example: "Cardiología"
 *       - name: available_dates
 *         in: query
 *         schema:
 *           type: boolean
 *         description: Solo doctores con fechas disponibles
 *         example: true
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
 *         description: Doctores disponibles obtenidos exitosamente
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
 *                   example: "Doctores disponibles obtenidos exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HospitalDoctor'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/doctors/available', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorValidation.validateFindAvailableDoctors,
    hospitalDoctorController.findAvailableDoctors
);

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/specialty-stats:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener estadísticas de especialidades por hospital
 *     description: |
 *       Obtiene estadísticas de las especialidades médicas disponibles en un hospital.
 *       Muestra el número de doctores por cada especialidad.
 *     operationId: getSpecialtyStatsByHospital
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
 *                   example: "Estadísticas de especialidades obtenidas exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       specialty_in_hospital:
 *                         type: string
 *                         example: "Cardiología"
 *                       total:
 *                         type: integer
 *                         example: 8
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/specialty-stats', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorController.getSpecialtyStatsByHospital
);

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/department-stats:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener estadísticas de departamentos por hospital
 *     description: |
 *       Obtiene estadísticas de los departamentos médicos de un hospital.
 *       Muestra el número de doctores por cada departamento.
 *     operationId: getDepartmentStatsByHospital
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
 *         description: Estadísticas de departamentos obtenidas exitosamente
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       department:
 *                         type: string
 *                         example: "Cardiología"
 *                       total:
 *                         type: integer
 *                         example: 12
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/department-stats', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorController.getDepartmentStatsByHospital
);

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/departments/{department}/doctors:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener doctores por departamento
 *     description: |
 *       Obtiene la lista de doctores de un departamento específico en un hospital.
 *       Permite filtrar por especialidad dentro del departamento.
 *     operationId: getDoctorsByDepartment
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *       - name: department
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre del departamento
 *         example: "Cardiología"
 *       - name: specialty
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por especialidad dentro del departamento
 *         example: "Cardiología Intervencionista"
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
 *         description: Doctores del departamento obtenidos exitosamente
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
 *                   example: "Doctores del departamento obtenidos exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HospitalDoctor'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/departments/:department/doctors', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorValidation.validateDepartment,
    hospitalDoctorController.getDoctorsByDepartment
);

/**
 * @swagger
 * /api/hospital-doctors/hospitals/{id}/positions/{position}/doctors:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener doctores por posición
 *     description: |
 *       Obtiene la lista de doctores con una posición específica en un hospital.
 *       Permite filtrar por departamento dentro de la posición.
 *     operationId: getDoctorsByPosition
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del hospital
 *         example: 1
 *       - name: position
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Posición del doctor
 *         example: "Jefe de Departamento"
 *       - name: department
 *         in: query
 *         schema:
 *           type: string
 *         description: Filtrar por departamento
 *         example: "Cardiología"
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
 *         description: Doctores por posición obtenidos exitosamente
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
 *                   example: "Doctores por posición obtenidos exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HospitalDoctor'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/hospitals/:id/positions/:position/doctors', 
    hospitalDoctorValidation.validateHospitalId,
    hospitalDoctorValidation.validatePosition,
    hospitalDoctorController.getDoctorsByPosition
);

/**
 * @swagger
 * /api/hospital-doctors/{id}:
 *   get:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Obtener relación hospital-doctor por ID
 *     description: |
 *       Obtiene los detalles de una relación específica entre un hospital y un doctor.
 *       Incluye información completa de la asignación laboral.
 *     operationId: getRelationById
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la relación hospital-doctor
 *         example: 1
 *     responses:
 *       200:
 *         description: Relación hospital-doctor obtenida exitosamente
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
 *                   example: "Relación hospital-doctor obtenida exitosamente"
 *                 data:
 *                   $ref: '#/components/schemas/HospitalDoctor'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', 
    hospitalDoctorValidation.validateRelationId,
    hospitalDoctorController.getRelationById
);

/**
 * @swagger
 * /api/hospital-doctors:
 *   post:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Asignar doctor a hospital
 *     description: |
 *       Crea una nueva relación entre un doctor y un hospital.
 *       Permite especificar detalles como especialidad, departamento, posición y horarios.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: assignDoctorToHospital
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - hospital_id
 *               - doctor_id
 *             properties:
 *               hospital_id:
 *                 type: integer
 *                 description: ID del hospital
 *                 example: 1
 *               doctor_id:
 *                 type: integer
 *                 description: ID del doctor
 *                 example: 1
 *               start_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de inicio de la relación laboral
 *                 example: "2024-01-15"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de fin de la relación laboral (opcional)
 *                 example: "2024-12-31"
 *               schedule_info:
 *                 type: string
 *                 description: Información del horario de trabajo
 *                 example: "Lunes a Viernes 8:00 AM - 5:00 PM"
 *               specialty_in_hospital:
 *                 type: string
 *                 description: Especialidad del doctor en este hospital
 *                 example: "Cardiología"
 *               consultation_fee:
 *                 type: number
 *                 format: float
 *                 description: Tarifa de consulta en este hospital
 *                 example: 150.00
 *               department:
 *                 type: string
 *                 description: Departamento donde trabaja el doctor
 *                 example: "Cardiología"
 *               position:
 *                 type: string
 *                 description: Posición o cargo del doctor
 *                 example: "Médico Especialista"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales sobre la relación
 *                 example: "Doctor con experiencia en procedimientos invasivos"
 *     responses:
 *       201:
 *         description: Doctor asignado al hospital exitosamente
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
 *                   example: "Doctor asignado al hospital exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     relation:
 *                       $ref: '#/components/schemas/HospitalDoctor'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       409:
 *         description: Conflicto - El doctor ya está asignado a este hospital
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "El doctor ya está asignado a este hospital"
 *               error: "CONFLICT"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/',
    authenticateToken,
    authorizeRole('admin'),
    hospitalDoctorValidation.validateAssign,
    hospitalDoctorController.assignDoctorToHospital
);

/**
 * @swagger
 * /api/hospital-doctors/{id}:
 *   put:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Actualizar relación hospital-doctor
 *     description: |
 *       Actualiza los detalles de una relación existente entre un hospital y un doctor.
 *       Permite modificar especialidad, departamento, posición, horarios y otros detalles.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: updateRelation
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la relación hospital-doctor
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de inicio de la relación laboral
 *                 example: "2024-01-15"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 description: Fecha de fin de la relación laboral
 *                 example: "2024-12-31"
 *               schedule_info:
 *                 type: string
 *                 description: Información del horario de trabajo
 *                 example: "Lunes a Viernes 8:00 AM - 5:00 PM"
 *               specialty_in_hospital:
 *                 type: string
 *                 description: Especialidad del doctor en este hospital
 *                 example: "Cardiología"
 *               consultation_fee:
 *                 type: number
 *                 format: float
 *                 description: Tarifa de consulta en este hospital
 *                 example: 150.00
 *               department:
 *                 type: string
 *                 description: Departamento donde trabaja el doctor
 *                 example: "Cardiología"
 *               position:
 *                 type: string
 *                 description: Posición o cargo del doctor
 *                 example: "Médico Especialista"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales sobre la relación
 *                 example: "Doctor con experiencia en procedimientos invasivos"
 *               is_active:
 *                 type: boolean
 *                 description: Estado activo de la relación
 *                 example: true
 *     responses:
 *       200:
 *         description: Relación hospital-doctor actualizada exitosamente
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
 *                   example: "Relación hospital-doctor actualizada exitosamente"
 *                 data:
 *                   $ref: '#/components/schemas/HospitalDoctor'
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
    hospitalDoctorValidation.validateRelationId,
    hospitalDoctorValidation.validateUpdate,
    hospitalDoctorController.updateRelation
);

/**
 * @swagger
 * /api/hospital-doctors/{id}/deactivate:
 *   patch:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Desactivar relación hospital-doctor
 *     description: |
 *       Desactiva temporalmente una relación entre un hospital y un doctor.
 *       La relación se mantiene en la base de datos pero se marca como inactiva.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: deactivateRelation
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la relación hospital-doctor
 *         example: 1
 *     responses:
 *       200:
 *         description: Relación hospital-doctor desactivada exitosamente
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
 *                   example: "Relación hospital-doctor desactivada exitosamente"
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
router.patch('/:id/deactivate',
    authenticateToken,
    authorizeRole('admin'),
    hospitalDoctorValidation.validateRelationId,
    hospitalDoctorController.deactivateRelation
);

/**
 * @swagger
 * /api/hospital-doctors/{id}/activate:
 *   patch:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Activar relación hospital-doctor
 *     description: |
 *       Reactiva una relación previamente desactivada entre un hospital y un doctor.
 *       La relación vuelve a estar activa y disponible.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: activateRelation
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la relación hospital-doctor
 *         example: 1
 *     responses:
 *       200:
 *         description: Relación hospital-doctor activada exitosamente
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
 *                   example: "Relación hospital-doctor activada exitosamente"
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
    hospitalDoctorValidation.validateRelationId,
    hospitalDoctorController.activateRelation
);

/**
 * @swagger
 * /api/hospital-doctors/{id}:
 *   delete:
 *     tags:
 *       - Hospital-Doctor Relations
 *     summary: Eliminar relación hospital-doctor permanentemente
 *     description: |
 *       Elimina permanentemente una relación entre un hospital y un doctor.
 *       Esta operación no se puede deshacer.
 *       Solo administradores pueden realizar esta operación.
 *     operationId: destroyRelation
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la relación hospital-doctor
 *         example: 1
 *     responses:
 *       200:
 *         description: Relación hospital-doctor eliminada exitosamente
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
 *                   example: "Relación hospital-doctor eliminada exitosamente"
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
router.delete('/:id',
    authenticateToken,
    authorizeRole('admin'),
    hospitalDoctorValidation.validateRelationId,
    hospitalDoctorController.destroyRelation
);

module.exports = router;
