const Department = require('../models/Department');
const Hospital = require('../models/Hospital');
const { 
    successResponse, 
    errorResponse, 
    createdResponse, 
    notFoundResponse 
} = require('../utils/responseHandler');
const { handleError } = require('../utils/errorHandler');

// Crear departamento
const createDepartment = async (req, res) => {
    try {
        const { name, description, hospital_id, is_active } = req.body;

        // Verificar si se especifica hospital_id
        if (hospital_id) {
            const hospital = await Hospital.findById(hospital_id);
            if (!hospital) {
                return notFoundResponse(res, 'Hospital no encontrado');
            }
        }

        // Verificar si ya existe un departamento con ese nombre
        const existingDepartment = await Department.findByName(name, hospital_id);
        if (existingDepartment) {
            return errorResponse(res, 'Ya existe un departamento con ese nombre', 409);
        }

        // Crear el departamento
        const departmentId = await Department.create({
            name, description, hospital_id, is_active
        });

        const newDepartment = await Department.findById(departmentId);
        
        return createdResponse(res, { department: newDepartment }, 'Departamento creado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error creando departamento');
    }
};

// Obtener todos los departamentos
const getAllDepartments = async (req, res) => {
    try {
        const { hospital_id, is_active, search, limit, offset } = req.query;
        
        const options = {};
        if (hospital_id) options.hospital_id = parseInt(hospital_id);
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (search) options.search = search;
        if (limit) options.limit = parseInt(limit);
        if (offset) options.offset = parseInt(offset);

        const departments = await Department.findAll(options);
        
        return successResponse(res, { 
            departments, 
            count: departments.length
        }, 'Departamentos obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo departamentos');
    }
};

// Obtener departamento por ID
const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findById(id);
        
        if (!department) {
            return notFoundResponse(res, 'Departamento no encontrado');
        }
        
        return successResponse(res, { department }, 'Departamento obtenido exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo departamento');
    }
};

// Obtener departamentos por hospital
const getDepartmentsByHospital = async (req, res) => {
    try {
        const { id: hospitalId } = req.params;
        const { is_active, search, limit } = req.query;
        
        // Verificar si el hospital existe
        const hospital = await Hospital.findById(hospitalId);
        if (!hospital) {
            return notFoundResponse(res, 'Hospital no encontrado');
        }

        const options = {};
        if (is_active !== undefined) options.is_active = is_active === 'true';
        if (search) options.search = search;
        if (limit) options.limit = parseInt(limit);

        const departments = await Department.findByHospital(hospitalId, options);
        const total = await Department.countByHospital(hospitalId);
        
        return successResponse(res, { 
            departments, 
            total,
            count: departments.length,
            hospital: {
                id: hospital.id,
                name: hospital.name,
                city: hospital.city
            }
        }, 'Departamentos del hospital obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo departamentos del hospital');
    }
};

// Actualizar departamento
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Verificar si el departamento existe
        const existingDepartment = await Department.findById(id);
        if (!existingDepartment) {
            return notFoundResponse(res, 'Departamento no encontrado');
        }

        // Si se está cambiando el nombre, verificar que no exista otro con el mismo nombre
        if (updateData.name && updateData.name !== existingDepartment.name) {
            const nameExists = await Department.findByName(updateData.name, existingDepartment.hospital_id);
            if (nameExists && nameExists.id !== parseInt(id)) {
                return errorResponse(res, 'Ya existe un departamento con ese nombre', 409);
            }
        }

        // Si se está cambiando el hospital, verificar que exista
        if (updateData.hospital_id && updateData.hospital_id !== existingDepartment.hospital_id) {
            const hospital = await Hospital.findById(updateData.hospital_id);
            if (!hospital) {
                return notFoundResponse(res, 'Hospital no encontrado');
            }
        }

        const success = await Department.update(id, updateData);
        if (!success) {
            return errorResponse(res, 'No se pudo actualizar el departamento', 400);
        }

        const updatedDepartment = await Department.findById(id);
        return successResponse(res, { department: updatedDepartment }, 'Departamento actualizado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error actualizando departamento');
    }
};

