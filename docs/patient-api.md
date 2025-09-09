# 🏥 API de Pacientes - API Citas Médicas

## 📋 **Descripción General**

La API de Pacientes permite gestionar la información médica y personal de los pacientes del sistema. **IMPORTANTE**: El sistema primero crea un usuario en la tabla `users` y luego crea el perfil completo del paciente en la tabla `patients` con TODA la información médica.

## 🔗 **Base URL**

```
http://localhost:3000/api/patients
```

## 🔐 **Autenticación**

### **Endpoints Públicos (Solo Lectura):**
- `GET /` - Listar pacientes
- `GET /search` - Buscar pacientes
- `GET /stats` - Estadísticas
- `GET /:id` - Obtener paciente por ID
- `GET /user/:userId` - Obtener paciente por ID de usuario

### **Endpoints Protegidos (Requieren Admin):**
- `POST /` - Crear usuario + perfil completo de paciente
- `POST /profile` - Crear solo perfil de paciente (para usuario existente)
- `PUT /:id` - Actualizar paciente
- `DELETE /:id` - Soft delete
- `DELETE /:id/permanent` - Eliminación permanente
- `PATCH /:id/activate` - Activar paciente

### **Headers Requeridos:**
```
Authorization: Bearer <token>
Content-Type: application/json
```
  
## 📝 **Endpoints**

### **1. Crear Paciente Completo (Usuario + Perfil)**
```http
POST /api/patients
```

**Datos Requeridos:**
```json
{
  "username": "maria.gonzalez",
  "email": "maria.gonzalez@email.com",
  "password": "password123",
  "patientData": {
    "first_name": "María",
    "last_name": "González"
  }
}
```

**Datos Opcionales en patientData:**
```json
{
  "username": "ana.rodriguez",
  "email": "ana.rodriguez@email.com",
  "password": "password123",
  "patientData": {
    "first_name": "Ana",
    "last_name": "Rodríguez",
    "date_of_birth": "1985-08-22",
    "gender": "female",
    "phone": "+52 55 5555 1234",
    "address": "Calle Reforma 456, Col. Centro, CDMX",
    "emergency_contact": "Luis Rodríguez",
    "emergency_phone": "+52 55 1111 2222",
    "medical_history": "Hipertensión controlada",
    "allergies": "Penicilina",
    "current_medications": "Losartan 50mg diario",
    "insurance_provider": "IMSS",
    "insurance_number": "IMSS-987654321"
  }
}
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Paciente creado exitosamente con usuario y perfil completo",
  "data": {
    "user": {
      "id": 123,
      "username": "maria.gonzalez",
      "email": "maria.gonzalez@email.com",
      "role": "patient"
    },
    "patient": {
      "id": 456,
      "user_id": 123,
      "first_name": "María",
      "last_name": "González",
      "email": "maria.gonzalez@email.com",
      "created_at": "2024-12-21T10:30:00.000Z"
    }
  },
  "timestamp": "2024-12-21T10:30:00.000Z"
}
```

### **2. Crear Solo Perfil de Paciente (Para Usuario Existente)**
```http
POST /api/patients/profile
```

**Datos Requeridos:**
```json
{
  "user_id": 123,
  "first_name": "Carlos",
  "last_name": "López",
  "email": "carlos.lopez@email.com"
}
```

**Datos Opcionales:**
```json
{
  "user_id": 123,
  "first_name": "Carlos",
  "last_name": "López",
  "date_of_birth": "1980-12-10",
  "gender": "male",
  "phone": "+52 55 7777 8888",
  "email": "carlos.lopez@email.com",
  "address": "Calle Juárez 789, Col. Centro, CDMX",
  "emergency_contact": "María López",
  "emergency_phone": "+52 55 3333 4444",
  "medical_history": "Diabetes tipo 2",
  "allergies": "Sulfamidas",
  "current_medications": "Metformina 500mg",
  "insurance_provider": "ISSSTE",
  "insurance_number": "ISSSTE-123456789"
}
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Perfil de paciente creado exitosamente",
  "data": {
    "patient": {
      "id": 789,
      "user_id": 123,
      "first_name": "Carlos",
      "last_name": "López",
      "email": "carlos.lopez@email.com",
      "created_at": "2024-12-21T10:30:00.000Z"
    }
  },
  "timestamp": "2024-12-21T10:30:00.000Z"
}
```

