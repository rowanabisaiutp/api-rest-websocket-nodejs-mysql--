-- Tabla de usuarios del sistema
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('patient', 'doctor', 'admin') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP NULL DEFAULT NULL COMMENT 'Última actividad del usuario en el sistema',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de pacientes
CREATE TABLE patients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    phone VARCHAR(20),
    email VARCHAR(100) NOT NULL,
    address TEXT,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    medical_history TEXT,
    allergies TEXT,
    current_medications TEXT,
    insurance_provider VARCHAR(100),
    insurance_number VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de especialidades médicas
CREATE TABLE specialties (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de doctores
CREATE TABLE doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    phone VARCHAR(20),
    email VARCHAR(100) NOT NULL,
    license_number VARCHAR(50) UNIQUE NOT NULL,
    specialty_id INT,
    experience_years INT,
    education TEXT,
    certifications TEXT,
    bio TEXT,
    consultation_fee DECIMAL(10,2),
    is_available BOOLEAN DEFAULT TRUE,
    working_hours TEXT,
    languages TEXT,
    insurance_accepted TEXT,
    office_address TEXT,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    is_verified BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (specialty_id) REFERENCES specialties(id)
);



-- Tabla de hospitales
CREATE TABLE hospitals (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de clínicas
CREATE TABLE clinics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de departamentos
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    hospital_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE SET NULL,
    UNIQUE KEY unique_department_name_hospital (name, hospital_id)
);

-- Tabla de horarios disponibles
CREATE TABLE schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    doctor_id INT NOT NULL,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Tabla de citas
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    duration INT DEFAULT 30, -- duración en minutos
    status ENUM('scheduled', 'lrmed', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
    notes TEXT,
    symptoms TEXT,
    diagnosis TEXT,
    treatment TEXT,
    prescription TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Tabla de historial médico
CREATE TABLE medical_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_id INT,
    diagnosis TEXT,
    treatment TEXT,
    prescription TEXT,
    notes TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- Tabla de notificaciones
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('appointment', 'reminder', 'system', 'medical') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de pagos
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_id INT NOT NULL,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'credit_card', 'debit_card', 'insurance', 'online') NOT NULL,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Tabla de reseñas
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_id INT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- Tabla de tokens de recuperación de contraseña
CREATE TABLE password_reset_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token_hash VARCHAR(64) NOT NULL COMMENT 'Hash SHA-256 del token de recuperación',
    expires_at TIMESTAMP NOT NULL COMMENT 'Fecha y hora de expiración del token',
    used BOOLEAN DEFAULT FALSE COMMENT 'Indica si el token ya fue utilizado',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de creación del token',
    
    -- Índices para mejor rendimiento
    INDEX idx_user_id (user_id),
    INDEX idx_token_hash (token_hash),
    INDEX idx_expires_at (expires_at),
    INDEX idx_used (used),
    
    -- Clave foránea con eliminación en cascada
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) COMMENT = 'Tabla para almacenar tokens de recuperación de contraseña';

-- Tabla de relación entre clínicas y doctores
CREATE TABLE clinics_doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clinic_id INT NOT NULL,
    doctor_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    schedule_info TEXT,
    specialty_in_clinic VARCHAR(100),
    consultation_fee DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    UNIQUE KEY unique_clinic_doctor (clinic_id, doctor_id)
);

-- Tabla de relación entre hospitales y doctores
CREATE TABLE hospital_doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    hospital_id INT NOT NULL,
    doctor_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    schedule_info TEXT,
    specialty_in_hospital VARCHAR(100),
    consultation_fee DECIMAL(10,2),
    department VARCHAR(100),
    position VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    UNIQUE KEY unique_hospital_doctor (hospital_id, doctor_id)
);

