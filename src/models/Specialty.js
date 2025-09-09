const { query } = require('../config/database');

class Specialty {
    // Crear nueva especialidad
    static async create(specialtyData) {
        try {
            const { name, description, is_active = true } = specialtyData;
            const sql = `
                INSERT INTO specialties (name, description, is_active) 
                VALUES (?, ?, ?)
            `;
            const result = await query(sql, [name, description, is_active]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando especialidad: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = 'SELECT * FROM specialties WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando especialidad: ${error.message}`);
        }
    }

    // Buscar por nombre
    static async findByName(name) {
        try {
            const sql = 'SELECT * FROM specialties WHERE name = ?';
            const result = await query(sql, [name]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando especialidad por nombre: ${error.message}`);
        }
    }

    // Listar todas las especialidades
    static async findAll(options = {}) {
        try {
            // Construir consulta base
            let sql = 'SELECT * FROM specialties';
            const params = [];

            // Construir condiciones WHERE
            const conditions = [];
            
            // Filtrar por estado activo/inactivo
            if (options.is_active !== undefined) {
                conditions.push('is_active = ?');
                // Convertir a número para MySQL (1 = true, 0 = false)
                const isActiveValue = options.is_active ? 1 : 0;
                params.push(isActiveValue);
            }

            // Aplicar condiciones WHERE
            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            }

            // Ordenar por nombre
            sql += ' ORDER BY name ASC';

            // Paginación
            const page = Math.max(1, parseInt(options.page) || 1);
            const limit = Math.max(1, Math.min(100, parseInt(options.limit) || 10));
            const offset = (page - 1) * limit;

            sql += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            // Ejecutar consulta principal
            const result = await query(sql, params);

            // Contar total con los mismos filtros
            let countSql = 'SELECT COUNT(*) as total FROM specialties';
            const countParams = [];

            if (conditions.length > 0) {
                countSql += ' WHERE ' + conditions.join(' AND ');
                // Reconstruir parámetros para el conteo (sin LIMIT/OFFSET)
                if (options.is_active !== undefined) {
                    const isActiveValue = options.is_active ? 1 : 0;
                    countParams.push(isActiveValue);
                }
            }

            const countResult = await query(countSql, countParams);

            return {
                specialties: result,
                total: parseInt(countResult[0]?.total) || 0
            };
        } catch (error) {
            throw new Error(`Error listando especialidades: ${error.message}`);
        }
    }

    // Actualizar especialidad
    static async update(id, updateData) {
        try {
            const { name, description, is_active } = updateData;
            const sql = `
                UPDATE specialties 
                SET name = ?, description = ?, is_active = ? 
                WHERE id = ?
            `;
            const result = await query(sql, [name, description, is_active, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando especialidad: ${error.message}`);
        }
    }

    // Eliminar especialidad (soft delete)
    static async delete(id) {
        try {
            const sql = 'UPDATE specialties SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando especialidad: ${error.message}`);
        }
    }

    // Eliminar permanentemente (solo para admin)
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM specialties WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando permanentemente especialidad: ${error.message}`);
        }
    }

    // Contar especialidades activas
    static async countActive() {
        try {
            const sql = 'SELECT COUNT(*) as total FROM specialties WHERE is_active = TRUE';
            const result = await query(sql);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando especialidades: ${error.message}`);
        }
    }

    // Verificar si existe
    static async exists(id) {
        try {
            const specialty = await Specialty.findById(id);
            return !!specialty;
        } catch (error) {
            throw new Error(`Error verificando existencia: ${error.message}`);
        }
    }
}

module.exports = Specialty;
