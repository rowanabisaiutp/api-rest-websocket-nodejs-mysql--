const { query } = require('../config/database');

class MedicalRecord {
    static async create(recordData) {
        try {
            const { patient_id, doctor_id, appointment_id, diagnosis, treatment, prescription, notes, follow_up_date } = recordData;
            
            // Convertir undefined a null para campos opcionales
            const cleanAppointmentId = appointment_id || null;
            const cleanDiagnosis = diagnosis || null;
            const cleanTreatment = treatment || null;
            const cleanPrescription = prescription || null;
            const cleanNotes = notes || null;
            const cleanFollowUpDate = follow_up_date || null;
            
            const sql = `INSERT INTO medical_records (patient_id, doctor_id, appointment_id, diagnosis, treatment, prescription, notes, follow_up_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            const result = await query(sql, [patient_id, doctor_id, cleanAppointmentId, cleanDiagnosis, cleanTreatment, cleanPrescription, cleanNotes, cleanFollowUpDate]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando historial médico: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando historial médico: ${error.message}`);
        }
    }

    static async findByPatient(patient_id) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE patient_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [patient_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial del paciente: ${error.message}`);
        }
    }

    static async findByDoctor(doctor_id) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE doctor_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial del doctor: ${error.message}`);
        }
    }

    static async findByAppointment(appointment_id) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE appointment_id = ?';
            const result = await query(sql, [appointment_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando historial por cita: ${error.message}`);
        }
    }

    static async findByPatientAndDoctor(patient_id, doctor_id) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE patient_id = ? AND doctor_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [patient_id, doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial paciente-doctor: ${error.message}`);
        }
    }

    static async findByFollowUpDate(follow_up_date) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE follow_up_date = ? ORDER BY created_at ASC';
            const result = await query(sql, [follow_up_date]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial por fecha de seguimiento: ${error.message}`);
        }
    }

    static async findUpcomingFollowUps(limit = 10) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE follow_up_date >= CURDATE() ORDER BY follow_up_date ASC LIMIT ?';
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando seguimientos próximos: ${error.message}`);
        }
    }

    static async findByDiagnosis(diagnosis) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE diagnosis LIKE ? ORDER BY created_at DESC';
            const result = await query(sql, [`%${diagnosis}%`]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial por diagnóstico: ${error.message}`);
        }
    }

    static async findByTreatment(treatment) {
        try {
            const sql = 'SELECT * FROM medical_records WHERE treatment LIKE ? ORDER BY created_at DESC';
            const result = await query(sql, [`%${treatment}%`]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando historial por tratamiento: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { patient_id, doctor_id, appointment_id, diagnosis, treatment, prescription, notes, follow_up_date } = updateData;
            
            // Convertir undefined a null para campos opcionales
            const cleanAppointmentId = appointment_id || null;
            const cleanDiagnosis = diagnosis || null;
            const cleanTreatment = treatment || null;
            const cleanPrescription = prescription || null;
            const cleanNotes = notes || null;
            const cleanFollowUpDate = follow_up_date || null;
            
            const sql = `UPDATE medical_records SET patient_id = ?, doctor_id = ?, appointment_id = ?, diagnosis = ?, treatment = ?, prescription = ?, notes = ?, follow_up_date = ? WHERE id = ?`;
            const result = await query(sql, [patient_id, doctor_id, cleanAppointmentId, cleanDiagnosis, cleanTreatment, cleanPrescription, cleanNotes, cleanFollowUpDate, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando historial médico: ${error.message}`);
        }
    }

    static async updateFollowUpDate(id, follow_up_date) {
        try {
            const sql = 'UPDATE medical_records SET follow_up_date = ? WHERE id = ?';
            const result = await query(sql, [follow_up_date, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando fecha de seguimiento: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM medical_records WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando historial médico: ${error.message}`);
        }
    }

    static async getPatientSummary(patient_id) {
        try {
            const sql = `
                SELECT 
                    COUNT(*) as total_records,
                    COUNT(DISTINCT doctor_id) as doctors_seen,
                    COUNT(DISTINCT DATE(created_at)) as visits_count,
                    MAX(created_at) as last_visit,
                    MIN(created_at) as first_visit
                FROM medical_records 
                WHERE patient_id = ?
            `;
            const result = await query(sql, [patient_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error obteniendo resumen del paciente: ${error.message}`);
        }
    }

    static async getDoctorSummary(doctor_id) {
        try {
            const sql = `
                SELECT 
                    COUNT(*) as total_records,
                    COUNT(DISTINCT patient_id) as patients_seen,
                    COUNT(DISTINCT DATE(created_at)) as work_days,
                    MAX(created_at) as last_record,
                    MIN(created_at) as first_record
                FROM medical_records 
                WHERE doctor_id = ?
            `;
            const result = await query(sql, [doctor_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error obteniendo resumen del doctor: ${error.message}`);
        }
    }

    static async searchRecords(searchTerm, patient_id = null) {
        try {
            let sql = 'SELECT * FROM medical_records WHERE (diagnosis LIKE ? OR treatment LIKE ? OR prescription LIKE ? OR notes LIKE ?)';
            let params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];
            
            if (patient_id) {
                sql += ' AND patient_id = ?';
                params.push(patient_id);
            }
            
            sql += ' ORDER BY created_at DESC';
            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error buscando registros: ${error.message}`);
        }
    }
}

module.exports = MedicalRecord;
