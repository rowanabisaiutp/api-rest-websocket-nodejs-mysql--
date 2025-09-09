# 🏥 Funcionalidad de Hospitales - API Citas Médicas

## Descripción

La funcionalidad de Hospitales permite gestionar instituciones médicas en el sistema de citas médicas. Incluye operaciones CRUD completas, búsquedas por ubicación, gestión de estadísticas y envío automático de correos de bienvenida.

## 🚀 Características Principales

- **Gestión Completa**: Crear, leer, actualizar y eliminar hospitales
- **Búsquedas Avanzadas**: Por ciudad, estado, país y estado activo
- **Estadísticas**: Conteo de hospitales activos y distribución por ciudad
- **Validaciones**: Validación completa de datos de entrada
- **Autenticación**: Control de acceso basado en roles
- **Email Automático**: Envío de correo de bienvenida al crear hospitales
- **Soft Delete**: Eliminación lógica sin pérdida de datos
- **Relaciones**: Gestión de hospitales con doctores asociados

## 📁 Estructura de Archivos

```
src/
├── models/
│   └── Hospital.js              # Modelo de datos del hospital
├── controllers/
│   └── hospitalController.js     # Lógica de negocio
├── middleware/
│   └── hospitalValidation.js     # Validaciones de entrada
├── routes/
│   └── hospitalRoutes.js         # Definición de endpoints
├── utils/
│   └── hospitalUtils.js          # Utilidades y helpers
└── templates/emails/
    └── welcome-hospital.html     # Plantilla de correo de bienvenida

docs/
└── hospital-api.md               # Documentación completa de la API

scripts/
└── test-hospitals.js             # Script de pruebas
```

## 🔧 Instalación y Configuración

### 1. Dependencias

Asegúrate de tener instaladas las dependencias del proyecto:

```bash
npm install
```

### 2. Base de Datos

La tabla `hospitals` ya está incluida en el esquema de base de datos (`database_schema.sql`).

### 3. Variables de Entorno

Verifica que tu archivo `.env` tenga la configuración de email:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion
```

## 📡 Endpoints Disponibles

### Endpoints Públicos (Solo Lectura)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/hospitals` | Obtener todos los hospitales |
| GET | `/api/hospitals/stats` | Obtener estadísticas |
| GET | `/api/hospitals/city/:city` | Hospitales por ciudad |
| GET | `/api/hospitals/with-doctors` | Hospitales con doctores |
| GET | `/api/hospitals/:id` | Hospital por ID |

### Endpoints Protegidos (Solo Admin)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/hospitals` | Crear hospital |
| PUT | `/api/hospitals/:id` | Actualizar hospital |
| DELETE | `/api/hospitals/:id` | Eliminar hospital (soft delete) |
| DELETE | `/api/hospitals/:id/permanent` | Eliminar permanentemente |
| PATCH | `/api/hospitals/:id/activate` | Activar hospital |

## 💻 Uso Básico

### 1. Crear un Hospital

```javascript
const hospitalData = {
    name: "Hospital San José",
    address: "Calle San José 456",
    city: "Medellín",
    state: "Antioquia",
    country: "Colombia",
    phone: "+574123456789",
    email: "info@hospitalsanjose.com",
    website: "https://hospitalsanjose.com",
    description: "Hospital general de la ciudad"
};

const response = await fetch('/api/hospitals', {
    method: 'POST',
    headers: {
        'Authorization': 'Bearer <admin-token>',
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(hospitalData)
});
```

### 2. Obtener Hospitales por Ciudad

```javascript
const response = await fetch('/api/hospitals/city/Medellín?limit=10');
const data = await response.json();
console.log(data.data.hospitals);
```

### 3. Obtener Estadísticas

```javascript
const response = await fetch('/api/hospitals/stats');
const stats = await response.json();
console.log(`Total activos: ${stats.data.totalActive}`);
```

## 🔍 Validaciones

### Campos Requeridos

- **name**: 3-200 caracteres
- **address**: 10-500 caracteres

### Campos Opcionales

- **city**: 2-100 caracteres
- **state**: 2-100 caracteres
- **country**: 2-100 caracteres
- **postal_code**: máximo 20 caracteres
- **phone**: máximo 20 caracteres
- **email**: formato válido, máximo 100 caracteres
- **website**: URL válida, máximo 200 caracteres
- **description**: máximo 1000 caracteres

## 📧 Email de Bienvenida

Al crear un hospital con email, se envía automáticamente un correo de bienvenida que incluye:

