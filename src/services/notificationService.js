const Notification = require('../models/Notification');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

class NotificationService {
    constructor(websocketService) {
        this.websocketService = websocketService;
        this.setupScheduledTasks();
    }

    setupScheduledTasks() {
        // Verificar citas próximas cada 15 minutos
        setInterval(() => {
            this.checkUpcomingAppointments();
        }, 15 * 60 * 1000);

        // Limpiar notificaciones antiguas diariamente a las 2 AM
        setInterval(() => {
            const now = new Date();
            if (now.getHours() === 2 && now.getMinutes() === 0) {
                this.cleanupOldNotifications();
            }
        }, 60 * 1000); // Verificar cada minuto
    }

    async checkUpcomingAppointments() {
        try {
            const now = new Date();
            const in30Minutes = new Date(now.getTime() + 30 * 60 * 1000);
            const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);

            // Buscar citas en los próximos 30 minutos
            const appointments30min = await this.findAppointmentsInTimeRange(now, in30Minutes);
            for (const appointment of appointments30min) {
                await this.sendAppointmentReminder(appointment, 30);
            }

            // Buscar citas en la próxima hora
            const appointments1hour = await this.findAppointmentsInTimeRange(in30Minutes, in1Hour);
            for (const appointment of appointments1hour) {
                await this.sendAppointmentReminder(appointment, 60);
            }

        } catch (error) {
            console.error('Error verificando citas próximas:', error);
        }
    }

    async findAppointmentsInTimeRange(start, end) {
        // Implementar lógica para buscar citas en un rango de tiempo
        // Esto dependerá de cómo esté estructurada tu tabla de appointments
        return [];
    }

    async sendAppointmentReminder(appointment, minutesUntil) {
        try {
            const notificationData = {
                user_id: appointment.patient_id,
                title: `Recordatorio de Cita - ${minutesUntil} minutos`,
                message: `Tu cita con el Dr. ${appointment.doctor_name} es en ${minutesUntil} minutos. Hora: ${appointment.appointment_time}`,
                type: 'reminder'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendReminderNotification(appointment.patient_id, {
                appointment_id: appointment.id,
                time_until: minutesUntil,
                doctor_name: appointment.doctor_name,
                appointment_time: appointment.appointment_time
            });

            console.log(`Recordatorio enviado para cita ${appointment.id} - ${minutesUntil} minutos`);

        } catch (error) {
            console.error('Error enviando recordatorio:', error);
        }
    }

    async sendSystemNotification(user_id, title, message, data = {}) {
        try {
            const notificationData = {
                user_id,
                title,
                message,
                type: 'system'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendSystemNotification(user_id, {
                title,
                message,
                ...data
            });

            return notification;

        } catch (error) {
            console.error('Error enviando notificación del sistema:', error);
            throw error;
        }
    }

    async sendMedicalUpdateNotification(user_id, title, message, medicalData = {}) {
        try {
            const notificationData = {
                user_id,
                title,
                message,
                type: 'medical'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendMedicalNotification(user_id, {
                message,
                ...medicalData
            });

            return notification;

        } catch (error) {
            console.error('Error enviando notificación médica:', error);
            throw error;
        }
    }

    async sendBulkSystemNotification(user_ids, title, message, data = {}) {
        try {
            const notifications = user_ids.map(user_id => ({
                user_id,
                title,
                message,
                type: 'system'
            }));

            const notificationIds = await Notification.createBulk(notifications);

            // Enviar notificaciones en tiempo real
            this.websocketService.sendBulkNotifications(user_ids, 'system_notification', {
                title,
                message,
                ...data
            });

            return notificationIds;

        } catch (error) {
            console.error('Error enviando notificaciones masivas del sistema:', error);
            throw error;
        }
    }

    async sendAppointmentConfirmation(appointment) {
        try {
            const notificationData = {
                user_id: appointment.patient_id,
                title: 'Cita Confirmada',
                message: `Tu cita ha sido confirmada para el ${appointment.appointment_date} a las ${appointment.appointment_time}`,
                type: 'appointment'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendAppointmentNotification(appointment.patient_id, {
                appointment_id: appointment.id,
                date: appointment.appointment_date,
                time: appointment.appointment_time,
                doctor_name: appointment.doctor_name
            });

            return notification;

        } catch (error) {
            console.error('Error enviando confirmación de cita:', error);
            throw error;
        }
    }

    async sendAppointmentCancellation(appointment, reason = '') {
        try {
            const notificationData = {
                user_id: appointment.patient_id,
                title: 'Cita Cancelada',
                message: `Tu cita del ${appointment.appointment_date} ha sido cancelada. ${reason ? `Motivo: ${reason}` : ''}`,
                type: 'appointment'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendToUser(appointment.patient_id, 'appointment_cancelled', {
                appointment_id: appointment.id,
                date: appointment.appointment_date,
                reason
            });

            return notification;

        } catch (error) {
            console.error('Error enviando cancelación de cita:', error);
            throw error;
        }
    }

    async sendPaymentReminder(appointment, daysOverdue) {
        try {
            const notificationData = {
                user_id: appointment.patient_id,
                title: 'Recordatorio de Pago',
                message: `Tu cita del ${appointment.appointment_date} tiene un pago pendiente de ${daysOverdue} días.`,
                type: 'reminder'
            };

            const notificationId = await Notification.create(notificationData);
            const notification = await Notification.findById(notificationId);

            // Enviar notificación en tiempo real
            this.websocketService.sendToUser(appointment.patient_id, 'payment_reminder', {
                appointment_id: appointment.id,
                days_overdue: daysOverdue,
                amount: appointment.amount
            });

            return notification;

        } catch (error) {
            console.error('Error enviando recordatorio de pago:', error);
            throw error;
        }
    }

    async cleanupOldNotifications() {
        try {
            // Limpiar notificaciones leídas de más de 30 días para todos los usuarios
            const users = await User.findAll();
            
            for (const user of users) {
                const deletedCount = await Notification.deleteOld(user.id, 30);
                if (deletedCount > 0) {
                    console.log(`Eliminadas ${deletedCount} notificaciones antiguas del usuario ${user.id}`);
                }
            }

        } catch (error) {
            console.error('Error limpiando notificaciones antiguas:', error);
        }
    }

    async getNotificationStats() {
        try {
            const stats = {
                total_notifications: 0,
                unread_notifications: 0,
                notifications_by_type: {},
                recent_activity: []
            };

            // Implementar lógica para obtener estadísticas
            // Esto dependerá de tus necesidades específicas

            return stats;

        } catch (error) {
            console.error('Error obteniendo estadísticas de notificaciones:', error);
            throw error;
        }
    }
}

module.exports = NotificationService;
