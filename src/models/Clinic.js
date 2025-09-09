const { query } = require('../config/database');

class Clinic {
    // Crear nueva clínica
    static async create(clinicData) {
        try {
            const {
                name, address, city, state, country, postal_code, phone, email,
                website, description, is_active
            } = clinicData;

            const sql = `
                INSERT INTO clinics (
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
            throw new Error(`Error creando clínica: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = 'SELECT * FROM clinics WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando clínica: ${error.message}`);
        }
    }

    // Buscar por nombre
    static async findByName(name) {
        try {
            const sql = 'SELECT * FROM clinics WHERE name = ?';
            const result = await query(sql, [name]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando clínica por nombre: ${error.message}`);
        }
    }

    // Buscar por ciudad
    static async findByCity(city, options = {}) {
        try {
            let sql = 'SELECT * FROM clinics WHERE city = ? AND is_active = TRUE';
            const params = [city];

            if (options.is_active !== undefined) {
                sql = 'SELECT * FROM clinics WHERE city = ?';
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
            throw new Error(`Error buscando clínicas por ciudad: ${error.message}`);
        }
    }

    // Listar todas las clínicas
    static async findAll(options = {}) {
        try {
            let sql = 'SELECT * FROM clinics';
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
            throw new Error(`Error listando clínicas: ${error.message}`);
        }
    }

    // Actualizar clínica
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE clinics SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando clínica: ${error.message}`);
        }
    }

    // Eliminar clínica (soft delete)
    static async delete(id) {
        try {
            const sql = 'UPDATE clinics SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando clínica: ${error.message}`);
        }
    }

    // Eliminar permanentemente (solo para admin)
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM clinics WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando permanentemente clínica: ${error.message}`);
        }
    }

    // Activar clínica
    static async activate(id) {
        try {
            const sql = 'UPDATE clinics SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando clínica: ${error.message}`);
        }
    }

    // Contar clínicas activas
    static async countActive() {
        try {
            const sql = 'SELECT COUNT(*) as total FROM clinics WHERE is_active = TRUE';
            const result = await query(sql);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando clínicas: ${error.message}`);
        }
    }

    // Obtener estadísticas por ciudad
    static async getStatsByCity() {
        try {
            const sql = `
                SELECT city, COUNT(*) as total, 
                       SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active
                FROM clinics 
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
            const clinic = await Clinic.findById(id);
            return !!clinic;
        } catch (error) {
            throw new Error(`Error verificando existencia: ${error.message}`);
        }
    }

    // Buscar clínicas con doctores
    static async findWithDoctors(options = {}) {
        try {
            let sql = `
                SELECT DISTINCT c.*, COUNT(cd.doctor_id) as doctor_count
                FROM clinics c
                LEFT JOIN clinic_doctors cd ON c.id = cd.clinic_id AND cd.is_active = TRUE
                WHERE c.is_active = TRUE
            `;
            const params = [];

            if (options.city) {
                sql += ' AND c.city = ?';
                params.push(options.city);
            }

            sql += ' GROUP BY c.id ORDER BY c.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando clínicas con doctores: ${error.message}`);
        }
    }
}

module.exports = Clinic;
