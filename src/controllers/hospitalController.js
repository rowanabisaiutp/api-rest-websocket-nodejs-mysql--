const Hospital = require('../models/Hospital');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');
const { sendEmail } = require('../config/email');
const { renderTemplate } = require('../utils/templateEngine');

// Crear nuevo hospital (solo admin)
const createHospital = async (req, res) => {
    try {
        const {
            name, address, city, state, country, postal_code, phone, email,
            website, description, is_active
        } = req.body;

        // Verificar si ya existe un hospital con ese nombre
        const existingHospital = await Hospital.findByName(name);
        if (existingHospital) {
            return errorResponse(res, 'Ya existe un hospital con ese nombre', 400);
        }

        const hospitalId = await Hospital.create({
            name, address, city, state, country, postal_code, phone, email,
            website, description, is_active: is_active ?? true
        });

        const newHospital = await Hospital.findById(hospitalId);

        // Enviar correo de bienvenida si tiene email
        if (email) {
            try {
                const emailContent = await renderTemplate('welcome-hospital.html', {
                    hospitalName: name,
                    email: email,
                    address: address,
                    city: city || 'No especificada',
                    registrationDate: new Date().toLocaleDateString('es-ES')
                });

                await sendEmail({
                    to: email,
                    subject: '🏥 Bienvenido a API Citas Médicas',
                    html: emailContent
                });
            } catch (emailError) {
                console.error('Error enviando email de bienvenida:', emailError);
            }
        }

        return createdResponse(res, { hospital: newHospital }, 'Hospital creado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando hospital');
    }
};

// Obtener todos los hospitales
const getAllHospitals = async (req, res) => {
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

        const hospitals = await Hospital.findAll(options);
        const total = await Hospital.countActive();
        
        return successResponse(res, { 
            hospitals, 
            total,
            count: hospitals.length 
        }, 'Hospitales obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo hospitales');
    }
};

// Obtener hospital por ID
const getHospitalById = async (req, res) => {
    try {
        const { id } = req.params;
        const hospital = await Hospital.findById(id);
        
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }
        
        return successResponse(res, { hospital }, 'Hospital obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo hospital');
    }
};

// Obtener hospitales por ciudad
const getHospitalsByCity = async (req, res) => {
    try {
        const { city } = req.params;
        const { limit, offset, is_active } = req.query;
        
        const options = {};
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);
        if (is_active !== undefined) options.is_active = is_active === 'true';

        const hospitals = await Hospital.findByCity(city, options);
        
        return successResponse(res, { 
            hospitals, 
            city,
            count: hospitals.length 
        }, 'Hospitales por ciudad obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo hospitales por ciudad');
    }
};

// Obtener hospitales con doctores
const getHospitalsWithDoctors = async (req, res) => {
    try {
        const { city, limit } = req.query;
        
        const options = {};
        if (city) options.city = city;
        if (limit) options.limit = parseInt(limit);

        const hospitals = await Hospital.findWithDoctors(options);
        
        return successResponse(res, { 
            hospitals, 
            count: hospitals.length 
        }, 'Hospitales con doctores obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo hospitales con doctores');
    }
};

// Actualizar hospital
const updateHospital = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Verificar si el hospital existe
        const existingHospital = await Hospital.findById(id);
        if (!existingHospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        // Si se está cambiando el nombre, verificar que no exista otro con ese nombre
        if (updateData.name && updateData.name !== existingHospital.name) {
            const duplicateName = await Hospital.findByName(updateData.name);
            if (duplicateName) {
                return errorResponse(res, 'Ya existe un hospital con ese nombre', 400);
            }
        }

        const success = await Hospital.update(id, updateData);
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar el hospital', 400);
        }

        const updatedHospital = await Hospital.findById(id);
        return successResponse(res, { hospital: updatedHospital }, 'Hospital actualizado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando hospital');
    }
};

// Eliminar hospital (soft delete)
const deleteHospital = async (req, res) => {
    try {
        const { id } = req.params;

        const existingHospital = await Hospital.findById(id);
        if (!existingHospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const success = await Hospital.delete(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar el hospital', 400);
        }

        return successResponse(res, null, 'Hospital eliminado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando hospital');
    }
};

// Eliminar hospital permanentemente (solo admin)
const destroyHospital = async (req, res) => {
    try {
        const { id } = req.params;

        const existingHospital = await Hospital.findById(id);
        if (!existingHospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const success = await Hospital.destroy(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar permanentemente el hospital', 400);
        }

        return successResponse(res, null, 'Hospital eliminado permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando permanentemente hospital');
    }
};

// Activar hospital
const activateHospital = async (req, res) => {
    try {
        const { id } = req.params;

        const existingHospital = await Hospital.findById(id);
        if (!existingHospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const success = await Hospital.activate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo activar el hospital', 400);
        }

        const activatedHospital = await Hospital.findById(id);
        return successResponse(res, { hospital: activatedHospital }, 'Hospital activado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando hospital');
    }
};

// Obtener estadísticas de hospitales
const getHospitalStats = async (req, res) => {
    try {
        const totalActive = await Hospital.countActive();
        const statsByCity = await Hospital.getStatsByCity();
        
        return successResponse(res, { 
            totalActive,
            statsByCity
        }, 'Estadísticas de hospitales obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de hospitales');
    }
};

module.exports = {
    createHospital,
    getAllHospitals,
    getHospitalById,
    getHospitalsByCity,
    getHospitalsWithDoctors,
    updateHospital,
    deleteHospital,
    destroyHospital,
    activateHospital,
    getHospitalStats
};
