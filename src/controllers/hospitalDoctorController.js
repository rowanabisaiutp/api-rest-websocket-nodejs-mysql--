const HospitalDoctor = require('../models/HospitalDoctor');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');

// Asignar doctor a hospital
const assignDoctorToHospital = async (req, res) => {
    try {
        const { hospital_id, doctor_id, start_date, end_date, schedule_info, 
                specialty_in_hospital, consultation_fee, department, position, notes } = req.body;

        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospital_id);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        // Verificar si el doctor existe
        const doctor = await Doctor.findById(doctor_id);
        if (!doctor) {
            return notFoundResponse(res, 'Doctor no encontrado');
        }

        // Verificar si ya existe la relación
        const existingRelation = await HospitalDoctor.findByHospitalAndDoctor(hospital_id, doctor_id);
        if (existingRelation) {
            return errorResponse(res, 'El doctor ya está asignado a este hospital', 409);
        }

        // Crear la relación
        const relationId = await HospitalDoctor.create({
            hospital_id, doctor_id, start_date, end_date, schedule_info,
            specialty_in_hospital, consultation_fee, department, position, notes
        });

        const newRelation = await HospitalDoctor.findById(relationId);
        
        return createdResponse(res, { relation: newRelation }, 'Doctor asignado al hospital exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error asignando doctor al hospital');
    }
};

// Obtener doctores de un hospital
const getDoctorsByHospital = async (req, res) => {
    try {
        const { id: hospitalId } = req.params;
        const { specialty, department, is_active, limit, offset } = req.query;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const options = {};
        if (specialty) options.specialty = specialty;
        if (department) options.department = department;
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const doctors = await HospitalDoctor.getDoctorsByHospital(hospitalId, options);
        const total = await HospitalDoctor.countDoctorsByHospital(hospitalId);
        
        return successResponse(res, { 
            doctors, 
            total,
            count: doctors.length,
            hospital: {
                id: hospital.id,
                name: hospital.name,
                city: hospital.city
            }
        }, 'Doctores del hospital obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores del hospital');
    }
};

// Obtener hospitales de un doctor
const getHospitalsByDoctor = async (req, res) => {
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

        const hospitals = await HospitalDoctor.getHospitalsByDoctor(doctorId, options);
        
        return successResponse(res, { 
            hospitals, 
            count: hospitals.length,
            doctor: {
                id: doctor.id,
                name: doctor.name,
                specialty: doctor.specialty
            }
        }, 'Hospitales del doctor obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo hospitales del doctor');
    }
};

// Obtener relación por ID
const getRelationById = async (req, res) => {
    try {
        const { id } = req.params;
        const relation = await HospitalDoctor.findById(id);
        
        if (!relation) {
            return notFoundResponse(res, 'Relación hospital-doctor no encontrada');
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
        const existingRelation = await HospitalDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación hospital-doctor no encontrada');
        }

        const success = await HospitalDoctor.update(id, updateData);
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar la relación', 400);
        }

        const updatedRelation = await HospitalDoctor.findById(id);
        return successResponse(res, { relation: updatedRelation }, 'Relación actualizada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando relación');
    }
};

// Desactivar relación (soft delete)
const deactivateRelation = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRelation = await HospitalDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación hospital-doctor no encontrada');
        }

        const success = await HospitalDoctor.deactivate(id);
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

        const existingRelation = await HospitalDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación hospital-doctor no encontrada');
        }

        const success = await HospitalDoctor.activate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo activar la relación', 400);
        }

        const activatedRelation = await HospitalDoctor.findById(id);
        return successResponse(res, { relation: activatedRelation }, 'Relación activada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando relación');
    }
};

// Eliminar relación permanentemente
const destroyRelation = async (req, res) => {
    try {
        const { id } = req.params;

        const existingRelation = await HospitalDoctor.findById(id);
        if (!existingRelation) {
            return notFoundResponse(res, 'Relación hospital-doctor no encontrada');
        }

        const success = await HospitalDoctor.destroy(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar la relación', 400);
        }

        return successResponse(res, null, 'Relación eliminada permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando relación');
    }
};

