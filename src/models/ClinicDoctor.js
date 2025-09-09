const { query } = require('../config/database');

class ClinicDoctor {
    // Crear nueva relación clínica-doctor
    static async create(relationData) {
        try {
            const {
                clinic_id, doctor_id, start_date, end_date, schedule_info,
                specialty_in_clinic, consultation_fee, notes, is_active
            } = relationData;

            const sql = `
                INSERT INTO clinics_doctors (
                    clinic_id, doctor_id, start_date, end_date, schedule_info,
                    specialty_in_clinic, consultation_fee, notes, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const values = [
                clinic_id, doctor_id, start_date || null, end_date || null,
                schedule_info || null, specialty_in_clinic || null,
                consultation_fee || null, notes || null, is_active ?? true
            ];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando relación clínica-doctor: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = `
                SELECT cd.*, c.name as clinic_name, d.name as doctor_name, d.email as doctor_email
                FROM clinics_doctors cd
                JOIN clinics c ON cd.clinic_id = c.id
                JOIN doctors d ON cd.doctor_id = d.id
                WHERE cd.id = ?
            `;
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando relación clínica-doctor: ${error.message}`);
        }
    }

    // Buscar por clínica y doctor
    static async findByClinicAndDoctor(clinicId, doctorId) {
        try {
            const sql = 'SELECT * FROM clinics_doctors WHERE clinic_id = ? AND doctor_id = ?';
            const result = await query(sql, [clinicId, doctorId]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando relación clínica-doctor: ${error.message}`);
        }
    }

    // Obtener doctores de una clínica
    static async getDoctorsByClinic(clinicId, options = {}) {
        try {
            let sql = `
                SELECT cd.*, d.name as doctor_name, d.email as doctor_email, 
                       d.phone as doctor_phone, d.specialty as doctor_specialty
                FROM clinics_doctors cd
                JOIN doctors d ON cd.doctor_id = d.id
                WHERE cd.clinic_id = ? AND cd.is_active = TRUE
            `;
            const params = [clinicId];

            if (options.specialty) {
                sql += ' AND cd.specialty_in_clinic = ?';
                params.push(options.specialty);
            }

            if (options.is_active !== undefined) {
                sql = sql.replace('AND cd.is_active = TRUE', 'AND cd.is_active = ?');
                params[1] = options.is_active;
            }

            sql += ' ORDER BY d.name ASC';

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
            throw new Error(`Error obteniendo doctores de clínica: ${error.message}`);
        }
    }

    // Obtener clínicas de un doctor
    static async getClinicsByDoctor(doctorId, options = {}) {
        try {
            let sql = `
                SELECT cd.*, c.name as clinic_name, c.address as clinic_address, 
                       c.city as clinic_city, c.phone as clinic_phone
                FROM clinics_doctors cd
                JOIN clinics c ON cd.clinic_id = c.id
                WHERE cd.doctor_id = ? AND cd.is_active = TRUE
            `;
            const params = [doctorId];

            if (options.is_active !== undefined) {
                sql = sql.replace('AND cd.is_active = TRUE', 'AND cd.is_active = ?');
                params[1] = options.is_active;
            }

            sql += ' ORDER BY c.name ASC';

            if (options.limit) {
                sql += ' LIMIT ?';
                params.push(options.limit);
            }

            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo clínicas de doctor: ${error.message}`);
        }
    }

    // Actualizar relación
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE clinics_doctors SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando relación clínica-doctor: ${error.message}`);
        }
    }

    // Desactivar relación (soft delete)
    static async deactivate(id) {
        try {
            const sql = 'UPDATE clinics_doctors SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error desactivando relación clínica-doctor: ${error.message}`);
        }
    }

    // Activar relación
    static async activate(id) {
        try {
            const sql = 'UPDATE clinics_doctors SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando relación clínica-doctor: ${error.message}`);
        }
    }

    // Eliminar permanentemente
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM clinics_doctors WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando relación clínica-doctor: ${error.message}`);
        }
    }

    // Verificar si existe relación
    static async exists(clinicId, doctorId) {
        try {
            const relation = await ClinicDoctor.findByClinicAndDoctor(clinicId, doctorId);
            return !!relation;
        } catch (error) {
            throw new Error(`Error verificando existencia de relación: ${error.message}`);
        }
    }

    // Contar doctores activos por clínica
    static async countDoctorsByClinic(clinicId) {
        try {
            const sql = 'SELECT COUNT(*) as total FROM clinics_doctors WHERE clinic_id = ? AND is_active = TRUE';
            const result = await query(sql, [clinicId]);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando doctores de clínica: ${error.message}`);
        }
    }

    // Obtener estadísticas de especialidades por clínica
    static async getSpecialtyStatsByClinic(clinicId) {
        try {
            const sql = `
                SELECT specialty_in_clinic, COUNT(*) as total
                FROM clinics_doctors 
                WHERE clinic_id = ? AND is_active = TRUE AND specialty_in_clinic IS NOT NULL
                GROUP BY specialty_in_clinic 
                ORDER BY total DESC
            `;
            const result = await query(sql, [clinicId]);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de especialidades: ${error.message}`);
        }
    }

    // Buscar doctores disponibles por especialidad y clínica
    static async findAvailableDoctors(clinicId, specialty = null, options = {}) {
        try {
            let sql = `
                SELECT cd.*, d.name as doctor_name, d.email as doctor_email, 
                       d.phone as doctor_phone, d.specialty as doctor_specialty
                FROM clinics_doctors cd
                JOIN doctors d ON cd.doctor_id = d.id
                WHERE cd.clinic_id = ? AND cd.is_active = TRUE
            `;
            const params = [clinicId];

            if (specialty) {
                sql += ' AND (cd.specialty_in_clinic = ? OR d.specialty = ?)';
                params.push(specialty, specialty);
            }

            if (options.available_dates) {
                sql += ' AND (cd.end_date IS NULL OR cd.end_date >= CURDATE())';
            }

            sql += ' ORDER BY d.name ASC';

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
}

module.exports = ClinicDoctor;
