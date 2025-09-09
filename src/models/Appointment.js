const { query } = require('../config/database');

class Appointment {
    static async create(appointmentData) {
        try {
            const { patient_id, doctor_id, appointment_date, appointment_time, duration = 30, status = 'scheduled', notes, symptoms, diagnosis, treatment, prescription } = appointmentData;
            
            // Convertir undefined a null para campos opcionales
            const cleanNotes = notes || null;
            const cleanSymptoms = symptoms || null;
            const cleanDiagnosis = diagnosis || null;
            const cleanTreatment = treatment || null;
            const cleanPrescription = prescription || null;
            
            const sql = `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, duration, status, notes, symptoms, diagnosis, treatment, prescription) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            const result = await query(sql, [patient_id, doctor_id, appointment_date, appointment_time, duration, status, cleanNotes, cleanSymptoms, cleanDiagnosis, cleanTreatment, cleanPrescription]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando cita: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM appointments WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando cita: ${error.message}`);
        }
    }

    static async findByPatient(patient_id) {
        try {
            const sql = 'SELECT * FROM appointments WHERE patient_id = ? ORDER BY appointment_date DESC, appointment_time DESC';
            const result = await query(sql, [patient_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando citas del paciente: ${error.message}`);
        }
    }

    static async findByDoctor(doctor_id) {
        try {
            const sql = 'SELECT * FROM appointments WHERE doctor_id = ? ORDER BY appointment_date ASC, appointment_time ASC';
            const result = await query(sql, [doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando citas del doctor: ${error.message}`);
        }
    }

    static async findByDateRange(doctor_id, start_date, end_date) {
        try {
            const sql = 'SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date BETWEEN ? AND ? ORDER BY appointment_date ASC, appointment_time ASC';
            const result = await query(sql, [doctor_id, start_date, end_date]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando citas por rango de fechas: ${error.message}`);
        }
    }

    static async findByStatus(status) {
        try {
            const sql = 'SELECT * FROM appointments WHERE status = ? ORDER BY appointment_date ASC, appointment_time ASC';
            const result = await query(sql, [status]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando citas por estado: ${error.message}`);
        }
    }

    static async findUpcoming(doctor_id, limit = 10) {
        try {
            const sql = 'SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date >= CURDATE() AND status IN ("scheduled", "confirmed") ORDER BY appointment_date ASC, appointment_time ASC LIMIT ?';
            const result = await query(sql, [doctor_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando citas próximas: ${error.message}`);
        }
    }

    static async checkAvailability(doctor_id, appointment_date, appointment_time, duration = 30, exclude_id = null) {
        try {
            let sql = 'SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status NOT IN ("cancelled", "no_show") AND ((appointment_time < ? AND appointment_time + INTERVAL duration MINUTE > ?) OR (appointment_time < ? + INTERVAL ? MINUTE AND appointment_time + INTERVAL duration MINUTE > ?))';
            let params = [doctor_id, appointment_date, appointment_time, appointment_time, appointment_time, duration, appointment_time];
            
            if (exclude_id) {
                sql += ' AND id != ?';
                params.push(exclude_id);
            }
            
            const result = await query(sql, params);
            return result.length === 0; // true si está disponible
        } catch (error) {
            throw new Error(`Error verificando disponibilidad: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { patient_id, doctor_id, appointment_date, appointment_time, duration, status, notes, symptoms, diagnosis, treatment, prescription } = updateData;
            
            // Convertir undefined a null para campos opcionales
            const cleanNotes = notes || null;
            const cleanSymptoms = symptoms || null;
            const cleanDiagnosis = diagnosis || null;
            const cleanTreatment = treatment || null;
            const cleanPrescription = prescription || null;
            
            const sql = `UPDATE appointments SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?, duration = ?, status = ?, notes = ?, symptoms = ?, diagnosis = ?, treatment = ?, prescription = ? WHERE id = ?`;
            const result = await query(sql, [patient_id, doctor_id, appointment_date, appointment_time, duration, status, cleanNotes, cleanSymptoms, cleanDiagnosis, cleanTreatment, cleanPrescription, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando cita: ${error.message}`);
        }
    }

    static async updateStatus(id, status) {
        try {
            const sql = 'UPDATE appointments SET status = ? WHERE id = ?';
            const result = await query(sql, [status, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando estado de cita: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM appointments WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando cita: ${error.message}`);
        }
    }

    static async getStats(doctor_id = null) {
        try {
            let sql = 'SELECT status, COUNT(*) as count FROM appointments';
            let params = [];
            
            if (doctor_id) {
                sql += ' WHERE doctor_id = ?';
                params.push(doctor_id);
            }
            
            sql += ' GROUP BY status';
            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas: ${error.message}`);
        }
    }
}

module.exports = Appointment;
