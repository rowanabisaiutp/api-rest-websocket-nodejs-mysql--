const { query } = require('../config/database');

class Hospital {
    // Crear nuevo hospital
    static async create(hospitalData) {
        try {
            const {
                name, address, city, state, country, postal_code, phone, email,
                website, description, is_active
            } = hospitalData;

            const sql = `
                INSERT INTO hospitals (
                    name, address, city, state, country, postal_code, phone, email,
                    website, description, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const values = [
                name, address, city || null, state || null, country || null, 
                postal_code || null, phone || null, email || null, website || null, 
                description || null, is_active ?? true
            ];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando hospital: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = 'SELECT * FROM hospitals WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando hospital: ${error.message}`);
        }
    }

    // Buscar por nombre
    static async findByName(name) {
        try {
            const sql = 'SELECT * FROM hospitals WHERE name = ?';
            const result = await query(sql, [name]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando hospital por nombre: ${error.message}`);
        }
    }

    // Buscar por ciudad
    static async findByCity(city, options = {}) {
        try {
            let sql = 'SELECT * FROM hospitals WHERE city = ? AND is_active = TRUE';
            const params = [city];

            if (options.is_active !== undefined) {
                sql = 'SELECT * FROM hospitals WHERE city = ?';
                params[1] = options.is_active;
            }

            sql += ' ORDER BY name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
                
                if (options.offset) {
                    sql += ' OFFSET ?';
                    params.push(options.offset);
                }
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando hospitales por ciudad: ${error.message}`);
        }
    }

    // Listar todos los hospitales
    static async findAll(options = {}) {
        try {
            let sql = 'SELECT * FROM hospitals';
            const params = [];
            const conditions = [];

            if (options.city) {
                conditions.push('city = ?');
                params.push(options.city);
            }

            if (options.state) {
                conditions.push('state = ?');
                params.push(options.state);
            }

            if (options.country) {
                conditions.push('country = ?');
                params.push(options.country);
            }

            if (options.is_active !== undefined) {
                conditions.push('is_active = ?');
                params.push(options.is_active);
            }

            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            }

            sql += ' ORDER BY name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
                
                if (options.offset) {
                    sql += ' OFFSET ?';
                    params.push(options.offset);
                }
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error listando hospitales: ${error.message}`);
        }
    }

    // Actualizar hospital
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE hospitals SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando hospital: ${error.message}`);
        }
    }

    // Eliminar hospital (soft delete)
    static async delete(id) {
        try {
            const sql = 'UPDATE hospitals SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando hospital: ${error.message}`);
        }
    }

    // Eliminar permanentemente (solo para admin)
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM hospitals WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando permanentemente hospital: ${error.message}`);
        }
    }

    // Activar hospital
    static async activate(id) {
        try {
            const sql = 'UPDATE hospitals SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando hospital: ${error.message}`);
        }
    }

    // Contar hospitales activos
    static async countActive() {
        try {
            const sql = 'SELECT COUNT(*) as total FROM hospitals WHERE is_active = TRUE';
            const result = await query(sql);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando hospitales: ${error.message}`);
        }
    }

    // Obtener estadísticas por ciudad
    static async getStatsByCity() {
        try {
            const sql = `
                SELECT city, COUNT(*) as total, 
                       SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active
                FROM hospitals 
                WHERE city IS NOT NULL 
                GROUP BY city 
                ORDER BY total DESC
            `;
            const result = await query(sql);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas por ciudad: ${error.message}`);
        }
    }

    // Verificar si existe
    static async exists(id) {
        try {
            const hospital = await Hospital.findById(id);
            return !!hospital;
        } catch (error) {
            throw new Error(`Error verificando existencia: ${error.message}`);
        }
    }

    // Buscar hospitales con doctores
    static async findWithDoctors(options = {}) {
        try {
            let sql = `
                SELECT DISTINCT h.*, COUNT(hd.doctor_id) as doctor_count
                FROM hospitals h
                LEFT JOIN hospital_doctors hd ON h.id = hd.hospital_id AND hd.is_active = TRUE
                WHERE h.is_active = TRUE
            `;
            const params = [];

            if (options.city) {
                sql += ' AND h.city = ?';
                params.push(options.city);
            }

            sql += ' GROUP BY h.id ORDER BY h.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando hospitales con doctores: ${error.message}`);
        }
    }
}

module.exports = Hospital;
