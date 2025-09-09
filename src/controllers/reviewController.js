const Review = require('../models/Review');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

class ReviewController {
    static async createReview(req, res) {
        try {
            const { patient_id, doctor_id, appointment_id, rating, comment, is_anonymous = false } = req.body;
            
            if (!patient_id || !doctor_id || !rating) {
                return res.status(400).json({ error: 'Campos requeridos: patient_id, doctor_id, rating' });
            }

            // Verificar que las entidades relacionadas existan
            const doctor = await Doctor.findById(doctor_id);
            const patient = await Patient.findById(patient_id);
            
            if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });

            // Verificar que la cita existe si se proporciona
            if (appointment_id) {
                const appointment = await Appointment.findById(appointment_id);
                if (!appointment) return res.status(404).json({ error: 'Cita no encontrada' });
            }

            // Validar calificación (1-5)
            if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
                return res.status(400).json({ error: 'La calificación debe ser un número entero entre 1 y 5' });
            }

            // Verificar si ya existe una reseña para esta cita
            if (appointment_id) {
                const existingReview = await Review.findByAppointment(appointment_id);
                if (existingReview) {
                    return res.status(409).json({ error: 'Ya existe una reseña para esta cita' });
                }
            }

            const reviewId = await Review.create({ patient_id, doctor_id, appointment_id, rating, comment, is_anonymous });
            const review = await Review.findById(reviewId);
            
            res.status(201).json({ message: 'Reseña creada exitosamente', review });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getReview(req, res) {
        try {
            const { id } = req.params;
            const review = await Review.findById(id);
            
            if (!review) {
                return res.status(404).json({ error: 'Reseña no encontrada' });
            }
            
            res.json(review);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorReviews(req, res) {
        try {
            const { doctor_id } = req.params;
            const { limit } = req.query;
            
            const doctor = await Doctor.findById(doctor_id);
            if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            
            // Asegurar que limit sea un número válido
            const limitValue = limit ? Math.max(1, Math.min(100, parseInt(limit))) : 50;
            const reviews = await Review.findByDoctor(doctor_id, limitValue);
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPatientReviews(req, res) {
        try {
            const { patient_id } = req.params;
            const { limit } = req.query;
            
            const patient = await Patient.findById(patient_id);
            if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });
            
            // Asegurar que limit sea un número válido
            const limitValue = limit ? Math.max(1, Math.min(100, parseInt(limit))) : 50;
            const reviews = await Review.findByPatient(patient_id, limitValue);
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getAppointmentReview(req, res) {
        try {
            const { appointment_id } = req.params;
            
            const appointment = await Appointment.findById(appointment_id);
            if (!appointment) return res.status(404).json({ error: 'Cita no encontrada' });
            
            const review = await Review.findByAppointment(appointment_id);
            if (!review) {
                return res.status(404).json({ error: 'No se encontró reseña para esta cita' });
            }
            
            res.json(review);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getReviewsByRating(req, res) {
        try {
            const { rating } = req.params;
            const { limit = 50 } = req.query;
            
            if (rating < 1 || rating > 5 || !Number.isInteger(parseInt(rating))) {
                return res.status(400).json({ error: 'La calificación debe ser un número entero entre 1 y 5' });
            }
            
            const reviews = await Review.findByRating(parseInt(rating), parseInt(limit));
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getAnonymousReviews(req, res) {
        try {
            const { limit = 50 } = req.query;
            const reviews = await Review.findAnonymousReviews(parseInt(limit));
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRecentReviews(req, res) {
        try {
            const { limit } = req.query;
            // Asegurar que limit sea un número válido
            const limitValue = limit ? Math.max(1, Math.min(100, parseInt(limit))) : 20;
            const reviews = await Review.findRecentReviews(limitValue);
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateReview(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const review = await Review.findById(id);
            if (!review) {
                return res.status(404).json({ error: 'Reseña no encontrada' });
            }

            // Validar calificación si se está actualizando
            if (updateData.rating !== undefined) {
                if (updateData.rating < 1 || updateData.rating > 5 || !Number.isInteger(updateData.rating)) {
                    return res.status(400).json({ error: 'La calificación debe ser un número entero entre 1 y 5' });
                }
            }

            const success = await Review.update(id, updateData);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando reseña' });
            }

            const updatedReview = await Review.findById(id);
            res.json({ message: 'Reseña actualizada exitosamente', review: updatedReview });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateRating(req, res) {
        try {
            const { id } = req.params;
            const { rating } = req.body;
            
            if (!rating) {
                return res.status(400).json({ error: 'Calificación requerida' });
            }

            if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
                return res.status(400).json({ error: 'La calificación debe ser un número entero entre 1 y 5' });
            }

            const review = await Review.findById(id);
            if (!review) {
                return res.status(404).json({ error: 'Reseña no encontrada' });
            }

            const success = await Review.updateRating(id, rating);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando calificación' });
            }

            const updatedReview = await Review.findById(id);
            res.json({ message: 'Calificación actualizada exitosamente', review: updatedReview });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateComment(req, res) {
        try {
            const { id } = req.params;
            const { comment } = req.body;
            
            const review = await Review.findById(id);
            if (!review) {
                return res.status(404).json({ error: 'Reseña no encontrada' });
            }

            const success = await Review.updateComment(id, comment);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando comentario' });
            }

            const updatedReview = await Review.findById(id);
            res.json({ message: 'Comentario actualizado exitosamente', review: updatedReview });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteReview(req, res) {
        try {
            const { id } = req.params;
            
            const review = await Review.findById(id);
            if (!review) {
                return res.status(404).json({ error: 'Reseña no encontrada' });
            }

            const success = await Review.delete(id);
            if (!success) {
                return res.status(400).json({ error: 'Error eliminando reseña' });
            }

            res.json({ message: 'Reseña eliminada exitosamente' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorStats(req, res) {
        try {
            const { doctor_id } = req.params;
            
            const doctor = await Doctor.findById(doctor_id);
            if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            
            const stats = await Review.getDoctorStats(doctor_id);
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRatingDistribution(req, res) {
        try {
            const { doctor_id } = req.query;
            
            if (doctor_id) {
                const doctor = await Doctor.findById(doctor_id);
                if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            }
            
            const distribution = await Review.getRatingDistribution(doctor_id);
            res.json(distribution);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async searchReviews(req, res) {
        try {
            const { q, limit } = req.query;
            
            if (!q) {
                return res.status(400).json({ error: 'Término de búsqueda requerido' });
            }
            
            // Asegurar que limit sea un número válido
            const limitValue = limit ? Math.max(1, Math.min(100, parseInt(limit))) : 50;
            const reviews = await Review.searchReviews(q, limitValue);
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getTopRatedDoctors(req, res) {
        try {
            const { limit } = req.query;
            // Asegurar que limit sea un número válido
            const limitValue = limit ? Math.max(1, Math.min(50, parseInt(limit))) : 10;
            const doctors = await Review.getTopRatedDoctors(limitValue);
            res.json(doctors);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = ReviewController;
