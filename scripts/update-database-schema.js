const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'env.example' });

const updateDatabaseSchema = async () => {
    let connection;
    
    try {
        // Conectar a la base de datos
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'api_citas'
        });

        console.log('✅ Conectado a la base de datos');

        // Verificar si la tabla users ya tiene first_name y last_name
        console.log('\n🔍 Verificando estructura de la tabla users...');
        
        const [userColumns] = await connection.execute(`
            DESCRIBE users
        `);

        const hasFirstName = userColumns.some(col => col.Field === 'first_name');
        const hasLastName = userColumns.some(col => col.Field === 'last_name');

        if (!hasFirstName || !hasLastName) {
            console.log('📝 Agregando campos first_name y last_name a la tabla users...');
            
            if (!hasFirstName) {
                await connection.execute(`
                    ALTER TABLE users 
                    ADD COLUMN first_name VARCHAR(50) NOT NULL DEFAULT 'Usuario' 
                    AFTER username
                `);
                console.log('✅ Campo first_name agregado');
            }
            
            if (!hasLastName) {
                await connection.execute(`
                    ALTER TABLE users 
                    ADD COLUMN last_name VARCHAR(50) NOT NULL DEFAULT 'Sin Apellido' 
                    AFTER first_name
                `);
                console.log('✅ Campo last_name agregado');
            }
        } else {
            console.log('✅ Los campos first_name y last_name ya existen en users');
        }

        // Verificar si la tabla patients tiene campos que deben eliminarse
        console.log('\n🔍 Verificando estructura de la tabla patients...');
        
        const [patientColumns] = await connection.execute(`
            DESCRIBE patients
        `);

        const hasPatientFirstName = patientColumns.some(col => col.Field === 'first_name');
        const hasPatientLastName = patientColumns.some(col => col.Field === 'last_name');
        const hasPatientEmail = patientColumns.some(col => col.Field === 'email');

        if (hasPatientFirstName || hasPatientLastName || hasPatientEmail) {
            console.log('📝 Eliminando campos duplicados de la tabla patients...');
            
            if (hasPatientFirstName) {
                await connection.execute(`
                    ALTER TABLE patients 
                    DROP COLUMN first_name
                `);
                console.log('✅ Campo first_name eliminado de patients');
            }
            
            if (hasPatientLastName) {
                await connection.execute(`
                    ALTER TABLE patients 
                    DROP COLUMN last_name
                `);
                console.log('✅ Campo last_name eliminado de patients');
            }
            
            if (hasPatientEmail) {
                await connection.execute(`
                    ALTER TABLE patients 
                    DROP COLUMN email
                `);
                console.log('✅ Campo email eliminado de patients');
            }
        } else {
            console.log('✅ La tabla patients ya tiene la estructura correcta');
        }

        // Verificar si falta el campo is_active en patients
        const hasPatientIsActive = patientColumns.some(col => col.Field === 'is_active');
        
        if (!hasPatientIsActive) {
            console.log('📝 Agregando campo is_active a la tabla patients...');
            
            await connection.execute(`
                ALTER TABLE patients 
                ADD COLUMN is_active BOOLEAN DEFAULT TRUE 
                AFTER insurance_number
            `);
            console.log('✅ Campo is_active agregado a patients');
        } else {
            console.log('✅ El campo is_active ya existe en patients');
        }

        // Mostrar estructura final
        console.log('\n📊 Estructura final de la tabla users:');
        const [finalUserColumns] = await connection.execute('DESCRIBE users');
        finalUserColumns.forEach((col, index) => {
            console.log(`${index + 1}. ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default} - ${col.Extra}`);
        });

        console.log('\n📊 Estructura final de la tabla patients:');
        const [finalPatientColumns] = await connection.execute('DESCRIBE patients');
        finalPatientColumns.forEach((col, index) => {
            console.log(`${index + 1}. ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default} - ${col.Extra}`);
        });

        console.log('\n🎉 Base de datos actualizada exitosamente!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n🔌 Conexión cerrada');
        }
    }
};

// Ejecutar si se llama directamente
if (require.main === module) {
    updateDatabaseSchema();
}

module.exports = { updateDatabaseSchema };
