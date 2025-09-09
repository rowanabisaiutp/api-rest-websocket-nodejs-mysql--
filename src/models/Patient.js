const { query } = require('../config/database');

class Patient {
    // Crear nuevo paciente
    static async create(patientData) {
        try {
            const sql = `
                INSERT INTO patients (
                    user_id, first_name, last_name, date_of_birth, gender, phone, 
                    email, address, emergency_contact, emergency_phone, medical_history, 
                    allergies, current_medications, insurance_provider, insurance_number
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const values = [
                patientData.user_id, patientData.first_name, patientData.last_name,
                patientData.date_of_birth || null, patientData.gender || null, patientData.phone || null,
                patientData.email, patientData.address || null, patientData.emergency_contact || null,
                patientData.emergency_phone || null, patientData.medical_history || null, patientData.allergies || null,
                patientData.current_medications || null, patientData.insurance_provider || null, patientData.insurance_number || null
            ];
            
            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando paciente: ${error.message}`);
        }
    }

    // Método especializado para crear paciente durante el registro
    static async createForRegistration(userId, userEmail, patientData) {
        try {
            const {
                first_name, last_name, date_of_birth, gender, phone, address,
                emergency_contact, emergency_phone, medical_history, allergies,
                current_medications, insurance_provider, insurance_number
            } = patientData;

            const sql = `
                INSERT INTO patients (
                    user_id, first_name, last_name, date_of_birth, gender, phone, 
                    email, address, emergency_contact, emergency_phone, medical_history, 
                    allergies, current_medications, insurance_provider, insurance_number
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const values = [
                userId, // user_id se pasa como parámetro separado
                first_name, last_name,
                date_of_birth || null, 
                gender || null, 
                phone || null, 
                userEmail, // Usar email del usuario
                address || null, 
                emergency_contact || null, 
                emergency_phone || null, 
                medical_history || null, 
                allergies || null,
                current_medications || null, 
                insurance_provider || null, 
                insurance_number || null
            ];
            
            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando paciente: ${error.message}`);
        }
    }

    // Buscar por ID
    static async findById(id) {
        try {
            const sql = `
                SELECT p.*, u.username, u.email as user_email, u.role
                FROM patients p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.id = ?
            `;
            const [patient] = await query(sql, [id]);
            return patient;
        } catch (error) {
            throw new Error(`Error buscando paciente: ${error.message}`);
        }
    }

    // Buscar por ID de usuario
    static async findByUserId(userId) {
        try {
            const sql = `
                SELECT p.*, u.username, u.email as user_email, u.role
                FROM patients p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.user_id = ?
            `;
            const [patient] = await query(sql, [userId]);
            return patient;
        } catch (error) {
            throw new Error(`Error buscando paciente por usuario: ${error.message}`);
        }
    }

    // Listar todos los pacientes con paginación y filtros
    static async findAll(options = {}) {
        try {
            const { page = 1, limit = 10, search, gender, insurance_provider } = options;
            const offset = (page - 1) * limit;
            
            let sql = `
                SELECT p.*, u.username, u.email, u.role
                FROM patients p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE 1=1
            `;
            const params = [];

            // Filtros
            if (search) {
                sql += ` AND (p.first_name LIKE ? OR p.last_name LIKE ? OR p.email LIKE ?)`;
                params.push(`%${search}%`, `%${search}%`, `%${search}%`);
            }

            if (gender) {
                sql += ` AND p.gender = ?`;
                params.push(gender);
            }

            if (insurance_provider) {
                sql += ` AND p.insurance_provider LIKE ?`;
                params.push(`%${insurance_provider}%`);
            }

            // Contar total de registros
            const countSql = sql.replace('SELECT p.*, u.username, u.email, u.role', 'SELECT COUNT(*) as total');
            const [countResult] = await query(countSql, params);
            const total = countResult.total;

            // Paginación y ordenamiento
            sql += ` ORDER BY p.last_name ASC, p.first_name ASC LIMIT ? OFFSET ?`;
            params.push(limit, offset);

            const patients = await query(sql, params);

            return {
                data: patients,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            throw new Error(`Error listando pacientes: ${error.message}`);
        }
    }

    // Buscar pacientes
    static async search(options = {}) {
        try {
            const { q, gender, insurance_provider, city } = options;
            
            let sql = `
                SELECT p.*, u.username, u.email, u.role
                FROM patients p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE 1=1
            `;
            const params = [];

            if (q) {
                sql += ` AND (p.first_name LIKE ? OR p.last_name LIKE ? OR p.email LIKE ? OR p.address LIKE ?)`;
                params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
            }

            if (gender) {
                sql += ` AND p.gender = ?`;
                params.push(gender);
            }

            if (insurance_provider) {
                sql += ` AND p.insurance_provider LIKE ?`;
                params.push(`%${insurance_provider}%`);
            }

            if (city) {
                sql += ` AND p.address LIKE ?`;
                params.push(`%${city}%`);
            }

            sql += ` ORDER BY p.last_name ASC, p.first_name ASC`;

            const patients = await query(sql, params);
            return patients;
        } catch (error) {
            throw new Error(`Error buscando pacientes: ${error.message}`);
        }
    }

    // Actualizar paciente
    static async update(id, updateData) {
        try {
            const fields = [];
            const values = [];
            
            // Construir query dinámicamente
            Object.keys(updateData).forEach(key => {
                if (updateData[key] !== undefined && updateData[key] !== null) {
                    fields.push(`${key} = ?`);
                    values.push(updateData[key]);
                }
            });
            
            if (fields.length === 0) {
                throw new Error('No hay campos para actualizar');
            }
            
            values.push(id);
            const sql = `UPDATE patients SET ${fields.join(', ')} WHERE id = ?`;
            
            const result = await query(sql, values);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando paciente: ${error.message}`);
        }
    }

    // Eliminar paciente (soft delete)
    static async delete(id) {
        try {
            const sql = 'UPDATE patients SET is_active = FALSE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando paciente: ${error.message}`);
        }
    }

    // Eliminar paciente permanentemente
    static async destroy(id) {
        try {
            const sql = 'DELETE FROM patients WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando permanentemente paciente: ${error.message}`);
        }
    }

    // Activar paciente
    static async activate(id) {
        try {
            const sql = 'UPDATE patients SET is_active = TRUE WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error activando paciente: ${error.message}`);
        }
    }

    // Obtener estadísticas
    static async getStats() {
        try {
            const stats = {};

            // Total de pacientes
            const [totalResult] = await query('SELECT COUNT(*) as total FROM patients');
            stats.total = totalResult.total;

            // Pacientes por género
            const [genderResult] = await query(`
                SELECT gender, COUNT(*) as count 
                FROM patients 
                WHERE gender IS NOT NULL 
                GROUP BY gender
            `);
            stats.byGender = genderResult;

            // Pacientes por proveedor de seguro
            const [insuranceResult] = await query(`
                SELECT insurance_provider, COUNT(*) as count 
                FROM patients 
                WHERE insurance_provider IS NOT NULL 
                GROUP BY insurance_provider 
                ORDER BY count DESC 
                LIMIT 5
            `);
            stats.byInsurance = insuranceResult;

            // Pacientes activos vs inactivos
            const [activeResult] = await query(`
                SELECT 
                    SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END) as inactive
                FROM patients
            `);
            stats.byStatus = activeResult;

            return stats;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas: ${error.message}`);
        }
    }

    // Verificar si existe
    static async exists(id) {
        try {
            const patient = await Patient.findById(id);
            return !!patient;
        } catch (error) {
            throw new Error(`Error verificando existencia: ${error.message}`);
        }
    }
}

module.exports = Patient;
