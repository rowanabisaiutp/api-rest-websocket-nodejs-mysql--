const { query } = require('../config/database');

class Review {
    static async create(reviewData) {
        try {
            const { patient_id, doctor_id, appointment_id, rating, comment, is_anonymous = false } = reviewData;
            
            // Convertir undefined a null para campos opcionales
            const cleanAppointmentId = appointment_id || null;
            const cleanComment = comment || null;
            
            const sql = `INSERT INTO reviews (patient_id, doctor_id, appointment_id, rating, comment, is_anonymous) VALUES (?, ?, ?, ?, ?, ?)`;
            const result = await query(sql, [patient_id, doctor_id, cleanAppointmentId, rating, cleanComment, is_anonymous]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando reseña: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM reviews WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando reseña: ${error.message}`);
        }
    }

    static async findByDoctor(doctor_id, limit = 50) {
        try {
            const sql = 'SELECT * FROM reviews WHERE doctor_id = ? ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [doctor_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas del doctor: ${error.message}`);
        }
    }

    static async findByPatient(patient_id, limit = 50) {
        try {
            const sql = 'SELECT * FROM reviews WHERE patient_id = ? ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [patient_id, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas del paciente: ${error.message}`);
        }
    }

    static async findByAppointment(appointment_id) {
        try {
            const sql = 'SELECT * FROM reviews WHERE appointment_id = ?';
            const result = await query(sql, [appointment_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando reseña de la cita: ${error.message}`);
        }
    }

    static async findByRating(rating, limit = 50) {
        try {
            const sql = 'SELECT * FROM reviews WHERE rating = ? ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [rating, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas por calificación: ${error.message}`);
        }
    }

    static async findAnonymousReviews(limit = 50) {
        try {
            const sql = 'SELECT * FROM reviews WHERE is_anonymous = TRUE ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas anónimas: ${error.message}`);
        }
    }

    static async findRecentReviews(limit = 20) {
        try {
            const sql = 'SELECT * FROM reviews ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas recientes: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { patient_id, doctor_id, appointment_id, rating, comment, is_anonymous } = updateData;
            
            // Convertir undefined a null para campos opcionales
            const cleanAppointmentId = appointment_id || null;
            const cleanComment = comment || null;
            
            const sql = `UPDATE reviews SET patient_id = ?, doctor_id = ?, appointment_id = ?, rating = ?, comment = ?, is_anonymous = ? WHERE id = ?`;
            const result = await query(sql, [patient_id, doctor_id, cleanAppointmentId, rating, cleanComment, is_anonymous, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando reseña: ${error.message}`);
        }
    }

    static async updateRating(id, rating) {
        try {
            const sql = 'UPDATE reviews SET rating = ? WHERE id = ?';
            const result = await query(sql, [rating, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando calificación: ${error.message}`);
        }
    }

    static async updateComment(id, comment) {
        try {
            const cleanComment = comment || null;
            const sql = 'UPDATE reviews SET comment = ? WHERE id = ?';
            const result = await query(sql, [cleanComment, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando comentario: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM reviews WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando reseña: ${error.message}`);
        }
        }

    static async getDoctorStats(doctor_id) {
        try {
            const sql = `
                SELECT 
                    COUNT(*) as total_reviews,
                    AVG(rating) as avg_rating,
                    COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
                    COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
                    COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
                    COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
                    COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
                FROM reviews 
                WHERE doctor_id = ?
            `;
            const result = await query(sql, [doctor_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas del doctor: ${error.message}`);
        }
    }

    static async getRatingDistribution(doctor_id = null) {
        try {
            let sql = `
                SELECT 
                    rating,
                    COUNT(*) as count
                FROM reviews
            `;
            let params = [];
            
            if (doctor_id) {
                sql += ' WHERE doctor_id = ?';
                params.push(doctor_id);
            }
            
            sql += ' GROUP BY rating ORDER BY rating DESC';
            const result = await query(sql, params);
            
            // Calcular porcentajes manualmente
            const total = result.reduce((sum, row) => sum + row.count, 0);
            const distribution = result.map(row => ({
                ...row,
                percentage: total > 0 ? Math.round((row.count * 100.0 / total) * 100) / 100 : 0
            }));
            
            return distribution;
        } catch (error) {
            throw new Error(`Error obteniendo distribución de calificaciones: ${error.message}`);
        }
    }

    static async searchReviews(searchTerm, limit = 50) {
        try {
            const sql = `
                SELECT * FROM reviews 
                WHERE comment LIKE ? 
                ORDER BY created_at DESC 
                LIMIT ?
            `;
            const result = await query(sql, [`%${searchTerm}%`, limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando reseñas: ${error.message}`);
        }
    }

    static async getTopRatedDoctors(limit = 10) {
        try {
            const sql = `
                SELECT 
                    doctor_id,
                    AVG(rating) as avg_rating,
                    COUNT(*) as total_reviews
                FROM reviews 
                GROUP BY doctor_id 
                HAVING total_reviews >= 3
                ORDER BY avg_rating DESC, total_reviews DESC 
                LIMIT ?
            `;
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo doctores mejor calificados: ${error.message}`);
        }
    }
}

module.exports = Review;