### **3. Obtener Paciente por ID**
```http
GET /api/patients/:id
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Paciente obtenido exitosamente",
  "data": {
    "patient": {
      "id": 456,
      "user_id": 123,
      "first_name": "María",
      "last_name": "González",
      "date_of_birth": "1990-05-15",
      "gender": "female",
      "phone": "+52 55 1234 5678",
      "email": "maria.gonzalez@email.com",
      "address": "Av. Insurgentes Sur 123, Col. Del Valle, CDMX",
      "emergency_contact": "Carlos González",
      "emergency_phone": "+52 55 9876 5432",
      "medical_history": "Sin antecedentes importantes",
      "allergies": "Ninguna conocida",
      "current_medications": "Ninguno",
      "insurance_provider": "Seguro Popular",
      "insurance_number": "SP001234567",
      "created_at": "2024-12-21T10:30:00.000Z",
      "updated_at": "2024-12-21T10:30:00.000Z"
    }
  },
  "timestamp": "2024-12-21T10:30:00.000Z"
}
```

### **4. Obtener Paciente por ID de Usuario**
```http
GET /api/patients/user/:userId
```

**Respuesta:** Similar a obtener por ID, pero busca por `user_id`.

### **5. Listar Todos los Pacientes**
```http
GET /api/patients?page=1&limit=10&search=maria&gender=female&insurance_provider=IMSS
```

**Parámetros de Query:**
- `page` (opcional): Número de página (default: 1)
- `limit` (opcional): Elementos por página (default: 10)
- `search` (opcional): Búsqueda por nombre, apellido o email
- `gender` (opcional): Filtro por género
- `insurance_provider` (opcional): Filtro por proveedor de seguro

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Pacientes obtenidos exitosamente",
  "data": {
    "patients": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  },
  "timestamp": "2024-12-21T10:30:00.000Z"
}
```

### **6. Buscar Pacientes**
```http
GET /api/patients/search?q=maria&gender=female&insurance_provider=IMSS&city=CDMX
```

**Parámetros de Query:**
- `q` (opcional): Término de búsqueda general
- `gender` (opcional): Filtro por género
- `insurance_provider` (opcional): Filtro por proveedor de seguro
- `city` (opcional): Filtro por ciudad (en dirección)

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Búsqueda completada exitosamente",
  "data": {
    "patients": [...],
    "count": 3
  },
  "timestamp": "2024-12-21T10:30:00.000Z"
}
```

### **7. Actualizar Paciente**
```http
PUT /api/patients/:id
```

**Datos de Actualización:**
```json
{
  "phone": "+52 55 9999 8888",
  "address": "Nueva dirección actualizada",
  "medical_history": "Historial médico actualizado"
}
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Paciente actualizado exitosamente",
  "data": {
    "patient": {
      "id": 456,
      "phone": "+52 55 9999 8888",
      "address": "Nueva dirección actualizada",
      "medical_history": "Historial médico actualizado",
      "updated_at": "2024-12-21T11:00:00.000Z"
    }
  },
  "timestamp": "2024-12-21T11:00:00.000Z"
}
```

### **8. Eliminar Paciente (Soft Delete)**
```http
DELETE /api/patients/:id
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Paciente eliminado exitosamente",
  "data": null,
  "timestamp": "2024-12-21T11:00:00.000Z"
}
```

### **9. Eliminar Paciente Permanentemente**
```http
DELETE /api/patients/:id/permanent
```

**Respuesta:** Similar al soft delete.

### **10. Activar Paciente**
```http
PATCH /api/patients/:id/activate
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Paciente activado exitosamente",
  "data": null,
  "timestamp": "2024-12-21T11:00:00.000Z"
}
```

### **11. Obtener Estadísticas**
```http
GET /api/patients/stats
```

**Respuesta Exitosa:**
```json
{
  "success": true,
  "message": "Estadísticas obtenidas exitosamente",
  "data": {
    "stats": {
      "total": 25,
      "byGender": [
        {"gender": "female", "count": 15},
        {"gender": "male", "count": 10}
      ],
      "byInsurance": [
        {"insurance_provider": "IMSS", "count": 12},
        {"insurance_provider": "Seguro Popular", "count": 8},
        {"insurance_provider": "ISSSTE", "count": 5}
      ],
      "byStatus": {
        "active": 23,
        "inactive": 2
      }
    }
  },
  "timestamp": "2024-12-21T11:00:00.000Z"
}
```

## 🔄 **Flujo de Creación de Pacientes**

