const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Crear nuevo usuario
    static async create(userData) {
        try {
            const { username, email, password, role = 'patient' } = userData;
            
            // Encriptar contraseña
            const hashedPassword = await bcrypt.hash(password, 10);
            
            const sql = `
                INSERT INTO users (username, email, password, role) 
                VALUES (?, ?, ?, ?)
            `;
            
            const result = await query(sql, [username, email, hashedPassword, role]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando usuario: ${error.message}`);
        }
    }

    // Buscar usuario por email
    static async findByEmail(email) {
        try {
            const sql = 'SELECT * FROM users WHERE email = ?';
            const users = await query(sql, [email]);
            return users[0] || null;
        } catch (error) {
            throw new Error(`Error buscando usuario: ${error.message}`);
        }
    }

    // Buscar usuario por username
    static async findByUsername(username) {
        try {
            const sql = 'SELECT * FROM users WHERE username = ?';
            const users = await query(sql, [username]);
            return users[0] || null;
        } catch (error) {
            throw new Error(`Error buscando usuario: ${error.message}`);
        }
    }

    // Buscar usuario por ID
    static async findById(id) {
        try {
            const sql = 'SELECT id, username, email, role, is_active, created_at FROM users WHERE id = ?';
            const users = await query(sql, [id]);
            return users[0] || null;
        } catch (error) {
            throw new Error(`Error buscando usuario: ${error.message}`);
        }
    }

    // Verificar contraseña
    static async verifyPassword(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }

    // Login de usuario (soporta email o username)
    static async login(identifier, password) {
        try {
            let user = null;
            
            // Intentar buscar por email primero
            if (identifier.includes('@')) {
                user = await this.findByEmail(identifier);
            } else {
                user = await this.findByUsername(identifier);
            }
            
            if (!user) {
                return { success: false, message: 'Credenciales inválidas' };
            }

            const isValidPassword = await this.verifyPassword(password, user.password);
            if (!isValidPassword) {
                return { success: false, message: 'Credenciales inválidas' };
            }

            if (!user.is_active) {
                return { success: false, message: 'Usuario desactivado' };
            }

            // Retornar usuario sin password
            const { password: _, ...userWithoutPassword } = user;
            return { success: true, user: userWithoutPassword };
        } catch (error) {
            throw new Error(`Error en login: ${error.message}`);
        }
    }

    // Listar todos los usuarios
    static async findAll() {
        try {
            const sql = 'SELECT id, username, email, role, is_active, created_at FROM users';
            return await query(sql);
        } catch (error) {
            throw new Error(`Error listando usuarios: ${error.message}`);
        }
    }

    // Actualizar usuario
    static async update(id, updateData) {
        try {
            const fields = [];
            const values = [];
            
            // Construir query dinámicamente
            Object.keys(updateData).forEach(key => {
                if (updateData[key] !== undefined && updateData[key] !== null) {
                    fields.push(`${key} = ?`);
                    values.push(updateData[key]);
                }
            });
            
            if (fields.length === 0) {
                throw new Error('No hay campos para actualizar');
            }
            
            values.push(id);
            const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
            
            const result = await query(sql, values);
            return result.affectedRows > 0;
        } catch (error) {
            console.error('❌ Error en User.update:', error.message);
            console.error('❌ SQL Query:', sql);
            console.error('❌ Values:', values);
            throw new Error(`Error actualizando usuario: ${error.message}`);
        }
    }

    // Actualizar contraseña
    static async updatePassword(id, newPassword) {
        try {
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            const sql = 'UPDATE users SET password = ? WHERE id = ?';
            
            const result = await query(sql, [hashedPassword, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando contraseña: ${error.message}`);
        }
    }

    // Actualizar última actividad del usuario
    static async updateLastActivity(id) {
        try {
            const sql = 'UPDATE users SET last_activity = NOW() WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error actualizando última actividad:', error);
            // No fallar si no se puede actualizar la actividad
            return false;
        }
    }

    // Verificar refresh token
    static async verifyRefreshToken(userId, refreshToken) {
        try {
            // Por ahora, simplemente verificamos que el usuario existe
            // En una implementación más robusta, almacenaríamos los refresh tokens en la base de datos
            const user = await this.findById(userId);
            return user && user.is_active;
        } catch (error) {
            console.error('Error verificando refresh token:', error);
            return false;
        }
    }

    // Buscar usuario por email o username
    static async findByIdentifier(identifier) {
        try {
            let user = null;
            
            if (identifier.includes('@')) {
                user = await this.findByEmail(identifier);
            } else {
                user = await this.findByUsername(identifier);
            }
            
            return user;
        } catch (error) {
            throw new Error(`Error buscando usuario: ${error.message}`);
        }
    }
}

module.exports = User;
