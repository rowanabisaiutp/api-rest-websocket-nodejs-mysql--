const nodemailer = require('nodemailer');
const { renderEmailTemplate } = require('../utils/templateEngine');
require('dotenv').config();

// Configuración del transportador de email
const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verificar conexión del email
const verifyEmailConnection = async () => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
            return false;
        }
        await transporter.verify();
        return true;
    } catch (error) {
        if (error.code === 'EAUTH') {
            console.error('💡 Verifica que tu contraseña de aplicación sea correcta');
        } else if (error.code === 'ECONNECTION') {
            console.error('💡 Verifica tu conexión a internet');
        }
        return false;
    }
};

// Función para enviar email
const sendEmail = async (options) => {
    try {
        const mailOptions = {
            from: `"API Citas Médicas" <${process.env.EMAIL_USER}>`,
            ...options
        };
        const info = await transporter.sendMail(mailOptions);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Email de bienvenida usando plantilla específica por rol
const sendWelcomeEmail = async (user) => {
    try {
        let subject, templateName;
        switch (user.role) {
            case 'doctor':
                subject = '👨‍⚕️ ¡Bienvenido Doctor a API Citas Médicas!';
                templateName = 'welcome-doctor';
                break;
            case 'admin':
                subject = '⚙️ ¡Bienvenido Administrador a API Citas Médicas!';
                templateName = 'welcome-admin';
                break;
            case 'patient':
            default:
                subject = '🏥 ¡Bienvenido a API Citas Médicas!';
                templateName = 'welcome-patient';
                break;
        }
        
        const templateData = {
            username: user.username,
            email: user.email,
            role: user.role,
            registrationDate: new Date().toLocaleDateString('es-ES')
        };

        const html = await renderEmailTemplate(templateName, templateData);

        return await sendEmail({
            to: user.email,
            subject,
            html
        });
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Email de recuperación de contraseña
const sendPasswordResetEmail = async (user, resetToken) => {
    try {
        const subject = '🔐 Recuperar Contraseña - API Citas Médicas';
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        
        const templateData = {
            username: user.username,
            resetUrl: resetUrl
        };

        const html = await renderEmailTemplate('password-reset', templateData);

        return await sendEmail({
            to: user.email,
            subject,
            html
        });
    } catch (error) {
        return { success: false, error: error.message };
    }
};

module.exports = {
    transporter,
    verifyEmailConnection,
    sendEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail
};
