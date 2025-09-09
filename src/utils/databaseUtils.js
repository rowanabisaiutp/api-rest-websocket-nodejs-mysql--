const { query } = require('../config/database');

// Utilidades para operaciones comunes de base de datos
const databaseUtils = {
    // Buscar por campo único
    findByField: async (table, field, value) => {
        try {
            const sql = `SELECT * FROM ${table} WHERE ${field} = ?`;
            const result = await query(sql, [value]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando en ${table}: ${error.message}`);
        }
    },

    // Buscar por ID
    findById: async (table, id) => {
        return databaseUtils.findByField(table, 'id', id);
    },

    // Buscar por email
    findByEmail: async (table, email) => {
        return databaseUtils.findByField(table, 'email', email);
    },

    // Crear registro
    create: async (table, data) => {
        try {
            const fields = Object.keys(data);
            const values = Object.values(data);
            const placeholders = fields.map(() => '?').join(', ');
            
            const sql = `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`;
            const result = await query(sql, values);
            
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando en ${table}: ${error.message}`);
        }
    },

    // Actualizar registro
    update: async (table, id, data) => {
        try {
            const fields = Object.keys(data);
            const values = [...Object.values(data), id];
            const setClause = fields.map(field => `${field} = ?`).join(', ');
            
            const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
            const result = await query(sql, values);
            
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando en ${table}: ${error.message}`);
        }
    },

    // Eliminar registro
    delete: async (table, id) => {
        try {
            const sql = `DELETE FROM ${table} WHERE id = ?`;
            const result = await query(sql, [id]);
            
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando en ${table}: ${error.message}`);
        }
    },

    // Listar todos con paginación opcional
    findAll: async (table, options = {}) => {
        try {
            let sql = `SELECT * FROM ${table}`;
            const params = [];

            // Agregar WHERE si hay filtros
            if (options.where) {
                const whereClause = Object.keys(options.where)
                    .map(field => `${field} = ?`)
                    .join(' AND ');
                sql += ` WHERE ${whereClause}`;
                params.push(...Object.values(options.where));
            }

            // Agregar ORDER BY
            if (options.orderBy) {
                sql += ` ORDER BY ${options.orderBy}`;
            }

            // Agregar LIMIT y OFFSET para paginación
            if (options.limit) {
                sql += ` LIMIT ?`;
                params.push(options.limit);
                
                if (options.offset) {
                    sql += ` OFFSET ?`;
                    params.push(options.offset);
                }
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error listando ${table}: ${error.message}`);
        }
    },

    // Contar registros
    count: async (table, where = null) => {
        try {
            let sql = `SELECT COUNT(*) as total FROM ${table}`;
            const params = [];

            if (where) {
                const whereClause = Object.keys(where)
                    .map(field => `${field} = ?`)
                    .join(' AND ');
                sql += ` WHERE ${whereClause}`;
                params.push(...Object.values(where));
            }

            const result = await query(sql, params);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando en ${table}: ${error.message}`);
        }
    },

    // Verificar si existe
    exists: async (table, where) => {
        try {
            const count = await databaseUtils.count(table, where);
            return count > 0;
        } catch (error) {
            throw new Error(`Error verificando existencia en ${table}: ${error.message}`);
        }
    }
};

module.exports = databaseUtils;