// Desactivar departamento (soft delete)
const deactivateDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const existingDepartment = await Department.findById(id);
        if (!existingDepartment) {
            return notFoundResponse(res, 'Departamento no encontrado');
        }

        const success = await Department.deactivate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo desactivar el departamento', 400);
        }

        return successResponse(res, null, 'Departamento desactivado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error desactivando departamento');
    }
};

// Activar departamento
const activateDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const existingDepartment = await Department.findById(id);
        if (!existingDepartment) {
            return notFoundResponse(res, 'Departamento no encontrado');
        }

        const success = await Department.activate(id);
        if (!success) {
            return errorResponse(res, 'No se pudo activar el departamento', 400);
        }

        const activatedDepartment = await Department.findById(id);
        return successResponse(res, { department: activatedDepartment }, 'Departamento activado exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error activando departamento');
    }
};

// Eliminar departamento permanentemente
const destroyDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const existingDepartment = await Department.findById(id);
        if (!existingDepartment) {
            return notFoundResponse(res, 'Departamento no encontrado');
        }

        // Verificar si se puede eliminar
        const canDelete = await Department.canDelete(id);
        if (!canDelete) {
            return errorResponse(res, 'No se puede eliminar el departamento porque tiene doctores asignados', 400);
        }

        const success = await Department.destroy(id);
        if (!success) {
            return errorResponse(res, 'No se pudo eliminar el departamento', 400);
        }

        return successResponse(res, null, 'Departamento eliminado permanentemente');
    } catch (error) {
        return handleError(res, error, 'Error eliminando departamento');
    }
};

// Obtener estadísticas de departamentos
const getDepartmentStats = async (req, res) => {
    try {
        const { hospital_id } = req.query;
        
        const options = {};
        if (hospital_id) options.hospital_id = parseInt(hospital_id);

        const stats = await Department.getStats(options);
        
        return successResponse(res, { 
            stats,
            count: stats.length
        }, 'Estadísticas de departamentos obtenidas exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo estadísticas de departamentos');
    }
};

// Buscar departamentos
const searchDepartments = async (req, res) => {
    try {
        const { name, hospital_id, is_active, search, limit, offset } = req.query;
        
        const filters = {};
        if (name) filters.name = name;
        if (hospital_id) filters.hospital_id = parseInt(hospital_id);
        if (is_active !== undefined) filters.is_active = is_active === 'true';
        if (search) filters.search = search;
        if (limit) filters.limit = parseInt(limit);
        if (offset) filters.offset = parseInt(offset);

        const departments = await Department.search(filters);
        
        return successResponse(res, { 
            departments, 
            count: departments.length,
            filters
        }, 'Búsqueda de departamentos completada exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error buscando departamentos');
    }
};

// Obtener departamentos top por doctores
const getTopDepartmentsByDoctors = async (req, res) => {
    try {
        const { hospital_id, limit } = req.query;
        
        const hospitalId = hospital_id ? parseInt(hospital_id) : null;
        const limitValue = limit ? parseInt(limit) : 10;

        const topDepartments = await Department.getTopDepartmentsByDoctors(hospitalId, limitValue);
        
        return successResponse(res, { 
            topDepartments, 
            count: topDepartments.length,
            filters: {
                hospital_id: hospitalId,
                limit: limitValue
            }
        }, 'Departamentos top por doctores obtenidos exitosamente');
    } catch (error) {
        return handleError(res, error, 'Error obteniendo departamentos top por doctores');
    }
};

module.exports = {
    createDepartment,
    getAllDepartments,
    getDepartmentById,
    getDepartmentsByHospital,
    updateDepartment,
    deactivateDepartment,
    activateDepartment,
    destroyDepartment,
    getDepartmentStats,
    searchDepartments,
    getTopDepartmentsByDoctors
};
