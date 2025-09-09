# 📊 Sistema de Logs - API de Citas Médicas

## 🎯 Descripción General

El sistema de logs implementado proporciona un completo **tracking de actividades, auditoría de seguridad y monitoreo de errores** para la API de citas médicas. Está diseñado para ser **automático, eficiente y escalable**.

## 🗄️ Estructura de Base de Datos

### 📋 Tablas Principales

#### 1. `system_logs` - Logs Generales del Sistema
```sql
-- Registra todas las actividades del sistema
- user_id: Usuario que realizó la acción
- action: Tipo de acción (CREATE, UPDATE, DELETE, etc.)
- entity_type: Tipo de entidad (appointments, users, etc.)
- endpoint: Endpoint de la API llamado
- ip_address: IP del cliente
- status_code: Código HTTP de respuesta
- response_time: Tiempo de respuesta en ms
- level: Nivel de severidad (INFO, WARNING, ERROR, CRITICAL)
```

#### 2. `auth_logs` - Logs de Autenticación y Seguridad
```sql
-- Registra eventos de autenticación
- action: LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT, etc.
- email/username: Credenciales utilizadas
- failure_reason: Razón del fallo (si aplica)
- ip_address: IP del intento
- device_info: Información del dispositivo
- remember_me: Si se marcó "recordar sesión"
```

#### 3. `error_logs` - Logs de Errores Críticos
```sql
-- Registra errores críticos del sistema
- error_id: UUID único del error
- error_type: Tipo de error (DatabaseError, etc.)
- error_message: Mensaje del error
- stack_trace: Stack trace completo
- severity: LOW, MEDIUM, HIGH, CRITICAL
- resolved: Si el error fue resuelto
```

## 🔧 Implementación

### 📥 Logging Automático

El sistema incluye **middleware automático** que registra todas las peticiones:

```javascript
// Registro automático en cada petición HTTP
app.use(loggerMiddleware);
```

**Qué se registra automáticamente:**
- ✅ Todas las peticiones HTTP (GET, POST, PUT, DELETE)
- ✅ Tiempo de respuesta
- ✅ Códigos de estado
- ✅ IP del cliente
- ✅ Información del dispositivo
- ✅ Datos de entrada y salida (sanitizados)

### 🔐 Logging de Autenticación

**Ejemplo implementado en `authController.js`:**

```javascript
// Login exitoso
await AuthLog.create({
    user_id: result.user.id,
    email: result.user.email,
    username: result.user.username,
    action: 'LOGIN_SUCCESS',
    ip_address: getClientIP(req),
    user_agent: req.get('User-Agent'),
    device_info: parseUserAgent(req.get('User-Agent')),
    remember_me: rememberMe
});

// Login fallido
await AuthLog.create({
    email: email,
    username: username,
    action: 'LOGIN_FAILED',
    ip_address: getClientIP(req),
    failure_reason: result.message
});
```

### 🚨 Logging de Errores

El middleware de errores registra automáticamente errores críticos:

```javascript
app.use(errorLoggerMiddleware);
```

## 🛠️ API de Administración

