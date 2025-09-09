const Clinic = require('../models/Clinic');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');
const { sendEmail } = require('../config/email');
const { renderTemplate } = require('../utils/templateEngine');

// Crear nueva clínica (solo admin)
const createClinic = async (req, res) => {
    try {
        const {
            name, address, city, state, country, postal_code, phone, email,
            website, description, is_active
        } = req.body;

        // Verificar si ya existe una clínica con ese nombre
        const existingClinic = await Clinic.findByName(name);
        if (existingClinic) {
            return errorResponse(res, 'Ya existe una clínica con ese nombre', 400);
        }

        const clinicId = await Clinic.create({
            name, address, city, state, country, postal_code, phone, email,
            website, description, is_active: is_active ?? true
        });

        const newClinic = await Clinic.findById(clinicId);

        // Enviar correo de bienvenida si tiene email
        if (email) {
            try {
                const emailContent = await renderTemplate('welcome-clinic.html', {
                    clinicName: name,
                    email: email,
                    address: address,
                    city: city || 'No especificada',
                    registrationDate: new Date().toLocaleDateString('es-ES')
                });

                await sendEmail({
                    to: email,
                    subject: '🏥 Bienvenida a API Citas Médicas',
                    html: emailContent
                });
            } catch (emailError) {
                console.error('Error enviando email de bienvenida:', emailError);
            }
        }

        return createdResponse(res, { clinic: newClinic }, 'Clínica creada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando clínica');
    }
};

// Obtener todas las clínicas
const getAllClinics = async (req, res) => {
    try {
        const { 
            city, state, country, is_active, limit, offset 
        } = req.query;
        
        const options = {};
        if (city) options.city = city;
        if (state) options.state = state;
        if (country) options.country = country;
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const clinics = await Clinic.findAll(options);
        const total = await Clinic.countActive();
        
        return successResponse(res, { 
            clinics, 
            total,
            count: clinics.length 
        }, 'Clínicas obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo clínicas');
    }
};

// Obtener clínica por ID
const getClinicById = async (req, res) => {
    try {
        const { id } = req.params;
        const clinic = await Clinic.findById(id);
        
        if (!clinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }
        
        return successResponse(res, { clinic }, 'Clínica obtenida exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo clínica');
    }
};

// Obtener clínicas por ciudad
const getClinicsByCity = async (req, res) => {
    try {
        const { city } = req.params;
        const { limit, offset, is_active } = req.query;
        
        const options = {};
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);
        if (is_active !== undefined) options.is_active = is_active === 'true';

        const clinics = await Clinic.findByCity(city, options);
        
        return successResponse(res, { 
            clinics, 
            city,
            count: clinics.length 
        }, 'Clínicas por ciudad obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo clínicas por ciudad');
    }
};

// Obtener clínicas con doctores
const getClinicsWithDoctors = async (req, res) => {
    try {
        const { city, limit } = req.query;
        
        const options = {};
        if (city) options.city = city;
        if (limit) options.limit = parseInt(limit);

        const clinics = await Clinic.findWithDoctors(options);
        
        return successResponse(res, { 
            clinics, 
            count: clinics.length 
        }, 'Clínicas con doctores obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo clínicas con doctores');
    }
};

// Actualizar clínica
const updateClinic = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Verificar si la clínica existe
        const existingClinic = await Clinic.findById(id);
        if (!existingClinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        // Si se está cambiando el nombre, verificar que no exista otra con ese nombre
        if (updateData.name && updateData.name !== existingClinic.name) {
            const duplicateName = await Clinic.findByName(updateData.name);
            if (duplicateName) {
                return errorResponse(res, 'Ya existe una clínica con ese nombre', 400);
            }
        }

        const success = await Clinic.update(id, updateData);
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar la clínica', 400);
        }

        const updatedClinic = await Clinic.findById(id);
        return successResponse(res, { clinic: updatedClinic }, 'Clínica actualizada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando clínica');
    }
};

// Eliminar clínica (soft delete)
const deleteClinic = async (req, res) => {
    try {
        const { id } = req.params;

        const existingClinic = await Clinic.findById(id);
        if (!existingClinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const success = await Clinic.delete(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar la clínica', 400);
        }

        return successResponse(res, null, 'Clínica eliminada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando clínica');
    }
};

// Eliminar clínica permanentemente (solo admin)
const destroyClinic = async (req, res) => {
    try {
        const { id } = req.params;

        const existingClinic = await Clinic.findById(id);
        if (!existingClinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const success = await Clinic.destroy(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar permanentemente la clínica', 400);
        }

        return successResponse(res, null, 'Clínica eliminada permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando permanentemente clínica');
    }
};

// Activar clínica
const activateClinic = async (req, res) => {
    try {
        const { id } = req.params;

        const existingClinic = await Clinic.findById(id);
        if (!existingClinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const success = await Clinic.activate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo activar la clínica', 400);
        }

        const activatedClinic = await Clinic.findById(id);
        return successResponse(res, { clinic: activatedClinic }, 'Clínica activada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando clínica');
    }
};

// Obtener estadísticas de clínicas
const getClinicStats = async (req, res) => {
    try {
        const totalActive = await Clinic.countActive();
        const statsByCity = await Clinic.getStatsByCity();
        
        return successResponse(res, { 
            totalActive,
            statsByCity
        }, 'Estadísticas de clínicas obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de clínicas');
    }
};

module.exports = {
    createClinic,
    getAllClinics,
    getClinicById,
    getClinicsByCity,
    getClinicsWithDoctors,
    updateClinic,
    deleteClinic,
    destroyClinic,
    activateClinic,
    getClinicStats
};
