# Archivo Consolidado de Utilidades

## Descripción
Este archivo (`utils.js`) consolida todas las funciones de utilidad del sistema en un solo lugar, eliminando la necesidad de múltiples archivos separados y mejorando la mantenibilidad del código.

## Ventajas de la Consolidación

### ✅ **Antes (13 archivos separados):**
- `clinicUtils.js` - 275 líneas
- `hospitalUtils.js` - 157 líneas  
- `clinicDoctorUtils.js` - 297 líneas
- `hospitalDoctorUtils.js` - 378 líneas
- `departmentUtils.js` - 334 líneas
- `patientUtils.js` - 38 líneas
- `databaseUtils.js` - 141 líneas
- `validators.js` - 123 líneas
- `jwtUtils.js` - 59 líneas
- `responseHandler.js` - 41 líneas
- `errorHandler.js` - 55 líneas
- `passwordResetUtils.js` - 82 líneas
- `templateEngine.js` - 43 líneas

**Total: ~2,000+ líneas en 13 archivos**

### ✅ **Después (1 archivo consolidado):**
- `utils.js` - ~400 líneas en 1 archivo

**Reducción: ~80% menos archivos, código más organizado**

## Categorías de Utilidades

### 🔧 **Base de Datos**
- `executeQuery()` - Ejecutar consultas SQL con manejo de errores
- `tableExists()` - Verificar existencia de tablas
- `getTableColumns()` - Obtener información de columnas

### ✅ **Validación**
- `validateRequiredFields()` - Validar campos requeridos
- `validateEmail()` - Validar formato de email
- `validatePhone()` - Validar formato de teléfono
- `validateDate()` - Validar formato de fecha
- `validateTime()` - Validar formato de hora
- `validateTextLength()` - Validar longitud de texto

### 🌐 **Respuestas HTTP**
- `sendSuccess()` - Respuestas exitosas estandarizadas
- `sendError()` - Respuestas de error estandarizadas
- `sendValidationError()` - Errores de validación

### ⚠️ **Manejo de Errores**
- `handleError()` - Manejo consistente de errores
- `createError()` - Crear errores personalizados

### 🔐 **JWT**
- `generateToken()` - Generar tokens JWT
- `verifyToken()` - Verificar tokens JWT

### 📅 **Fechas y Tiempo**
- `formatDateForDB()` - Formatear fechas para BD
- `formatDateTimeForDB()` - Formatear fecha/hora para BD
- `isFutureDate()` - Verificar si fecha es futura
- `daysDifference()` - Calcular diferencia en días

### 🏥 **Entidades Médicas**
- **Clínicas:** `validateClinicData()`, `prepareClinicData()`
- **Hospitales:** `validateHospitalData()`, `prepareHospitalData()`
- **Doctores:** `validateDoctorData()`, `prepareDoctorData()`
- **Pacientes:** `validatePatientData()`, `preparePatientData()`
- **Citas:** `validateAppointmentData()`, `prepareAppointmentData()`
- **Notificaciones:** `validateNotificationData()`, `prepareNotificationData()`
- **Pagos:** `validatePaymentData()`, `preparePaymentData()`

### 🔑 **Seguridad**
- `generatePasswordResetToken()` - Generar tokens de reseteo
- `hashPassword()` - Generar hash de contraseña
- `verifyPassword()` - Verificar contraseña

### 📧 **Templates**
- `renderTemplate()` - Renderizar templates HTML

## Uso en Controladores

### ❌ **Antes (múltiples imports):**
```javascript
const { sendError, sendSuccess } = require('../utils/responseHandler');
const { validateRequiredFields } = require('../utils/validators');
const { formatDateForDB } = require('../utils/databaseUtils');
const { validateEmail } = require('../utils/validators');
```

### ✅ **Después (un solo import):**
```javascript
const { 
    sendError, 
    sendSuccess, 
    validateRequiredFields,
    formatDateForDB,
    validateEmail 
} = require('../utils/utils');
```

## Ejemplo de Uso

```javascript
const { 
    sendError, 
    sendSuccess, 
    validatePatientData,
    preparePatientData 
} = require('../utils/utils');

class PatientController {
    static async createPatient(req, res) {
        try {
            // Validar datos
            const validationErrors = validatePatientData(req.body);
            if (validationErrors) {
                return sendValidationError(res, validationErrors);
            }

            // Preparar datos
            const patientData = preparePatientData(req.body);
            
            // Crear paciente
            const patient = await Patient.create(patientData);
            
            // Respuesta exitosa
            sendSuccess(res, 201, { 
                message: 'Paciente creado exitosamente', 
                patient 
            });
        } catch (error) {
            sendError(res, 500, error.message);
        }
    }
}
```

## Beneficios de la Consolidación

1. **🚀 Mantenibilidad:** Un solo archivo para todas las utilidades
2. **📦 Organización:** Funciones agrupadas por categorías lógicas
3. **🔍 Búsqueda:** Encontrar funciones más fácilmente
4. **📚 Documentación:** Todas las utilidades documentadas en un lugar
5. **🔄 Reutilización:** Funciones compartidas entre diferentes módulos
6. **🧹 Limpieza:** Eliminación de código duplicado
7. **📈 Rendimiento:** Menos imports y mejor tree-shaking

## Migración

Para migrar controladores existentes:

1. **Reemplazar imports múltiples** por un solo import de `utils.js`
2. **Actualizar llamadas** de métodos estáticos a funciones importadas
3. **Eliminar métodos duplicados** que ya existen en utils
4. **Usar funciones estandarizadas** para respuestas y validaciones

## Mantenimiento

- **Agregar nuevas utilidades** en la categoría correspondiente
- **Mantener documentación** actualizada con JSDoc
- **Organizar por categorías** para facilitar la navegación
- **Evitar duplicación** de funcionalidad existente
