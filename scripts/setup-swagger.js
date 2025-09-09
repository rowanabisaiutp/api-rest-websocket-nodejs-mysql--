#!/usr/bin/env node

/**
 * Script para configurar Swagger en la aplicación principal
 * Este script modifica app.js para integrar la documentación Swagger
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando Swagger en la aplicación...');

// Ruta del archivo app.js
const appPath = path.join(__dirname, '../src/app.js');

// Verificar si existe el archivo app.js
if (!fs.existsSync(appPath)) {
    console.error('❌ No se encontró el archivo src/app.js');
    process.exit(1);
}

// Leer el contenido actual del archivo
let appContent = fs.readFileSync(appPath, 'utf8');

// Verificar si Swagger ya está configurado
if (appContent.includes('swagger') || appContent.includes('Swagger')) {
    console.log('⚠️  Swagger ya parece estar configurado en app.js');
    console.log('📝 Si necesitas actualizar la configuración, modifica manualmente el archivo');
    process.exit(0);
}

// Código para agregar Swagger
const swaggerSetup = `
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

`;

// Buscar donde insertar el código de Swagger (antes del último console.log o al final)
const lines = appContent.split('\n');
let insertIndex = lines.length - 1;

// Buscar el último console.log o el final del archivo
for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].includes('console.log') || lines[i].includes('app.listen')) {
        insertIndex = i;
        break;
    }
}

// Insertar el código de Swagger
lines.splice(insertIndex, 0, swaggerSetup);

// Escribir el archivo actualizado
fs.writeFileSync(appPath, lines.join('\n'));

console.log('✅ Swagger configurado exitosamente en src/app.js');
console.log('');
console.log('📋 Próximos pasos:');
console.log('1. Instalar dependencias: npm install swagger-jsdoc swagger-ui-express');
console.log('2. Reiniciar el servidor: npm run dev');
console.log('3. Acceder a la documentación: http://localhost:3000/api-docs');
console.log('4. Ver información de la API: http://localhost:3000/api/info');
console.log('');
console.log('🎯 Características de la documentación:');
console.log('• Interfaz interactiva para probar endpoints');
console.log('• Esquemas completos de datos');
console.log('• Ejemplos de requests y responses');
console.log('• Autenticación JWT integrada');
console.log('• Filtros y búsqueda de endpoints');
console.log('• Exportación en formato JSON');
console.log('');
console.log('🔧 Para personalizar:');
console.log('• Edita src/config/swagger.js para modificar la configuración');
console.log('• Agrega JSDoc en tus rutas para documentación automática');
console.log('• Modifica los esquemas en la configuración de Swagger');