-- Tabla de logs del sistema
CREATE TABLE system_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL COMMENT 'ID del usuario que realizó la acción (NULL para acciones del sistema)',
    action VARCHAR(100) NOT NULL COMMENT 'Acción realizada (CREATE, UPDATE, DELETE, LOGIN, LOGOUT, etc.)',
    entity_type VARCHAR(50) NOT NULL COMMENT 'Tipo de entidad afectada (user, appointment, doctor, patient, etc.)',
    entity_id INT NULL COMMENT 'ID de la entidad afectada (NULL para acciones generales)',
    method VARCHAR(10) NOT NULL COMMENT 'Método HTTP utilizado (GET, POST, PUT, DELETE)',
    endpoint VARCHAR(255) NOT NULL COMMENT 'Endpoint de la API que fue llamado',
    ip_address VARCHAR(45) NOT NULL COMMENT 'Dirección IP del cliente (soporta IPv4 e IPv6)',
    user_agent TEXT COMMENT 'User agent del navegador/aplicación',
    status_code INT NOT NULL COMMENT 'Código de estado HTTP de la respuesta',
    response_time INT COMMENT 'Tiempo de respuesta en milisegundos',
    request_data JSON COMMENT 'Datos de la solicitud (sin información sensible)',
    response_data JSON COMMENT 'Datos de la respuesta (resumidos)',
    error_message TEXT COMMENT 'Mensaje de error si la operación falló',
    level ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') DEFAULT 'INFO' COMMENT 'Nivel de severidad del log',
    session_id VARCHAR(100) COMMENT 'ID de la sesión del usuario',
    device_info VARCHAR(255) COMMENT 'Información del dispositivo',
    location VARCHAR(100) COMMENT 'Ubicación geográfica aproximada',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del evento',
    
    -- Índices para optimizar consultas frecuentes
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_entity_type (entity_type),
    INDEX idx_entity_id (entity_id),
    INDEX idx_endpoint (endpoint),
    INDEX idx_ip_address (ip_address),
    INDEX idx_status_code (status_code),
    INDEX idx_level (level),
    INDEX idx_created_at (created_at),
    INDEX idx_user_action_date (user_id, action, created_at),
    INDEX idx_entity_action_date (entity_type, entity_id, action, created_at),
    INDEX idx_error_logs (level, created_at) USING BTREE,
    
    -- Clave foránea opcional (permite logs sin usuario)
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) COMMENT = 'Tabla para registrar todas las actividades y eventos del sistema';

-- Tabla de logs de autenticación (más específica para eventos de seguridad)
CREATE TABLE auth_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL COMMENT 'ID del usuario (NULL para intentos fallidos)',
    email VARCHAR(100) COMMENT 'Email utilizado en el intento de login',
    username VARCHAR(50) COMMENT 'Username utilizado en el intento de login',
    action ENUM('LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'TOKEN_REFRESH', 'PASSWORD_RESET_REQUEST', 'PASSWORD_RESET_SUCCESS', 'PASSWORD_CHANGE', 'ACCOUNT_LOCKED', 'ACCOUNT_UNLOCKED') NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    device_info VARCHAR(255),
    location VARCHAR(100),
    failure_reason VARCHAR(255) COMMENT 'Razón del fallo en caso de login fallido',
    session_duration INT COMMENT 'Duración de la sesión en segundos (para LOGOUT)',
    two_factor_used BOOLEAN DEFAULT FALSE COMMENT 'Si se utilizó autenticación de dos factores',
    remember_me BOOLEAN DEFAULT FALSE COMMENT 'Si se marcó "recordar sesión"',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices para seguridad y análisis
    INDEX idx_user_id (user_id),
    INDEX idx_email (email),
    INDEX idx_username (username),
    INDEX idx_action (action),
    INDEX idx_ip_address (ip_address),
    INDEX idx_created_at (created_at),
    INDEX idx_failed_attempts (action, ip_address, created_at),
    INDEX idx_user_activity (user_id, action, created_at),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) COMMENT = 'Tabla especializada para logs de autenticación y seguridad';

