const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'env.example' });

const testDatabaseStructure = async () => {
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

        // Verificar estructura de la tabla doctors
        console.log('\n🔍 Verificando estructura de la tabla doctors...');
        
        const [columns] = await connection.execute(`
            DESCRIBE doctors
        `);

        console.log(`📊 La tabla doctors tiene ${columns.length} columnas:`);
        columns.forEach((col, index) => {
            console.log(`${index + 1}. ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default} - ${col.Extra}`);
        });

        // Verificar si la tabla tiene datos
        console.log('\n🔍 Verificando si hay datos en la tabla doctors...');
        const [doctors] = await connection.execute('SELECT COUNT(*) as count FROM doctors');
        console.log(`📊 Doctores en la tabla: ${doctors[0].count}`);

        // Verificar si la tabla tiene datos
        console.log('\n🔍 Verificando si hay datos en la tabla users...');
        const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
        console.log(`📊 Usuarios en la tabla: ${users[0].count}`);

        // Verificar si la tabla tiene datos
        console.log('\n🔍 Verificando si hay datos en la tabla specialties...');
        const [specialties] = await connection.execute('SELECT COUNT(*) as count FROM specialties');
        console.log(`📊 Especialidades en la tabla: ${specialties[0].count}`);

        // Intentar un INSERT simple para probar
        console.log('\n🧪 Probando INSERT simple...');
        try {
            const [result] = await connection.execute(`
                INSERT INTO doctors (
                    user_id, first_name, last_name, email, license_number, 
                    created_at, updated_at
                ) VALUES (999, 'Test', 'Doctor', 'test@test.com', 'TEST-999', NOW(), NOW())
            `);
            console.log('✅ INSERT de prueba exitoso, ID:', result.insertId);
            
            // Limpiar el registro de prueba
            await connection.execute('DELETE FROM doctors WHERE id = ?', [result.insertId]);
            console.log('✅ Registro de prueba eliminado');
            
        } catch (insertError) {
            console.error('❌ Error en INSERT de prueba:', insertError.message);
        }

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
    testDatabaseStructure();
}

module.exports = { testDatabaseStructure };
