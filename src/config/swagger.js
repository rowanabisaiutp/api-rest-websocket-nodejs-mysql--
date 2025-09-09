/**
 * Configuración de Swagger/OpenAPI para la aplicación
 * Proporciona documentación interactiva de la API
 */

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

// Configuración de Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'API de Citas Médicas',
      version: '1.0.0',
      description: `
        API completa para gestión de citas médicas, doctores, pacientes y sistema de salud.
        
        ## Características principales:
        - 🔐 Autenticación JWT con refresh tokens
        - 👥 Gestión de usuarios (pacientes, doctores, administradores)
        - 📅 Sistema de citas médicas
        - 🏥 Gestión de hospitales y clínicas
        - 💊 Historial médico y prescripciones
        - 💰 Sistema de pagos
        - ⭐ Reseñas y calificaciones
        - 🔔 Notificaciones en tiempo real
        
        ## 🔐 Autenticación:
        
        ### Para usar la API desde Swagger UI:
        1. **Obtener token**: Usa el endpoint \`POST /api/auth/test-login\` con:
           - \`identifier\`: tu email o username
           - \`password\`: tu contraseña
        2. **Autorizar**: Haz clic en el botón "Authorize" (🔒) en la parte superior
        3. **Pegar token**: Pega el \`accessToken\` que recibiste (sin "Bearer ")
        4. **Probar endpoints**: Ahora puedes usar todos los endpoints protegidos
        
        ### Para usar desde Postman/otras herramientas:
        - Header: \`Authorization: Bearer <token>\`
        
        ## 👥 Roles de usuario:
        - \`patient\`: Pacientes que pueden agendar citas
        - \`doctor\`: Doctores que atienden pacientes  
        - \`admin\`: Administradores del sistema
        
        ## 🧪 Credenciales de prueba:
        - **Email**: renserrr86@gmail.com
        - **Password**: testuser02
      `,
      contact: {
        name: 'Soporte API Citas Médicas',
        email: 'soporte@citasmedicas.com',
        url: 'https://api.citasmedicas.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Servidor de desarrollo local'
      },
      {
        url: 'https://your-api-name.vercel.app',
        description: 'Servidor de producción (Vercel)'
      },
      {
        url: 'https://api.citasmedicas.com',
        description: 'Servidor de producción (Dominio personalizado)'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtenido del endpoint de login'
        }
      },
      schemas: {
        // Esquemas de Usuario
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del usuario'
            },
            username: {
              type: 'string',
              description: 'Nombre de usuario único'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email del usuario'
            },
            role: {
              type: 'string',
              enum: ['patient', 'doctor', 'admin'],
              description: 'Rol del usuario en el sistema'
            },
            is_active: {
              type: 'boolean',
              description: 'Estado activo del usuario'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            }
          },
          required: ['username', 'email', 'role']
        },

        // Esquemas de Autenticación
        LoginRequest: {
          type: 'object',
          properties: {
            identifier: {
              type: 'string',
              description: 'Email o nombre de usuario'
            },
            password: {
              type: 'string',
              description: 'Contraseña del usuario'
            }
          },
          required: ['identifier', 'password']
        },

        LoginResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            message: {
              type: 'string'
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/User'
                },
                access_token: {
                  type: 'string',
                  description: 'Token JWT para autenticación'
                },
                refresh_token: {
                  type: 'string',
                  description: 'Token para renovar el access token'
                },
                expires_in: {
                  type: 'integer',
                  description: 'Tiempo de expiración en segundos'
                }
              }
            }
          }
        },

        // Esquemas de Doctor
        Doctor: {
          type: 'object',
          properties: {
            id: {
              type: 'integer'
            },
            user_id: {
              type: 'integer'
            },
            first_name: {
              type: 'string'
            },
            last_name: {
              type: 'string'
            },
            license_number: {
              type: 'string'
            },
            specialty_id: {
              type: 'integer'
            },
            experience_years: {
              type: 'integer'
            },
            consultation_fee: {
              type: 'number',
              format: 'float'
            },
            is_available: {
              type: 'boolean'
            },
            is_verified: {
              type: 'boolean'
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'suspended']
            },
            created_at: {
              type: 'string',
              format: 'date-time'
            }
          }
        },

        // Esquemas de Departamento
        Department: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'Cardiología'
            },
            description: {
              type: 'string',
              example: 'Departamento especializado en el tratamiento de enfermedades del corazón'
            },
            hospital_id: {
              type: 'integer',
              example: 1
            },
            hospital_name: {
              type: 'string',
              example: 'Hospital General'
            },
            is_active: {
              type: 'boolean',
              example: true
            },
            total_doctors: {
              type: 'integer',
              example: 15
            },
            active_doctors: {
              type: 'integer',
              example: 12
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-15T10:30:00Z'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-15T10:30:00Z'
            }
          }
        },

        // Esquemas de Clínica
        Clinic: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Clínica San José' },
            address: { type: 'string', example: 'Calle Mayor 123' },
            city: { type: 'string', example: 'Madrid' },
            state: { type: 'string', example: 'Madrid' },
            country: { type: 'string', example: 'España' },
            postal_code: { type: 'string', example: '28001' },
            phone: { type: 'string', example: '+34 91 123 4567' },
            email: { type: 'string', format: 'email', example: 'info@clinicasanjose.com' },
            website: { type: 'string', format: 'uri', example: 'https://www.clinicasanjose.com' },
            description: { type: 'string', example: 'Clínica especializada en medicina general y especialidades' },
            is_active: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z' },
            updated_at: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z' }
          },
          required: ['name']
        },

        // Esquema para crear clínica
        CreateClinic: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Clínica San José', description: 'Nombre de la clínica (requerido)' },
            address: { type: 'string', example: 'Calle Mayor 123', description: 'Dirección de la clínica' },
            city: { type: 'string', example: 'Madrid', description: 'Ciudad' },
            state: { type: 'string', example: 'Madrid', description: 'Estado/Provincia' },
            country: { type: 'string', example: 'España', description: 'País' },
            postal_code: { type: 'string', example: '28001', description: 'Código postal' },
            phone: { type: 'string', example: '+34 91 123 4567', description: 'Teléfono' },
            email: { type: 'string', format: 'email', example: 'info@clinicasanjose.com', description: 'Email' },
            website: { type: 'string', format: 'uri', example: 'https://www.clinicasanjose.com', description: 'Sitio web' },
            description: { type: 'string', example: 'Clínica especializada en medicina general', description: 'Descripción' },
            is_active: { type: 'boolean', example: true, description: 'Estado activo (por defecto: true)' }
          },
          required: ['name']
        },

        // Esquema para actualizar clínica
        UpdateClinic: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Clínica San José Actualizada', description: 'Nombre de la clínica' },
            address: { type: 'string', example: 'Calle Mayor 456', description: 'Dirección' },
            city: { type: 'string', example: 'Barcelona', description: 'Ciudad' },
            state: { type: 'string', example: 'Cataluña', description: 'Estado/Provincia' },
            country: { type: 'string', example: 'España', description: 'País' },
            postal_code: { type: 'string', example: '08001', description: 'Código postal' },
            phone: { type: 'string', example: '+34 93 987 6543', description: 'Teléfono' },
            email: { type: 'string', format: 'email', example: 'nuevo@clinicasanjose.com', description: 'Email' },
            website: { type: 'string', format: 'uri', example: 'https://www.nuevoclincasanjose.com', description: 'Sitio web' },
            description: { type: 'string', example: 'Nueva descripción de la clínica', description: 'Descripción' },
            is_active: { type: 'boolean', example: true, description: 'Estado activo' }
          }
        },

        // Esquemas de Relación Clínica-Doctor
        ClinicDoctor: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1, description: 'ID único de la relación' },
            clinic_id: { type: 'integer', example: 1, description: 'ID de la clínica' },
            doctor_id: { type: 'integer', example: 5, description: 'ID del doctor' },
            clinic_name: { type: 'string', example: 'Clínica San José', description: 'Nombre de la clínica' },
            doctor_name: { type: 'string', example: 'Dr. Juan Pérez', description: 'Nombre del doctor' },
            doctor_email: { type: 'string', format: 'email', example: 'juan.perez@email.com', description: 'Email del doctor' },
            start_date: { type: 'string', format: 'date', example: '2024-01-01', description: 'Fecha de inicio de la relación' },
            end_date: { type: 'string', format: 'date', example: '2024-12-31', description: 'Fecha de fin de la relación' },
            schedule_info: { type: 'string', example: 'Lunes a Viernes 9:00-17:00', description: 'Información del horario' },
            specialty_in_clinic: { type: 'string', example: 'Cardiología', description: 'Especialidad en esta clínica' },
            consultation_fee: { type: 'number', format: 'decimal', example: 150.00, description: 'Tarifa de consulta' },
            notes: { type: 'string', example: 'Doctor especialista en cardiología intervencionista', description: 'Notas adicionales' },
            is_active: { type: 'boolean', example: true, description: 'Estado activo de la relación' },
            created_at: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z', description: 'Fecha de creación' },
            updated_at: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z', description: 'Fecha de última actualización' }
          },
          required: ['clinic_id', 'doctor_id']
        },

        // Esquema para crear relación clínica-doctor
        CreateClinicDoctor: {
          type: 'object',
          properties: {
            clinic_id: { type: 'integer', example: 1, description: 'ID de la clínica (requerido)' },
            doctor_id: { type: 'integer', example: 5, description: 'ID del doctor (requerido)' },
            start_date: { type: 'string', format: 'date', example: '2024-01-01', description: 'Fecha de inicio' },
            end_date: { type: 'string', format: 'date', example: '2024-12-31', description: 'Fecha de fin' },
            schedule_info: { type: 'string', example: 'Lunes a Viernes 9:00-17:00', description: 'Información del horario' },
            specialty_in_clinic: { type: 'string', example: 'Cardiología', description: 'Especialidad en esta clínica' },
            consultation_fee: { type: 'number', format: 'decimal', example: 150.00, description: 'Tarifa de consulta' },
            notes: { type: 'string', example: 'Doctor especialista en cardiología intervencionista', description: 'Notas adicionales' },
            is_active: { type: 'boolean', example: true, description: 'Estado activo (por defecto: true)' }
          },
          required: ['clinic_id', 'doctor_id']
        },

        // Esquema para actualizar relación clínica-doctor
        UpdateClinicDoctor: {
          type: 'object',
          properties: {
            start_date: { type: 'string', format: 'date', example: '2024-02-01', description: 'Fecha de inicio' },
            end_date: { type: 'string', format: 'date', example: '2024-11-30', description: 'Fecha de fin' },
            schedule_info: { type: 'string', example: 'Lunes a Jueves 8:00-16:00', description: 'Información del horario' },
            specialty_in_clinic: { type: 'string', example: 'Cardiología Pediátrica', description: 'Especialidad en esta clínica' },
            consultation_fee: { type: 'number', format: 'decimal', example: 175.00, description: 'Tarifa de consulta' },
            notes: { type: 'string', example: 'Actualización de horarios y especialización', description: 'Notas adicionales' },
            is_active: { type: 'boolean', example: true, description: 'Estado activo' }
          }
        },

        // Esquemas de Especialidad
        Specialty: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la especialidad'
            },
            name: {
              type: 'string',
              description: 'Nombre de la especialidad médica'
            },
            description: {
              type: 'string',
              description: 'Descripción detallada de la especialidad'
            },
            is_active: {
              type: 'boolean',
              description: 'Estado activo de la especialidad'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización'
            },
            deleted_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de eliminación (soft delete)'
            }
          },
          required: ['name', 'description']
        },

        // Esquemas de Horario
        Schedule: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del horario'
            },
            doctor_id: {
              type: 'integer',
              description: 'ID del doctor al que pertenece el horario'
            },
            day_of_week: {
              type: 'string',
              enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
              description: 'Día de la semana'
            },
            start_time: {
              type: 'string',
              format: 'time',
              description: 'Hora de inicio (formato HH:MM)'
            },
            end_time: {
              type: 'string',
              format: 'time',
              description: 'Hora de fin (formato HH:MM)'
            },
            is_available: {
              type: 'boolean',
              description: 'Si el horario está disponible'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            }
          },
          required: ['doctor_id', 'day_of_week', 'start_time', 'end_time']
        },

        // Esquemas de Reseña
        Review: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la reseña'
            },
            patient_id: {
              type: 'integer',
              description: 'ID del paciente que creó la reseña'
            },
            doctor_id: {
              type: 'integer',
              description: 'ID del doctor evaluado'
            },
            appointment_id: {
              type: 'integer',
              nullable: true,
              description: 'ID de la cita asociada (opcional)'
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'Calificación de 1 a 5 estrellas'
            },
            comment: {
              type: 'string',
              nullable: true,
              maxLength: 1000,
              description: 'Comentario de la reseña (opcional)'
            },
            is_anonymous: {
              type: 'boolean',
              description: 'Si la reseña es anónima'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            }
          },
          required: ['patient_id', 'doctor_id', 'rating']
        },

        // Esquemas de Pago
        Payment: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del pago'
            },
            appointment_id: {
              type: 'integer',
              description: 'ID de la cita médica'
            },
            patient_id: {
              type: 'integer',
              description: 'ID del paciente'
            },
            doctor_id: {
              type: 'integer',
              description: 'ID del doctor'
            },
            amount: {
              type: 'number',
              format: 'float',
              minimum: 0,
              description: 'Monto del pago'
            },
            payment_method: {
              type: 'string',
              enum: ['credit_card', 'debit_card', 'cash', 'bank_transfer', 'digital_wallet'],
              description: 'Método de pago utilizado'
            },
            status: {
              type: 'string',
              enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'],
              description: 'Estado del pago'
            },
            transaction_id: {
              type: 'string',
              nullable: true,
              description: 'ID de transacción del procesador de pagos (opcional)'
            },
            payment_date: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Fecha y hora del pago (opcional)'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            }
          },
          required: ['appointment_id', 'patient_id', 'doctor_id', 'amount', 'payment_method']
        },

        // Esquemas de Paciente
        Patient: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del paciente'
            },
            user_id: {
              type: 'integer',
              description: 'ID del usuario asociado'
            },
            first_name: {
              type: 'string',
              description: 'Nombre del paciente'
            },
            last_name: {
              type: 'string',
              description: 'Apellido del paciente'
            },
            date_of_birth: {
              type: 'string',
              format: 'date',
              description: 'Fecha de nacimiento (YYYY-MM-DD)'
            },
            gender: {
              type: 'string',
              enum: ['male', 'female', 'other'],
              description: 'Género del paciente'
            },
            phone: {
              type: 'string',
              description: 'Número de teléfono'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email del paciente'
            },
            address: {
              type: 'string',
              description: 'Dirección del paciente'
            },
            emergency_contact: {
              type: 'string',
              description: 'Contacto de emergencia'
            },
            emergency_phone: {
              type: 'string',
              description: 'Teléfono de emergencia'
            },
            medical_history: {
              type: 'string',
              description: 'Historial médico del paciente'
            },
            allergies: {
              type: 'string',
              description: 'Alergias conocidas'
            },
            current_medications: {
              type: 'string',
              description: 'Medicamentos actuales'
            },
            insurance_provider: {
              type: 'string',
              description: 'Proveedor de seguro médico'
            },
            insurance_number: {
              type: 'string',
              description: 'Número de seguro médico'
            },
            is_active: {
              type: 'boolean',
              description: 'Estado activo del paciente'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            }
          },
          required: ['user_id', 'first_name', 'last_name']
        },

                 // Esquemas de Cita
         Appointment: {
           type: 'object',
           properties: {
             id: {
               type: 'integer'
             },
             patient_id: {
               type: 'integer'
             },
             doctor_id: {
               type: 'integer'
             },
             appointment_date: {
               type: 'string',
               format: 'date'
             },
             appointment_time: {
               type: 'string',
               format: 'time'
             },
             duration: {
               type: 'integer',
               description: 'Duración en minutos'
             },
             status: {
               type: 'string',
               enum: ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']
             },
             notes: {
               type: 'string'
             },
             symptoms: {
               type: 'string'
             },
             diagnosis: {
               type: 'string'
             },
             treatment: {
               type: 'string'
             },
             prescription: {
               type: 'string'
             },
             created_at: {
               type: 'string',
               format: 'date-time'
             }
           }
         },

                   // Esquemas de Historial Médico
          MedicalRecord: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                description: 'ID único del historial médico'
              },
              patient_id: {
                type: 'integer',
                description: 'ID del paciente'
              },
              doctor_id: {
                type: 'integer',
                description: 'ID del doctor'
              },
              appointment_id: {
                type: 'integer',
                nullable: true,
                description: 'ID de la cita asociada (opcional)'
              },
              diagnosis: {
                type: 'string',
                nullable: true,
                description: 'Diagnóstico médico'
              },
              treatment: {
                type: 'string',
                nullable: true,
                description: 'Tratamiento prescrito'
              },
              prescription: {
                type: 'string',
                nullable: true,
                description: 'Prescripción de medicamentos'
              },
              notes: {
                type: 'string',
                nullable: true,
                description: 'Notas adicionales del doctor'
              },
              follow_up_date: {
                type: 'string',
                format: 'date',
                nullable: true,
                description: 'Fecha de seguimiento (YYYY-MM-DD)'
              },
              created_at: {
                type: 'string',
                format: 'date-time',
                description: 'Fecha de creación'
              }
            },
            required: ['patient_id', 'doctor_id']
          },

                     // Esquemas de Hospital
           Hospital: {
             type: 'object',
             properties: {
               id: {
                 type: 'integer',
                 description: 'ID único del hospital'
               },
               name: {
                 type: 'string',
                 maxLength: 200,
                 description: 'Nombre del hospital'
               },
               address: {
                 type: 'string',
                 description: 'Dirección completa del hospital'
               },
               city: {
                 type: 'string',
                 maxLength: 100,
                 nullable: true,
                 description: 'Ciudad donde se ubica el hospital'
               },
               state: {
                 type: 'string',
                 maxLength: 100,
                 nullable: true,
                 description: 'Estado o provincia'
               },
               country: {
                 type: 'string',
                 maxLength: 100,
                 nullable: true,
                 description: 'País'
               },
               postal_code: {
                 type: 'string',
                 maxLength: 20,
                 nullable: true,
                 description: 'Código postal'
               },
               phone: {
                 type: 'string',
                 maxLength: 20,
                 nullable: true,
                 description: 'Número de teléfono'
               },
               email: {
                 type: 'string',
                 format: 'email',
                 maxLength: 100,
                 nullable: true,
                 description: 'Dirección de correo electrónico'
               },
               website: {
                 type: 'string',
                 maxLength: 200,
                 nullable: true,
                 description: 'Sitio web del hospital'
               },
               description: {
                 type: 'string',
                 nullable: true,
                 description: 'Descripción del hospital'
               },
               is_active: {
                 type: 'boolean',
                 description: 'Estado activo del hospital'
               },
               created_at: {
                 type: 'string',
                 format: 'date-time',
                 description: 'Fecha de creación'
               },
               updated_at: {
                 type: 'string',
                 format: 'date-time',
                 description: 'Fecha de última actualización'
               }
             },
             required: ['name', 'address']
           },

           // Esquemas de Relación Hospital-Doctor
           HospitalDoctor: {
             type: 'object',
             properties: {
               id: {
                 type: 'integer',
                 description: 'ID único de la relación hospital-doctor'
               },
               hospital_id: {
                 type: 'integer',
                 description: 'ID del hospital'
               },
               doctor_id: {
                 type: 'integer',
                 description: 'ID del doctor'
               },
               is_active: {
                 type: 'boolean',
                 description: 'Estado activo de la relación'
               },
               start_date: {
                 type: 'string',
                 format: 'date',
                 nullable: true,
                 description: 'Fecha de inicio de la relación laboral (YYYY-MM-DD)'
               },
               end_date: {
                 type: 'string',
                 format: 'date',
                 nullable: true,
                 description: 'Fecha de fin de la relación laboral (YYYY-MM-DD)'
               },
               schedule_info: {
                 type: 'string',
                 nullable: true,
                 description: 'Información del horario de trabajo'
               },
               specialty_in_hospital: {
                 type: 'string',
                 nullable: true,
                 description: 'Especialidad del doctor en este hospital'
               },
               consultation_fee: {
                 type: 'number',
                 format: 'float',
                 nullable: true,
                 description: 'Tarifa de consulta en este hospital'
               },
               department: {
                 type: 'string',
                 nullable: true,
                 description: 'Departamento donde trabaja el doctor'
               },
               position: {
                 type: 'string',
                 nullable: true,
                 description: 'Posición o cargo del doctor'
               },
               notes: {
                 type: 'string',
                 nullable: true,
                 description: 'Notas adicionales sobre la relación'
               },
               created_at: {
                 type: 'string',
                 format: 'date-time',
                 description: 'Fecha de creación'
               },
               updated_at: {
                 type: 'string',
                 format: 'date-time',
                 description: 'Fecha de última actualización'
               },
               // Campos adicionales de las consultas JOIN
               hospital_name: {
                 type: 'string',
                 description: 'Nombre del hospital (solo en consultas JOIN)'
               },
               doctor_name: {
                 type: 'string',
                 description: 'Nombre del doctor (solo en consultas JOIN)'
               },
               doctor_email: {
                 type: 'string',
                 format: 'email',
                 description: 'Email del doctor (solo en consultas JOIN)'
               },
               doctor_phone: {
                 type: 'string',
                 description: 'Teléfono del doctor (solo en consultas JOIN)'
               },
               doctor_specialty: {
                 type: 'string',
                 description: 'Especialidad del doctor (solo en consultas JOIN)'
               },
               hospital_address: {
                 type: 'string',
                 description: 'Dirección del hospital (solo en consultas JOIN)'
               },
               hospital_city: {
                 type: 'string',
                 description: 'Ciudad del hospital (solo en consultas JOIN)'
               },
               hospital_phone: {
                 type: 'string',
                 description: 'Teléfono del hospital (solo en consultas JOIN)'
               }
             },
             required: ['hospital_id', 'doctor_id']
           },

        // Esquemas de Error
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Mensaje de error descriptivo'
            },
            error: {
              type: 'string',
              description: 'Código de error específico'
            },
            details: {
              type: 'object',
              description: 'Detalles adicionales del error'
            }
          }
        },

        // Esquemas de Respuesta Genérica
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              description: 'Mensaje de éxito'
            },
            data: {
              type: 'object',
              description: 'Datos de la respuesta'
            }
          }
        }
      },
      parameters: {
        // Parámetros comunes
        userId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID del usuario',
          example: 1
        },

        doctorId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID del doctor',
          example: 1
        },

        patientId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID del paciente',
          example: 1
        },

        appointmentId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID de la cita',
          example: 1
        },

        // Parámetros de consulta
        page: {
          name: 'page',
          in: 'query',
          schema: {
            type: 'integer',
            default: 1
          },
          description: 'Número de página',
          example: 1
        },

        limit: {
          name: 'limit',
          in: 'query',
          schema: {
            type: 'integer',
            default: 10
          },
          description: 'Número de elementos por página',
          example: 10
        },

        search: {
          name: 'search',
          in: 'query',
          schema: {
            type: 'string'
          },
          description: 'Término de búsqueda',
          example: 'cardio'
        }
      },
      responses: {
        // Respuestas comunes
        UnauthorizedError: {
          description: 'No autorizado - Token inválido o expirado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Token inválido o expirado',
                error: 'UNAUTHORIZED'
              }
            }
          }
        },

        ForbiddenError: {
          description: 'Prohibido - No tiene permisos para acceder',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'No tiene permisos para acceder a este recurso',
                error: 'FORBIDDEN'
              }
            }
          }
        },

        NotFoundError: {
          description: 'No encontrado - El recurso solicitado no existe',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Recurso no encontrado',
                error: 'NOT_FOUND'
              }
            }
          }
        },

        BadRequestError: {
          description: 'Solicitud incorrecta - Datos inválidos o malformados',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Datos de entrada inválidos',
                error: 'BAD_REQUEST'
              }
            }
          }
        },

        ValidationError: {
           description: 'Error de validación - Datos inválidos',
           content: {
             'application/json': {
               schema: {
                 $ref: '#/components/schemas/Error'
               },
               example: {
                 success: false,
                 message: 'Datos de entrada inválidos',
                 error: 'VALIDATION_ERROR',
                 details: {
                   field: 'email',
                   message: 'Email inválido'
                 }
               }
             }
           }
         },

         InternalServerError: {
           description: 'Error interno del servidor',
           content: {
             'application/json': {
               schema: {
                 $ref: '#/components/schemas/Error'
               },
               example: {
                 success: false,
                 message: 'Error interno del servidor',
                 error: 'INTERNAL_SERVER_ERROR'
               }
             }
           }
         }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: [
    // Rutas de la API
    path.join(__dirname, '../routes/*.js'),
    // Controladores (para JSDoc)
    path.join(__dirname, '../controllers/*.js'),
    // Middleware (para JSDoc)
    path.join(__dirname, '../middleware/*.js')
  ]
};