-- Tabla de logs de errores críticos
CREATE TABLE error_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    error_id VARCHAR(36) UNIQUE NOT NULL COMMENT 'UUID único del error para tracking',
    user_id INT NULL,
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL,
    error_type VARCHAR(100) NOT NULL COMMENT 'Tipo de error (DatabaseError, ValidationError, etc.)',
    error_message TEXT NOT NULL,
    stack_trace TEXT COMMENT 'Stack trace completo del error',
    request_data JSON COMMENT 'Datos de la solicitud que causó el error',
    environment VARCHAR(20) DEFAULT 'production' COMMENT 'Entorno donde ocurrió el error',
    severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    resolved BOOLEAN DEFAULT FALSE COMMENT 'Si el error ha sido resuelto',
    resolved_at TIMESTAMP NULL COMMENT 'Fecha de resolución del error',
    resolved_by INT NULL COMMENT 'Usuario que marcó el error como resuelto',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices para análisis de errores
    INDEX idx_error_id (error_id),
    INDEX idx_user_id (user_id),
    INDEX idx_endpoint (endpoint),
    INDEX idx_error_type (error_type),
    INDEX idx_severity (severity),
    INDEX idx_resolved (resolved),
    INDEX idx_created_at (created_at),
    INDEX idx_unresolved_critical (resolved, severity, created_at),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
) COMMENT = 'Tabla para tracking detallado de errores críticos del sistema';

-- Índices para optimizar consultas
CREATE INDEX idx_clinic_doctors_clinic_id ON clinics_doctors(clinic_id);
CREATE INDEX idx_clinic_doctors_doctor_id ON clinics_doctors(doctor_id);
CREATE INDEX idx_clinic_doctors_active ON clinics_doctors(is_active);
CREATE INDEX idx_clinic_doctors_dates ON clinics_doctors(start_date, end_date);
CREATE INDEX idx_hospital_doctors_hospital_id ON hospital_doctors(hospital_id);
CREATE INDEX idx_hospital_doctors_doctor_id ON hospital_doctors(doctor_id);
CREATE INDEX idx_hospital_doctors_active ON hospital_doctors(is_active);
CREATE INDEX idx_hospital_doctors_dates ON hospital_doctors(start_date, end_date);
CREATE INDEX idx_hospital_doctors_department ON hospital_doctors(department);
CREATE INDEX idx_hospital_doctors_specialty ON hospital_doctors(specialty_in_hospital);
CREATE INDEX idx_departments_hospital_id ON departments(hospital_id);
CREATE INDEX idx_departments_active ON departments(is_active);
CREATE INDEX idx_departments_name ON departments(name);

INSERT INTO specialties (name, description) VALUES
('Medicina General', 'Médico general que atiende problemas de salud básicos y coordina con especialistas'),
('Cardiología', 'Especialidad médica que se encarga del diagnóstico y tratamiento de enfermedades del corazón'),
('Pediatría', 'Especialidad médica dedicada al cuidado de la salud de niños y adolescentes'),
('Ginecología y Obstetricia', 'Especialidad médica que se encarga de la salud reproductiva de la mujer'),
('Dermatología', 'Especialidad médica que se encarga del diagnóstico y tratamiento de enfermedades de la piel'),
('Ortopedia', 'Especialidad médica que se encarga del diagnóstico y tratamiento de lesiones y enfermedades del sistema musculoesquelético'),
('Neurología', 'Especialidad médica que se encarga del diagnóstico y tratamiento de enfermedades del sistema nervioso'),
('Psiquiatría', 'Especialidad médica que se encarga del diagnóstico y tratamiento de trastornos mentales'),
('Oftalmología', 'Especialidad médica que se encarga del diagnóstico y tratamiento de enfermedades de los ojos'),
('Otorrinolaringología', 'Especialidad médica que se encarga del diagnóstico y tratamiento de enfermedades del oído, nariz y garganta');