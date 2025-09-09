# 🏥 Ejemplos de Registro de Doctores

## 📝 **Registro Básico de Doctor**

### **Endpoint:**
```
POST /api/users/register
```

### **Headers:**
```
Content-Type: application/json
```

### **JSON de Ejemplo:**

#### **1. Registro Mínimo (Solo Usuario + Rol Doctor)**
```json
{
    "username": "Dr. Juan Pérez",
    "email": "juan.perez@hospital.com",
    "password": "password123",
    "role": "doctor"
}
```

**Resultado:** Se creará automáticamente un perfil de doctor con:
- `first_name`: "Dr."
- `last_name`: "Juan Pérez"
- `license_number`: Generado automáticamente (ej: LIC-1703123456789-ABC12)
- `specialty_id`: null
- `is_available`: true

#### **2. Registro Completo con Datos del Doctor**
```json
{
    "username": "Dr. María García",
    "email": "maria.garcia@hospital.com",
    "password": "password123",
    "role": "doctor",   
    "doctorData": {
        "first_name": "María",
        "last_name": "García López",
        "date_of_birth": "1985-03-15",
        "gender": "F",
        "phone": "+52 55 1234 5678",
        "license_number": "LIC-MG-2024-001",
        "specialty_id": 1,
        "experience_years": 8,
        "education": "Universidad Nacional Autónoma de México",
        "certifications": "Certificación en Cardiología Intervencionista",
        "bio": "Cardióloga especializada en procedimientos intervencionistas",
        "consultation_fee": 1500.00,
        "is_available": true,
        "working_hours": "Lunes a Viernes 8:00 AM - 6:00 PM",
        "languages": "Español, Inglés",
        "insurance_accepted": "Seguro Popular, IMSS, ISSSTE",
        "office_address": "Av. Insurgentes Sur 1234, Col. Del Valle, CDMX",
        "emergency_contact": "Carlos García",
        "emergency_phone": "+52 55 9876 5432"
    }
}
```

#### **3. Registro con Especialidad Específica**
```json
{
    "username": "Dr. Carlos Rodríguez",
    "email": "carlos.rodriguez@hospital.com",
    "password": "password123",
    "role": "doctor",
    "doctorData": {
        "first_name": "Carlos",
        "last_name": "Rodríguez Martínez",
        "license_number": "LIC-CR-2024-002",
        "specialty_id": 2,
        "experience_years": 12,
        "consultation_fee": 2000.00,
        "is_available": true
    }
}
```

## 🔍 **Verificación del Registro**

### **1. Verificar Usuario Creado:**
```
GET /api/users/{id}
```

### **2. Verificar Perfil de Doctor:**
```
GET /api/doctors/user/{userId}
```

### **3. Verificar en Base de Datos:**
```sql
-- Verificar usuario
SELECT * FROM users WHERE email = 'juan.perez@hospital.com';

-- Verificar doctor
SELECT * FROM doctors WHERE user_id = {userId};

-- Verificar relación completa
SELECT u.username, u.email, d.first_name, d.last_name, d.license_number, s.name as specialty
FROM users u
JOIN doctors d ON u.id = d.user_id
LEFT JOIN specialties s ON d.specialty_id = s.id
WHERE u.email = 'juan.perez@hospital.com';
```

## ⚠️ **Validaciones Importantes**

### **Campos Obligatorios para Doctor:**
- `first_name` (nombre)
- `last_name` (apellido)
- `license_number` (número de licencia)

### **Validaciones Automáticas:**
- **Licencia única:** No puede haber dos doctores con la misma licencia
- **Email único:** No puede haber dos usuarios con el mismo email
- **Username único:** No puede haber dos usuarios con el mismo username

### **Valores por Defecto:**
- `is_verified`: false
- `status`: 'active'
- `is_available`: true
- `specialty_id`: null (se puede actualizar después)

## 🚀 **Flujo de Registro**

1. **Crear Usuario** en tabla `users`
2. **Crear Doctor** en tabla `doctors` con `user_id` vinculado
3. **Enviar Email** de bienvenida
4. **Retornar** usuario con perfil de doctor incluido

## 📊 **Respuesta Exitosa**

```json
{
    "success": true,
    "message": "Usuario registrado exitosamente",
    "data": {
        "user": {
            "id": 123,
            "username": "Dr. Juan Pérez",
            "email": "juan.perez@hospital.com",
            "role": "doctor",
            "created_at": "2024-12-21T10:30:00.000Z",
            "doctorProfile": {
                "id": 456,
                "user_id": 123,
                "first_name": "Dr.",
                "last_name": "Juan Pérez",
                "license_number": "LIC-1703123456789-ABC12",
                "specialty_id": null,
                "is_available": true,
                "is_verified": false,
                "status": "active"
            }
        }
    },
    "timestamp": "2024-12-21T10:30:00.000Z"
}
```

## 🔧 **Solución de Problemas**

### **Error: "Ya existe un doctor con ese número de licencia"**
- Cambiar el `license_number` en el JSON
- Usar un formato único como: `LIC-{INICIALES}-{AÑO}-{NÚMERO}`

### **Error: "Email ya registrado"**
- Usar un email diferente
- Verificar si el usuario ya existe

### **Error: "Username en uso"**
- Cambiar el username
- Usar un formato único como: `Dr. {Nombre} {Apellido} {Especialidad}`

## 💡 **Consejos de Uso**

1. **Para pruebas:** Usar el registro mínimo para crear doctores rápidamente
2. **Para producción:** Incluir todos los datos relevantes del doctor
3. **Licencias:** Usar un formato estándar para tu organización
4. **Especialidades:** Asignar `specialty_id` después del registro si es necesario
5. **Verificación:** El campo `is_verified` se puede actualizar manualmente para aprobar doctores
