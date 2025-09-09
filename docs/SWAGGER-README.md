# 📚 Documentación Swagger - API de Citas Médicas

## 🎯 Descripción

Esta documentación proporciona una interfaz interactiva completa para explorar y probar todos los endpoints de la API de Citas Médicas. Utiliza **OpenAPI 3.0** y **Swagger UI** para ofrecer una experiencia de desarrollo superior.

## 🚀 Características

### ✨ **Interfaz Interactiva**
- **Prueba en tiempo real**: Ejecuta requests directamente desde el navegador
- **Autenticación integrada**: Sistema JWT con tokens automáticos
- **Validación automática**: Verifica formatos y tipos de datos
- **Ejemplos predefinidos**: Requests y responses de ejemplo

### 📋 **Documentación Completa**
- **Esquemas detallados**: Modelos de datos con validaciones
- **Códigos de respuesta**: Todos los posibles estados HTTP
- **Parámetros de consulta**: Filtros, paginación y búsqueda
- **Headers requeridos**: Autenticación y tipos de contenido

### 🔐 **Seguridad**
- **JWT Bearer Token**: Autenticación estándar
- **Roles y permisos**: Control de acceso por endpoint
- **Refresh tokens**: Renovación automática de sesiones
- **Validación de entrada**: Sanitización de datos

## 📖 Cómo Usar

### 1. **Acceder a la Documentación**
```bash
# Iniciar el servidor
npm run dev

# Abrir en el navegador
http://localhost:3000/api-docs
```

### 2. **Autenticación**
1. **Obtener token**: Usa el endpoint `/auth/login`
2. **Copiar token**: Copia el `access_token` de la respuesta
3. **Autorizar**: Haz clic en "Authorize" en Swagger UI
4. **Pegar token**: Pega el token en el campo "Bearer"
5. **Confirmar**: Haz clic en "Authorize"

### 3. **Probar Endpoints**
1. **Expandir sección**: Haz clic en el endpoint que quieras probar
2. **Configurar parámetros**: Completa los campos requeridos
3. **Ejecutar**: Haz clic en "Try it out"
4. **Ver respuesta**: Revisa el código de estado y datos

## 🏗️ Estructura de la API

### 🔐 **Autenticación**
- `POST /auth/login` - Iniciar sesión
- `POST /auth/refresh-token` - Renovar token
- `POST /auth/logout` - Cerrar sesión
- `POST /auth/logout-all-devices` - Cerrar todas las sesiones
- `GET /auth/verify` - Verificar autenticación
- `GET /auth/session-info` - Información de sesión
- `POST /auth/change-password` - Cambiar contraseña

### 👥 **Usuarios**
- `GET /users` - Listar usuarios
- `GET /users/{id}` - Obtener usuario
- `POST /users` - Crear usuario
- `PUT /users/{id}` - Actualizar usuario
- `DELETE /users/{id}` - Eliminar usuario

### 🏥 **Doctores**
- `GET /doctors` - Listar doctores
- `GET /doctors/{id}` - Obtener doctor
- `POST /doctors` - Crear doctor
- `PUT /doctors/{id}` - Actualizar doctor
- `DELETE /doctors/{id}` - Eliminar doctor
- `GET /doctors/specialty/{id}` - Doctores por especialidad
- `GET /doctors/profile/me` - Perfil del doctor autenticado

### 📅 **Citas**
- `POST /appointments` - Crear cita
- `GET /appointments/{id}` - Obtener cita
- `PUT /appointments/{id}` - Actualizar cita
- `DELETE /appointments/{id}` - Eliminar cita
- `PATCH /appointments/{id}/status` - Cambiar estado
- `GET /appointments/patient/{id}` - Citas de paciente
- `GET /appointments/doctor/{id}` - Citas de doctor
- `GET /appointments/check/availability` - Verificar disponibilidad

### 🏥 **Hospitales y Clínicas**
- `GET /hospitals` - Listar hospitales
- `GET /clinics` - Listar clínicas
- `GET /specialties` - Listar especialidades
- `GET /departments` - Listar departamentos

### 💊 **Historial Médico**
- `GET /medical-records` - Listar registros
- `POST /medical-records` - Crear registro
- `GET /medical-records/{id}` - Obtener registro
- `PUT /medical-records/{id}` - Actualizar registro

### 💰 **Pagos**
- `GET /payments` - Listar pagos
- `POST /payments` - Crear pago
- `GET /payments/{id}` - Obtener pago
- `PUT /payments/{id}` - Actualizar pago

