/**
 * Script para probar la autenticación
 * Ejecutar con: node scripts/test-auth.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAuth() {
    try {
        console.log('🔍 Probando autenticación...\n');

        // 1. Intentar login
        console.log('1. Intentando login...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            identifier: 'renserrr86@gmail.com', // o username
            password: 'testuser02'
        });

        console.log('✅ Login exitoso:');
        console.log('   - Usuario:', loginResponse.data.data.user.email);
        console.log('   - Rol:', loginResponse.data.data.user.role);
        console.log('   - Token recibido:', loginResponse.data.data.accessToken ? 'Sí' : 'No');

        const token = loginResponse.data.data.accessToken;
        
        if (!token) {
            console.log('❌ No se recibió token de acceso');
            return;
        }

        // 2. Verificar token
        console.log('\n2. Verificando token...');
        const verifyResponse = await axios.get(`${BASE_URL}/auth/verify-token`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('✅ Token válido:');
        console.log('   - Usuario ID:', verifyResponse.data.user.id);
        console.log('   - Email:', verifyResponse.data.user.email);
        console.log('   - Rol:', verifyResponse.data.user.role);

        // 3. Probar endpoint protegido
        console.log('\n3. Probando endpoint protegido (departamentos)...');
        const departmentsResponse = await axios.get(`${BASE_URL}/departments`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('✅ Acceso a departamentos exitoso:');
        console.log('   - Departamentos encontrados:', departmentsResponse.data.data.count);

        console.log('\n🎉 Todas las pruebas de autenticación pasaron correctamente!');

    } catch (error) {
        console.error('❌ Error en las pruebas:');
        
        if (error.response) {
            console.error('   - Status:', error.response.status);
            console.error('   - Mensaje:', error.response.data.message || error.response.data.error);
            console.error('   - Datos:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('   - No se pudo conectar al servidor');
            console.error('   - Asegúrate de que el servidor esté ejecutándose en http://localhost:3000');
        } else {
            console.error('   - Error:', error.message);
        }
    }
}

// Ejecutar las pruebas
testAuth();
