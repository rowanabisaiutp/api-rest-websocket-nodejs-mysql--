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

// Función para registrar un doctor
const registerDoctor = async (doctorData) => {
    try {
        console.log(`🏥 Registrando doctor: ${doctorData.username}`);
        
        const response = await axios.post(`${BASE_URL}/users/register`, doctorData);
        
        if (response.data.success) {
            console.log('✅ Doctor registrado exitosamente');
            console.log('📊 ID del usuario:', response.data.data.user.id);
            if (response.data.data.user.doctorProfile) {
                console.log('📊 ID del doctor:', response.data.data.user.doctorProfile.id);
                console.log('📊 Número de licencia:', response.data.data.user.doctorProfile.license_number);
            }
            return response.data.data.user;
        }
    } catch (error) {
        console.error('❌ Error registrando doctor:', error.response?.data?.message || error.message);
        return null;
    }
};

// Función para verificar que el doctor se creó correctamente
const verifyDoctorCreation = async (userId) => {
    try {
        console.log(`🔍 Verificando creación del doctor con user_id: ${userId}`);
        
        // Verificar usuario
        const userResponse = await axios.get(`${BASE_URL}/users/${userId}`);
        if (userResponse.data.success) {
            console.log('✅ Usuario verificado:', userResponse.data.data.user.username);
        }

        // Verificar perfil de doctor
        const doctorResponse = await axios.get(`${BASE_URL}/doctors/user/${userId}`);
        if (doctorResponse.data.success) {
            console.log('✅ Perfil de doctor verificado:', doctorResponse.data.data.doctor.first_name, doctorResponse.data.data.doctor.last_name);
            return doctorResponse.data.data.doctor;
        }
    } catch (error) {
        console.error('❌ Error verificando doctor:', error.response?.data?.message || error.message);
        return null;
    }
};

// Función para obtener todos los doctores
const getAllDoctors = async () => {
    try {
        console.log('📋 Obteniendo todos los doctores...');
        
        const response = await axios.get(`${BASE_URL}/doctors`);
        
        if (response.data.success) {
            console.log(`✅ Se encontraron ${response.data.data.doctors.length} doctores`);
            return response.data.data.doctors;
        }
    } catch (error) {
        console.error('❌ Error obteniendo doctores:', error.response?.data?.message || error.message);
        return [];
    }
};

// Función para probar diferentes tipos de registro
const testDoctorRegistrations = async () => {
    console.log('🚀 Iniciando pruebas de registro de doctores...\n');

    // Test 1: Registro mínimo
    console.log('📝 Test 1: Registro mínimo de doctor');
    const doctor1 = await registerDoctor({
        username: 'Dr. Juan Pérez',
        email: 'juan.perez@hospital.com',
        password: 'password123',
        role: 'doctor'
    });

    if (doctor1) {
        await verifyDoctorCreation(doctor1.id);
    }
    console.log('');

    // Test 2: Registro completo
    console.log('📝 Test 2: Registro completo de doctor');
    const doctor2 = await registerDoctor({
        username: 'Dr. María García',
        email: 'maria.garcia@hospital.com',
        password: 'password123',
        role: 'doctor',
        doctorData: {
            first_name: 'María',
            last_name: 'García López',
            date_of_birth: '1985-03-15',
            gender: 'F',
            phone: '+52 55 1234 5678',
            license_number: 'LIC-MG-2024-001',
            specialty_id: 1,
            experience_years: 8,
            education: 'Universidad Nacional Autónoma de México',
            bio: 'Cardióloga especializada en procedimientos intervencionistas',
            consultation_fee: 1500.00,
            is_available: true
        }
    });

    if (doctor2) {
        await verifyDoctorCreation(doctor2.id);
    }
    console.log('');

    // Test 3: Registro con especialidad
    console.log('📝 Test 3: Registro con especialidad específica');
    const doctor3 = await registerDoctor({
        username: 'Dr. Carlos Rodríguez',
        email: 'carlos.rodriguez@hospital.com',
        password: 'password123',
        role: 'doctor',
        doctorData: {
            first_name: 'Carlos',
            last_name: 'Rodríguez Martínez',
            license_number: 'LIC-CR-2024-002',
            specialty_id: 2,
            experience_years: 12,
            consultation_fee: 2000.00,
            is_available: true
        }
    });

    if (doctor3) {
        await verifyDoctorCreation(doctor3.id);
    }
    console.log('');

    // Test 4: Verificar duplicados
    console.log('📝 Test 4: Verificar validación de duplicados');
    const duplicateDoctor = await registerDoctor({
        username: 'Dr. Juan Pérez Duplicado',
        email: 'juan.perez@hospital.com', // Email duplicado
        password: 'password123',
        role: 'doctor'
    });

    if (!duplicateDoctor) {
        console.log('✅ Validación de email duplicado funcionando correctamente');
    }
    console.log('');

    // Test 5: Verificar licencia duplicada
    console.log('📝 Test 5: Verificar validación de licencia duplicada');
    const duplicateLicense = await registerDoctor({
        username: 'Dr. Ana López',
        email: 'ana.lopez@hospital.com',
        password: 'password123',
        role: 'doctor',
        doctorData: {
            first_name: 'Ana',
            last_name: 'López',
            license_number: 'LIC-MG-2024-001' // Licencia duplicada
        }
    });

    if (!duplicateLicense) {
        console.log('✅ Validación de licencia duplicada funcionando correctamente');
    }
    console.log('');

    // Mostrar todos los doctores
    console.log('📋 Resumen de doctores registrados:');
    const allDoctors = await getAllDoctors();
    
    if (allDoctors.length > 0) {
        allDoctors.forEach((doctor, index) => {
            console.log(`${index + 1}. ${doctor.first_name} ${doctor.last_name} - ${doctor.license_number}`);
        });
    }

    console.log('\n🎉 Pruebas de registro de doctores completadas!');
};

// Función principal
const main = async () => {
    try {
        // Verificar que el servidor esté corriendo
        await axios.get(`${BASE_URL}/users`);
        console.log('✅ Servidor conectado correctamente\n');
        
        // Ejecutar pruebas
        await testDoctorRegistrations();
        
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
    registerDoctor,
    verifyDoctorCreation,
    getAllDoctors,
    testDoctorRegistrations
};