- Información del hospital registrado
- Funcionalidades disponibles
- Próximos pasos importantes
- Beneficios de la plataforma
- Enlaces de acceso y documentación

### Personalización del Email

El template se encuentra en `src/templates/emails/welcome-hospital.html` y usa las siguientes variables:

- `{{hospitalName}}`: Nombre del hospital
- `{{email}}`: Email del hospital
- `{{address}}`: Dirección del hospital
- `{{city}}`: Ciudad del hospital
- `{{registrationDate}}`: Fecha de registro

## 🧪 Testing

### Ejecutar Pruebas

```bash
node scripts/test-hospitals.js
```

### Pruebas Incluidas

1. ✅ Autenticación de admin
2. ✅ Crear hospital de prueba
3. ✅ Obtener todos los hospitales
4. ✅ Obtener hospital por ID
5. ✅ Obtener hospitales por ciudad
6. ✅ Obtener estadísticas
7. ✅ Actualizar hospital
8. ✅ Eliminar hospital (soft delete)
9. ✅ Activar hospital

## 🔐 Seguridad

### Autenticación

- Todos los endpoints de escritura requieren token JWT válido
- Solo usuarios con rol `admin` pueden gestionar hospitales

### Validación de Datos

- Validación de entrada con Joi
- Sanitización de datos
- Validación de formatos (email, URL, teléfono)

### Control de Acceso

- Lectura pública para consultas
- Escritura restringida a administradores
- Validación de permisos en middleware

## 📊 Funcionalidades Avanzadas

### 1. Búsqueda por Texto

```javascript
import { searchHospitals } from '../utils/hospitalUtils';

const results = await searchHospitals('Medellín', { limit: 10 });
```

### 2. Validación de Contacto

```javascript
import { validateHospitalContact } from '../utils/hospitalUtils';

const validation = validateHospitalContact(hospitalData);
if (!validation.isValid) {
    console.log('Errores:', validation.errors);
}
```

### 3. Estadísticas Resumidas

```javascript
import { getHospitalSummaryStats } from '../utils/hospitalUtils';

const stats = await getHospitalSummaryStats();
console.log('Top ciudades:', stats.topCities);
```

## 🚨 Manejo de Errores

### Códigos de Estado

- **200**: OK - Operación exitosa
- **201**: Created - Recurso creado
- **400**: Bad Request - Datos inválidos
- **401**: Unauthorized - Token inválido
- **403**: Forbidden - Sin permisos
- **404**: Not Found - Hospital no encontrado
- **500**: Internal Server Error - Error del servidor

### Respuestas de Error

```json
{
  "success": false,
  "message": "Descripción del error",
  "error": "Detalles técnicos (en desarrollo)"
}
```

## 🔄 Relaciones con Otras Entidades

### Hospital - Doctor

- Un hospital puede tener múltiples doctores
- Los doctores se asocian a través de la tabla `hospital_doctors`
- No se puede eliminar un hospital con doctores asociados

### Hospital - Departamento

- Los hospitales pueden tener departamentos médicos
- Los departamentos se gestionan a través de la tabla `departments`

## 📈 Monitoreo y Logs

### Logs del Sistema

- Creación de hospitales
- Actualizaciones de información
- Eliminaciones (soft delete)
- Errores de validación
- Errores de email

### Métricas Disponibles

- Total de hospitales activos
- Distribución por ciudad
- Hospitales con doctores
- Tasa de activación/desactivación

## 🚀 Despliegue

### Requisitos del Sistema

- Node.js 14+
- MySQL 8.0+
- Servidor SMTP configurado

### Variables de Entorno

```env
# Base de datos
DB_HOST=localhost
DB_USER=usuario
DB_PASS=contraseña
DB_NAME=api_citas

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion

# Servidor
PORT=3000
NODE_ENV=production
```

## 🤝 Contribución

### Estructura de Commits

```
feat: agregar validación de teléfono para hospitales
fix: corregir error en búsqueda por ciudad
docs: actualizar documentación de API
test: agregar pruebas para actualización de hospitales
```

### Estándares de Código

- Usar ES6+ features
- Documentar funciones con JSDoc
- Seguir el patrón de respuesta estándar
- Implementar manejo de errores consistente

## 📞 Soporte

Para soporte técnico o preguntas sobre la funcionalidad de hospitales:

- **Email**: soporte@apicitas.com
- **Documentación**: Ver `docs/hospital-api.md`
- **Issues**: Crear issue en el repositorio del proyecto

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo LICENSE para más detalles.

---

**Desarrollado con ❤️ para la gestión eficiente de citas médicas**
