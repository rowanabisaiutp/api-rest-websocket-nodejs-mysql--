const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');

// Crear nuevo doctor (solo admin)
const createDoctor = async (req, res) => {
    try {
        const {
            user_id, first_name, last_name, date_of_birth, gender, phone, email,
            license_number, specialty_id, experience_years, education, certifications,
            bio, consultation_fee, is_available, working_hours, languages,
            insurance_accepted, office_address, emergency_contact, emergency_phone
        } = req.body;

        // Verificar si el usuario existe
        const user = await User.findById(user_id);
        if (!user) {
            return errorResponse(res, 'Usuario no encontrado', 400);
        }

        // Verificar si ya existe un doctor con ese usuario
        const existingDoctor = await Doctor.findByUserId(user_id);
        if (existingDoctor) {
            return errorResponse(res, 'Este usuario ya tiene un perfil de doctor', 400);
        }

        // Verificar si ya existe un doctor con esa licencia
        const duplicateLicense = await Doctor.findByLicense(license_number);
        if (duplicateLicense) {
            return errorResponse(res, 'Ya existe un doctor con ese número de licencia', 400);
        }

        const doctorId = await Doctor.create({
            user_id, first_name, last_name, date_of_birth, gender, phone, email,
            license_number, specialty_id, experience_years, education, certifications,
            bio, consultation_fee, is_available: is_available ?? true, working_hours, languages,
            insurance_accepted, office_address, emergency_contact, emergency_phone
        });

        const newDoctor = await Doctor.findById(doctorId);
        return createdResponse(res, { doctor: newDoctor }, 'Doctor creado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando doctor');
    }
};

// Obtener todos los doctores
const getAllDoctors = async (req, res) => {
    try {
        const { 
            specialty_id, is_available, is_verified, status, limit, offset 
        } = req.query;
        
        const options = {};
        if (specialty_id) options.specialty_id = parseInt(specialty_id);
        if (is_available !== undefined) options.is_available = is_available === 'true';
        if (is_verified !== undefined) options.is_verified = is_verified === 'true';
        if (status) options.status = status;
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const doctors = await Doctor.findAll(options);
        const total = await Doctor.countActive();
        
        return successResponse(res, { 
            doctors, 
            total,
            count: doctors.length 
        }, 'Doctores obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores');
    }
};

// Obtener doctor por ID
const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;
        const doctor = await Doctor.findById(id);
        
        if (!doctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }
        
        return successResponse(res, { doctor }, 'Doctor obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctor');
    }
};

// Obtener doctores por especialidad
const getDoctorsBySpecialty = async (req, res) => {
    try {
        const { specialtyId } = req.params;
        const { limit, offset } = req.query;
        
        const options = {};
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const doctors = await Doctor.findBySpecialty(parseInt(specialtyId), options);
        
        return successResponse(res, { 
            doctors,
            count: doctors.length 
        }, 'Doctores por especialidad obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores por especialidad');
    }
};

// Actualizar doctor (solo admin o el propio doctor)
const updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        
        // Verificar si existe el doctor
        const existingDoctor = await Doctor.findById(id);
        if (!existingDoctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }
        
        // Si se está cambiando la licencia, verificar que no exista otra
        if (updateData.license_number && updateData.license_number !== existingDoctor.license_number) {
            const duplicateLicense = await Doctor.findByLicense(updateData.license_number);
            if (duplicateLicense) {
                return errorResponse(res, 'Ya existe un doctor con ese número de licencia', 400);
            }
        }
        
        const updated = await Doctor.update(id, updateData);
        if (!updated) {
            return errorResponse(res, 'No se pudo actualizar el doctor', 500);
        }
        
        const updatedDoctor = await Doctor.findById(id);
        return successResponse(res, { doctor: updatedDoctor }, 'Doctor actualizado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando doctor');
    }
};

// Desactivar doctor (soft delete - solo admin)
const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe el doctor
        const existingDoctor = await Doctor.findById(id);
        if (!existingDoctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }
        
        const deleted = await Doctor.delete(id);
        if (!deleted) {
            return errorResponse(res, 'No se pudo desactivar el doctor', 500);
        }
        
        return successResponse(res, null, 'Doctor desactivado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error desactivando doctor');
    }
};

// Eliminar permanentemente doctor (solo admin)
const destroyDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe el doctor
        const existingDoctor = await Doctor.findById(id);
        if (!existingDoctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }
        
        const destroyed = await Doctor.destroy(id);
        if (!destroyed) {
            return errorResponse(res, 'No se pudo eliminar el doctor', 500);
        }
        
        return successResponse(res, null, 'Doctor eliminado permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando doctor');
    }
};

// Verificar doctor (solo admin)
const verifyDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe el doctor
        const existingDoctor = await Doctor.findById(id);
        if (!existingDoctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }
        
        const verified = await Doctor.verify(id);
        if (!verified) {
            return errorResponse(res, 'No se pudo verificar el doctor', 500);
        }
        
        const updatedDoctor = await Doctor.findById(id);
        return successResponse(res, { doctor: updatedDoctor }, 'Doctor verificado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error verificando doctor');
    }
};

// Obtener perfil del doctor autenticado
const getMyProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const doctor = await Doctor.findByUserId(userId);
        
        if (!doctor) {
            return notFoundResponse(res, 'Perfil de doctor no encontrado');
        }
        
        return successResponse(res, { doctor }, 'Perfil obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo perfil');
    }
};

module.exports = {
    createDoctor,
    getAllDoctors,
    getDoctorById,
    getDoctorsBySpecialty,
    updateDoctor,
    deleteDoctor,
    destroyDoctor,
    verifyDoctor,
    getMyProfile
};
