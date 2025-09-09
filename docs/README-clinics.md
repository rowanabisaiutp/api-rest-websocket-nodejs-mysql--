# 🏥 Módulo de Clínicas - API Citas Médicas

## 📋 **Descripción**

El módulo de Clínicas proporciona una gestión completa de clínicas médicas en el sistema de citas. Incluye operaciones CRUD, validaciones, autenticación y envío automático de emails de bienvenida.

## 🚀 **Características Principales**

- ✅ **CRUD Completo**: Crear, leer, actualizar y eliminar clínicas
- 🔐 **Autenticación JWT**: Endpoints protegidos para operaciones administrativas
- 👥 **Control de Acceso**: Solo usuarios admin pueden modificar clínicas
- 📧 **Email Automático**: Envío de email de bienvenida al crear clínica
- 🔍 **Búsquedas Avanzadas**: Filtros por ciudad, estado, país
- 📊 **Estadísticas**: Conteos y métricas de clínicas
- 🏥 **Relación con Doctores**: Consultas de clínicas con doctores asociados
- 🗑️ **Soft Delete**: Eliminación temporal con posibilidad de reactivación

## 📁 **Estructura de Archivos**

```
src/
├── models/
│   └── Clinic.js                 # Modelo de datos
├── controllers/
│   └── clinicController.js       # Lógica de negocio
├── middleware/
│   └── clinicValidation.js       # Validaciones Joi
├── routes/
│   └── clinicRoutes.js           # Definición de endpoints
├── utils/
│   └── clinicUtils.js            # Funciones auxiliares
└── templates/emails/
    └── welcome-clinic.html       # Plantilla de email
```

## 🔌 **Endpoints Disponibles**

### **Públicos (No requieren autenticación)**
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/clinics` | Listar todas las clínicas |
| `GET` | `/api/clinics/stats` | Estadísticas de clínicas |
| `GET` | `/api/clinics/:id` | Obtener clínica por ID |
| `GET` | `/api/clinics/city/:city` | Clínicas por ciudad |
| `GET` | `/api/clinics/with-doctors` | Clínicas con doctores |

### **Protegidos (Requieren token de admin)**
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/clinics` | Crear nueva clínica |
| `PUT` | `/api/clinics/:id` | Actualizar clínica |
| `DELETE` | `/api/clinics/:id` | Eliminar clínica (soft delete) |
| `DELETE` | `/api/clinics/:id/permanent` | Eliminar permanentemente |
| `PATCH` | `/api/clinics/:id/activate` | Activar clínica |

## 🗄️ **Modelo de Datos**

### **Tabla: `clinics`**
```sql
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
```

### **Campos Obligatorios**
- `name`: Nombre de la clínica (3-200 caracteres)
- `address`: Dirección completa (10-500 caracteres)

### **Campos Opcionales**
- `city`: Ciudad (2-100 caracteres)
- `state`: Estado/Provincia (2-100 caracteres)
- `country`: País (2-100 caracteres)
- `postal_code`: Código postal (máx 20 caracteres)
- `phone`: Teléfono (máx 20 caracteres)
- `email`: Email válido (máx 100 caracteres)
- `website`: URL válida (máx 200 caracteres)
- `description`: Descripción (máx 1000 caracteres)
- `is_active`: Estado activo (boolean, default: true)

## 📧 **Email de Bienvenida**

### **Configuración Requerida**
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion
```

### **¿Cuándo se envía?**
- Automáticamente al crear una clínica
- Solo si se proporciona un email válido

### **Contenido del Email**
- Saludo personalizado con nombre de la clínica
- Información de registro completa
- Beneficios de la plataforma
- Próximos pasos para configuración
- Información de contacto del equipo de soporte

## 🔐 **Autenticación y Autorización**

### **Requisitos de Token**
- **Formato**: `Bearer <token>`
- **Header**: `Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`
- **Rol requerido**: `admin`

### **Ejemplo de Login**
```http
POST /api/users/login
Content-Type: application/json

{
    "email": "admin@example.com",
    "password": "admin123"
}
```

### **Uso del Token**
```http
POST /api/clinics
Authorization: Bearer <token-del-login>
Content-Type: application/json

{
    "name": "Clínica Ejemplo",
    "address": "Calle Ejemplo 123"
}
```

## ✅ **Validaciones**

### **Validaciones de Entrada**
- **Nombre**: Único en el sistema, 3-200 caracteres
- **Dirección**: 10-500 caracteres
- **Email**: Formato válido si se proporciona
- **Website**: URL válida si se proporciona
- **Campos de ubicación**: 2-100 caracteres

### **Validaciones de Negocio**
- No se puede crear clínica con nombre duplicado
- Solo admins pueden modificar/eliminar clínicas
- Soft delete por defecto (marca como inactiva)
- Eliminación permanente solo para admins

## 🧪 **Pruebas**

### **Script de Pruebas Automatizadas**
```bash
# Ejecutar todas las pruebas
node scripts/test-clinics.js

