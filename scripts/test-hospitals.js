const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let adminToken = '';

// Función para obtener token de admin
async function getAdminToken() {
    try {
        const response = await axios.post(`${BASE_URL}/users/login`, {
            email: 'admin@example.com',
            password: 'admin123'
        });
        
        if (response.data.success) {
            adminToken = response.data.data.token;
            console.log('✅ Token de admin obtenido');
            return true;
        }
    } catch (error) {
        console.log('❌ Error obteniendo token de admin:', error.response?.data?.message || error.message);
        return false;
    }
}

// Función para crear un hospital de prueba
async function createTestHospital() {
    try {
        const hospitalData = {
            name: 'Hospital de Prueba',
            address: 'Calle de Prueba 123, Zona de Prueba',
            city: 'Ciudad de Prueba',
            state: 'Estado de Prueba',
            country: 'País de Prueba',
            postal_code: '12345',
            phone: '+1234567890',
            email: 'prueba@hospital.com',
            website: 'https://hospitalprueba.com',
            description: 'Hospital de prueba para testing de la API'
        };

        const response = await axios.post(`${BASE_URL}/hospitals`, hospitalData, {
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.data.success) {
            console.log('✅ Hospital creado exitosamente');
            console.log('   ID:', response.data.data.hospital.id);
            console.log('   Nombre:', response.data.data.hospital.name);
            return response.data.data.hospital.id;
        }
    } catch (error) {
        console.log('❌ Error creando hospital:', error.response?.data?.message || error.message);
        return null;
    }
}

// Función para obtener todos los hospitales
async function getAllHospitals() {
    try {
        const response = await axios.get(`${BASE_URL}/hospitals`);
        
        if (response.data.success) {
            console.log('✅ Hospitales obtenidos exitosamente');
            console.log('   Total:', response.data.data.total);
            console.log('   Cantidad en respuesta:', response.data.data.count);
            
            if (response.data.data.hospitals.length > 0) {
                console.log('   Primer hospital:', response.data.data.hospitals[0].name);
            }
        }
    } catch (error) {
        console.log('❌ Error obteniendo hospitales:', error.response?.data?.message || error.message);
    }
}

// Función para obtener hospital por ID
async function getHospitalById(id) {
    try {
        const response = await axios.get(`${BASE_URL}/hospitals/${id}`);
        
        if (response.data.success) {
            console.log('✅ Hospital obtenido por ID exitosamente');
            console.log('   Nombre:', response.data.data.hospital.name);
            console.log('   Ciudad:', response.data.data.hospital.city);
            console.log('   Email:', response.data.data.hospital.email);
        }
    } catch (error) {
        console.log('❌ Error obteniendo hospital por ID:', error.response?.data?.message || error.message);
    }
}

// Función para obtener hospitales por ciudad
async function getHospitalsByCity() {
    try {
        const response = await axios.get(`${BASE_URL}/hospitals/city/Ciudad%20de%20Prueba`);
        
        if (response.data.success) {
            console.log('✅ Hospitales por ciudad obtenidos exitosamente');
            console.log('   Ciudad:', response.data.data.city);
            console.log('   Cantidad:', response.data.data.count);
        }
    } catch (error) {
        console.log('❌ Error obteniendo hospitales por ciudad:', error.response?.data?.message || error.message);
    }
}

// Función para obtener estadísticas
async function getHospitalStats() {
    try {
        const response = await axios.get(`${BASE_URL}/hospitals/stats`);
        
        if (response.data.success) {
            console.log('✅ Estadísticas obtenidas exitosamente');
            console.log('   Total activos:', response.data.data.totalActive);
            console.log('   Estadísticas por ciudad:', response.data.data.statsByCity.length);
        }
    } catch (error) {
        console.log('❌ Error obteniendo estadísticas:', error.response?.data?.message || error.message);
    }
}

// Función para actualizar hospital
async function updateHospital(id) {
    try {
        const updateData = {
            phone: '+0987654321',
            website: 'https://hospitalactualizado.com',
            description: 'Hospital actualizado para testing'
        };

        const response = await axios.put(`${BASE_URL}/hospitals/${id}`, updateData, {
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.data.success) {
            console.log('✅ Hospital actualizado exitosamente');
            console.log('   Nuevo teléfono:', response.data.data.hospital.phone);
            console.log('   Nuevo website:', response.data.data.hospital.website);
        }
    } catch (error) {
        console.log('❌ Error actualizando hospital:', error.response?.data?.message || error.message);
    }
}

// Función para eliminar hospital (soft delete)
async function deleteHospital(id) {
    try {
        const response = await axios.delete(`${BASE_URL}/hospitals/${id}`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Hospital eliminado exitosamente (soft delete)');
        }
    } catch (error) {
        console.log('❌ Error eliminando hospital:', error.response?.data?.message || error.message);
    }
}

// Función para activar hospital
async function activateHospital(id) {
    try {
        const response = await axios.patch(`${BASE_URL}/hospitals/${id}/activate`, {}, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Hospital activado exitosamente');
        }
    } catch (error) {
        console.log('❌ Error activando hospital:', error.response?.data?.message || error.message);
    }
}

// Función principal de testing
async function runTests() {
    console.log('🚀 Iniciando pruebas de la API de Hospitales...\n');

    // Obtener token de admin
    const tokenObtained = await getAdminToken();
    if (!tokenObtained) {
        console.log('❌ No se pudo obtener el token de admin. Abortando pruebas.');
        return;
    }

    // Crear hospital de prueba
    console.log('\n📝 Creando hospital de prueba...');
    const hospitalId = await createTestHospital();
    if (!hospitalId) {
        console.log('❌ No se pudo crear el hospital de prueba. Abortando pruebas.');
        return;
    }

    // Obtener todos los hospitales
    console.log('\n📋 Obteniendo todos los hospitales...');
    await getAllHospitals();

    // Obtener hospital por ID
    console.log('\n🔍 Obteniendo hospital por ID...');
    await getHospitalById(hospitalId);

    // Obtener hospitales por ciudad
    console.log('\n🏙️ Obteniendo hospitales por ciudad...');
    await getHospitalsByCity();

    // Obtener estadísticas
    console.log('\n📊 Obteniendo estadísticas...');
    await getHospitalStats();

    // Actualizar hospital
    console.log('\n✏️ Actualizando hospital...');
    await updateHospital(hospitalId);

    // Eliminar hospital (soft delete)
    console.log('\n🗑️ Eliminando hospital (soft delete)...');
    await deleteHospital(hospitalId);

    // Activar hospital
    console.log('\n✅ Activando hospital...');
    await activateHospital(hospitalId);

    console.log('\n🎉 Pruebas completadas exitosamente!');
}

// Ejecutar pruebas si el archivo se ejecuta directamente
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = {
    runTests,
    getAdminToken,
    createTestHospital,
    getAllHospitals,
    getHospitalById,
    getHospitalsByCity,
    getHospitalStats,
    updateHospital,
    deleteHospital,
    activateHospital
};
