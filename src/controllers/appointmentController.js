const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { 
    sendError, 
    sendSuccess, 
    validateRequiredFields,
    validateAppointmentData,
    prepareAppointmentData
} = require('../utils/utils');
const { getInstance: getExternalNotificationService } = require('../services/externalNotificationService');

class AppointmentController {

    static async createAppointment(req, res) {
        try {
            // Validar datos de entrada
            const validationErrors = validateAppointmentData(req.body);
            if (validationErrors) return sendValidationError(res, validationErrors);

            const { patient_id, doctor_id } = req.body;
            
            // Verificar que doctor y paciente existan
            const [doctor, patient] = await Promise.all([
                Doctor.findById(doctor_id),
                Patient.findById(patient_id)
            ]);
            
            if (!doctor || !patient) {
                return sendError(res, 404, !doctor ? 'Doctor no encontrado' : 'Paciente no encontrado');
            }

            // Verificar disponibilidad
            if (!(await Appointment.checkAvailability(doctor_id, req.body.appointment_date, req.body.appointment_time, req.body.duration || 30))) {
                return sendError(res, 409, 'Horario no disponible para la cita');
            }

            // Preparar y crear cita
            const appointmentData = prepareAppointmentData(req.body);
            const appointmentId = await Appointment.create(appointmentData);
            const appointment = await Appointment.findById(appointmentId);
            
            // Notificar a aplicaciones externas sobre la nueva cita
            try {
                const externalNotifier = getExternalNotificationService();
                await externalNotifier.notifyAppointmentCreated(appointment);
            } catch (notificationError) {
                console.log('⚠️ Error notificación externa:', notificationError.message);
            }
            
            sendSuccess(res, 201, { message: 'Cita creada exitosamente', appointment });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async getAppointment(req, res) {
        try {
            const appointment = await Appointment.findById(req.params.id);
            if (!appointment) return sendError(res, 404, 'Cita no encontrada');
            res.json(appointment);
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    // Método genérico para obtener citas por diferentes criterios
    static async getAppointmentsByCriteria(req, res, criteria) {
        try {
            const appointments = await criteria();
            res.json(appointments);
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async getPatientAppointments(req, res) {
        await this.getAppointmentsByCriteria(req, res, () => Appointment.findByPatient(req.params.patient_id));
    }

    static async getDoctorAppointments(req, res) {
        await this.getAppointmentsByCriteria(req, res, () => Appointment.findByDoctor(req.params.doctor_id));
    }

    static async getUpcomingAppointments(req, res) {
        await this.getAppointmentsByCriteria(req, res, () => 
            Appointment.findUpcoming(req.params.doctor_id, parseInt(req.query.limit) || 10)
        );
    }

    static async getAppointmentsByDateRange(req, res) {
        await this.getAppointmentsByCriteria(req, res, () => 
            Appointment.findByDateRange(req.params.doctor_id, req.params.start_date, req.params.end_date)
        );
    }

    static async getAppointmentsByStatus(req, res) {
        await this.getAppointmentsByCriteria(req, res, () => Appointment.findByStatus(req.params.status));
    }

    static async updateAppointment(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const appointment = await Appointment.findById(id);
            if (!appointment) return sendError(res, 404, 'Cita no encontrada');

            // Verificar disponibilidad si se cambia fecha/hora/doctor
            if ((updateData.appointment_date || updateData.appointment_time || updateData.doctor_id) && 
                !(await Appointment.checkAvailability(
                    updateData.doctor_id || appointment.doctor_id,
                    updateData.appointment_date || appointment.appointment_date,
                    updateData.appointment_time || appointment.appointment_time,
                    updateData.duration || appointment.duration,
                    id
                ))) {
                return sendError(res, 409, 'Nuevo horario no disponible');
            }

            if (!(await Appointment.update(id, updateData))) {
                return sendError(res, 400, 'Error actualizando cita');
            }

            const updatedAppointment = await Appointment.findById(id);
            
            // Notificar a aplicaciones externas sobre la actualización de cita
            try {
                const externalNotifier = getExternalNotificationService();
                await externalNotifier.notifyAppointmentUpdated(updatedAppointment, updateData);
            } catch (notificationError) {
                console.log('⚠️ Error notificación externa:', notificationError.message);
            }
            
            sendSuccess(res, 200, { message: 'Cita actualizada exitosamente', appointment: updatedAppointment });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async updateAppointmentStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            if (!status) return sendError(res, 400, 'Estado requerido');

            const appointment = await Appointment.findById(id);
            if (!appointment) return sendError(res, 404, 'Cita no encontrada');
            
            const oldStatus = appointment.status;

            if (!(await Appointment.updateStatus(id, status))) {
                return sendError(res, 400, 'Error actualizando estado');
            }

            const updatedAppointment = await Appointment.findById(id);
            
            // Notificar a aplicaciones externas sobre el cambio de estado
            try {
                const externalNotifier = getExternalNotificationService();
                await externalNotifier.notifyAppointmentStatusChanged(updatedAppointment, oldStatus, status);
            } catch (notificationError) {
                console.log('⚠️ Error notificación externa:', notificationError.message);
            }
            
            sendSuccess(res, 200, { message: 'Estado de cita actualizado', appointment: updatedAppointment });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async deleteAppointment(req, res) {
        try {
            const { id } = req.params;
            
            const appointment = await Appointment.findById(id);
            if (!appointment) return sendError(res, 404, 'Cita no encontrada');

            // Guardar datos antes de eliminar para la notificación
            const appointmentData = { ...appointment };

            if (!(await Appointment.delete(id))) {
                return sendError(res, 400, 'Error eliminando cita');
            }

            // Notificar a aplicaciones externas sobre la eliminación de cita
            try {
                const externalNotifier = getExternalNotificationService();
                await externalNotifier.notifyAppointmentDeleted(id, appointmentData);
            } catch (notificationError) {
                console.log('⚠️ Error notificación externa:', notificationError.message);
            }

            sendSuccess(res, 200, { message: 'Cita eliminada exitosamente' });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async getAppointmentStats(req, res) {
        try {
            const stats = await Appointment.getStats(req.query.doctor_id);
            res.json(stats);
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }

    static async checkAvailability(req, res) {
        try {
            const { doctor_id, appointment_date, appointment_time, duration = 30 } = req.query;
            
            const validationError = validateRequiredFields(['doctor_id', 'appointment_date', 'appointment_time'], req.query);
            if (validationError) return sendError(res, 400, validationError);

            const isAvailable = await Appointment.checkAvailability(doctor_id, appointment_date, appointment_time, duration);
            res.json({ available: isAvailable });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }
}

module.exports = AppointmentController;
