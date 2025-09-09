# 🏥 API de Clínicas - Documentación

## 📋 **Descripción General**

La API de Clínicas permite gestionar clínicas médicas en el sistema de citas. Incluye operaciones CRUD completas, validaciones, autenticación y envío automático de emails de bienvenida.

## 🔐 **Autenticación**

### **Endpoints Públicos (No requieren token)**
- `GET /api/clinics` - Listar clínicas
- `GET /api/clinics/stats` - Estadísticas de clínicas
- `GET /api/clinics/:id` - Obtener clínica por ID
- `GET /api/clinics/city/:city` - Clínicas por ciudad
- `GET /api/clinics/with-doctors` - Clínicas con doctores

### **Endpoints Protegidos (Requieren token de admin)**
- `POST /api/clinics` - Crear clínica
- `PUT /api/clinics/:id` - Actualizar clínica
- `DELETE /api/clinics/:id` - Eliminar clínica (soft delete)
- `DELETE /api/clinics/:id/permanent` - Eliminar permanentemente
- `PATCH /api/clinics/:id/activate` - Activar clínica

## 📝 **Endpoints Detallados**

### **1. Crear Clínica**
```http
POST /api/clinics
Authorization: Bearer <token>
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "name": "Clínica San José",
    "address": "Calle San José 123, Colonia Centro",
    "city": "Ciudad de México",
    "state": "CDMX",
    "country": "México",
    "postal_code": "06000",
    "phone": "+52 55 1234 5678",
    "email": "info@clinicasanjose.com",
    "website": "https://clinicasanjose.com",
    "description": "Clínica especializada en medicina general y pediatría"
}
```

