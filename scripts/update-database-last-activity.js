/**
 * Script para agregar la columna last_activity a la tabla users
 * Esta columna se usa para rastrear la última actividad del usuario
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuración de la base de datos
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'citas_medicas_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

async function updateDatabase() {
    let connection;
    
    try {
        console.log('🔧 Iniciando actualización de la base de datos...');
        
        // Crear conexión
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conectado a la base de datos');

        // Verificar si la columna ya existe
        const [columns] = await connection.execute(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'last_activity'
        `, [dbConfig.database]);

        if (columns.length > 0) {
            console.log('ℹ️  La columna last_activity ya existe en la tabla users');
            return;
        }

        // Agregar columna last_activity
        console.log('📝 Agregando columna last_activity...');
        await connection.execute(`
            ALTER TABLE users 
            ADD COLUMN last_activity TIMESTAMP NULL DEFAULT NULL 
            COMMENT 'Última actividad del usuario en el sistema'
        `);
        console.log('✅ Columna last_activity agregada exitosamente');

        // Crear índice para mejorar el rendimiento
        console.log('📊 Creando índice para last_activity...');
        await connection.execute(`
            CREATE INDEX idx_users_last_activity ON users(last_activity)
        `);
        console.log('✅ Índice creado exitosamente');

        // Actualizar registros existentes
        console.log('🔄 Actualizando registros existentes...');
        const [result] = await connection.execute(`
            UPDATE users 
            SET last_activity = created_at 
            WHERE last_activity IS NULL
        `);
        console.log(`✅ ${result.affectedRows} registros actualizados`);

        // Verificar la estructura de la tabla
        console.log('🔍 Verificando estructura de la tabla users...');
        const [tableStructure] = await connection.execute('DESCRIBE users');
        
        console.log('\n📋 Estructura actual de la tabla users:');
        tableStructure.forEach(column => {
            console.log(`  - ${column.Field}: ${column.Type} ${column.Null === 'YES' ? 'NULL' : 'NOT NULL'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });

        console.log('\n🎉 Actualización completada exitosamente!');

    } catch (error) {
        console.error('❌ Error durante la actualización:', error.message);
        
        if (error.code === 'ER_DUP_KEYNAME') {
            console.log('ℹ️  El índice ya existe, continuando...');
        } else {
            throw error;
        }
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Conexión cerrada');
        }
    }
}

// Ejecutar el script
if (require.main === module) {
    updateDatabase()
        .then(() => {
            console.log('✅ Script completado exitosamente');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Error en el script:', error);
            process.exit(1);
        });
}

module.exports = updateDatabase;
