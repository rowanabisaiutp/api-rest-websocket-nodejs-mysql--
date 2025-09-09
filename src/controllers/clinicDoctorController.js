const ClinicDoctor = require('../models/ClinicDoctor');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');

// Asignar doctor a clínica
const assignDoctorToClinic = async (req, res) => {
    try {
        const { clinic_id, doctor_id, start_date, end_date, schedule_info, 
                specialty_in_clinic, consultation_fee, notes } = req.body;

        // Verificar si la clínica existe
        const clinic = await Clinic.findById(clinic_id);
        if (!clinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        // Verificar si el doctor existe
        const doctor = await Doctor.findById(doctor_id);
        if (!doctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }

        // Verificar si ya existe la relación
        const existingRelation = await ClinicDoctor.findByClinicAndDoctor(clinic_id, doctor_id);
        if (existingRelation) {
            return errorResponse(res, 'El doctor ya está asignado a esta clínica', 409);
        }

        // Crear la relación
        const relationId = await ClinicDoctor.create({
            clinic_id, doctor_id, start_date, end_date, schedule_info,
            specialty_in_clinic, consultation_fee, notes
        });

        const newRelation = await ClinicDoctor.findById(relationId);
        
        return createdResponse(res, { relation: newRelation }, 'Doctor asignado a la clínica exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error asignando doctor a la clínica');
    }
};

// Obtener doctores de una clínica
const getDoctorsByClinic = async (req, res) => {
    try {
        const { id: clinicId } = req.params;
        const { specialty, is_active, limit, offset } = req.query;
        
        // Verificar si la clínica existe
        const clinic = await Clinic.findById(clinicId);
        if (!clinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const options = {};
        if (specialty) options.specialty = specialty;
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const doctors = await ClinicDoctor.getDoctorsByClinic(clinicId, options);
        const total = await ClinicDoctor.countDoctorsByClinic(clinicId);
        
        return successResponse(res, { 
            doctors, 
            total,
            count: doctors.length,
            clinic: {
                id: clinic.id,
                name: clinic.name,
                city: clinic.city
            }
        }, 'Doctores de la clínica obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores de la clínica');
    }
};

// Obtener clínicas de un doctor
const getClinicsByDoctor = async (req, res) => {
    try {
        const { id: doctorId } = req.params;
        const { is_active, limit } = req.query;
        
        // Verificar si el doctor existe
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }

        const options = {};
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (limit) options.limit = parseInt(limit);

        const clinics = await ClinicDoctor.getClinicsByDoctor(doctorId, options);
        
        return successResponse(res, { 
            clinics, 
            count: clinics.length,
            doctor: {
                id: doctor.id,
                name: doctor.name,
                specialty: doctor.specialty
            }
        }, 'Clínicas del doctor obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo clínicas del doctor');
    }
};

// Obtener relación por ID
const getRelationById = async (req, res) => {
    try {
        const { id } = req.params;
        const relation = await ClinicDoctor.findById(id);
        
        if (!relation) {
            return notFoundResponse(res, 'Relación clínica-doctor no encontrada');
        }
        
        return successResponse(res, { relation }, 'Relación obtenida exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo relación');
    }
};

// Actualizar relación
const updateRelation = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Verificar si la relación existe
        const existingRelation = await ClinicDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación clínica-doctor no encontrada');
        }

        const success = await ClinicDoctor.update(id, updateData);
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar la relación', 400);
        }

        const updatedRelation = await ClinicDoctor.findById(id);
        return successResponse(res, { relation: updatedRelation }, 'Relación actualizada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando relación');
    }
};

// Desactivar relación (soft delete)
const deactivateRelation = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRelation = await ClinicDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación clínica-doctor no encontrada');
        }

        const success = await ClinicDoctor.deactivate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo desactivar la relación', 400);
        }

        return successResponse(res, null, 'Relación desactivada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error desactivando relación');
    }
};

// Activar relación
const activateRelation = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRelation = await ClinicDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación clínica-doctor no encontrada');
        }

        const success = await ClinicDoctor.activate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo activar la relación', 400);
        }

        const activatedRelation = await ClinicDoctor.findById(id);
        return successResponse(res, { relation: activatedRelation }, 'Relación activada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando relación');
    }
};

// Eliminar relación permanentemente
const destroyRelation = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRelation = await ClinicDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación clínica-doctor no encontrada');
        }

        const success = await ClinicDoctor.destroy(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar la relación', 400);
        }

        return successResponse(res, null, 'Relación eliminada permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando relación');
    }
};

// Obtener estadísticas de especialidades por clínica
const getSpecialtyStatsByClinic = async (req, res) => {
    try {
        const { id: clinicId } = req.params;
        
        // Verificar si la clínica existe
        const clinic = await Clinic.findById(clinicId);
        if (!clinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const specialtyStats = await ClinicDoctor.getSpecialtyStatsByClinic(clinicId);
        const totalDoctors = await ClinicDoctor.countDoctorsByClinic(clinicId);
        
        return successResponse(res, { 
            specialtyStats,
            totalDoctors,
            clinic: {
                id: clinic.id,
                name: clinic.name
            }
        }, 'Estadísticas de especialidades obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de especialidades');
    }
};

// Buscar doctores disponibles por especialidad
const findAvailableDoctors = async (req, res) => {
    try {
        const { id: clinicId } = req.params;
        const { specialty, available_dates, limit } = req.query;
        
        // Verificar si la clínica existe
        const clinic = await Clinic.findById(clinicId);
        if (!clinic) {
            return notFoundResponse(res, 'Clínica no encontrada');
        }

        const options = {};
        if (available_dates === 'true') options.available_dates = true;
        if (limit) options.limit = parseInt(limit);

        const doctors = await ClinicDoctor.findAvailableDoctors(clinicId, specialty, options);
        
        return successResponse(res, { 
            doctors, 
            count: doctors.length,
            clinic: {
                id: clinic.id,
                name: clinic.name
            },
            filters: {
                specialty: specialty || 'Todas',
                available_dates: available_dates === 'true'
            }
        }, 'Doctores disponibles obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error buscando doctores disponibles');
    }
};

module.exports = {
    assignDoctorToClinic,
    getDoctorsByClinic,
    getClinicsByDoctor,
    getRelationById,
    updateRelation,
    deactivateRelation,
    activateRelation,
    destroyRelation,
    getSpecialtyStatsByClinic,
    findAvailableDoctors
};
