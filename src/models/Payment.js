const { query } = require('../config/database');

class Payment {
    static async create(paymentData) {
        try {
            const { appointment_id, patient_id, doctor_id, amount, payment_method, status = 'pending', transaction_id, payment_date } = paymentData;
            
            // Convertir undefined a null para campos opcionales
            const cleanTransactionId = transaction_id || null;
            
            // Limpiar y formatear la fecha de pago
            let cleanPaymentDate = null;
            if (payment_date) {
                // Convertir ISO string a formato MySQL compatible
                const date = new Date(payment_date);
                if (!isNaN(date.getTime())) {
                    cleanPaymentDate = date.toISOString().slice(0, 19).replace('T', ' ');
                }
            }
            
            const sql = `INSERT INTO payments (appointment_id, patient_id, doctor_id, amount, payment_method, status, transaction_id, payment_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            const result = await query(sql, [appointment_id, patient_id, doctor_id, amount, payment_method, status, cleanTransactionId, cleanPaymentDate]);
            return result.insertId;
        } catch (error) {
            throw new Error(`Error creando pago: ${error.message}`);
        }
    }

    static async findById(id) {
        try {
            const sql = 'SELECT * FROM payments WHERE id = ?';
            const result = await query(sql, [id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando pago: ${error.message}`);
        }
    }

    static async findByAppointment(appointment_id) {
        try {
            const sql = 'SELECT * FROM payments WHERE appointment_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [appointment_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos de la cita: ${error.message}`);
        }
    }

    static async findByPatient(patient_id) {
        try {
            const sql = 'SELECT * FROM payments WHERE patient_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [patient_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos del paciente: ${error.message}`);
        }
    }

    static async findByDoctor(doctor_id) {
        try {
            const sql = 'SELECT * FROM payments WHERE doctor_id = ? ORDER BY created_at DESC';
            const result = await query(sql, [doctor_id]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos del doctor: ${error.message}`);
        }
    }

    static async findByStatus(status) {
        try {
            const sql = 'SELECT * FROM payments WHERE status = ? ORDER BY created_at DESC';
            const result = await query(sql, [status]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos por estado: ${error.message}`);
        }
    }

    static async findByPaymentMethod(payment_method) {
        try {
            const sql = 'SELECT * FROM payments WHERE payment_method = ? ORDER BY created_at DESC';
            const result = await query(sql, [payment_method]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos por método: ${error.message}`);
        }
    }

    static async findByTransactionId(transaction_id) {
        try {
            const sql = 'SELECT * FROM payments WHERE transaction_id = ?';
            const result = await query(sql, [transaction_id]);
            return result[0] || null;
        } catch (error) {
            throw new Error(`Error buscando pago por ID de transacción: ${error.message}`);
        }
    }

    static async findByDateRange(start_date, end_date) {
        try {
            const sql = 'SELECT * FROM payments WHERE DATE(created_at) BETWEEN ? AND ? ORDER BY created_at DESC';
            const result = await query(sql, [start_date, end_date]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos por rango de fechas: ${error.message}`);
        }
    }

    static async findPendingPayments(limit = 50) {
        try {
            const sql = 'SELECT * FROM payments WHERE status = "pending" ORDER BY created_at ASC LIMIT ?';
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos pendientes: ${error.message}`);
        }
    }

    static async findCompletedPayments(limit = 50) {
        try {
            const sql = 'SELECT * FROM payments WHERE status = "completed" ORDER BY created_at DESC LIMIT ?';
            const result = await query(sql, [limit]);
            return result;
        } catch (error) {
            throw new Error(`Error buscando pagos completados: ${error.message}`);
        }
    }

    static async update(id, updateData) {
        try {
            const { appointment_id, patient_id, doctor_id, amount, payment_method, status, transaction_id, payment_date } = updateData;
            
            // Convertir undefined a null para campos opcionales
            const cleanTransactionId = transaction_id || null;
            
            // Limpiar y formatear la fecha de pago
            let cleanPaymentDate = null;
            if (payment_date) {
                // Convertir ISO string a formato MySQL compatible
                const date = new Date(payment_date);
                if (!isNaN(date.getTime())) {
                    cleanPaymentDate = date.toISOString().slice(0, 19).replace('T', ' ');
                }
            }
            
            const sql = `UPDATE payments SET appointment_id = ?, patient_id = ?, doctor_id = ?, amount = ?, payment_method = ?, status = ?, transaction_id = ?, payment_date = ? WHERE id = ?`;
            const result = await query(sql, [appointment_id, patient_id, doctor_id, amount, payment_method, status, cleanTransactionId, cleanPaymentDate, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando pago: ${error.message}`);
        }
    }

    static async updateStatus(id, status) {
        try {
            const sql = 'UPDATE payments SET status = ? WHERE id = ?';
            const result = await query(sql, [status, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando estado del pago: ${error.message}`);
        }
    }

    static async updatePaymentDate(id, payment_date) {
        try {
            // Limpiar y formatear la fecha de pago
            let cleanPaymentDate = null;
            if (payment_date) {
                // Convertir ISO string a formato MySQL compatible
                const date = new Date(payment_date);
                if (!isNaN(date.getTime())) {
                    cleanPaymentDate = date.toISOString().slice(0, 19).replace('T', ' ');
                }
            }
            
            const sql = 'UPDATE payments SET payment_date = ? WHERE id = ?';
            const result = await query(sql, [cleanPaymentDate, id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error actualizando fecha de pago: ${error.message}`);
        }
    }

    static async delete(id) {
        try {
            const sql = 'DELETE FROM payments WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error eliminando pago: ${error.message}`);
        }
    }

    static async getPaymentStats(doctor_id = null, patient_id = null) {
        try {
            let sql = `
                SELECT 
                    status,
                    payment_method,
                    COUNT(*) as count,
                    SUM(amount) as total_amount,
                    AVG(amount) as avg_amount
                FROM payments
            `;
            let params = [];
            
            if (doctor_id || patient_id) {
                sql += ' WHERE';
                if (doctor_id) {
                    sql += ' doctor_id = ?';
                    params.push(doctor_id);
                }
                if (patient_id) {
                    if (doctor_id) sql += ' AND';
                    sql += ' patient_id = ?';
                    params.push(patient_id);
                }
            }
            
            sql += ' GROUP BY status, payment_method ORDER BY status, payment_method';
            const result = await query(sql, params);
            return result;
        } catch (error) {
            throw new Error(`Error obteniendo estadísticas de pagos: ${error.message}`);
        }
    }

    static async getTotalRevenue(doctor_id = null, start_date = null, end_date = null) {
        try {
            let sql = 'SELECT SUM(amount) as total_revenue FROM payments WHERE status = "completed"';
            let params = [];
            
            if (doctor_id) {
                sql += ' AND doctor_id = ?';
                params.push(doctor_id);
            }
            
            if (start_date && end_date) {
                sql += ' AND DATE(created_at) BETWEEN ? AND ?';
                params.push(start_date, end_date);
            }
            
            const result = await query(sql, params);
            return result[0]?.total_revenue || 0;
        } catch (error) {
            throw new Error(`Error obteniendo ingresos totales: ${error.message}`);
        }
    }

    static async getPendingAmount(doctor_id = null) {
        try {
            let sql = 'SELECT SUM(amount) as pending_amount FROM payments WHERE status = "pending"';
            let params = [];
            
            if (doctor_id) {
                sql += ' AND doctor_id = ?';
                params.push(doctor_id);
            }
            
            const result = await query(sql, params);
            return result[0]?.pending_amount || 0;
        } catch (error) {
            throw new Error(`Error obteniendo monto pendiente: ${error.message}`);
        }
    }

    static async refundPayment(id, refund_reason = null) {
        try {
            const sql = 'UPDATE payments SET status = "refunded" WHERE id = ?';
            const result = await query(sql, [id]);
            return result.affectedRows > 0;
        } catch (error) {
            throw new Error(`Error procesando reembolso: ${error.message}`);
        }
    }
}

module.exports = Payment;