# O ejecutar pruebas específicas
node -e "
const { createClinic, getAllClinics } = require('./scripts/test-clinics.js');
// Ejecutar pruebas específicas
"
```

### **Pruebas Incluidas**
1. ✅ Login como admin
2. ✅ Crear clínica
3. ✅ Obtener clínica por ID
4. ✅ Listar todas las clínicas
5. ✅ Clínicas por ciudad
6. ✅ Estadísticas de clínicas
7. ✅ Actualizar clínica
8. ✅ Eliminar clínica (soft delete)
9. ✅ Verificar clínica inactiva
10. ✅ Activar clínica
11. ✅ Verificar clínica activa
12. ✅ Eliminar permanentemente
13. ✅ Verificar eliminación

## 📊 **Funcionalidades Avanzadas**

### **Búsquedas con Filtros**
```http
GET /api/clinics?city=Ciudad de México&state=CDMX&limit=10&offset=0
```

### **Estadísticas por Ciudad**
```http
GET /api/clinics/stats
```

### **Clínicas con Doctores**
```http
GET /api/clinics/with-doctors?city=Ciudad de México&limit=5
```

### **Paginación**
```http
GET /api/clinics?limit=20&offset=40
```

## 🛠️ **Utilidades Disponibles**

### **Funciones Principales**
- `canDeleteClinic()`: Verifica si se puede eliminar
- `formatClinicForDisplay()`: Formatea para interfaz
- `validateClinicContact()`: Valida información de contacto
- `getClinicSummaryStats()`: Estadísticas resumidas
- `searchClinics()`: Búsqueda avanzada
- `getNearbyClinics()`: Clínicas cercanas por ciudad
- `checkClinicCompleteness()`: Verifica completitud de datos

## 🚨 **Manejo de Errores**

### **Códigos de Estado HTTP**
- `200`: Operación exitosa
- `201`: Recurso creado
- `400`: Datos inválidos
- `401`: No autenticado
- `403`: Acceso denegado
- `404`: Recurso no encontrado
- `409`: Conflicto (nombre duplicado)
- `500`: Error interno del servidor

### **Formato de Respuesta de Error**
```json
{
    "success": false,
    "message": "Descripción del error",
    "errors": ["Error 1", "Error 2"],
    "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🔧 **Configuración**

### **Variables de Entorno**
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

### **Dependencias Requeridas**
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

### **1. Instalar Dependencias**
```bash
npm install
```

### **2. Configurar Base de Datos**
```bash
node scripts/setup-database.js
```

### **3. Configurar Variables de Entorno**
```bash
cp env.example .env
# Editar .env con tus credenciales
```

### **4. Iniciar Servidor**
```bash
npm start
```

### **5. Probar Endpoints**
```bash
# Crear usuario admin
# Hacer login para obtener token
# Crear clínica con el token
# Verificar email de bienvenida
```

## 📚 **Ejemplos de Uso**

### **Crear Clínica Completa**
```json
{
    "name": "Clínica Integral San José",
    "address": "Av. San José 456, Colonia Centro, CP 06000",
    "city": "Ciudad de México",
    "state": "CDMX",
    "country": "México",
    "postal_code": "06000",
    "phone": "+52 55 1234 5678",
    "email": "info@clinicaintegral.com",
    "website": "https://clinicaintegral.com",
    "description": "Clínica especializada en medicina general, pediatría y cardiología con más de 20 años de experiencia"
}
```

### **Actualizar Clínica**
```json
{
    "phone": "+52 55 9999 8888",
    "email": "nuevo@clinicaintegral.com",
    "description": "Clínica especializada en medicina general, pediatría, cardiología y dermatología con más de 25 años de experiencia"
}
```

## 🔍 **Monitoreo y Logs**

### **Logs del Sistema**
- Creación de clínicas
- Actualizaciones de datos
- Eliminaciones (soft delete y permanente)
- Activaciones/desactivaciones
- Errores de validación
- Errores de email

### **Métricas Disponibles**
- Total de clínicas activas
- Estadísticas por ciudad
- Conteo de clínicas por estado
- Distribución geográfica

## 📞 **Soporte y Mantenimiento**

### **Equipo de Desarrollo**
- **Desarrollador Principal**: Equipo API Citas
- **Contacto**: [email del equipo]
- **Documentación**: [enlace a docs]

### **Problemas Comunes**
1. **Error de autenticación**: Verificar token y rol de usuario
2. **Error de validación**: Revisar formato de datos enviados
3. **Error de email**: Verificar configuración SMTP
4. **Error de base de datos**: Verificar conexión y permisos

### **Reporte de Bugs**
- Describir el problema detalladamente
- Incluir pasos para reproducir
- Adjuntar logs de error
- Especificar versión del sistema

---

**Versión:** 1.0.0  
**Última actualización:** Enero 2024  
**Autor:** Equipo de Desarrollo API Citas  
**Licencia:** [Especificar licencia]
