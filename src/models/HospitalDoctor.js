const { query } = require('../config/database');

class HospitalDoctor {
    // Crear nueva relación hospital-doctor
    static async create(relationData) {
        try {
            const {
                hospital_id, doctor_id, start_date, end_date, schedule_info,
                specialty_in_hospital, consultation_fee, department, position, notes, is_active
            } = relationData;

            const sql = `
                INSERT INTO hospital_doctors (
                    hospital_id, doctor_id, start_date, end_date, schedule_info,
                    specialty_in_hospital, consultation_fee, department, position, notes, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const values = [
                hospital_id, doctor_id, start_date || null, end_date || null,
                schedule_info || null, specialty_in_hospital || null,
                consultation_fee || null, department || null, position || null,
                notes || null, is_active ?? true
            ];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando relación hospital-doctor: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = `
                SELECT hd.*, h.name as hospital_name, 
                       CONCAT(d.first_name, ' ', d.last_name) as doctor_name, 
                       d.email as doctor_email, d.phone as doctor_phone
                FROM hospital_doctors hd
                JOIN hospitals h ON hd.hospital_id = h.id
                JOIN doctors d ON hd.doctor_id = d.id
                WHERE hd.id = ?
            `;
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando relación hospital-doctor: ${error.message}`);
        }
    }

    // Buscar por hospital y doctor
    static async findByHospitalAndDoctor(hospitalId, doctorId) {
        try {
            const sql = 'SELECT * FROM hospital_doctors WHERE hospital_id = ? AND doctor_id = ?';
            const result = await query(sql, [hospitalId, doctorId]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando relación hospital-doctor: ${error.message}`);
        }
    }

    // Obtener doctores de un hospital
    static async getDoctorsByHospital(hospitalId, options = {}) {
        try {
            let sql = `
                SELECT hd.*, CONCAT(d.first_name, ' ', d.last_name) as doctor_name, 
                       d.email as doctor_email, d.phone as doctor_phone
                FROM hospital_doctors hd
                JOIN doctors d ON hd.doctor_id = d.id
                WHERE hd.hospital_id = ? AND hd.is_active = TRUE
            `;
            const params = [hospitalId];

            if (options.specialty) {
                sql += ' AND hd.specialty_in_hospital = ?';
                params.push(options.specialty);
            }

            if (options.department) {
                sql += ' AND hd.department = ?';
                params.push(options.department);
            }

            if (options.is_active !== undefined) {
                sql = sql.replace('AND hd.is_active = TRUE', 'AND hd.is_active = ?');
                params[1] = options.is_active;
            }

            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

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
            throw new Error(`Error obteniendo doctores de hospital: ${error.message}`);
        }
    }

    // Obtener hospitales de un doctor
    static async getHospitalsByDoctor(doctorId, options = {}) {
        try {
            let sql = `
                SELECT hd.*, h.name as hospital_name, h.address as hospital_address, 
                       h.city as hospital_city, h.phone as hospital_phone
                FROM hospital_doctors hd
                JOIN hospitals h ON hd.hospital_id = h.id
                WHERE hd.doctor_id = ? AND hd.is_active = TRUE
            `;
            const params = [doctorId];

            if (options.is_active !== undefined) {
                sql = sql.replace('AND hd.is_active = TRUE', 'AND hd.is_active = ?');
                params[1] = options.is_active;
            }

            sql += ' ORDER BY h.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo hospitales de doctor: ${error.message}`);
        }
    }

    // Actualizar relación
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE hospital_doctors SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando relación hospital-doctor: ${error.message}`);
        }
    }

    // Desactivar relación (soft delete)
    static async deactivate(id) {
        try {
            const sql = 'UPDATE hospital_doctors SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error desactivando relación hospital-doctor: ${error.message}`);
        }
    }

    // Activar relación
    static async activate(id) {
        try {
            const sql = 'UPDATE hospital_doctors SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando relación hospital-doctor: ${error.message}`);
        }
    }

    // Eliminar permanentemente
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM hospital_doctors WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando relación hospital-doctor: ${error.message}`);
        }
    }

    // Verificar si existe relación
    static async exists(hospitalId, doctorId) {
        try {
            const relation = await HospitalDoctor.findByHospitalAndDoctor(hospitalId, doctorId);
            return !!relation;
        } catch (error) {
            throw new Error(`Error verificando existencia de relación: ${error.message}`);
        }
    }

    // Contar doctores activos por hospital
    static async countDoctorsByHospital(hospitalId) {
        try {
            const sql = 'SELECT COUNT(*) as total FROM hospital_doctors WHERE hospital_id = ? AND is_active = TRUE';
            const result = await query(sql, [hospitalId]);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando doctores de hospital: ${error.message}`);
        }
    }

    // Obtener estadísticas de especialidades por hospital
    static async getSpecialtyStatsByHospital(hospitalId) {
        try {
            const sql = `
                SELECT specialty_in_hospital, COUNT(*) as total
                FROM hospital_doctors 
                WHERE hospital_id = ? AND is_active = TRUE AND specialty_in_hospital IS NOT NULL
                GROUP BY specialty_in_hospital 
                ORDER BY total DESC
            `;
            const result = await query(sql, [hospitalId]);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de especialidades: ${error.message}`);
        }
    }

    // Obtener estadísticas de departamentos por hospital
    static async getDepartmentStatsByHospital(hospitalId) {
        try {
            const sql = `
                SELECT department, COUNT(*) as total
                FROM hospital_doctors 
                WHERE hospital_id = ? AND is_active = TRUE AND department IS NOT NULL
                GROUP BY department 
                ORDER BY total DESC
            `;
            const result = await query(sql, [hospitalId]);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de departamentos: ${error.message}`);
        }
    }

    // Buscar doctores disponibles por especialidad y hospital
    static async findAvailableDoctors(hospitalId, specialty = null, options = {}) {
        try {
            let sql = `
                SELECT hd.*, CONCAT(d.first_name, ' ', d.last_name) as doctor_name, 
                       d.email as doctor_email, d.phone as doctor_phone
                FROM hospital_doctors hd
                JOIN doctors d ON hd.doctor_id = d.id
                WHERE hd.hospital_id = ? AND hd.is_active = TRUE
            `;
            const params = [hospitalId];

            if (specialty) {
                sql += ' AND hd.specialty_in_hospital = ?';
                params.push(specialty);
            }

            if (options.department) {
                sql += ' AND hd.department = ?';
                params.push(options.department);
            }

            if (options.available_dates) {
                sql += ' AND (hd.end_date IS NULL OR hd.end_date >= CURDATE())';
            }

            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando doctores disponibles: ${error.message}`);
        }
    }

    // Obtener doctores por departamento
    static async getDoctorsByDepartment(hospitalId, department, options = {}) {
        try {
            let sql = `
                SELECT hd.*, CONCAT(d.first_name, ' ', d.last_name) as doctor_name, 
                       d.email as doctor_email, d.phone as doctor_phone
                FROM hospital_doctors hd
                JOIN doctors d ON hd.doctor_id = d.id
                WHERE hd.hospital_id = ? AND hd.department = ? AND hd.is_active = TRUE
            `;
            const params = [hospitalId, department];

            if (options.specialty) {
                sql += ' AND hd.specialty_in_hospital = ?';
                params.push(options.specialty);
            }

            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo doctores por departamento: ${error.message}`);
        }
    }

    // Obtener doctores con posiciones específicas
    static async getDoctorsByPosition(hospitalId, position, options = {}) {
        try {
            let sql = `
                SELECT hd.*, CONCAT(d.first_name, ' ', d.last_name) as doctor_name, 
                       d.email as doctor_email, d.phone as doctor_phone
                FROM hospital_doctors hd
                JOIN doctors d ON hd.doctor_id = d.id
                WHERE hd.hospital_id = ? AND hd.position = ? AND hd.is_active = TRUE
            `;
            const params = [hospitalId, position];

            if (options.department) {
                sql += ' AND hd.department = ?';
                params.push(options.department);
            }

            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo doctores por posición: ${error.message}`);
        }
    }
}

module.exports = HospitalDoctor;
