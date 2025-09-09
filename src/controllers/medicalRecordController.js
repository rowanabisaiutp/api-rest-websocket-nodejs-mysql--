const MedicalRecord = require('../models/MedicalRecord');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

class MedicalRecordController {
    static async createMedicalRecord(req, res) {
        try {
            const { patient_id, doctor_id, appointment_id, diagnosis, treatment, prescription, notes, follow_up_date } = req.body;
            
            if (!patient_id || !doctor_id) {
                return res.status(400).json({ error: 'Campos requeridos: patient_id, doctor_id' });
            }

            // Verificar que el doctor y paciente existan
            const doctor = await Doctor.findById(doctor_id);
            const patient = await Patient.findById(patient_id);
            
            if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });

            // Si se proporciona appointment_id, verificar que exista
            if (appointment_id) {
                const appointment = await Appointment.findById(appointment_id);
                if (!appointment) {
                    return res.status(404).json({ error: 'Cita no encontrada' });
                }
            }

            const recordId = await MedicalRecord.create({ patient_id, doctor_id, appointment_id, diagnosis, treatment, prescription, notes, follow_up_date });
            const record = await MedicalRecord.findById(recordId);
            
            res.status(201).json({ message: 'Historial médico creado exitosamente', record });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getMedicalRecord(req, res) {
        try {
            const { id } = req.params;
            const record = await MedicalRecord.findById(id);
            
            if (!record) {
                return res.status(404).json({ error: 'Historial médico no encontrado' });
            }
            
            res.json(record);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPatientMedicalRecords(req, res) {
        try {
            const { patient_id } = req.params;
            const records = await MedicalRecord.findByPatient(patient_id);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorMedicalRecords(req, res) {
        try {
            const { doctor_id } = req.params;
            const records = await MedicalRecord.findByDoctor(doctor_id);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getMedicalRecordByAppointment(req, res) {
        try {
            const { appointment_id } = req.params;
            const record = await MedicalRecord.findByAppointment(appointment_id);
            
            if (!record) {
                return res.status(404).json({ error: 'Historial médico no encontrado para esta cita' });
            }
            
            res.json(record);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPatientDoctorRecords(req, res) {
        try {
            const { patient_id, doctor_id } = req.params;
            const records = await MedicalRecord.findByPatientAndDoctor(patient_id, doctor_id);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRecordsByFollowUpDate(req, res) {
        try {
            const { follow_up_date } = req.params;
            const records = await MedicalRecord.findByFollowUpDate(follow_up_date);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getUpcomingFollowUps(req, res) {
        try {
            const { limit = 10 } = req.query;
            const records = await MedicalRecord.findUpcomingFollowUps(parseInt(limit));
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRecordsByDiagnosis(req, res) {
        try {
            const { diagnosis } = req.params;
            const records = await MedicalRecord.findByDiagnosis(diagnosis);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getRecordsByTreatment(req, res) {
        try {
            const { treatment } = req.params;
            const records = await MedicalRecord.findByTreatment(treatment);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateMedicalRecord(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const record = await MedicalRecord.findById(id);
            if (!record) {
                return res.status(404).json({ error: 'Historial médico no encontrado' });
            }

            // Verificar que el doctor y paciente existan si se están actualizando
            if (updateData.doctor_id) {
                const doctor = await Doctor.findById(updateData.doctor_id);
                if (!doctor) return res.status(404).json({ error: 'Doctor no encontrado' });
            }

            if (updateData.patient_id) {
                const patient = await Patient.findById(updateData.patient_id);
                if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });
            }

            // Si se está actualizando appointment_id, verificar que exista
            if (updateData.appointment_id) {
                const appointment = await Appointment.findById(updateData.appointment_id);
                if (!appointment) {
                    return res.status(404).json({ error: 'Cita no encontrada' });
                }
            }

            const success = await MedicalRecord.update(id, updateData);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando historial médico' });
            }

            const updatedRecord = await MedicalRecord.findById(id);
            res.json({ message: 'Historial médico actualizado exitosamente', record: updatedRecord });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateFollowUpDate(req, res) {
        try {
            const { id } = req.params;
            const { follow_up_date } = req.body;
            
            if (!follow_up_date) {
                return res.status(400).json({ error: 'Fecha de seguimiento requerida' });
            }

            const record = await MedicalRecord.findById(id);
            if (!record) {
                return res.status(404).json({ error: 'Historial médico no encontrado' });
            }

            const success = await MedicalRecord.updateFollowUpDate(id, follow_up_date);
            if (!success) {
                return res.status(400).json({ error: 'Error actualizando fecha de seguimiento' });
            }

            const updatedRecord = await MedicalRecord.findById(id);
            res.json({ message: 'Fecha de seguimiento actualizada', record: updatedRecord });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async deleteMedicalRecord(req, res) {
        try {
            const { id } = req.params;
            
            const record = await MedicalRecord.findById(id);
            if (!record) {
                return res.status(404).json({ error: 'Historial médico no encontrado' });
            }

            const success = await MedicalRecord.delete(id);
            if (!success) {
                return res.status(400).json({ error: 'Error eliminando historial médico' });
            }

            res.json({ message: 'Historial médico eliminado exitosamente' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getPatientSummary(req, res) {
        try {
            const { patient_id } = req.params;
            const summary = await MedicalRecord.getPatientSummary(patient_id);
            res.json(summary);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getDoctorSummary(req, res) {
        try {
            const { doctor_id } = req.params;
            const summary = await MedicalRecord.getDoctorSummary(doctor_id);
            res.json(summary);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async searchMedicalRecords(req, res) {
        try {
            const { search_term, patient_id } = req.query;
            
            if (!search_term) {
                return res.status(400).json({ error: 'Término de búsqueda requerido' });
            }

            const records = await MedicalRecord.searchRecords(search_term, patient_id);
            res.json(records);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = MedicalRecordController;
