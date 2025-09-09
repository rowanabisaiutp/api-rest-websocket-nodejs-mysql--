const Payment = require('../models/Payment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

class PaymentController {
    static async createPayment(req, res) {
        try {
            const { appointment_id, patient_id, doctor_id, amount, payment_method, status = 'pending', transaction_id, payment_date } = req.body;
            
            if (!appointment_id || !patient_id || !doctor_id || !amount || !payment_method) {
                return res.status(400).json({ error: 'Campos requeridos: appointment_id, patient_id, doctor_id, amount, payment_method' });
            }

            // Verificar que las entidades relacionadas existan
            const appointment = await Appointment.findById(appointment_id);
            const doctor = await Doctor.findById(doctor_id);
            const patient = await Patient.findById(patient_id);
            
            if (!appointment) return res.status(404).json({ error: 'Cita no encontrada' });
            if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });

            // Validar método de pago
            const validMethods = ['cash', 'credit_card', 'debit_card', 'insurance', 'online'];
            if (!validMethods.includes(payment_method)) {
                return res.status(400).json({ error: 'Método de pago inválido' });
            }

            // Validar estado
            const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
            if (status && !validStatuses.includes(status)) {
                return res.status(400).json({ error: 'Estado de pago inválido' });
            }

            // Validar monto
            if (amount <= 0) {
                return res.status(400).json({ error: 'El monto debe ser mayor a 0' });
            }

            const paymentId = await Payment.create({ appointment_id, patient_id, doctor_id, amount, payment_method, status, transaction_id, payment_date });
            const payment = await Payment.findById(paymentId);
            
            res.status(201).json({ message: 'Pago creado exitosamente', payment });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPayment(req, res) {
        try {
            const { id } = req.params;
            const payment = await Payment.findById(id);
            
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }
            
            res.json(payment);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentsByAppointment(req, res) {
        try {
            const { appointment_id } = req.params;
            const payments = await Payment.findByAppointment(appointment_id);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPatientPayments(req, res) {
        try {
            const { patient_id } = req.params;
            const payments = await Payment.findByPatient(patient_id);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorPayments(req, res) {
        try {
            const { doctor_id } = req.params;
            const payments = await Payment.findByDoctor(doctor_id);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentsByStatus(req, res) {
        try {
            const { status } = req.params;
            const payments = await Payment.findByStatus(status);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentsByMethod(req, res) {
        try {
            const { payment_method } = req.params;
            const payments = await Payment.findByPaymentMethod(payment_method);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentByTransaction(req, res) {
        try {
            const { transaction_id } = req.params;
            const payment = await Payment.findByTransactionId(transaction_id);
            
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }
            
            res.json(payment);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentsByDateRange(req, res) {
        try {
            const { start_date, end_date } = req.params;
            const payments = await Payment.findByDateRange(start_date, end_date);
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPendingPayments(req, res) {
        try {
            const { limit = 50 } = req.query;
            const payments = await Payment.findPendingPayments(parseInt(limit));
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getCompletedPayments(req, res) {
        try {
            const { limit = 50 } = req.query;
            const payments = await Payment.findCompletedPayments(parseInt(limit));
            res.json(payments);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updatePayment(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const payment = await Payment.findById(id);
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }

            // Validar método de pago si se está actualizando
            if (updateData.payment_method) {
                const validMethods = ['cash', 'credit_card', 'debit_card', 'insurance', 'online'];
                if (!validMethods.includes(updateData.payment_method)) {
                    return res.status(400).json({ error: 'Método de pago inválido' });
                }
            }

            // Validar estado si se está actualizando
            if (updateData.status) {
                const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
                if (!validStatuses.includes(updateData.status)) {
                    return res.status(400).json({ error: 'Estado de pago inválido' });
                }
            }

            // Validar monto si se está actualizando
            if (updateData.amount && updateData.amount <= 0) {
                return res.status(400).json({ error: 'El monto debe ser mayor a 0' });
            }

            const success = await Payment.update(id, updateData);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando pago' });
            }

            const updatedPayment = await Payment.findById(id);
            res.json({ message: 'Pago actualizado exitosamente', payment: updatedPayment });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updatePaymentStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            if (!status) {
                return res.status(400).json({ error: 'Estado requerido' });
            }

            const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({ error: 'Estado de pago inválido' });
            }

            const payment = await Payment.findById(id);
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }

            const success = await Payment.updateStatus(id, status);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando estado' });
            }

            const updatedPayment = await Payment.findById(id);
            res.json({ message: 'Estado del pago actualizado', payment: updatedPayment });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updatePaymentDate(req, res) {
        try {
            const { id } = req.params;
            const { payment_date } = req.body;
            
            if (!payment_date) {
                return res.status(400).json({ error: 'Fecha de pago requerida' });
            }

            const payment = await Payment.findById(id);
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }

            const success = await Payment.updatePaymentDate(id, payment_date);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando fecha de pago' });
            }

            const updatedPayment = await Payment.findById(id);
            res.json({ message: 'Fecha de pago actualizada', payment: updatedPayment });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deletePayment(req, res) {
        try {
            const { id } = req.params;
            
            const payment = await Payment.findById(id);
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }

            const success = await Payment.delete(id);
            if (!success) {
                return res.status(400).json({ error: 'Error eliminando pago' });
            }

            res.json({ message: 'Pago eliminado exitosamente' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPaymentStats(req, res) {
        try {
            const { doctor_id, patient_id } = req.query;
            const stats = await Payment.getPaymentStats(doctor_id, patient_id);
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getTotalRevenue(req, res) {
        try {
            const { doctor_id, start_date, end_date } = req.query;
            const revenue = await Payment.getTotalRevenue(doctor_id, start_date, end_date);
            res.json({ total_revenue: revenue });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPendingAmount(req, res) {
        try {
            const { doctor_id } = req.query;
            const amount = await Payment.getPendingAmount(doctor_id);
            res.json({ pending_amount: amount });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async refundPayment(req, res) {
        try {
            const { id } = req.params;
            const { refund_reason } = req.body;
            
            const payment = await Payment.findById(id);
            if (!payment) {
                return res.status(404).json({ error: 'Pago no encontrado' });
            }

            if (payment.status !== 'completed') {
                return res.status(400).json({ error: 'Solo se pueden reembolsar pagos completados' });
            }

            const success = await Payment.refundPayment(id, refund_reason);
            if (!success) {
                return res.status(400).json({ error: 'Error procesando reembolso' });
            }

            const updatedPayment = await Payment.findById(id);
            res.json({ message: 'Reembolso procesado exitosamente', payment: updatedPayment });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = PaymentController;
