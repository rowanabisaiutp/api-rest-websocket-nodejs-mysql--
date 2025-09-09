const { query } = require('../config/database');

class Doctor {
    // Crear nuevo doctor (para uso general)
    static async create(doctorData) {
        try {
            const {
                user_id, first_name, last_name, date_of_birth, gender, phone, email,
                license_number, specialty_id, experience_years, education, certifications,
                bio, consultation_fee, is_available, working_hours, languages,
                insurance_accepted, office_address, emergency_contact, emergency_phone,
                is_verified, status
            } = doctorData;

            const sql = `
                INSERT INTO doctors (
                    user_id, first_name, last_name, date_of_birth, gender, phone, email,
                    license_number, specialty_id, experience_years, education, certifications,
                    bio, consultation_fee, is_available, working_hours, languages,
                    insurance_accepted, office_address, emergency_contact, emergency_phone,
                    is_verified, status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `;

            const values = [
                user_id, first_name, last_name, date_of_birth, gender, phone, email,
                license_number, specialty_id, experience_years, education, certifications,
                bio, consultation_fee, is_available, working_hours, languages,
                insurance_accepted, office_address, emergency_contact, emergency_phone,
                is_verified ?? false, status ?? 'active'
            ];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando doctor: ${error.message}`);
        }
    }

    // Método especializado para crear doctor durante el registro
    static async createForRegistration(userId, userEmail, doctorData) {
        try {
            const {
                first_name, last_name, date_of_birth, gender, phone,
                license_number, specialty_id, experience_years, education,
                certifications, bio, consultation_fee, is_available,
                working_hours, languages, insurance_accepted, office_address,
                emergency_contact, emergency_phone
            } = doctorData;

            const sql = `
                INSERT INTO doctors (
                    user_id, first_name, last_name, date_of_birth, gender, phone, email,
                    license_number, specialty_id, experience_years, education, certifications,
                    bio, consultation_fee, is_available, working_hours, languages,
                    insurance_accepted, office_address, emergency_contact, emergency_phone,
                    is_verified, status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `;

            const values = [
                userId, // user_id se pasa como parámetro separado
                first_name, last_name, 
                date_of_birth || null, 
                gender || null, 
                phone || null, 
                userEmail, // Usar email del usuario
                license_number, 
                specialty_id || null, 
                experience_years || null, 
                education || null, 
                certifications || null,
                bio || null, 
                consultation_fee || null, 
                is_available ?? true, 
                working_hours || null, 
                languages || null,
                insurance_accepted || null, 
                office_address || null, 
                emergency_contact || null, 
                emergency_phone || null,
                false, // is_verified por defecto
                'active' // status por defecto
            ];

            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando doctor: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = `
                SELECT d.*, u.username, u.email as user_email, s.name as specialty_name
                FROM doctors d
                LEFT JOIN users u ON d.user_id = u.id
                LEFT JOIN specialties s ON d.specialty_id = s.id
                WHERE d.id = ?
            `;
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando doctor: ${error.message}`);
        }
    }

    // Buscar por ID de usuario
    static async findByUserId(userId) {
        try {
            const sql = `
                SELECT d.*, u.username, u.email as user_email, s.name as specialty_name
                FROM doctors d
                LEFT JOIN users u ON d.user_id = u.id
                LEFT JOIN specialties s ON d.specialty_id = s.id
                WHERE d.user_id = ?
            `;
            const result = await query(sql, [userId]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando doctor por usuario: ${error.message}`);
        }
    }

    // Buscar por número de licencia
    static async findByLicense(licenseNumber) {
        try {
            const sql = 'SELECT * FROM doctors WHERE license_number = ?';
            const result = await query(sql, [licenseNumber]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando doctor por licencia: ${error.message}`);
        }
    }

    // Buscar por especialidad
    static async findBySpecialty(specialtyId, options = {}) {
        try {
            let sql = `
                SELECT d.*, u.username, u.email as user_email, s.name as specialty_name
                FROM doctors d
                LEFT JOIN users u ON d.user_id = u.id
                LEFT JOIN specialties s ON d.specialty_id = s.id
                WHERE d.specialty_id = ? AND d.is_available = TRUE
            `;
            const params = [specialtyId];

            // Filtrar por disponibilidad
            if (options.is_available !== undefined) {
                sql += ' AND d.is_available = ?';
                params.push(options.is_available);
            }

            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

            // Paginación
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
            throw new Error(`Error buscando doctores por especialidad: ${error.message}`);
        }
    }

    // Listar todos los doctores
    static async findAll(options = {}) {
        try {
            let sql = `
                SELECT d.*, u.username, u.email as user_email, s.name as specialty_name
                FROM doctors d
                LEFT JOIN users u ON d.user_id = u.id
                LEFT JOIN specialties s ON d.specialty_id = s.id
            `;
            const params = [];
            const conditions = [];

            // Filtros
            if (options.specialty_id) {
                conditions.push('d.specialty_id = ?');
                params.push(options.specialty_id);
            }

            if (options.is_available !== undefined) {
                conditions.push('d.is_available = ?');
                params.push(options.is_available);
            }

            if (options.is_verified !== undefined) {
                conditions.push('d.is_verified = ?');
                params.push(options.is_verified);
            }

            if (options.status) {
                conditions.push('d.status = ?');
                params.push(options.status);
            }

            if (conditions.length > 0) {
                sql += ' WHERE ' + conditions.join(' AND ');
            }

            // Ordenar
            sql += ' ORDER BY d.last_name ASC, d.first_name ASC';

            // Paginación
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
            throw new Error(`Error listando doctores: ${error.message}`);
        }
    }

    // Actualizar doctor
    static async update(id, updateData) {
        try {
            const fields = Object.keys(updateData);
            const values = Object.values(updateData);
            
            if (fields.length === 0) return false;

            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const sql = `UPDATE doctors SET ${setClause} WHERE id = ?`;
            
            const result = await query(sql, [...values, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando doctor: ${error.message}`);
        }
    }

    // Eliminar doctor (soft delete)
    static async delete(id) {
        try {
            const sql = 'UPDATE doctors SET is_available = FALSE, status = "inactive" WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando doctor: ${error.message}`);
        }
    }

    // Eliminar permanentemente (solo para admin)
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM doctors WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando permanentemente doctor: ${error.message}`);
        }
    }

    // Verificar doctor
    static async verify(id) {
        try {
            const sql = 'UPDATE doctors SET is_verified = TRUE, status = "active" WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error verificando doctor: ${error.message}`);
        }
    }

    // Contar doctores activos
    static async countActive() {
        try {
            const sql = 'SELECT COUNT(*) as total FROM doctors WHERE is_available = TRUE AND status = "active"';
            const result = await query(sql);
            return result[0].total;
        } catch (error) {
            throw new Error(`Error contando doctores: ${error.message}`);
        }
    }

    // Verificar si existe
    static async exists(id) {
        try {
            const doctor = await Doctor.findById(id);
            return !!doctor;
        } catch (error) {
            throw new Error(`Error verificando existencia: ${error.message}`);
        }
    }
}

module.exports = Doctor;
