# 🔐 Sistema de Login Flexible

## Descripción
El sistema de autenticación ahora permite a los usuarios iniciar sesión utilizando **email** O **username**, proporcionando mayor flexibilidad y mejor experiencia de usuario.

## ✨ Características

### 🔓 **Múltiples Formas de Identificación**
- **Email**: `usuario@ejemplo.com`
- **Username**: `usuario123`
- **Contraseña**: Siempre requerida

### 🎯 **Validación Inteligente**
- El sistema detecta automáticamente si el identificador es un email o username
- No es necesario especificar el tipo de identificador
- Previene errores de usuario

### 🛡️ **Seguridad Mantenida**
- Misma validación de contraseñas
- Mismos tokens JWT
- Misma gestión de sesiones

## 📝 Formas de Uso

### **1. Login con Email**
```json
POST /api/auth/login
{
    "email": "usuario@ejemplo.com",
    "password": "contraseña123"
}
```

### **2. Login con Username**
```json
POST /api/auth/login
{
    "username": "usuario123",
    "password": "contraseña123"
}
```

### **3. Login con "Recordarme"**
```json
POST /api/auth/login
{
    "username": "usuario123",
    "password": "contraseña123",
    "rememberMe": true
}
```

## 🚀 Implementación Frontend

### **Función de Login Flexible**
```javascript
const login = async (identifier, password, rememberMe = false) => {
    const body = { password, rememberMe };
    
    // Determinar automáticamente si es email o username
    if (identifier.includes('@')) {
        body.email = identifier;
    } else {
        body.username = identifier;
    }
    
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
    });
    
    if (response.ok) {
        const data = await response.json();
        return data.data.user;
    }
    
    throw new Error('Login fallido');
};
```

### **Uso en Formularios**
```javascript
// El usuario puede escribir email o username en el mismo campo
const handleLogin = async (e) => {
    e.preventDefault();
    
    const identifier = document.getElementById('identifier').value; // email o username
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    try {
        const user = await login(identifier, password, rememberMe);
        console.log('Usuario logueado:', user);
        // Redirigir o actualizar UI
    } catch (error) {
        console.error('Error de login:', error);
        // Mostrar error al usuario
    }
};
```

### **HTML del Formulario**
```html
<form id="loginForm" onsubmit="handleLogin(event)">
    <div class="form-group">
        <label for="identifier">Email o Username</label>
        <input 
            type="text" 
            id="identifier" 
            name="identifier" 
            placeholder="usuario@ejemplo.com o usuario123"
            required
        >
    </div>
    
    <div class="form-group">
        <label for="password">Contraseña</label>
        <input 
            type="password" 
            id="password" 
            name="password" 
            required
        >
    </div>
    
    <div class="form-group">
        <label>
            <input type="checkbox" id="rememberMe" name="rememberMe">
            Recordarme
        </label>
    </div>
    
    <button type="submit">Iniciar Sesión</button>
</form>
```

## 🧪 Pruebas

### **Script de Pruebas Automatizadas**
```bash
# Instalar dependencias
npm install axios

# Ejecutar todas las pruebas
node scripts/test-auth-login.js

# Probar usuario específico
node scripts/test-auth-login.js usuario@ejemplo.com password123

# Probar con "recordarme"
node scripts/test-auth-login.js usuario123 password123 true
```

### **Casos de Prueba Incluidos**
- ✅ Login con email
- ✅ Login con username
- ✅ Login con "recordarme"
- ✅ Verificación de autenticación
- ✅ Logout
- ❌ Casos de error (sin contraseña, sin identificador, credenciales inválidas)

## 🔧 Configuración

### **Variables de Entorno**
```env
# JWT Secrets
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key

# Expiración de Tokens
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Configuración de Cookies
NODE_ENV=development
COOKIE_DOMAIN=localhost
```

### **Dependencias Requeridas**
```json
{
  "dependencies": {
    "jsonwebtoken": "^9.0.0",
    "cookie-parser": "^1.4.6",
    "express": "^4.18.0"
  }
}
```

## 📱 Casos de Uso

### **1. Usuario Prefiere Username**
- Más fácil de recordar
- No expone información personal
- Ideal para usuarios frecuentes

### **2. Usuario Prefiere Email**
- Más profesional
- Fácil de recordar si es su email principal
- Ideal para usuarios ocasionales

### **3. Migración de Sistemas**
- Compatible con sistemas existentes
- Permite transición gradual
- No rompe funcionalidad actual

## 🛡️ Consideraciones de Seguridad

### **Validación de Entrada**
- Sanitización de datos
- Prevención de inyección SQL
- Validación de formato

### **Rate Limiting**
- Límite de intentos de login
- Prevención de ataques de fuerza bruta
- Bloqueo temporal de cuentas

### **Auditoría**
- Log de intentos de login
- Registro de dispositivos
- Monitoreo de actividad sospechosa

## 🔄 Migración desde Sistema Anterior

### **Cambios Mínimos**
1. **Frontend**: Actualizar formularios para aceptar email o username
2. **Backend**: El controlador ya maneja ambos casos
3. **Base de Datos**: No requiere cambios

### **Compatibilidad**
- ✅ Funciona con usuarios existentes
- ✅ Mantiene tokens JWT actuales
- ✅ No afecta sesiones activas

## 📊 Métricas y Monitoreo

### **Logs de Autenticación**
```javascript
// Ejemplo de log
{
    timestamp: "2024-01-15T10:30:00Z",
    action: "login",
    identifier: "usuario123",
    identifierType: "username", // o "email"
    success: true,
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0..."
}
```

### **Estadísticas**
- Porcentaje de login por email vs username
- Tiempo promedio de autenticación
- Tasa de éxito por tipo de identificador

## 🚀 Próximas Mejoras

### **Funcionalidades Planificadas**
- [ ] Login con número de teléfono
- [ ] Autenticación de dos factores (2FA)
- [ ] Login social (Google, Facebook)
- [ ] Biometría (huella dactilar, Face ID)

### **Optimizaciones**
- [ ] Cache de usuarios frecuentes
- [ ] Predicción de tipo de identificador
- [ ] Autocompletado inteligente

## 📞 Soporte

### **Problemas Comunes**
1. **Error de validación**: Verificar que se proporcione email O username
2. **Credenciales incorrectas**: Verificar contraseña y estado del usuario
3. **Problemas de cookies**: Verificar configuración de CORS y cookies

### **Debugging**
```javascript
// Habilitar logs detallados
console.log('Login attempt:', { identifier, identifierType, hasPassword: !!password });

// Verificar respuesta del servidor
console.log('Server response:', response.data);
```

---

**🎯 El sistema de login flexible mejora significativamente la experiencia del usuario mientras mantiene la seguridad y robustez del sistema de autenticación.**
