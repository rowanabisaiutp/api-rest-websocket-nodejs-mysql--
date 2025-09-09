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

// Crear pool de conexiones
const pool = mysql.createPool(dbConfig);

// Función para probar la conexión
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Base de datos conectada exitosamente');
        connection.release();
        return true;
    } catch (error) {
        return false;
    }
};

// Función para obtener una conexión del pool
const getConnection = async () => {
    try {
        return await pool.getConnection();
    } catch (error) {
        throw error;
    }
};

// Función para ejecutar queries
const query = async (sql, params = []) => {
    try {
        const [rows] = await pool.execute(sql, params);
        return rows;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    pool,
    testConnection,
    getConnection,
    query,
    dbConfig
};