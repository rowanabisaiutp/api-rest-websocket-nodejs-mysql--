const Specialty = require('../models/Specialty');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');

// Crear nueva especialidad (solo admin)
const createSpecialty = async (req, res) => {
    try {
        const { name, description, is_active = true } = req.body;
        
        // Verificar si ya existe una especialidad con ese nombre
        const existingSpecialty = await Specialty.findByName(name);
        if (existingSpecialty) {
            return errorResponse(res, 'Ya existe una especialidad con ese nombre', 400);
        }

        const specialtyId = await Specialty.create({ name, description, is_active });
        const newSpecialty = await Specialty.findById(specialtyId);
        
        return createdResponse(res, { specialty: newSpecialty }, 'Especialidad creada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando especialidad');
    }
};

// Obtener todas las especialidades
const getAllSpecialties = async (req, res) => {
    try {
        const { page, limit, search, is_active } = req.query;
        const options = {};
        
        // Procesar parámetros de consulta
        if (page) options.page = page;
        if (limit) options.limit = limit;
        if (search) options.search = search;
        if (is_active !== undefined) {
            options.is_active = is_active === 'true' || is_active === true;
        }

        const result = await Specialty.findAll(options);
        
        // Calcular información de paginación
        const currentPage = parseInt(page) || 1;
        const currentLimit = parseInt(limit) || 10;
        const total = result.total || 0;
        const totalPages = Math.ceil(total / currentLimit);
        
        return successResponse(res, { 
            specialties: result.specialties, 
            pagination: {
                page: currentPage,
                limit: currentLimit,
                total,
                pages: totalPages,
                hasNext: currentPage < totalPages,
                hasPrev: currentPage > 1
            }
        }, 'Especialidades obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo especialidades');
    }
};

// Obtener especialidad por ID
const getSpecialtyById = async (req, res) => {
    try {
        const { id } = req.params;
        const specialty = await Specialty.findById(id);
        
        if (!specialty) {
            return notFoundResponse(res, 'Especialidad no encontrada');
        }
        
        return successResponse(res, { specialty }, 'Especialidad obtenida exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo especialidad');
    }
};

// Actualizar especialidad (solo admin)
const updateSpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, is_active } = req.body;
        
        // Verificar si existe la especialidad
        const existingSpecialty = await Specialty.findById(id);
        if (!existingSpecialty) {
            return notFoundResponse(res, 'Especialidad no encontrada');
        }
        
        // Si se está cambiando el nombre, verificar que no exista otro
        if (name && name !== existingSpecialty.name) {
            const duplicateSpecialty = await Specialty.findByName(name);
            if (duplicateSpecialty) {
                return errorResponse(res, 'Ya existe una especialidad con ese nombre', 400);
            }
        }
        
        const updated = await Specialty.update(id, { name, description, is_active });
        if (!updated) {
            return errorResponse(res, 'No se pudo actualizar la especialidad', 500);
        }
        
        const updatedSpecialty = await Specialty.findById(id);
        return successResponse(res, { specialty: updatedSpecialty }, 'Especialidad actualizada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando especialidad');
    }
};

// Desactivar especialidad (soft delete - solo admin)
const deleteSpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe la especialidad
        const existingSpecialty = await Specialty.findById(id);
        if (!existingSpecialty) {
            return notFoundResponse(res, 'Especialidad no encontrada');
        }
        
        const deleted = await Specialty.delete(id);
        if (!deleted) {
            return errorResponse(res, 'No se pudo desactivar la especialidad', 500);
        }
        
        return successResponse(res, null, 'Especialidad desactivada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error desactivando especialidad');
    }
};

// Eliminar permanentemente especialidad (solo admin)
const destroySpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe la especialidad
        const existingSpecialty = await Specialty.findById(id);
        if (!existingSpecialty) {
            return notFoundResponse(res, 'Especialidad no encontrada');
        }
        
        const destroyed = await Specialty.destroy(id);
        if (!destroyed) {
            return errorResponse(res, 'No se pudo eliminar la especialidad', 500);
        }
        
        return successResponse(res, null, 'Especialidad eliminada permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando especialidad');
    }
};

// Reactivar especialidad (solo admin)
const reactivateSpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si existe la especialidad
        const existingSpecialty = await Specialty.findById(id);
        if (!existingSpecialty) {
            return notFoundResponse(res, 'Especialidad no encontrada');
        }
        
        const reactivated = await Specialty.update(id, { 
            name: existingSpecialty.name, 
            description: existingSpecialty.description, 
            is_active: true 
        });
        
        if (!reactivated) {
            return errorResponse(res, 'No se pudo reactivar la especialidad', 500);
        }
        
        const updatedSpecialty = await Specialty.findById(id);
        return successResponse(res, { specialty: updatedSpecialty }, 'Especialidad reactivada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error reactivando especialidad');
    }
};

module.exports = {
    createSpecialty,
    getAllSpecialties,
    getSpecialtyById,
    updateSpecialty,
    deleteSpecialty,
    destroySpecialty,
    reactivateSpecialty
};