// Generar especificación de Swagger
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Configuración de Swagger UI
const swaggerUiOptions = {
  explorer: true,
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #2c3e50; font-size: 36px; }
    .swagger-ui .info .description { font-size: 16px; line-height: 1.6; }
    .swagger-ui .scheme-container { background: #f8f9fa; padding: 20px; border-radius: 8px; }
    .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #61affe; }
    .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #49cc90; }
    .swagger-ui .opblock.opblock-put .opblock-summary-method { background: #fca130; }
    .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #f93e3e; }
    .swagger-ui .opblock.opblock-patch .opblock-summary-method { background: #50e3c2; }
  `,
  customSiteTitle: 'API de Citas Médicas - Documentación',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    docExpansion: 'list',
    filter: true,
    showRequestHeaders: true,
    tryItOutEnabled: true,
    persistAuthorization: true, // Persistir autorización entre recargas
    displayRequestDuration: true,
    requestInterceptor: (request) => {
      // Interceptor para agregar headers por defecto
      if (!request.headers) {
        request.headers = {};
      }
      request.headers['Content-Type'] = 'application/json';
      
      // Log para debugging
      console.log('🔍 Swagger Request:', {
        url: request.url,
        method: request.method,
        headers: request.headers
      });
      
      return request;
    },
    responseInterceptor: (response) => {
      // Log para debugging
      console.log('📡 Swagger Response:', {
        status: response.status,
        statusText: response.statusText,
        url: response.url
      });
      
      return response;
    }
  }
};

module.exports = {
  swaggerSpec,
  swaggerUi,
  swaggerUiOptions
};
