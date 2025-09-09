const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let adminToken = '';

// Función para hacer login como admin
const loginAdmin = async () => {
    try {
        console.log('🔐 Iniciando sesión como admin...');
        const response = await axios.post(`${BASE_URL}/users/login`, {
            email: 'admin@hospital.com',
            password: 'admin123'
        });

        if (response.data.success) {
            adminToken = response.data.data.tokens.accessToken;
            console.log('✅ Login exitoso como admin');
            return true;
        }
    } catch (error) {
        console.error('❌ Error en login de admin:', error.response?.data?.message || error.message);
        return false;
    }
};

// Función para crear un paciente completo (usuario + perfil)
const createPatient = async (patientData) => {
    try {
        console.log(`🏥 Creando paciente completo: ${patientData.patientData.first_name} ${patientData.patientData.last_name}`);
        
        const response = await axios.post(`${BASE_URL}/patients`, patientData, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.data.success) {
            console.log('✅ Paciente creado exitosamente');
            console.log('📊 ID del usuario:', response.data.data.user.id);
            console.log('📊 ID del paciente:', response.data.data.patient.id);
            return response.data.data;
        }
    } catch (error) {
        console.error('❌ Error creando paciente:', error.response?.data?.message || error.message);
        return null;
    }
};

// Función para crear solo perfil de paciente (para usuario existente)
const createPatientProfile = async (patientData) => {
    try {
        console.log(`🏥 Creando solo perfil de paciente para usuario: ${patientData.user_id}`);
        
        const response = await axios.post(`${BASE_URL}/patients/profile`, patientData, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.data.success) {
            console.log('✅ Perfil de paciente creado exitosamente');
            console.log('📊 ID del paciente:', response.data.data.patient.id);
            return response.data.data.patient;
        }
    } catch (error) {
        console.error('❌ Error creando perfil de paciente:', error.response?.data?.message || error.message);
        return null;
    }
};

// Función para obtener todos los pacientes
const getAllPatients = async () => {
    try {
        console.log('📋 Obteniendo todos los pacientes...');
        
        const response = await axios.get(`${BASE_URL}/patients`);
        
        if (response.data.success) {
            console.log(`✅ Se encontraron ${response.data.data.patients.length} pacientes`);
            return response.data.data.patients;
        }
    } catch (error) {
        console.error('❌ Error obteniendo pacientes:', error.response?.data?.message || error.message);
        return [];
    }
};

// Función para buscar pacientes
const searchPatients = async (query) => {
    try {
        console.log(`🔍 Buscando pacientes con: ${query}`);
        
        const response = await axios.get(`${BASE_URL}/patients/search?q=${query}`);
        
        if (response.data.success) {
            console.log(`✅ Se encontraron ${response.data.data.patients.length} pacientes`);
            return response.data.data.patients;
        }
    } catch (error) {
        console.error('❌ Error buscando pacientes:', error.response?.data?.message || error.message);
        return [];
    }
};

// Función para obtener estadísticas
const getPatientStats = async () => {
    try {
        console.log('📊 Obteniendo estadísticas de pacientes...');
        
        const response = await axios.get(`${BASE_URL}/patients/stats`);
        
        if (response.data.success) {
            console.log('✅ Estadísticas obtenidas exitosamente');
            return response.data.data.stats;
        }
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error.response?.data?.message || error.message);
        return null;
    }
};

