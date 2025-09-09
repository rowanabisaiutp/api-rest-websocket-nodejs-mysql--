const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'citas_medicas_db'
};

async function setupDatabase() {
    let connection;
    
    try {
        console.log('🔧 Configurando base de datos...');
        
        // Conectar sin especificar base de datos para crearla
        connection = await mysql.createConnection({
            host: dbConfig.host,
            port: dbConfig.port,
            user: dbConfig.user,
            password: dbConfig.password
        });
        
        console.log('✅ Conectado a MySQL');
        
        // Crear la base de datos si no existe
        await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
        console.log(`✅ Base de datos '${dbConfig.database}' creada/verificada`);
        
        // Usar la base de datos
        await connection.execute(`USE \`${dbConfig.database}\``);
        
        // Leer y ejecutar el esquema SQL
        const schemaPath = path.join(__dirname, '..', 'database_schema.sql');
        const schemaSQL = await fs.readFile(schemaPath, 'utf8');
        
        // Dividir el SQL en comandos individuales
        const commands = schemaSQL
            .split(';')
            .map(cmd => cmd.trim())
            .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
        
        console.log(`📝 Ejecutando ${commands.length} comandos SQL...`);
        
        for (let i = 0; i < commands.length; i++) {
            const command = commands[i];
            if (command.trim()) {
                try {
                    await connection.execute(command);
                    console.log(`✅ Comando ${i + 1} ejecutado`);
                } catch (error) {
                    if (error.code === 'ER_DUP_KEYNAME') {
                        console.log(`⚠️  Índice ya existe: ${error.message}`);
                    } else {
                        console.error(`❌ Error en comando ${i + 1}:`, error.message);
                    }
                }
            }
        }
        
        console.log('🎉 Base de datos configurada exitosamente!');
        console.log(`📊 Base de datos: ${dbConfig.database}`);
        console.log(`🌐 Host: ${dbConfig.host}:${dbConfig.port}`);
        
    } catch (error) {
        console.error('❌ Error configurando la base de datos:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    setupDatabase();
}

module.exports = setupDatabase;