### **Opción 1: Crear Paciente Completo (Recomendado)**
1. **POST** `/api/patients` con `username`, `email`, `password` y `patientData`
2. El sistema crea automáticamente:
   - Usuario en tabla `users` con rol `patient`
   - Perfil completo en tabla `patients` con TODA la información médica
3. Se envía email de bienvenida
4. Retorna tanto el usuario como el paciente creados

### **Opción 2: Crear Solo Perfil (Para Usuarios Existentes)**
1. **POST** `/api/patients/profile` con `user_id` y datos del paciente
2. El sistema solo crea el perfil en tabla `patients`
3. Se envía email de bienvenida
4. Retorna solo el paciente creado

## 📧 **Email de Bienvenida**

Al crear un paciente (cualquiera de las dos opciones), se envía automáticamente un email de bienvenida que incluye:

- **Saludo personalizado** con el nombre del paciente
- **Información sobre funcionalidades** disponibles
- **Próximos pasos recomendados**
- **Información de contacto** para soporte
- **Botón de llamada a la acción** para iniciar sesión

## 🧪 **Pruebas**

### **Script de Pruebas:**
```bash
# Instalar dependencias
npm install axios

# Ejecutar pruebas
node scripts/test-patients.js
```

### **Ejemplo con Postman:**

1. **Login como Admin:**
   ```http
   POST /api/users/login
   {
     "email": "admin@hospital.com",
     "password": "admin123"
   }
   ```

2. **Crear Paciente Completo:**
   ```http
   POST /api/patients
   Authorization: Bearer <token>
   {
     "username": "maria.gonzalez",
     "email": "maria.gonzalez@email.com",
     "password": "password123",
     "patientData": {
       "first_name": "María",
       "last_name": "González",
       "date_of_birth": "1990-05-15",
       "gender": "female",
       "phone": "+52 55 1234 5678",
       "address": "Av. Insurgentes Sur 123, Col. Del Valle, CDMX",
       "emergency_contact": "Carlos González",
       "emergency_phone": "+52 55 9876 5432",
       "medical_history": "Sin antecedentes importantes",
       "allergies": "Ninguna conocida",
       "current_medications": "Ninguno",
       "insurance_provider": "Seguro Popular",
       "insurance_number": "SP001234567"
     }
   }
   ```

3. **Crear Solo Perfil (Para Usuario Existente):**
   ```http
   POST /api/patients/profile
   Authorization: Bearer <token>
   {
     "user_id": 123,
     "first_name": "Carlos",
     "last_name": "López",
     "email": "carlos.lopez@email.com"
   }
   ```

## ⚠️ **Validaciones**

### **Campos Obligatorios para Paciente Completo:**
- `username`: Nombre de usuario único
- `email`: Email único
- `password`: Contraseña segura
- `patientData.first_name`: Nombre del paciente
- `patientData.last_name`: Apellido del paciente

### **Campos Obligatorios para Solo Perfil:**
- `user_id`: ID del usuario existente
- `first_name`: Nombre del paciente
- `last_name`: Apellido del paciente
- `email`: Email del paciente

### **Validaciones de Género:**
- Valores permitidos: `male`, `female`, `other`

### **Validaciones de Email:**
- Formato válido de email
- Debe ser único en el sistema

## 🚨 **Códigos de Error**

### **400 - Bad Request:**
- Datos faltantes o inválidos
- Validaciones fallidas
- Usuario ya existe
- Usuario ya tiene perfil de paciente

### **401 - Unauthorized:**
- Token no proporcionado
- Token inválido o expirado

### **403 - Forbidden:**
- Usuario sin permisos de administrador

### **404 - Not Found:**
- Paciente no encontrado
- Usuario no encontrado

### **500 - Internal Server Error:**
- Error interno del servidor

## 📊 **Estructura de la Base de Datos**

### **Tabla `users`:**
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'doctor', 'patient') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### **Tabla `patients`:**
```sql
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
```

## 🔮 **Mejoras Futuras**

1. **Filtros avanzados** por rango de fechas
2. **Exportación de datos** en CSV/Excel
3. **Notificaciones automáticas** para recordatorios médicos
4. **Integración con sistemas** de seguros médicos
5. **Dashboard de pacientes** con métricas en tiempo real
6. **Validación de datos médicos** más robusta
7. **Historial de cambios** en perfiles médicos

---

**Última actualización**: 21 de Diciembre, 2024  
**Versión**: 2.0.0  
**Autor**: Equipo de Desarrollo API Citas Médicas