// Función para probar diferentes tipos de pacientes
const testPatients = async () => {
    console.log('🚀 Iniciando pruebas de pacientes...\n');

    // Test 1: Crear paciente completo (usuario + perfil)
    console.log('📝 Test 1: Crear paciente completo (usuario + perfil)');
    const patient1 = await createPatient({
        username: 'maria.gonzalez',
        email: 'maria.gonzalez@email.com',
        password: 'password123',
        patientData: {
            first_name: 'María',
            last_name: 'González',
            date_of_birth: '1990-05-15',
            gender: 'female',
            phone: '+52 55 1234 5678',
            address: 'Av. Insurgentes Sur 123, Col. Del Valle, CDMX',
            emergency_contact: 'Carlos González',
            emergency_phone: '+52 55 9876 5432',
            medical_history: 'Sin antecedentes importantes',
            allergies: 'Ninguna conocida',
            current_medications: 'Ninguno',
            insurance_provider: 'Seguro Popular',
            insurance_number: 'SP001234567'
        }
    });

    console.log('');

    // Test 2: Crear paciente con información mínima
    console.log('📝 Test 2: Crear paciente con información mínima');
    const patient2 = await createPatient({
        username: 'juan.perez',
        email: 'juan.perez@email.com',
        password: 'password123',
        patientData: {
            first_name: 'Juan',
            last_name: 'Pérez'
        }
    });

    console.log('');

    // Test 3: Crear paciente con información completa
    console.log('📝 Test 3: Crear paciente con información completa');
    const patient3 = await createPatient({
        username: 'ana.rodriguez',
        email: 'ana.rodriguez@email.com',
        password: 'password123',
        patientData: {
            first_name: 'Ana',
            last_name: 'Rodríguez',
            date_of_birth: '1985-08-22',
            gender: 'female',
            phone: '+52 55 5555 1234',
            address: 'Calle Reforma 456, Col. Centro, CDMX',
            emergency_contact: 'Luis Rodríguez',
            emergency_phone: '+52 55 1111 2222',
            medical_history: 'Hipertensión controlada',
            allergies: 'Penicilina',
            current_medications: 'Losartan 50mg diario',
            insurance_provider: 'IMSS',
            insurance_number: 'IMSS-987654321'
        }
    });

    console.log('');

    // Test 4: Crear solo perfil de paciente (para usuario existente)
    console.log('📝 Test 4: Crear solo perfil de paciente para usuario existente');
    const patientProfile = await createPatientProfile({
        user_id: 999, // ID de usuario de prueba
        first_name: 'Carlos',
        last_name: 'López',
        date_of_birth: '1980-12-10',
        gender: 'male',
        phone: '+52 55 7777 8888',
        email: 'carlos.lopez@email.com',
        address: 'Calle Juárez 789, Col. Centro, CDMX',
        emergency_contact: 'María López',
        emergency_phone: '+52 55 3333 4444',
        medical_history: 'Diabetes tipo 2',
        allergies: 'Sulfamidas',
        current_medications: 'Metformina 500mg',
        insurance_provider: 'ISSSTE',
        insurance_number: 'ISSSTE-123456789'
    });

    console.log('');

    // Test 5: Obtener todos los pacientes
    console.log('📝 Test 5: Obtener todos los pacientes');
    const allPatients = await getAllPatients();
    
    if (allPatients.length > 0) {
        console.log('📋 Pacientes registrados:');
        allPatients.forEach((patient, index) => {
            console.log(`${index + 1}. ${patient.first_name} ${patient.last_name} - ${patient.email}`);
        });
    }

    console.log('');

    // Test 6: Buscar pacientes
    console.log('📝 Test 6: Buscar pacientes');
    const searchResults = await searchPatients('María');
    
    if (searchResults.length > 0) {
        console.log('🔍 Resultados de búsqueda:');
        searchResults.forEach((patient, index) => {
            console.log(`${index + 1}. ${patient.first_name} ${patient.last_name} - ${patient.email}`);
        });
    }

    console.log('');

    // Test 7: Obtener estadísticas
    console.log('📝 Test 7: Obtener estadísticas');
    const stats = await getPatientStats();
    
    if (stats) {
        console.log('📊 Estadísticas de pacientes:');
        console.log(`- Total: ${stats.total}`);
        console.log(`- Por género:`, stats.byGender);
        console.log(`- Por seguro:`, stats.byInsurance);
        console.log(`- Por estado:`, stats.byStatus);
    }

    console.log('\n🎉 Pruebas de pacientes completadas!');
};

// Función principal
const main = async () => {
    try {
        // Verificar que el servidor esté corriendo
        await axios.get(`${BASE_URL}/users`);
        console.log('✅ Servidor conectado correctamente\n');
        
        // Hacer login como admin
        const loginSuccess = await loginAdmin();
        if (!loginSuccess) {
            console.error('❌ No se pudo hacer login como admin. Abortando pruebas.');
            return;
        }
        
        // Ejecutar pruebas
        await testPatients();
        
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.error('❌ Error: No se puede conectar al servidor. Asegúrate de que esté corriendo en http://localhost:3000');
        } else {
            console.error('❌ Error inesperado:', error.message);
        }
    }
};

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = {
    createPatient,
    createPatientProfile,
    getAllPatients,
    searchPatients,
    getPatientStats,
    testPatients
};
