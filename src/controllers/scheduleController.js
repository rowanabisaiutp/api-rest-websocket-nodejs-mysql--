const Schedule = require('../models/Schedule');
const Doctor = require('../models/Doctor');

class ScheduleController {
    static async createSchedule(req, res) {
        try {
            const { doctor_id, day_of_week, start_time, end_time, is_available } = req.body;
            
            if (!doctor_id || !day_of_week || !start_time || !end_time) {
                return res.status(400).json({ error: 'Todos los campos son requeridos' });
            }

            const doctor = await Doctor.findById(doctor_id);
            if (!doctor) {
                return res.status(404).json({ error: 'Doctor no encontrado' });
            }

            const scheduleId = await Schedule.create({ doctor_id, day_of_week, start_time, end_time, is_available });
            const schedule = await Schedule.findById(scheduleId);
            
            res.status(201).json({ message: 'Horario creado exitosamente', schedule });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getSchedule(req, res) {
        try {
            const { id } = req.params;
            const schedule = await Schedule.findById(id);
            
            if (!schedule) {
                return res.status(404).json({ error: 'Horario no encontrado' });
            }
            
            res.json(schedule);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorSchedules(req, res) {
        try {
            const { doctor_id } = req.params;
            const schedules = await Schedule.findByDoctor(doctor_id);
            res.json(schedules);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getSchedulesByDay(req, res) {
        try {
            const { doctor_id, day_of_week } = req.params;
            const schedules = await Schedule.findByDayAndDoctor(day_of_week, doctor_id);
            res.json(schedules);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateSchedule(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const schedule = await Schedule.findById(id);
            if (!schedule) {
                return res.status(404).json({ error: 'Horario no encontrado' });
            }

            const success = await Schedule.update(id, updateData);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando horario' });
            }

            const updatedSchedule = await Schedule.findById(id);
            res.json({ message: 'Horario actualizado exitosamente', schedule: updatedSchedule });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteSchedule(req, res) {
        try {
            const { id } = req.params;
            
            const schedule = await Schedule.findById(id);
            if (!schedule) {
                return res.status(404).json({ error: 'Horario no encontrado' });
            }

            const success = await Schedule.delete(id);
            if (!success) {
                return res.status(400).json({ error: 'Error eliminando horario' });
            }

            res.json({ message: 'Horario eliminado exitosamente' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async bulkCreateSchedules(req, res) {
        try {
            const { schedules } = req.body;
            
            if (!Array.isArray(schedules) || schedules.length === 0) {
                return res.status(400).json({ error: 'Se requiere un array de horarios' });
            }

            // Validar cada horario individual
            for (const schedule of schedules) {
                if (!schedule.doctor_id || !schedule.day_of_week || !schedule.start_time || !schedule.end_time) {
                    return res.status(400).json({ 
                        error: 'Todos los campos son requeridos en cada horario',
                        invalid_schedule: schedule 
                    });
                }
            }

            const scheduleId = await Schedule.bulkCreate(schedules);
            res.status(201).json({ message: 'Horarios creados exitosamente', id: scheduleId });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = ScheduleController;
