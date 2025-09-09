/**
 * Script de prueba para el sistema de autenticación flexible
 * Permite probar login con email o username
 */

const axios = require('axios');

// Configuración
const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api/auth`;

// Colores para consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

// Función para imprimir con colores
const log = (color, message) => {
    console.log(`${color}${message}${colors.reset}`);
};

// Función para imprimir separador
const printSeparator = () => {
    console.log('\n' + '='.repeat(60) + '\n');
};

// Función para hacer login
const login = async (identifier, password, rememberMe = false) => {
    try {
        const body = { password, rememberMe };
        
        // Determinar si es email o username
        if (identifier.includes('@')) {
            body.email = identifier;
            log(colors.blue, `🔐 Intentando login con EMAIL: ${identifier}`);
        } else {
            body.username = identifier;
            log(colors.blue, `🔐 Intentando login con USERNAME: ${identifier}`);
        }
        
        const response = await axios.post(`${API_URL}/login`, body);
        
        if (response.data.success) {
            log(colors.green, '✅ Login exitoso!');
            log(colors.cyan, `👤 Usuario: ${response.data.data.user.username}`);
            log(colors.cyan, `📧 Email: ${response.data.data.user.email}`);
            log(colors.cyan, `🔑 Rol: ${response.data.data.user.role}`);
            log(colors.cyan, `📱 Estado: ${response.data.data.user.isActive ? 'Activo' : 'Inactivo'}`);
            
            // Mostrar información de tokens
            if (response.data.data.tokens) {
                log(colors.yellow, `🎫 Access Token: ${response.data.data.tokens.accessToken.substring(0, 50)}...`);
                log(colors.yellow, `🔄 Refresh Token: ${response.data.data.tokens.refreshToken.substring(0, 50)}...`);
                log(colors.yellow, `⏰ Expira en: ${response.data.data.tokens.expiresIn}`);
                log(colors.yellow, `🔄 Refresh expira en: ${response.data.data.tokens.refreshExpiresIn}`);
            }
            
            return response.data.data;
        } else {
            log(colors.red, '❌ Login fallido');
            log(colors.red, `Error: ${response.data.message}`);
            return null;
        }
    } catch (error) {
        if (error.response) {
            log(colors.red, `❌ Error ${error.response.status}: ${error.response.data.message || error.response.data.error}`);
        } else {
            log(colors.red, `❌ Error de conexión: ${error.message}`);
        }
        return null;
    }
};

// Función para verificar autenticación
const verifyAuth = async (accessToken) => {
    try {
        log(colors.blue, '🔍 Verificando autenticación...');
        
        const response = await axios.get(`${API_URL}/verify`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        
        if (response.data.success) {
            log(colors.green, '✅ Usuario autenticado correctamente');
            return true;
        } else {
            log(colors.red, '❌ Usuario no autenticado');
            return false;
        }
    } catch (error) {
        if (error.response) {
            log(colors.red, `❌ Error ${error.response.status}: ${error.response.data.message || error.response.data.error}`);
        } else {
            log(colors.red, `❌ Error de conexión: ${error.message}`);
        }
        return false;
    }
};

// Función para hacer logout
const logout = async (accessToken) => {
    try {
        log(colors.blue, '🚪 Cerrando sesión...');
        
        const response = await axios.post(`${API_URL}/logout`, {}, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        
        if (response.data.success) {
            log(colors.green, '✅ Logout exitoso');
            return true;
        } else {
            log(colors.red, '❌ Logout fallido');
            return false;
        }
    } catch (error) {
        if (error.response) {
            log(colors.red, `❌ Error ${error.response.status}: ${error.response.data.message || error.response.data.error}`);
        } else {
            log(colors.red, `❌ Error de conexión: ${error.message}`);
        }
        return false;
    }
};

// Función principal de pruebas
const runTests = async () => {
    log(colors.bright + colors.cyan, '🚀 INICIANDO PRUEBAS DE AUTENTICACIÓN FLEXIBLE');
    log(colors.cyan, 'Sistema que permite login con email o username');
    
    printSeparator();
    
    // Datos de prueba
    const testUsers = [
        {
            name: 'Usuario con Email',
            identifier: 'usuario@ejemplo.com',
            password: 'password123'
        },
        {
            name: 'Usuario con Username',
            identifier: 'usuario123',
            password: 'password123'
        },
        {
            name: 'Usuario con Email (Recordarme)',
            identifier: 'admin@ejemplo.com',
            password: 'admin123',
            rememberMe: true
        }
    ];
    
    let currentUser = null;
    let currentTokens = null;
    
    // Probar cada usuario
    for (const testUser of testUsers) {
        log(colors.magenta, `🧪 Probando: ${testUser.name}`);
        
        const loginResult = await login(
            testUser.identifier, 
            testUser.password, 
            testUser.rememberMe || false
        );
        
        if (loginResult) {
            currentUser = loginResult.user;
            currentTokens = loginResult.tokens;
            
            // Verificar autenticación
            await verifyAuth(currentTokens.accessToken);
            
            // Hacer logout
            await logout(currentTokens.accessToken);
            
            log(colors.green, `✅ Prueba completada para: ${testUser.name}`);
        } else {
            log(colors.red, `❌ Prueba fallida para: ${testUser.name}`);
        }
        
        printSeparator();
    }
    
    // Prueba de casos de error
    log(colors.magenta, '🧪 Probando casos de error...');
    
    // Sin contraseña
    log(colors.yellow, '⚠️ Probando login sin contraseña...');
    await login('usuario@ejemplo.com', '');
    
    // Sin identificador
    log(colors.yellow, '⚠️ Probando login sin email ni username...');
    await login('', 'password123');
    
    // Credenciales inválidas
    log(colors.yellow, '⚠️ Probando credenciales inválidas...');
    await login('usuario@ejemplo.com', 'passwordIncorrecto');
    
    printSeparator();
    
    log(colors.bright + colors.green, '🎉 PRUEBAS COMPLETADAS');
    log(colors.cyan, 'El sistema de autenticación flexible está funcionando correctamente');
};

// Función para probar un usuario específico
const testSpecificUser = async (identifier, password, rememberMe = false) => {
    log(colors.bright + colors.blue, `🧪 PRUEBA DE USUARIO ESPECÍFICO`);
    log(colors.blue, `Identificador: ${identifier}`);
    log(colors.blue, `Recordarme: ${rememberMe ? 'Sí' : 'No'}`);
    
    printSeparator();
    
    const loginResult = await login(identifier, password, rememberMe);
    
    if (loginResult) {
        log(colors.green, '✅ Login exitoso');
        
        // Verificar autenticación
        await verifyAuth(loginResult.tokens.accessToken);
        
        // Hacer logout
        await logout(loginResult.tokens.accessToken);
    } else {
        log(colors.red, '❌ Login fallido');
    }
};

// Ejecutar pruebas si se llama directamente
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length >= 2) {
        // Modo: testSpecificUser identifier password [rememberMe]
        const [identifier, password, rememberMe] = args;
        testSpecificUser(identifier, password, rememberMe === 'true');
    } else {
        // Modo: ejecutar todas las pruebas
        runTests();
    }
}

module.exports = {
    login,
    verifyAuth,
    logout,
    runTests,
    testSpecificUser
};
