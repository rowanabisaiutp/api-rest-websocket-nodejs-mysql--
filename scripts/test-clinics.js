/**
 * Script para probar los endpoints de clínicas
 * Ejecutar con: node scripts/test-clinics.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testClinics() {
    try {
        console.log('🔍 Probando endpoints de clínicas...\n');

        // 1. Login para obtener token (como admin)
        console.log('1. Obteniendo token de autenticación...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/test-login`, {
            identifier: 'renserrr86@gmail.com',
            password: 'testuser02'
        });

        const token = loginResponse.data.data.accessToken;
        const userRole = loginResponse.data.data.user.role;
        console.log('✅ Token obtenido, rol:', userRole);

        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // 2. Obtener todas las clínicas (ruta pública)
        console.log('\n2. Probando GET /api/clinics (ruta pública)...');
        const allClinicsResponse = await axios.get(`${BASE_URL}/clinics`);
        console.log('✅ Clínicas obtenidas:', allClinicsResponse.data.data.count);

        // 3. Obtener clínicas con filtros
        console.log('\n3. Probando GET /api/clinics con filtros...');
        const filteredResponse = await axios.get(`${BASE_URL}/clinics?is_active=true&limit=5`);
        console.log('✅ Clínicas filtradas:', filteredResponse.data.data.count);

        // 4. Obtener estadísticas
        console.log('\n4. Probando GET /api/clinics/stats...');
        const statsResponse = await axios.get(`${BASE_URL}/clinics/stats`);
        console.log('✅ Estadísticas obtenidas - Total activas:', statsResponse.data.data.totalActive);

        // 5. Obtener clínicas con doctores
        console.log('\n5. Probando GET /api/clinics/with-doctors...');
        const withDoctorsResponse = await axios.get(`${BASE_URL}/clinics/with-doctors?limit=3`);
        console.log('✅ Clínicas con doctores:', withDoctorsResponse.data.data.count);

        // 6. Si hay clínicas, probar obtener por ID
        if (allClinicsResponse.data.data.clinics.length > 0) {
            const firstClinic = allClinicsResponse.data.data.clinics[0];
            console.log('\n6. Probando GET /api/clinics/:id...');
            const byIdResponse = await axios.get(`${BASE_URL}/clinics/${firstClinic.id}`);
            console.log('✅ Clínica por ID obtenida:', byIdResponse.data.data.clinic.name);
        }

        // 7. Probar ruta por ciudad (si hay clínicas)
        if (allClinicsResponse.data.data.clinics.length > 0) {
            const firstClinic = allClinicsResponse.data.data.clinics[0];
            if (firstClinic.city) {
                console.log('\n7. Probando GET /api/clinics/city/:city...');
                const byCityResponse = await axios.get(`${BASE_URL}/clinics/city/${encodeURIComponent(firstClinic.city)}`);
                console.log('✅ Clínicas por ciudad obtenidas:', byCityResponse.data.data.count);
            }
        }

        // 8. Solo si es admin, probar crear clínica
        if (userRole === 'admin') {
            console.log('\n8. Probando POST /api/clinics (solo admin)...');
            const newClinicData = {
                name: `Clínica Test ${Date.now()}`,
                address: 'Calle Test 123',
                city: 'Madrid',
                phone: '+34 91 000 0000',
                email: `test${Date.now()}@clinica.com`
            };

            try {
                const createResponse = await axios.post(`${BASE_URL}/clinics`, newClinicData, { headers });
                console.log('✅ Clínica creada:', createResponse.data.data.clinic.name);
                
                const newClinicId = createResponse.data.data.clinic.id;

                // 9. Probar actualizar clínica
                console.log('\n9. Probando PUT /api/clinics/:id...');
                const updateData = {
                    phone: '+34 91 999 9999',
                    description: 'Clínica de prueba actualizada'
                };
                const updateResponse = await axios.put(`${BASE_URL}/clinics/${newClinicId}`, updateData, { headers });
                console.log('✅ Clínica actualizada');

                // 10. Probar activar clínica
                console.log('\n10. Probando PATCH /api/clinics/:id/activate...');
                const activateResponse = await axios.patch(`${BASE_URL}/clinics/${newClinicId}/activate`, {}, { headers });
                console.log('✅ Clínica activada');

                // 11. Probar eliminar clínica (soft delete)
                console.log('\n11. Probando DELETE /api/clinics/:id...');
                const deleteResponse = await axios.delete(`${BASE_URL}/clinics/${newClinicId}`, { headers });
                console.log('✅ Clínica eliminada (soft delete)');

            } catch (createError) {
                console.log('⚠️  Error en operaciones de admin:', createError.response?.data?.message || createError.message);
            }
        } else {
            console.log('\n⚠️  Usuario no es admin, saltando operaciones de administración');
        }

        console.log('\n🎉 Todas las pruebas de clínicas completadas!');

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
testClinics();