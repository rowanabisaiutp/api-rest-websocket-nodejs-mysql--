# 🏥 Sistema de Registro de Doctores - API Citas Médicas

## 📋 **Descripción General**

El sistema de registro de doctores permite crear usuarios con rol "doctor" y automáticamente genera un perfil médico completo en la tabla `doctors`. Esto asegura que cada doctor tenga tanto credenciales de acceso (usuario) como información profesional (perfil médico).

## 🔧 **Arquitectura del Sistema**

### **Tablas Involucradas:**
1. **`users`** - Credenciales de acceso y rol
2. **`doctors`** - Perfil médico profesional
3. **`specialties`** - Especialidades médicas disponibles

### **Flujo de Registro:**
```
Usuario se registra → Se crea en tabla users → Se crea perfil en tabla doctors → Se vincula por user_id
```

## 🚀 **Funcionalidades Principales**

### **1. Registro Automático de Perfil**
- **Al registrar un usuario con `role: "doctor"`**, se crea automáticamente un perfil en la tabla `doctors`
- **Vinculación automática** entre `users.id` y `doctors.user_id`
- **Validaciones automáticas** de datos únicos (licencia, email)

### **2. Generación Inteligente de Datos**
- **Si no se proporcionan datos del doctor**, el sistema genera automáticamente:
  - `first_name`: Primera parte del username
  - `last_name`: Resto del username
  - `license_number`: Generado automáticamente con formato único
  - `is_available`: true por defecto

### **3. Validaciones Robustas**
- **Email único** en tabla `users`
- **Username único** en tabla `users`
- **Licencia única** en tabla `doctors`
- **Datos obligatorios** validados antes de la creación

## 📝 **Endpoints de Registro**

### **Registro de Usuario (Incluye Doctor)**
```
POST /api/users/register
```

### **Verificación de Doctor**
```
GET /api/doctors/user/{userId}
```

### **Listado de Doctores**
```
GET /api/doctors
```

## 🔍 **Ejemplos de Uso**

### **Ejemplo 1: Registro Mínimo**
```json
{
    "username": "Dr. Juan Pérez",
    "email": "juan.perez@hospital.com",
    "password": "password123",
    "role": "doctor"
}
```

**Resultado:**
- Usuario creado en `users`
- Doctor creado en `doctors` con datos generados automáticamente
- Vinculación automática establecida

### **Ejemplo 2: Registro Completo**
```json
{
    "username": "Dr. María García",
    "email": "maria.garcia@hospital.com",
    "password": "password123",
    "role": "doctor",
    "doctorData": {
        "first_name": "María",
        "last_name": "García López",
        "license_number": "LIC-MG-2024-001",
        "specialty_id": 1,
        "experience_years": 8,
        "consultation_fee": 1500.00
    }
}
```

## 🛡️ **Validaciones de Seguridad**

### **Validaciones Automáticas:**
1. **Email único** - Previene duplicados de usuarios
2. **Username único** - Evita conflictos de identificación
3. **Licencia única** - Garantiza identificación profesional única
4. **Datos obligatorios** - Asegura información mínima requerida

### **Manejo de Errores:**
- **Validación de datos** antes de la inserción
- **Rollback automático** si falla la creación del doctor
- **Mensajes de error claros** para el usuario
- **Logs detallados** para debugging

## 📊 **Estructura de Respuesta**

### **Respuesta Exitosa:**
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
    }
}
```

### **Respuesta de Error:**
```json
{
    "success": false,
    "message": "Ya existe un doctor con ese número de licencia",
    "timestamp": "2024-12-21T10:30:00.000Z"
}
```

## 🔧 **Configuración y Personalización**

### **Generación de Licencias:**
```javascript
// Formato actual: LIC-{timestamp}-{random}
license_number: `LIC-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

// Ejemplo: LIC-1703123456789-ABC12
```

### **Valores por Defecto:**
- `is_verified`: false (requiere verificación manual)
- `status`: 'active' (disponible para uso)
- `is_available`: true (disponible para citas)
- `specialty_id`: null (se puede asignar después)

## 🧪 **Pruebas y Verificación**

### **Script de Pruebas:**
```bash
# Instalar dependencias
npm install axios

# Ejecutar pruebas
node scripts/test-doctor-registration.js
```

### **Verificación Manual:**
```sql
-- Verificar usuario creado
SELECT * FROM users WHERE email = 'juan.perez@hospital.com';

-- Verificar doctor creado
SELECT * FROM doctors WHERE user_id = {userId};

-- Verificar relación completa
SELECT u.username, u.email, d.first_name, d.last_name, d.license_number
FROM users u
JOIN doctors d ON u.id = d.user_id
WHERE u.email = 'juan.perez@hospital.com';
```

## 🚨 **Solución de Problemas Comunes**

### **Error: "Ya existe un doctor con ese número de licencia"**
- **Causa**: Licencia duplicada en la base de datos
- **Solución**: Cambiar el `license_number` en el JSON o usar generación automática

### **Error: "Email ya registrado"**
- **Causa**: Usuario ya existe con ese email
- **Solución**: Usar un email diferente o verificar si el usuario ya existe

### **Error: "Username en uso"**
- **Causa**: Username ya está siendo usado
- **Solución**: Cambiar el username o usar un formato más único

### **Doctor no se crea automáticamente**
- **Causa**: Error en la lógica de creación o datos faltantes
- **Solución**: Verificar logs del servidor y datos enviados

## 🔮 **Mejoras Futuras**

### **Funcionalidades Planificadas:**
1. **Verificación automática** de licencias médicas
2. **Integración con colegios médicos** para validación
3. **Sistema de aprobación** para nuevos doctores
4. **Notificaciones automáticas** cuando se crea un doctor
5. **Dashboard de administración** para gestión de doctores

### **Optimizaciones Técnicas:**
1. **Transacciones de base de datos** para mayor consistencia
2. **Validación asíncrona** de datos médicos
3. **Cache de especialidades** para mejor rendimiento
4. **Logs estructurados** para mejor monitoreo

## 📚 **Documentación Relacionada**

- [API de Usuarios](../user-api.md)
- [API de Doctores](../doctor-api.md)
- [API de Especialidades](../specialty-api.md)
- [Guía de Autenticación](../auth-guide.md)
- [Ejemplos de Postman](../postman-examples.md)

## 🤝 **Contribución**

Para contribuir al sistema de registro de doctores:

1. **Fork del repositorio**
2. **Crear rama feature**: `git checkout -b feature/doctor-registration-improvement`
3. **Implementar cambios** con tests incluidos
4. **Crear Pull Request** con descripción detallada

## 📞 **Soporte**

Si tienes problemas con el sistema de registro de doctores:

1. **Revisar logs** del servidor
2. **Verificar base de datos** con queries de ejemplo
3. **Probar con script** de pruebas incluido
4. **Crear issue** en el repositorio con detalles del problema

---

**Última actualización**: 21 de Diciembre, 2024  
**Versión**: 1.0.0  
**Autor**: Equipo de Desarrollo API Citas Médicas
