const { query } = require('../config/database');

class Department {
    // Crear nuevo departamento
    static async create(departmentData) {
        try {
            const { name, description, hospital_id, is_active } = departmentData;

            const sql = `
                INSERT INTO departments (name, description, hospital_id, is_active)
                VALUES (?, ?, ?, ?)
            `;

            const values = [name, description || null, hospital_id || null, is_active ?? true];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando departamento: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = `
                SELECT d.*, h.name as hospital_name
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                WHERE d.id = ?
            `;
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando departamento: ${error.message}`);
        }
    }

    // Buscar por nombre
    static async findByName(name, hospitalId = null) {
        try {
            let sql = 'SELECT * FROM departments WHERE name = ?';
            const params = [name];

            if (hospitalId) {
                sql += ' AND hospital_id = ?';
                params.push(parseInt(hospitalId));
            }

            const result = await query(sql, params);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando departamento por nombre: ${error.message}`);
        }
    }

    // Obtener todos los departamentos
    static async findAll(options = {}) {
        try {
            let sql = `
                SELECT d.*, h.name as hospital_name
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                WHERE 1=1
            `;
            const params = [];

            if (options.hospital_id) {
                sql += ' AND d.hospital_id = ?';
                params.push(parseInt(options.hospital_id));
            }

            if (options.is_active !== undefined) {
                sql += ' AND d.is_active = ?';
                params.push(options.is_active === true || options.is_active === 'true');
            }

            if (options.search) {
                sql += ' AND (d.name LIKE ? OR d.description LIKE ?)';
                const searchTerm = `%${options.search}%`;
                params.push(searchTerm, searchTerm);
            }

            sql += ' ORDER BY d.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(parseInt(options.limit));
                
                if (options.offset) {
                    sql += ' OFFSET ?';
                    params.push(parseInt(options.offset));
                }
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo departamentos: ${error.message}`);
        }
    }

    // Obtener departamentos por hospital
    static async findByHospital(hospitalId, options = {}) {
        try {
            let sql = `
                SELECT d.*, h.name as hospital_name
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                WHERE d.hospital_id = ?
            `;
            const params = [parseInt(hospitalId)];

            if (options.is_active !== undefined) {
                sql += ' AND d.is_active = ?';
                params.push(options.is_active === true || options.is_active === 'true');
            }

            if (options.search) {
                sql += ' AND (d.name LIKE ? OR d.description LIKE ?)';
                const searchTerm = `%${options.search}%`;
                params.push(searchTerm, searchTerm);
            }

            sql += ' ORDER BY d.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(parseInt(options.limit));
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo departamentos del hospital: ${error.message}`);
        }
    }

    // Actualizar departamento
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE departments SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando departamento: ${error.message}`);
        }
    }

    // Desactivar departamento (soft delete)
    static async deactivate(id) {
        try {
            const sql = 'UPDATE departments SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error desactivando departamento: ${error.message}`);
        }
    }

    // Activar departamento
    static async activate(id) {
        try {
            const sql = 'UPDATE departments SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando departamento: ${error.message}`);
        }
    }

    // Eliminar permanentemente
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM departments WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando departamento: ${error.message}`);
        }
    }

    // Verificar si existe departamento
    static async exists(name, hospitalId = null) {
        try {
            const department = await Department.findByName(name, hospitalId);
            return !!department;
        } catch (error) {
            throw new Error(`Error verificando existencia de departamento: ${error.message}`);
        }
    }

    // Contar departamentos activos por hospital
    static async countByHospital(hospitalId) {
        try {
            const sql = 'SELECT COUNT(*) as total FROM departments WHERE hospital_id = ? AND is_active = TRUE';
            const result = await query(sql, [parseInt(hospitalId)]);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando departamentos del hospital: ${error.message}`);
        }
    }

    // Obtener estadísticas de departamentos
    static async getStats(options = {}) {
        try {
            let sql = `
                SELECT 
                    d.hospital_id,
                    h.name as hospital_name,
                    COUNT(*) as total_departments,
                    SUM(CASE WHEN d.is_active = TRUE THEN 1 ELSE 0 END) as active_departments,
                    SUM(CASE WHEN d.is_active = FALSE THEN 1 ELSE 0 END) as inactive_departments
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                WHERE 1=1
            `;
            const params = [];

            if (options.hospital_id) {
                sql += ' AND d.hospital_id = ?';
                params.push(parseInt(options.hospital_id));
            }

            sql += ' GROUP BY d.hospital_id, h.name ORDER BY total_departments DESC';

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de departamentos: ${error.message}`);
        }
    }

    // Buscar departamentos con filtros avanzados
    static async search(filters = {}) {
        try {
            const {
                name,
                hospital_id,
                is_active,
                search,
                limit = 50,
                offset = 0
            } = filters;

            let sql = `
                SELECT d.*, h.name as hospital_name
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                WHERE 1=1
            `;
            const params = [];

            if (name) {
                sql += ' AND d.name LIKE ?';
                params.push(`%${name}%`);
            }

            if (hospital_id) {
                sql += ' AND d.hospital_id = ?';
                params.push(parseInt(hospital_id));
            }

            if (is_active !== undefined) {
                sql += ' AND d.is_active = ?';
                params.push(is_active === true || is_active === 'true');
            }

            if (search) {
                sql += ' AND (d.name LIKE ? OR d.description LIKE ?)';
                const searchTerm = `%${search}%`;
                params.push(searchTerm, searchTerm);
            }

            sql += ' ORDER BY d.name ASC LIMIT ? OFFSET ?';
            params.push(parseInt(limit), parseInt(offset));

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando departamentos: ${error.message}`);
        }
    }

    // Obtener departamentos con más doctores
    static async getTopDepartmentsByDoctors(hospitalId = null, limit = 10) {
        try {
            let sql = `
                SELECT 
                    d.id,
                    d.name,
                    d.hospital_id,
                    h.name as hospital_name,
                    COUNT(hd.doctor_id) as total_doctors
                FROM departments d
                LEFT JOIN hospitals h ON d.hospital_id = h.id
                LEFT JOIN hospital_doctors hd ON d.name = hd.department AND hd.is_active = TRUE
                WHERE d.is_active = TRUE
            `;
            const params = [];

            if (hospitalId) {
                sql += ' AND d.hospital_id = ?';
                params.push(parseInt(hospitalId));
            }

            sql += ' GROUP BY d.id, d.name, d.hospital_id, h.name ORDER BY total_doctors DESC LIMIT ?';
            params.push(parseInt(limit));

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo departamentos top por doctores: ${error.message}`);
        }
    }

    // Verificar si un departamento puede ser eliminado
    static async canDelete(id) {
        try {
            // Verificar si hay doctores asignados a este departamento
            const sql = `
                SELECT COUNT(*) as total
                FROM hospital_doctors 
                WHERE department = (SELECT name FROM departments WHERE id = ?) AND is_active = TRUE
            `;
            const result = await query(sql, [id]);
            return result[0].total === 0;
        } catch (error) {
            throw new Error(`Error verificando si se puede eliminar departamento: ${error.message}`);
        }
    }
}

module.exports = Department;
