const axios = require('axios');

/**
 * Servicio para enviar notificaciones a aplicaciones externas
 * Reemplaza los WebSockets para compatibilidad con Vercel
 */
class ExternalNotificationService {
    constructor() {
        this.webhookUrls = this.getWebhookUrls();
        this.enabled = process.env.EXTERNAL_NOTIFICATIONS_ENABLED !== 'false';
    }

    /**
     * Obtener URLs de webhooks desde variables de entorno
     */
    getWebhookUrls() {
        const urls = [];
        
        // URL principal de webhook
        if (process.env.WEBHOOK_URL) {
            urls.push(process.env.WEBHOOK_URL);
        }
        
        // URLs adicionales (hasta 5)
        for (let i = 1; i <= 5; i++) {
            const url = process.env[`WEBHOOK_URL_${i}`];
            if (url) {
                urls.push(url);
            }
        }
        
        return urls;
    }

    /**
     * Enviar notificación a todas las aplicaciones externas registradas
     */
    async sendNotification(eventType, data) {
        if (!this.enabled || this.webhookUrls.length === 0) {
            console.log('📡 Notificaciones externas deshabilitadas o sin URLs configuradas');
            return;
        }

        const notification = {
            event: eventType,
            timestamp: new Date().toISOString(),
            data: data,
            source: 'api-citas-medicas',
            version: '1.0'
        };

        const promises = this.webhookUrls.map(url => this.sendToWebhook(url, notification));
        
        try {
            await Promise.allSettled(promises);
            console.log(`📡 Notificación enviada: ${eventType}`);
        } catch (error) {
            console.error('❌ Error enviando notificaciones:', error.message);
        }
    }

    /**
     * Enviar notificación a un webhook específico
     */
    async sendToWebhook(url, notification) {
        try {
            const response = await axios.post(url, notification, {
                timeout: 5000,
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'API-Citas-Medicas/1.0',
                    'X-Event-Type': notification.event,
                    'X-Timestamp': notification.timestamp
                }
            });

            console.log(`✅ Webhook enviado a ${url}: ${response.status}`);
            return response;
        } catch (error) {
            console.error(`❌ Error enviando webhook a ${url}:`, error.message);
            throw error;
        }
    }

    // ============================================================================
    // MÉTODOS ESPECÍFICOS PARA EVENTOS DEL SISTEMA
    // ============================================================================

    /**
     * Notificar creación de usuario
     */
    async notifyUserCreated(user, userProfile = null) {
        await this.sendNotification('user.created', {
            user_id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            profile: userProfile ? {
                id: userProfile.id,
                first_name: userProfile.first_name,
                last_name: userProfile.last_name,
                phone: userProfile.phone
            } : null,
            created_at: user.created_at
        });
    }

    /**
     * Notificar creación de cita
     */
    async notifyAppointmentCreated(appointment) {
        await this.sendNotification('appointment.created', {
            appointment_id: appointment.id,
            patient_id: appointment.patient_id,
            doctor_id: appointment.doctor_id,
            appointment_date: appointment.appointment_date,
            appointment_time: appointment.appointment_time,
            duration: appointment.duration,
            status: appointment.status,
            notes: appointment.notes,
            created_at: appointment.created_at
        });
    }

    /**
     * Notificar actualización de cita
     */
    async notifyAppointmentUpdated(appointment, changes = {}) {
        await this.sendNotification('appointment.updated', {
            appointment_id: appointment.id,
            patient_id: appointment.patient_id,
            doctor_id: appointment.doctor_id,
            appointment_date: appointment.appointment_date,
            appointment_time: appointment.appointment_time,
            status: appointment.status,
            changes: changes, // Campos que cambiaron
            updated_at: appointment.updated_at
        });
    }

    /**
     * Notificar eliminación de cita
     */
    async notifyAppointmentDeleted(appointmentId, appointmentData = {}) {
        await this.sendNotification('appointment.deleted', {
            appointment_id: appointmentId,
            patient_id: appointmentData.patient_id,
            doctor_id: appointmentData.doctor_id,
            appointment_date: appointmentData.appointment_date,
            appointment_time: appointmentData.appointment_time,
            reason: appointmentData.cancellation_reason || 'No especificado',
            deleted_at: new Date().toISOString()
        });
    }

    /**
     * Notificar cambio de estado de cita
     */
    async notifyAppointmentStatusChanged(appointment, oldStatus, newStatus) {
        await this.sendNotification('appointment.status_changed', {
            appointment_id: appointment.id,
            patient_id: appointment.patient_id,
            doctor_id: appointment.doctor_id,
            old_status: oldStatus,
            new_status: newStatus,
            appointment_date: appointment.appointment_date,
            appointment_time: appointment.appointment_time,
            changed_at: new Date().toISOString()
        });
    }

    /**
     * Notificar login de usuario (opcional para apps externas)
     */
    async notifyUserLogin(user, loginInfo = {}) {
        await this.sendNotification('user.login', {
            user_id: user.id,
            username: user.username,
            role: user.role,
            ip_address: loginInfo.ip_address,
            device_info: loginInfo.device_info,
            login_at: new Date().toISOString()
        });
    }

    // ============================================================================
    // MÉTODOS DE CONFIGURACIÓN Y TESTING
    // ============================================================================

    /**
     * Probar conectividad con webhooks
     */
    async testWebhooks() {
        if (this.webhookUrls.length === 0) {
            console.log('❌ No hay webhooks configurados para probar');
            return false;
        }

        console.log(`🧪 Probando ${this.webhookUrls.length} webhook(s)...`);
        
        const testNotification = {
            event: 'system.test',
            timestamp: new Date().toISOString(),
            data: {
                message: 'Test de conectividad de webhooks',
                api_version: '1.0'
            },
            source: 'api-citas-medicas',
            version: '1.0'
        };

        const results = [];
        for (const url of this.webhookUrls) {
            try {
                await this.sendToWebhook(url, testNotification);
                results.push({ url, status: 'success' });
            } catch (error) {
                results.push({ url, status: 'error', error: error.message });
            }
        }

        const successCount = results.filter(r => r.status === 'success').length;
        console.log(`✅ Webhooks exitosos: ${successCount}/${this.webhookUrls.length}`);
        
        return successCount > 0;
    }

    /**
     * Agregar webhook dinámicamente
     */
    addWebhook(url) {
        if (!this.webhookUrls.includes(url)) {
            this.webhookUrls.push(url);
            console.log(`📡 Webhook agregado: ${url}`);
        }
    }

    /**
     * Remover webhook
     */
    removeWebhook(url) {
        const index = this.webhookUrls.indexOf(url);
        if (index > -1) {
            this.webhookUrls.splice(index, 1);
            console.log(`🗑️ Webhook removido: ${url}`);
        }
    }

    /**
     * Obtener estadísticas del servicio
     */
    getStats() {
        return {
            enabled: this.enabled,
            webhook_count: this.webhookUrls.length,
            webhook_urls: this.webhookUrls.map(url => ({
                url: url.replace(/\/\/(.+):(.+)@/, '//***:***@'), // Ocultar credenciales
                status: 'configured'
            }))
        };
    }
}

// Instancia singleton
let externalNotificationService = null;

/**
 * Obtener instancia del servicio (singleton)
 */
function getExternalNotificationService() {
    if (!externalNotificationService) {
        externalNotificationService = new ExternalNotificationService();
    }
    return externalNotificationService;
}

module.exports = ExternalNotificationService;
module.exports.getInstance = getExternalNotificationService;