**Respuesta Exitosa (201):**
```json
{
    "success": true,
    "message": "Clínica creada exitosamente",
    "data": {
        "clinic": {
            "id": 1,
            "name": "Clínica San José",
            "address": "Calle San José 123, Colonia Centro",
            "city": "Ciudad de México",
            "state": "CDMX",
            "country": "México",
            "postal_code": "06000",
            "phone": "+52 55 1234 5678",
            "email": "info@clinicasanjose.com",
            "website": "https://clinicasanjose.com",
            "description": "Clínica especializada en medicina general y pediatría",
            "is_active": true,
            "created_at": "2024-01-15T10:30:00.000Z",
            "updated_at": "2024-01-15T10:30:00.000Z"
        }
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### **2. Listar Clínicas**
```http
GET /api/clinics?city=Ciudad de México&limit=10&offset=0
```

**Parámetros de Consulta:**
- `city` (opcional): Filtrar por ciudad
- `state` (opcional): Filtrar por estado
- `country` (opcional): Filtrar por país
- `is_active` (opcional): Filtrar por estado activo (true/false)
- `limit` (opcional): Límite de resultados (1-100, default: 50)
- `offset` (opcional): Desplazamiento para paginación

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínicas obtenidas exitosamente",
    "data": {
        "clinics": [
            {
                "id": 1,
                "name": "Clínica San José",
                "address": "Calle San José 123, Colonia Centro",
                "city": "Ciudad de México",
                "state": "CDMX",
                "country": "México",
                "is_active": true
            }
        ],
        "total": 1,
        "count": 1
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### **3. Obtener Clínica por ID**
```http
GET /api/clinics/1
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínica obtenida exitosamente",
    "data": {
        "clinic": {
            "id": 1,
            "name": "Clínica San José",
            "address": "Calle San José 123, Colonia Centro",
            "city": "Ciudad de México",
            "state": "CDMX",
            "country": "México",
            "postal_code": "06000",
            "phone": "+52 55 1234 5678",
            "email": "info@clinicasanjose.com",
            "website": "https://clinicasanjose.com",
            "description": "Clínica especializada en medicina general y pediatría",
            "is_active": true,
            "created_at": "2024-01-15T10:30:00.000Z",
            "updated_at": "2024-01-15T10:30:00.000Z"
        }
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### **4. Clínicas por Ciudad**
```http
GET /api/clinics/city/Ciudad de México?limit=5&is_active=true
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínicas por ciudad obtenidas exitosamente",
    "data": {
        "clinics": [
            {
                "id": 1,
                "name": "Clínica San José",
                "address": "Calle San José 123, Colonia Centro",
                "city": "Ciudad de México",
                "is_active": true
            }
        ],
        "city": "Ciudad de México",
        "count": 1
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### **5. Clínicas con Doctores**
```http
GET /api/clinics/with-doctors?city=Ciudad de México&limit=10
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínicas con doctores obtenidas exitosamente",
    "data": {
        "clinics": [
            {
                "id": 1,
                "name": "Clínica San José",
                "address": "Calle San José 123, Colonia Centro",
                "city": "Ciudad de México",
                "doctor_count": 5
            }
        ],
        "count": 1
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### **6. Actualizar Clínica**
```http
PUT /api/clinics/1
Authorization: Bearer <token>
Content-Type: application/json
```

**Body (JSON):**
```json
{
    "phone": "+52 55 1234 9999",
    "email": "nuevo@clinicasanjose.com",
    "description": "Clínica especializada en medicina general, pediatría y cardiología"
}
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínica actualizada exitosamente",
    "data": {
        "clinic": {
            "id": 1,
            "name": "Clínica San José",
            "phone": "+52 55 1234 9999",
            "email": "nuevo@clinicasanjose.com",
            "description": "Clínica especializada en medicina general, pediatría y cardiología",
            "updated_at": "2024-01-15T11:00:00.000Z"
        }
    },
    "timestamp": "2024-01-15T11:00:00.000Z"
}
```

### **7. Eliminar Clínica (Soft Delete)**
```http
DELETE /api/clinics/1
Authorization: Bearer <token>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínica eliminada exitosamente",
    "data": null,
    "timestamp": "2024-01-15T11:00:00.000Z"
}
```

### **8. Eliminar Permanentemente**
```http
DELETE /api/clinics/1/permanent
Authorization: Bearer <token>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínica eliminada permanentemente",
    "data": null,
    "timestamp": "2024-01-15T11:00:00.000Z"
}
```

### **9. Activar Clínica**
```http
PATCH /api/clinics/1/activate
Authorization: Bearer <token>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Clínica activada exitosamente",
    "data": {
        "clinic": {
            "id": 1,
            "name": "Clínica San José",
            "is_active": true,
            "updated_at": "2024-01-15T11:00:00.000Z"
        }
    },
    "timestamp": "2024-01-15T11:00:00.000Z"
}
```

### **10. Estadísticas de Clínicas**
```http
GET /api/clinics/stats
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Estadísticas de clínicas obtenidas exitosamente",
    "data": {
        "totalActive": 15,
        "statsByCity": [
            {
                "city": "Ciudad de México",
                "total": 8,
                "active": 7
            },
            {
                "city": "Guadalajara",
                "total": 5,
                "active": 5
            }
        ]
    },
    "timestamp": "2024-01-15T11:00:00.000Z"
}
```

## 📧 **Email de Bienvenida**

### **¿Cuándo se envía?**
- Automáticamente al crear una clínica
- Solo si se proporciona un email válido

### **Contenido del Email:**
- Saludo personalizado con el nombre de la clínica
- Información de registro (nombre, email, dirección, ciudad, fecha)
- Beneficios de la plataforma
- Próximos pasos
- Información de contacto del equipo de soporte

### **Configuración Requerida:**
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion
```

## ✅ **Validaciones**

### **Campos Obligatorios:**
- `name`: 3-200 caracteres
- `address`: 10-500 caracteres

### **Campos Opcionales:**
- `city`: 2-100 caracteres
- `state`: 2-100 caracteres
- `country`: 2-100 caracteres
- `postal_code`: máximo 20 caracteres
- `phone`: máximo 20 caracteres
- `email`: formato válido, máximo 100 caracteres
- `website`: URL válida, máximo 200 caracteres
- `description`: máximo 1000 caracteres
- `is_active`: booleano (default: true)

### **Validaciones Específicas:**
- **Email**: Formato de email válido
- **Website**: URL válida
- **Nombre único**: No puede existir otra clínica con el mismo nombre
- **ID**: Debe ser un número entero positivo

## 🚨 **Códigos de Error**

| Código | Descripción | Causa |
|--------|-------------|-------|
| 400 | Bad Request | Datos inválidos o faltantes |
| 401 | Unauthorized | Token no proporcionado o inválido |
| 403 | Forbidden | Usuario sin permisos de admin |
| 404 | Not Found | Clínica no encontrada |
| 409 | Conflict | Ya existe una clínica con ese nombre |
| 500 | Internal Server Error | Error interno del servidor |

## 📊 **Ejemplos de Uso con Postman**

### **1. Login para obtener token:**
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{
    "email": "admin@example.com",
    "password": "admin123"
}
```

### **2. Crear clínica con token:**
```http
POST http://localhost:3000/api/clinics
Authorization: Bearer <token-del-login>
Content-Type: application/json

{
    "name": "Clínica Ejemplo",
    "address": "Calle Ejemplo 456, Colonia Test",
    "city": "Ciudad Test",
    "email": "info@clinicaejemplo.com"
}
```

### **3. Listar clínicas (público):**
```http
GET http://localhost:3000/api/clinics?city=Ciudad Test&limit=5
```

## 🔧 **Configuración del Entorno**

### **Variables de Entorno (.env):**
```env
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu-password
DB_NAME=api_citas

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion

# JWT
JWT_SECRET=tu-secreto-jwt-super-seguro
JWT_EXPIRES_IN=24h

# Servidor
PORT=3000
NODE_ENV=development
```

## 📚 **Dependencias Requeridas**

```json
{
    "express": "^4.18.0",
    "mysql2": "^3.0.0",
    "joi": "^17.9.0",
    "nodemailer": "^6.9.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.0.0"
}
```

## 🚀 **Inicio Rápido**

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar base de datos:**
   ```bash
   node scripts/setup-database.js
   ```

3. **Configurar variables de entorno:**
   ```bash
   cp env.example .env
   # Editar .env con tus credenciales
   ```

4. **Iniciar servidor:**
   ```bash
   npm start
   ```

5. **Probar endpoints:**
   - Crear usuario admin
   - Hacer login para obtener token
   - Crear clínica con el token
   - Verificar email de bienvenida

## 📞 **Soporte**

Para soporte técnico o preguntas sobre la API de Clínicas, contacta al equipo de desarrollo.

---

**Versión:** 1.0.0  
**Última actualización:** Enero 2024  
**Autor:** Equipo de Desarrollo API Citas
