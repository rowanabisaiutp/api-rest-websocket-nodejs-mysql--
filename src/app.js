const express = require('express');
require('dotenv').config();
const http = require('http');
const { testConnection } = require('./config/database');
const { verifyEmailConnection } = require('./config/email');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const specialtyRoutes = require('./routes/specialtyRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const clinicRoutes = require('./routes/clinicRoutes');
const clinicDoctorRoutes = require('./routes/clinicDoctorRoutes');
const hospitalDoctorRoutes = require('./routes/hospitalDoctorRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const patientRoutes = require('./routes/patientRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const logRoutes = require('./routes/logRoutes');
const errorHandler = require('./middleware/errorHandler');
const { loggerMiddleware, errorLoggerMiddleware } = require('./middleware/logger');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;
console.log(`🔍 Puerto configurado: ${PORT} (process.env.PORT = ${process.env.PORT})`);

app.use(express.json());

// Middleware de logging (debe ir antes de las rutas)
app.use(loggerMiddleware);

// Servir archivos estáticos
app.use(express.static('src/public'));

// Ruta simple para probar
app.get('/', (req, res) => {
    res.json({ message: 'API funcionando' });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas de usuarios
app.use('/api/users', userRoutes);

// Rutas de especialidades
app.use('/api/specialties', specialtyRoutes);

// Rutas de doctores
app.use('/api/doctors', doctorRoutes);

// Rutas de hospitales
app.use('/api/hospitals', hospitalRoutes);

// Rutas de clínicas
app.use('/api/clinics', clinicRoutes);

// Rutas de relaciones clínica-doctor
app.use('/api/clinic-doctors', clinicDoctorRoutes);

// Rutas de relaciones hospital-doctor
app.use('/api/hospital-doctors', hospitalDoctorRoutes);

// Rutas de departamentos
app.use('/api/departments', departmentRoutes);

// Rutas de pacientes
app.use('/api/patients', patientRoutes);

// Rutas de horarios
app.use('/api/schedules', scheduleRoutes);

// Rutas de citas
app.use('/api/appointments', appointmentRoutes);

// Rutas de historial médico
app.use('/api/medical-records', medicalRecordRoutes);

// Rutas de pagos
app.use('/api/payments', paymentRoutes);

// Rutas de reseñas
app.use('/api/reviews', reviewRoutes);

// Rutas de notificaciones
app.use('/api/notifications', notificationRoutes);

// Rutas de logs del sistema (solo para administradores)
app.use('/api/logs', logRoutes);

// Middleware de logging de errores (antes del errorHandler)
app.use(errorLoggerMiddleware);

// Middleware de manejo de errores (debe ir al final)
app.use(errorHandler);

// ============================================================================
// CONFIGURACIÓN DE SWAGGER
// ============================================================================

const { swaggerSpec, swaggerUi, swaggerUiOptions } = require('./config/swagger');

// Configurar Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// Endpoint para obtener la especificación OpenAPI en formato JSON
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Redirigir /docs a Swagger UI
app.get('/docs', (req, res) => {
    res.redirect('/api-docs');
});

// Endpoint de información de la API
app.get('/api/info', (req, res) => {
    res.json({
        name: 'API de Citas Médicas',
        version: '1.0.0',
        description: 'Sistema completo para gestión de citas médicas',
        documentation: {
            swagger: '/api-docs',
            json: '/api-docs.json'
        },
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            appointments: '/api/appointments',
            doctors: '/api/doctors',
            patients: '/api/patients',
            clinics: '/api/clinics',
            hospitals: '/api/hospitals',
            specialties: '/api/specialties',
            schedules: '/api/schedules',
            medicalRecords: '/api/medical-records',
            payments: '/api/payments',
            reviews: '/api/reviews',
            notifications: '/api/notifications'
        },
        contact: {
            email: 'soporte@citasmedicas.com',
            url: 'https://api.citasmedicas.com'
        }
    });
});

console.log('✅ Swagger UI configurado en /api-docs');
console.log('📚 Documentación JSON disponible en /api-docs.json');
console.log('ℹ️  Información de la API en /api/info');

// Configurar WebSocket y servicios de notificación
const WebSocketService = require('./services/websocketService');
const NotificationService = require('./services/notificationService');

// Inicializar WebSocket
const websocketService = new WebSocketService(server);
app.set('io', websocketService.io);

// Inicializar servicio de notificaciones
const notificationService = new NotificationService(websocketService);

// Función para inicializar conexiones (solo para desarrollo local)
const initializeConnections = async () => {
    try {
        await testConnection();
        console.log('✅ Base de datos conectada');
        
        await verifyEmailConnection();
        console.log('📧 Servicio de email configurado');
    } catch (error) {
        console.log('❌ Error en conexiones:', error.message);
    }
};

// Solo iniciar servidor si no estamos en Vercel (desarrollo local)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    console.log(`⚡ INTENTANDO INICIAR EN PUERTO: ${PORT}`);
    server.listen(PORT, async () => {
        console.log(`🚀 Servidor EXITOSAMENTE iniciado en puerto ${PORT}`);
        console.log(`🔌 WebSocket habilitado`);
        
        await initializeConnections();
    });
} else {
    // En Vercel, solo inicializar conexiones
    console.log('🔧 Modo Vercel - Configurando aplicación');
    initializeConnections();
}

module.exports = app;