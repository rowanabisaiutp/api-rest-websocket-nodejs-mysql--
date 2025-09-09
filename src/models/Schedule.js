const { query } = require('../config/database');

class Schedule {
    static async create(scheduleData) {
        try {
            const { doctor_id, day_of_week, start_time, end_time, is_available = true } = scheduleData;
            const sql = `INSERT INTO schedules (doctor_id, day_of_week, start_time, end_time, is_available) VALUES (?, ?, ?, ?, ?)`;
            const result = await query(sql, [doctor_id, day_of_week, start_time, end_time, is_available]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando horario: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM schedules WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando horario: ${error.message}`);
        }
    }

    static async findByDoctor(doctor_id) {
        try {
            const sql = 'SELECT * FROM schedules WHERE doctor_id = ? ORDER BY FIELD(day_of_week, "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"), start_time';
            const result = await query(sql, [doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando horarios del doctor: ${error.message}`);
        }
    }

    static async findByDayAndDoctor(day_of_week, doctor_id) {
        try {
            const sql = 'SELECT * FROM schedules WHERE day_of_week = ? AND doctor_id = ? AND is_available = TRUE';
            const result = await query(sql, [day_of_week, doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando horarios por día: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { day_of_week, start_time, end_time, is_available } = updateData;
            const sql = `UPDATE schedules SET day_of_week = ?, start_time = ?, end_time = ?, is_available = ? WHERE id = ?`;
            const result = await query(sql, [day_of_week, start_time, end_time, is_available, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando horario: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM schedules WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando horario: ${error.message}`);
        }
    }

    static async bulkCreate(schedules) {
        try {
            if (schedules.length === 0) return null;
            
            // Construir la consulta dinámicamente
            const placeholders = schedules.map(() => '(?, ?, ?, ?, ?)').join(', ');
            const sql = `INSERT INTO schedules (doctor_id, day_of_week, start_time, end_time, is_available) VALUES ${placeholders}`;
            
            // Aplanar el array de valores
            const values = schedules.flatMap(s => [s.doctor_id, s.day_of_week, s.start_time, s.end_time, s.is_available]);
            
            const result = await query(sql, values);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando horarios en lote: ${error.message}`);
        }
    }
}

module.exports = Schedule;