// Obtener estadísticas de especialidades por hospital
const getSpecialtyStatsByHospital = async (req, res) => {
    try {
        const { id: hospitalId } = req.params;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const specialtyStats = await HospitalDoctor.getSpecialtyStatsByHospital(hospitalId);
        const totalDoctors = await HospitalDoctor.countDoctorsByHospital(hospitalId);
        
        return successResponse(res, { 
            specialtyStats,
            totalDoctors,
            hospital: {
                id: hospital.id,
                name: hospital.name
            }
        }, 'Estadísticas de especialidades obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de especialidades');
    }
};

// Obtener estadísticas de departamentos por hospital
const getDepartmentStatsByHospital = async (req, res) => {
    try {
        const { id: hospitalId } = req.params;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const departmentStats = await HospitalDoctor.getDepartmentStatsByHospital(hospitalId);
        const totalDoctors = await HospitalDoctor.countDoctorsByHospital(hospitalId);
        
        return successResponse(res, { 
            departmentStats,
            totalDoctors,
            hospital: {
                id: hospital.id,
                name: hospital.name
            }
        }, 'Estadísticas de departamentos obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de departamentos');
    }
};

// Buscar doctores disponibles por especialidad
const findAvailableDoctors = async (req, res) => {
    try {
        const { id: hospitalId } = req.params;
        const { specialty, department, available_dates, limit } = req.query;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const options = {};
        if (department) options.department = department;
        if (available_dates === 'true') options.available_dates = true;
        if (limit) options.limit = parseInt(limit);

        const doctors = await HospitalDoctor.findAvailableDoctors(hospitalId, specialty, options);
        
        return successResponse(res, { 
            doctors, 
            count: doctors.length,
            hospital: {
                id: hospital.id,
                name: hospital.name
            },
            filters: {
                specialty: specialty || 'Todas',
                department: department || 'Todos',
                available_dates: available_dates === 'true'
            }
        }, 'Doctores disponibles obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error buscando doctores disponibles');
    }
};

// Obtener doctores por departamento
const getDoctorsByDepartment = async (req, res) => {
    try {
        const { id: hospitalId, department } = req.params;
        const { specialty, limit } = req.query;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const options = {};
        if (specialty) options.specialty = specialty;
        if (limit) options.limit = parseInt(limit);

        const doctors = await HospitalDoctor.getDoctorsByDepartment(hospitalId, department, options);
        
        return successResponse(res, { 
            doctors, 
            count: doctors.length,
            hospital: {
                id: hospital.id,
                name: hospital.name
            },
            department,
            filters: {
                specialty: specialty || 'Todas'
            }
        }, 'Doctores por departamento obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores por departamento');
    }
};

// Obtener doctores por posición
const getDoctorsByPosition = async (req, res) => {
    try {
        const { id: hospitalId, position } = req.params;
        const { department, limit } = req.query;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const options = {};
        if (department) options.department = department;
        if (limit) options.limit = parseInt(limit);

        const doctors = await HospitalDoctor.getDoctorsByPosition(hospitalId, position, options);
        
        return successResponse(res, { 
            doctors, 
            count: doctors.length,
            hospital: {
                id: hospital.id,
                name: hospital.name
            },
            position,
            filters: {
                department: department || 'Todos'
            }
        }, 'Doctores por posición obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo doctores por posición');
    }
};

module.exports = {
    assignDoctorToHospital,
    getDoctorsByHospital,
    getHospitalsByDoctor,
    getRelationById,
    updateRelation,
    deactivateRelation,
    activateRelation,
    destroyRelation,
    getSpecialtyStatsByHospital,
    getDepartmentStatsByHospital,
    findAvailableDoctors,
    getDoctorsByDepartment,
    getDoctorsByPosition
};
