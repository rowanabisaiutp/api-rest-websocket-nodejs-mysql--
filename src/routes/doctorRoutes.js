const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authenticateToken, authorizeRole, authorizeUserOrAdmin } = require('../middleware/auth');
const doctorValidation = require('../middleware/doctorValidation');

/**
 * @swagger
 * /api/doctors:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Obtener todos los doctores
 *     description: Obtiene una lista paginada de doctores con filtros opcionales
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: specialty_id
 *         in: query
 *         description: ID de la especialidad para filtrar
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: is_available
 *         in: query
 *         description: Filtrar por disponibilidad
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: is_verified
 *         in: query
 *         description: Filtrar por estado de verificación
 *         required: false
 *         schema:
 *           type: boolean
 *           example: true
 *       - name: status
 *         in: query
 *         description: Filtrar por estado del doctor
 *         required: false
 *         schema:
 *           type: string
 *           enum: [active, inactive, suspended]
 *           example: active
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
 *                   example: "Doctores obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Doctor'
 *                     total:
 *                       type: integer
 *                       example: 150
 *                     count:
 *                       type: integer
 *                       example: 10
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', 
    authenticateToken, 
    doctorValidation.validateList, 
    doctorController.getAllDoctors
);

/**
 * @swagger
 * /api/doctors/specialty/{specialtyId}:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Obtener doctores por especialidad
 *     description: Obtiene una lista de doctores filtrados por especialidad
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: specialtyId
 *         in: path
 *         required: true
 *         description: ID de la especialidad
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
 *         description: Doctores por especialidad obtenidos exitosamente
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
 *                   example: "Doctores por especialidad obtenidos exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Doctor'
 *                     count:
 *                       type: integer
 *                       example: 5
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/specialty/:specialtyId', 
    authenticateToken, 
    doctorValidation.validateSpecialtyId, 
    doctorController.getDoctorsBySpecialty
);

/**
 * @swagger
 * /api/doctors/{id}:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Obtener doctor por ID
 *     description: Obtiene la información de un doctor específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del doctor
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Doctor obtenido exitosamente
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
 *                   example: "Doctor obtenido exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctor:
 *                       $ref: '#/components/schemas/Doctor'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', 
    authenticateToken, 
    doctorValidation.validateId, 
    doctorController.getDoctorById
);

/**
 * @swagger
 * /api/doctors/profile/me:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Obtener mi perfil de doctor
 *     description: Obtiene el perfil del doctor autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil obtenido exitosamente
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
 *                   example: "Perfil obtenido exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctor:
 *                       $ref: '#/components/schemas/Doctor'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/profile/me', 
    authenticateToken, 
    authorizeRole('doctor'), 
    doctorController.getMyProfile
);

/**
 * @swagger
 * /api/doctors:
 *   post:
 *     tags:
 *       - Doctors
 *     summary: Crear nuevo doctor
 *     description: Crea un nuevo perfil de doctor (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - first_name
 *               - last_name
 *               - license_number
 *             properties:
 *               user_id:
 *                 type: integer
 *                 description: ID del usuario asociado
 *                 example: 1
 *               first_name:
 *                 type: string
 *                 description: Nombre del doctor
 *                 example: "Juan"
 *               last_name:
 *                 type: string
 *                 description: Apellido del doctor
 *                 example: "Pérez"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Fecha de nacimiento
 *                 example: "1985-06-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Género
 *                 example: "male"
 *               phone:
 *                 type: string
 *                 description: Teléfono de contacto
 *                 example: "+52 55 1234 5678"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email de contacto
 *                 example: "juan.perez@hospital.com"
 *               license_number:
 *                 type: string
 *                 description: Número de licencia médica
 *                 example: "LIC123456"
 *               specialty_id:
 *                 type: integer
 *                 description: ID de la especialidad
 *                 example: 1
 *               experience_years:
 *                 type: integer
 *                 description: Años de experiencia
 *                 example: 10
 *               education:
 *                 type: string
 *                 description: Formación académica
 *                 example: "Universidad Nacional de Medicina"
 *               certifications:
 *                 type: string
 *                 description: Certificaciones
 *                 example: "Certificado en Cardiología"
 *               bio:
 *                 type: string
 *                 description: Biografía del doctor
 *                 example: "Especialista en cardiología con 10 años de experiencia"
 *               consultation_fee:
 *                 type: number
 *                 format: float
 *                 description: Tarifa de consulta
 *                 example: 500.00
 *               is_available:
 *                 type: boolean
 *                 description: Disponibilidad para citas
 *                 example: true
 *               working_hours:
 *                 type: string
 *                 description: Horarios de trabajo
 *                 example: "Lunes a Viernes 8:00-18:00"
 *               languages:
 *                 type: string
 *                 description: Idiomas que habla
 *                 example: "Español, Inglés"
 *               insurance_accepted:
 *                 type: string
 *                 description: Seguros aceptados
 *                 example: "IMSS, ISSSTE, Privado"
 *               office_address:
 *                 type: string
 *                 description: Dirección del consultorio
 *                 example: "Av. Reforma 123, CDMX"
 *               emergency_contact:
 *                 type: string
 *                 description: Contacto de emergencia
 *                 example: "María Pérez"
 *               emergency_phone:
 *                 type: string
 *                 description: Teléfono de emergencia
 *                 example: "+52 55 9876 5432"
 *     responses:
 *       201:
 *         description: Doctor creado exitosamente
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
 *                   example: "Doctor creado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctor:
 *                       $ref: '#/components/schemas/Doctor'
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
    doctorValidation.validateCreate, 
    doctorController.createDoctor
);

/**
 * @swagger
 * /api/doctors/{id}:
 *   put:
 *     tags:
 *       - Doctors
 *     summary: Actualizar doctor
 *     description: Actualiza la información de un doctor (solo admin o el propio doctor)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del doctor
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
 *               first_name:
 *                 type: string
 *                 description: Nombre del doctor
 *                 example: "Juan Carlos"
 *               last_name:
 *                 type: string
 *                 description: Apellido del doctor
 *                 example: "Pérez García"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Fecha de nacimiento
 *                 example: "1985-06-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Género
 *                 example: "male"
 *               phone:
 *                 type: string
 *                 description: Teléfono de contacto
 *                 example: "+52 55 1234 5678"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email de contacto
 *                 example: "juan.perez@hospital.com"
 *               license_number:
 *                 type: string
 *                 description: Número de licencia médica
 *                 example: "LIC123456"
 *               specialty_id:
 *                 type: integer
 *                 description: ID de la especialidad
 *                 example: 1
 *               experience_years:
 *                 type: integer
 *                 description: Años de experiencia
 *                 example: 12
 *               education:
 *                 type: string
 *                 description: Formación académica
 *                 example: "Universidad Nacional de Medicina"
 *               certifications:
 *                 type: string
 *                 description: Certificaciones
 *                 example: "Certificado en Cardiología"
 *               bio:
 *                 type: string
 *                 description: Biografía del doctor
 *                 example: "Especialista en cardiología con 12 años de experiencia"
 *               consultation_fee:
 *                 type: number
 *                 format: float
 *                 description: Tarifa de consulta
 *                 example: 600.00
 *               is_available:
 *                 type: boolean
 *                 description: Disponibilidad para citas
 *                 example: true
 *               working_hours:
 *                 type: string
 *                 description: Horarios de trabajo
 *                 example: "Lunes a Viernes 8:00-18:00"
 *               languages:
 *                 type: string
 *                 description: Idiomas que habla
 *                 example: "Español, Inglés"
 *               insurance_accepted:
 *                 type: string
 *                 description: Seguros aceptados
 *                 example: "IMSS, ISSSTE, Privado"
 *               office_address:
 *                 type: string
 *                 description: Dirección del consultorio
 *                 example: "Av. Reforma 123, CDMX"
 *               emergency_contact:
 *                 type: string
 *                 description: Contacto de emergencia
 *                 example: "María Pérez"
 *               emergency_phone:
 *                 type: string
 *                 description: Teléfono de emergencia
 *                 example: "+52 55 9876 5432"
 *     responses:
 *       200:
 *         description: Doctor actualizado exitosamente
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
 *                   example: "Doctor actualizado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctor:
 *                       $ref: '#/components/schemas/Doctor'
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
    authorizeUserOrAdmin, 
    doctorValidation.validateId, 
    doctorValidation.validateUpdate, 
    doctorController.updateDoctor
);

/**
 * @swagger
 * /api/doctors/{id}:
 *   delete:
 *     tags:
 *       - Doctors
 *     summary: Desactivar doctor
 *     description: Desactiva un doctor (soft delete - solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del doctor
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Doctor desactivado exitosamente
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
 *                   example: "Doctor desactivado exitosamente"
 *                 data:
 *                   type: null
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
    doctorValidation.validateId, 
    doctorController.deleteDoctor
);

/**
 * @swagger
 * /api/doctors/{id}/permanent:
 *   delete:
 *     tags:
 *       - Doctors
 *     summary: Eliminar doctor permanentemente
 *     description: Elimina permanentemente un doctor de la base de datos (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del doctor
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Doctor eliminado permanentemente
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
 *                   example: "Doctor eliminado permanentemente"
 *                 data:
 *                   type: null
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
    doctorValidation.validateId, 
    doctorController.destroyDoctor
);

/**
 * @swagger
 * /api/doctors/{id}/verify:
 *   patch:
 *     tags:
 *       - Doctors
 *     summary: Verificar doctor
 *     description: Marca un doctor como verificado (solo administradores)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID del doctor
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Doctor verificado exitosamente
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
 *                   example: "Doctor verificado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     doctor:
 *                       $ref: '#/components/schemas/Doctor'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.patch('/:id/verify', 
    authenticateToken, 
    authorizeRole('admin'), 
    doctorValidation.validateId, 
    doctorController.verifyDoctor
);

module.exports = router;
