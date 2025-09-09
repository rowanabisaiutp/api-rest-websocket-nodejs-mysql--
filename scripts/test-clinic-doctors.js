const axios = require('axios');

// Configuración
const BASE_URL = 'http://localhost:3000/api';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTQsInVzZXJuYW1lIjoiQWRtaW5Sb3dhbk9qZWRhIiwiZW1haWwiOiJyZW5zZXJycjg2QGdtYWlsLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1NjY4NDY3OSwiZXhwIjoxNzU2NzcxMDc5fQ.NsXEUzFN5cA1UyyNq25Y1xT6WGnAlwxDqgquRTuEO1M';

const headers = {
    'Authorization': `Bearer ${TEST_TOKEN}`,
    'Content-Type': 'application/json'
};

// Función para hacer peticiones con manejo de errores
async function makeRequest(method, url, data = null) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${url}`,
            headers,
            ...(data && { data })
        };
        
        const response = await axios(config);
        return { success: true, data: response.data, status: response.status };
    } catch (error) {
        return { 
            success: false, 
            error: error.response?.data || error.message, 
            status: error.response?.status 
        };
    }
}

// Función para imprimir resultados
function printResult(testName, result) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🧪 ${testName}`);
    console.log(`${'='.repeat(60)}`);
    
    if (result.success) {
        console.log(`✅ Éxito (${result.status})`);
        console.log('📄 Respuesta:', JSON.stringify(result.data, null, 2));
    } else {
        console.log(`❌ Error (${result.status})`);
        console.log('💥 Detalles:', JSON.stringify(result.error, null, 2));
    }
}

// Función principal de pruebas
async function runTests() {
    console.log('🚀 Iniciando pruebas de rutas de clínica-doctor...\n');

    // ============================================================================
    // PRUEBAS DE RUTAS PÚBLICAS
    // ============================================================================

    // 1. Obtener doctores de una clínica
    let result = await makeRequest('GET', '/clinic-doctors/clinics/1/doctors?is_active=true&limit=5');
    printResult('Obtener doctores de clínica ID 1', result);

    // 2. Obtener clínicas de un doctor
    result = await makeRequest('GET', '/clinic-doctors/doctors/1/clinics?is_active=true&limit=5');
    printResult('Obtener clínicas de doctor ID 1', result);

    // 3. Buscar doctores disponibles para una clínica
    result = await makeRequest('GET', '/clinic-doctors/clinics/1/doctors/available?specialty_id=1&limit=5');
    printResult('Buscar doctores disponibles para clínica ID 1', result);

    // 4. Obtener estadísticas de especialidades por clínica
    result = await makeRequest('GET', '/clinic-doctors/clinics/1/specialty-stats');
    printResult('Obtener estadísticas de especialidades por clínica ID 1', result);

    // 5. Obtener relación clínica-doctor por ID
    result = await makeRequest('GET', '/clinic-doctors/1');
    printResult('Obtener relación clínica-doctor ID 1', result);

    // ============================================================================
    // PRUEBAS DE RUTAS PROTEGIDAS (solo admin)
    // ============================================================================

    // 6. Asignar doctor a clínica
    const newRelation = {
        clinic_id: 1,
        doctor_id: 2,
        start_date: '2024-01-01',
        end_date: '2024-12-31',
        schedule_info: 'Lunes a Viernes 9:00-17:00',
        specialty_in_clinic: 'Cardiología',
        consultation_fee: 150.00,
        notes: 'Doctor especialista en cardiología intervencionista'
    };
    
    result = await makeRequest('POST', '/clinic-doctors', newRelation);
    printResult('Asignar doctor a clínica', result);

    // Si se creó exitosamente, guardamos el ID para pruebas posteriores
    let relationId = null;
    if (result.success && result.data.data?.relation?.id) {
        relationId = result.data.data.relation.id;
        console.log(`📝 ID de relación creada: ${relationId}`);
    }

    // 7. Actualizar relación clínica-doctor (si existe)
    if (relationId) {
        const updateData = {
            start_date: '2024-02-01',
            end_date: '2024-11-30',
            schedule_info: 'Lunes a Jueves 8:00-16:00',
            specialty_in_clinic: 'Cardiología Pediátrica',
            consultation_fee: 175.00,
            notes: 'Actualización de horarios y especialización'
        };
        
        result = await makeRequest('PUT', `/clinic-doctors/${relationId}`, updateData);
        printResult(`Actualizar relación clínica-doctor ID ${relationId}`, result);
    }

    // 8. Desactivar relación clínica-doctor (si existe)
    if (relationId) {
        result = await makeRequest('PATCH', `/clinic-doctors/${relationId}/deactivate`);
        printResult(`Desactivar relación clínica-doctor ID ${relationId}`, result);
    }

    // 9. Activar relación clínica-doctor (si existe)
    if (relationId) {
        result = await makeRequest('PATCH', `/clinic-doctors/${relationId}/activate`);
        printResult(`Activar relación clínica-doctor ID ${relationId}`, result);
    }

    // 10. Eliminar relación clínica-doctor permanentemente (si existe)
    if (relationId) {
        result = await makeRequest('DELETE', `/clinic-doctors/${relationId}`);
        printResult(`Eliminar relación clínica-doctor ID ${relationId} permanentemente`, result);
    }

    // ============================================================================
    // PRUEBAS DE VALIDACIÓN Y ERRORES
    // ============================================================================

    // 11. Intentar crear relación duplicada
    const duplicateRelation = {
        clinic_id: 1,
        doctor_id: 1, // Asumiendo que ya existe esta relación
        start_date: '2024-01-01',
        end_date: '2024-12-31'
    };
    
    result = await makeRequest('POST', '/clinic-doctors', duplicateRelation);
    printResult('Intentar crear relación duplicada', result);

    // 12. Intentar obtener relación inexistente
    result = await makeRequest('GET', '/clinic-doctors/99999');
    printResult('Obtener relación inexistente ID 99999', result);

    // 13. Intentar actualizar relación inexistente
    result = await makeRequest('PUT', '/clinic-doctors/99999', { consultation_fee: 200.00 });
    printResult('Actualizar relación inexistente ID 99999', result);

    // 14. Intentar crear relación con datos inválidos
    const invalidRelation = {
        clinic_id: 'invalid',
        doctor_id: 'invalid',
        consultation_fee: -100
    };
    
    result = await makeRequest('POST', '/clinic-doctors', invalidRelation);
    printResult('Crear relación con datos inválidos', result);

    // ============================================================================
    // PRUEBAS SIN AUTENTICACIÓN
    // ============================================================================

    // 15. Intentar crear relación sin token
    const noAuthHeaders = { 'Content-Type': 'application/json' };
    try {
        const response = await axios.post(`${BASE_URL}/clinic-doctors`, newRelation, { headers: noAuthHeaders });
        console.log('\n❌ ERROR: Debería haber fallado sin autenticación');
    } catch (error) {
        console.log('\n✅ Correcto: Falló sin autenticación como se esperaba');
        console.log(`Status: ${error.response?.status}`);
    }

    console.log('\n🎉 Pruebas completadas!');
    console.log('\n📋 Resumen:');
    console.log('- Rutas públicas: 5 pruebas');
    console.log('- Rutas protegidas: 5 pruebas');
    console.log('- Validaciones y errores: 4 pruebas');
    console.log('- Autenticación: 1 prueba');
    console.log('- Total: 15 pruebas');
}

// Ejecutar pruebas
runTests().catch(console.error);
