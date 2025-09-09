/**
 * Script para probar los endpoints de departamentos
 * Ejecutar con: node scripts/test-departments.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testDepartments() {
    try {
        console.log('🔍 Probando endpoints de departamentos...\n');

        // 1. Login para obtener token
        console.log('1. Obteniendo token de autenticación...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/test-login`, {
            identifier: 'renserrr86@gmail.com',
            password: 'testuser02'
        });

        const token = loginResponse.data.data.accessToken;
        console.log('✅ Token obtenido');

        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // 2. Obtener todos los departamentos   
        console.log('\n2. Probando GET /api/departments...');
        const allDepartmentsResponse = await axios.get(`${BASE_URL}/departments`, { headers });
        console.log('✅ Departamentos obtenidos:', allDepartmentsResponse.data.data.count);

        // 3. Obtener departamentos con filtros
        console.log('\n3. Probando GET /api/departments con filtros...');
        const filteredResponse = await axios.get(`${BASE_URL}/departments?is_active=true&limit=5`, { headers });
        console.log('✅ Departamentos filtrados:', filteredResponse.data.data.count);

        // 4. Buscar departamentos
        console.log('\n4. Probando GET /api/departments/search...');
        const searchResponse = await axios.get(`${BASE_URL}/departments/search?search=cardio`, { headers });
        console.log('✅ Búsqueda completada:', searchResponse.data.data.count);

        // 5. Obtener estadísticas
        console.log('\n5. Probando GET /api/departments/stats...');
        const statsResponse = await axios.get(`${BASE_URL}/departments/stats`, { headers });
        console.log('✅ Estadísticas obtenidas:', statsResponse.data.data.count);

        // 6. Obtener top departamentos por doctores
        console.log('\n6. Probando GET /api/departments/top-by-doctors...');
        const topResponse = await axios.get(`${BASE_URL}/departments/top-by-doctors?limit=3`, { headers });
        console.log('✅ Top departamentos obtenidos:', topResponse.data.data.count);

        // 7. Si hay departamentos, probar obtener por ID
        if (allDepartmentsResponse.data.data.departments.length > 0) {
            const firstDept = allDepartmentsResponse.data.data.departments[0];
            console.log('\n7. Probando GET /api/departments/:id...');
            const byIdResponse = await axios.get(`${BASE_URL}/departments/${firstDept.id}`, { headers });
            console.log('✅ Departamento por ID obtenido:', byIdResponse.data.data.department.name);
        }

        console.log('\n🎉 Todas las pruebas de departamentos pasaron correctamente!');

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
testDepartments();