### ⭐ **Reseñas**
- `GET /reviews` - Listar reseñas
- `POST /reviews` - Crear reseña
- `GET /reviews/{id}` - Obtener reseña
- `PUT /reviews/{id}` - Actualizar reseña

## 🔧 Configuración

### **Instalación de Dependencias**
```bash
npm install swagger-jsdoc swagger-ui-express
```

### **Configuración en app.js**
```javascript
const { swaggerSpec, swaggerUi, swaggerUiOptions } = require('./config/swagger');

// Configurar Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// Endpoint para especificación JSON
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});
```

### **Personalización**
Edita `src/config/swagger.js` para:
- Cambiar información de la API
- Agregar nuevos esquemas
- Modificar estilos de la interfaz
- Configurar interceptores

## 📝 JSDoc para Documentación Automática

### **Ejemplo en Rutas**
```javascript
/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión de usuario
 * @access  Public
 * @param   {string} identifier - Email o nombre de usuario
 * @param   {string} password - Contraseña del usuario
 * @returns {object} 200 - Login exitoso
 * @returns {object} 400 - Credenciales inválidas
 * @returns {object} 401 - Usuario inactivo
 */
router.post('/login', AuthController.login);
```

### **Ejemplo en Controladores**
```javascript
/**
 * @description Inicia sesión de un usuario
 * @param {object} req - Request object
 * @param {string} req.body.identifier - Email o username
 * @param {string} req.body.password - Contraseña
 * @param {object} res - Response object
 * @returns {object} Respuesta con token y datos del usuario
 */
static async login(req, res) {
    // Implementación...
}
```

## 🎨 Personalización de la Interfaz

### **Estilos CSS Personalizados**
```css
.swagger-ui .info .title { 
    color: #2c3e50; 
    font-size: 36px; 
}

.swagger-ui .opblock.opblock-post .opblock-summary-method { 
    background: #49cc90; 
}
```

### **Opciones de Swagger UI**
```javascript
const swaggerUiOptions = {
    explorer: true,
    docExpansion: 'list',
    filter: true,
    showRequestHeaders: true,
    tryItOutEnabled: true
};
```

## 🔍 Endpoints de Información

### **Información de la API**
```bash
GET /api/info
```
Retorna información general de la API, endpoints disponibles y contacto.

### **Especificación JSON**
```bash
GET /api-docs.json
```
Descarga la especificación OpenAPI en formato JSON.

### **Redirección a Documentación**
```bash
GET /docs
```
Redirige a la interfaz de Swagger UI.

## 🚨 Códigos de Error

### **Errores Comunes**
- `400` - Bad Request (datos inválidos)
- `401` - Unauthorized (token inválido)
- `403` - Forbidden (sin permisos)
- `404` - Not Found (recurso no existe)
- `500` - Internal Server Error (error del servidor)

### **Formato de Error**
```json
{
    "success": false,
    "message": "Descripción del error",
    "error": "CODIGO_ERROR",
    "details": {
        "field": "campo_specifico",
        "message": "mensaje_detallado"
    }
}
```

## 🧪 Testing

### **Script de Prueba**
```bash
node scripts/test-swagger.js
```

### **Endpoints de Prueba**
- `/api/info` - Verificar información de la API
- `/api-docs.json` - Verificar especificación
- `/api-docs` - Verificar interfaz de Swagger

## 📚 Recursos Adicionales

### **Documentación Oficial**
- [OpenAPI 3.0 Specification](https://swagger.io/specification/)
- [Swagger JSDoc](https://github.com/Surnet/swagger-jsdoc)
- [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)

### **Herramientas Relacionadas**
- [Swagger Editor](https://editor.swagger.io/) - Editor online
- [Swagger Codegen](https://github.com/swagger-api/swagger-codegen) - Generador de código
- [Postman](https://www.postman.com/) - Cliente API alternativo

## 🤝 Contribución

### **Agregar Nuevos Endpoints**
1. Documenta la ruta con JSDoc
2. Agrega el esquema en `swagger.js`
3. Incluye ejemplos de request/response
4. Actualiza esta documentación

### **Reportar Issues**
- Usa el sistema de issues del proyecto
- Incluye capturas de pantalla si es necesario
- Describe el comportamiento esperado vs actual

## 📞 Soporte

### **Contacto**
- **Email**: soporte@citasmedicas.com
- **Documentación**: https://api.citasmedicas.com/docs
- **Issues**: https://github.com/citasmedicas/api/issues

### **Horarios de Soporte**
- **Lunes a Viernes**: 9:00 AM - 6:00 PM
- **Respuesta**: Dentro de 24 horas
- **Urgencias**: Contacto directo por email

---

**🎉 ¡Disfruta explorando la API con Swagger!**