### 📊 Endpoints Disponibles

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/logs/system` | GET | Obtener logs del sistema con filtros |
| `/api/logs/auth` | GET | Obtener logs de autenticación |
| `/api/logs/errors` | GET | Obtener errores críticos |
| `/api/logs/stats` | GET | Estadísticas de actividad |
| `/api/logs/errors/:id/resolve` | PATCH | Marcar error como resuelto |
| `/api/logs/cleanup` | DELETE | Limpiar logs antiguos |

### 🔍 Ejemplos de Uso

#### Obtener logs de sistema con filtros:
```bash
GET /api/logs/system?user_id=1&action=CREATE&entity_type=appointments&level=ERROR&limit=50
```

#### Obtener intentos de login fallidos:
```bash
GET /api/logs/auth?action=LOGIN_FAILED&limit=100
```

#### Obtener errores críticos no resueltos:
```bash
GET /api/logs/errors?severity=CRITICAL&resolved=false
```

#### Estadísticas de los últimos 7 días:
```bash
GET /api/logs/stats?days=7
```

## 🛡️ Características de Seguridad

### 🔒 Protección de Datos Sensibles
- **Sanitización automática** de passwords, tokens y secrets
- **Redacción** de información sensible en logs
- **IP tracking** para detectar patrones sospechosos

### 🚨 Detección de Amenazas
- **Tracking de intentos de login fallidos** por IP
- **Registro de actividades administrativas**
- **Alertas de errores críticos**

### 🔐 Control de Acceso
- **Solo administradores** pueden acceder a los logs
- **Autenticación requerida** con JWT
- **Logs de acceso** a los propios logs

## 📈 Monitoreo y Mantenimiento

### 🧹 Limpieza Automática
```javascript
// Limpiar logs INFO y WARNING mayores a 90 días
await SystemLog.cleanup(90);
```

### 📊 Métricas Importantes
- **Tiempo de respuesta promedio**
- **Distribución de códigos de estado**
- **Intentos de login fallidos por IP**
- **Errores críticos no resueltos**

### 🔔 Alertas Recomendadas
- **> 10 login fallidos** desde la misma IP en 15 minutos
- **Errores CRITICAL** no resueltos
- **Tiempo de respuesta > 5 segundos**
- **Códigos 5xx > 5%** del total de peticiones

## 🚀 Cómo Usar en Nuevos Controladores

### 1. Importar utilidades:
```javascript
const { logActivity } = require('../middleware/logger');
const { getClientIP, parseUserAgent } = require('../utils/utils');
```

### 2. Log manual de actividades específicas:
```javascript
// En un controlador
await logActivity(req, 'APPOINTMENT_CONFIRMED', 'appointments', appointmentId, {
    level: 'INFO',
    additional_data: { doctor_id: doctorId }
});
```

### 3. Log de errores críticos:
```javascript
const { ErrorLog } = require('../models/SystemLog');

await ErrorLog.create({
    user_id: req.user?.id,
    endpoint: req.originalUrl,
    method: req.method,
    error_type: 'PaymentError',
    error_message: 'Payment gateway timeout',
    severity: 'HIGH'
});
```

## 🎯 Beneficios del Sistema

### ✅ **Auditoría Completa**
- Tracking de todas las actividades
- Historial de cambios
- Evidencia para compliance

### ✅ **Seguridad Mejorada**
- Detección de intrusiones
- Análisis de patrones sospechosos
- Evidencia forense

### ✅ **Debugging Eficiente**
- Stack traces completos
- Contexto de errores
- Reproducción de problemas

### ✅ **Monitoreo de Performance**
- Tiempos de respuesta
- Cuellos de botella
- Análisis de carga

### ✅ **Compliance**
- Logs inmutables
- Retención configurable
- Auditoría externa

## 🔧 Configuración Recomendada

### Variables de Entorno:
```env
# Retención de logs (días)
LOG_RETENTION_DAYS=90

# Nivel mínimo de logging
LOG_LEVEL=INFO

# Habilitar logging de requests
ENABLE_REQUEST_LOGGING=true

# Limpeza automática
AUTO_CLEANUP_LOGS=true
```

### Cron Jobs Recomendados:
```bash
# Limpiar logs antiguos diariamente a las 2 AM
0 2 * * * curl -X DELETE "https://api.hospital.com/api/logs/cleanup?days=90"

# Generar reporte de errores críticos semanalmente
0 8 * * 1 curl "https://api.hospital.com/api/logs/errors?severity=CRITICAL&resolved=false"
```

---

**🚀 Sistema implementado y listo para usar!** 

El sistema de logs está completamente integrado y funcionando automáticamente. Solo necesitas ejecutar las migraciones de base de datos para crear las tablas.
