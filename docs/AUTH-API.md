# API de Autenticación

## Descripción
Sistema de autenticación robusto con refresh tokens, cookies seguras y manejo de sesiones múltiples.

## Características Principales

### 🔐 **Sistema de Tokens Dual**
- **Access Token**: Corta duración (1 hora) para operaciones
- **Refresh Token**: Larga duración (7-30 días) para renovar access tokens

### 🍪 **Cookies Seguras**
- `httpOnly`: Previene acceso desde JavaScript
- `secure`: Solo HTTPS en producción
- `sameSite`: Protección contra CSRF
- `maxAge`: Expiración configurable

### 📱 **Manejo de Múltiples Dispositivos**
- Usuario puede estar logueado en varios dispositivos
- Logout individual o de todos los dispositivos
- Control de sesiones activas

### 🛡️ **Seguridad Avanzada**
- Rate limiting en endpoints críticos
- Invalidación de tokens al cambiar contraseña
- Rotación automática de refresh tokens

## Endpoints

### 🔓 **Rutas Públicas**

#### 1. Login de Usuario
```http
POST /api/auth/login
```

**Body:**
```json
{
    "email": "usuario@ejemplo.com",     // Opcional si se proporciona username
    "username": "usuario123",           // Opcional si se proporciona email
    "password": "contraseña123",
    "rememberMe": false
}
```

**Nota:** Debe proporcionar **email** O **username**, no ambos. La contraseña es obligatoria.

**Ejemplos de uso:**

**Login con Email:**
```json
{
    "email": "usuario@ejemplo.com",
    "password": "contraseña123"
}
```

**Login con Username:**
```json
{
    "username": "usuario123",
    "password": "contraseña123"
}
```

**Login con "Recordarme":**
```json
{
    "username": "usuario123",
    "password": "contraseña123",
    "rememberMe": true
}
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Login exitoso",
    "data": {
        "user": {
            "id": 1,
            "username": "usuario",
            "email": "usuario@ejemplo.com",
            "role": "patient",
            "isActive": true
        },
        "tokens": {
            "accessToken": "eyJhbGciOiJIUzI1NiIs...",
            "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
            "expiresIn": "1h",
            "refreshExpiresIn": "7d"
        }
    }
}
```

**Cookies Establecidas:**
- `accessToken`: Token de acceso
- `refreshToken`: Token de renovación

#### 2. Renovar Access Token
```http
POST /api/auth/refresh-token
```

**Body:**
```json
{
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Token renovado exitosamente",
    "data": {
        "accessToken": "eyJhbGciOiJIUzI1NiIs...",
        "expiresIn": "1h"
    }
}
```

#### 3. Solicitar Reseteo de Contraseña
```http
POST /api/auth/request-password-reset
```

**Body:**
```json
{
    "email": "usuario@ejemplo.com"
}
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Si el email existe, recibirás un correo de recuperación",
    "data": {}
}
```

### 🔒 **Rutas Protegidas**

#### 4. Logout (Dispositivo Actual)
```http
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Logout exitoso",
    "data": {}
}
```

**Cookies Limpiadas:**
- `accessToken` eliminado
- `refreshToken` eliminado

#### 5. Logout de Todos los Dispositivos
```http
POST /api/auth/logout-all-devices
Authorization: Bearer <accessToken>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Logout de todos los dispositivos exitoso",
    "data": {}
}
```

#### 6. Verificar Autenticación
```http
GET /api/auth/verify
Authorization: Bearer <accessToken>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Usuario autenticado",
    "data": {
        "user": {
            "id": 1,
            "username": "usuario",
            "email": "usuario@ejemplo.com",
            "role": "patient",
            "isActive": true,
            "lastLogin": "2024-01-15T10:30:00Z",
            "createdAt": "2024-01-01T00:00:00Z"
        }
    }
}
```

#### 7. Información de Sesión
```http
GET /api/auth/session-info
Authorization: Bearer <accessToken>
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Información de sesión obtenida",
    "data": {
        "session": {
            "userId": 1,
            "lastActivity": "2024-01-15T10:30:00Z",
            "deviceInfo": "Chrome 120.0.0.0",
            "ipAddress": "192.168.1.100",
            "userAgent": "Mozilla/5.0..."
        }
    }
}
```

#### 8. Cambiar Contraseña
```http
POST /api/auth/change-password
Authorization: Bearer <accessToken>
```

**Body:**
```json
{
    "currentPassword": "contraseña123",
    "newPassword": "nuevaContraseña456"
}
```

**Respuesta Exitosa (200):**
```json
{
    "success": true,
    "message": "Contraseña cambiada exitosamente. Se ha cerrado sesión en todos los dispositivos.",
    "data": {}
}
```

## Flujo de Autenticación

### 1. **Login Inicial**
```
Usuario → POST /login → Recibe access + refresh tokens
```

### 2. **Uso Normal**
```
Cliente → Usa access token → API responde
```

### 3. **Token Expirado**
```
Cliente → Token expirado → POST /refresh-token → Nuevo access token
```

### 4. **Logout**
```
Cliente → POST /logout → Tokens invalidados → Cookies limpiadas
```

## Configuración de Variables de Entorno

```env
# JWT Secrets (¡CAMBIAR EN PRODUCCIÓN!)
JWT_SECRET=your-super-secret-access-token-key
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key

# Expiración de Tokens
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Configuración de Cookies
COOKIE_DOMAIN=localhost
NODE_ENV=development
```

## Middleware de Autenticación

### **Uso Básico**
```javascript
const { authenticateToken } = require('../middleware/auth');

router.get('/protected', authenticateToken, (req, res) => {
    // req.user contiene información del usuario autenticado
    res.json({ message: 'Ruta protegida', user: req.user });
});
```

### **Verificación de Roles**
```javascript
const { requireRole } = require('../middleware/auth');

router.get('/admin-only', 
    authenticateToken, 
    requireRole('admin'), 
    (req, res) => {
        res.json({ message: 'Solo para admins' });
    }
);
```

### **Verificación de Propiedad**
```javascript
const { requireOwnershipOrAdmin } = require('../middleware/auth');

router.get('/profile/:id', 
    authenticateToken, 
    requireOwnershipOrAdmin('id'), 
    (req, res) => {
        // Solo el propietario o admin puede acceder
        res.json({ message: 'Perfil del usuario' });
    }
);
```

## Seguridad

### **Protección CSRF**
- Cookies con `sameSite: 'strict'`
- Tokens en headers Authorization

### **Rate Limiting**
- Login: 5 intentos por 15 minutos
- Refresh: 10 renovaciones por 15 minutos
- Password Reset: 3 solicitudes por hora

### **Invalidación de Tokens**
- Al cambiar contraseña
- Al hacer logout
- Al expirar refresh token

### **Cookies Seguras**
- `httpOnly`: Previene XSS
- `secure`: Solo HTTPS
- `sameSite`: Previene CSRF

## Ejemplos de Uso

### **Frontend (JavaScript)**
```javascript
// Login con email
const loginWithEmail = async (email, password, rememberMe = false) => {
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Importante para cookies
        body: JSON.stringify({ email, password, rememberMe })
    });
    
    if (response.ok) {
        const data = await response.json();
        // Los tokens se guardan automáticamente en cookies
        return data.data.user;
    }
    
    throw new Error('Login fallido');
};

// Login con username
const loginWithUsername = async (username, password, rememberMe = false) => {
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Importante para cookies
        body: JSON.stringify({ username, password, rememberMe })
    });
    
    if (response.ok) {
        const data = await response.json();
        // Los tokens se guardan automáticamente en cookies
        return data.data.user;
    }
    
    throw new Error('Login fallido');
};

// Login flexible (acepta email o username)
const login = async (identifier, password, rememberMe = false) => {
    const body = { password, rememberMe };
    
    // Determinar si es email o username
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

// Verificar autenticación
const checkAuth = async () => {
    try {
        const response = await fetch('/api/auth/verify', {
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            return data.data.user;
        }
        
        return null;
    } catch (error) {
        return null;
    }
};

// Logout
const logout = async () => {
    await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
    });
    
    // Redirigir al login
    window.location.href = '/login';
};
```

### **Interceptor para Renovación Automática**
```javascript
// Interceptor para renovar tokens automáticamente
const setupAuthInterceptor = () => {
    // Interceptar respuestas 401
    const originalFetch = window.fetch;
    
    window.fetch = async (...args) => {
        const response = await originalFetch(...args);
        
        if (response.status === 401) {
            // Intentar renovar token
            try {
                const refreshResponse = await fetch('/api/auth/refresh-token', {
                    method: 'POST',
                    credentials: 'include'
                });
                
                if (refreshResponse.ok) {
                    // Reintentar request original
                    return await originalFetch(...args);
                }
            } catch (error) {
                // Redirigir al login
                window.location.href = '/login';
            }
        }
        
        return response;
    };
};
```

## Manejo de Errores

### **Códigos de Estado HTTP**
- `200`: Operación exitosa
- `400`: Error de validación
- `401`: No autenticado o token inválido
- `403`: Acceso denegado
- `429`: Rate limit excedido
- `500`: Error interno del servidor

### **Respuestas de Error**
```json
{
    "success": false,
    "error": "Mensaje de error",
    "details": ["Detalles adicionales"]
}
```

## Consideraciones de Producción

1. **Cambiar secrets JWT** por valores seguros únicos
2. **Configurar HTTPS** para cookies seguras
3. **Implementar rate limiting** en el servidor
4. **Monitorear logs** de autenticación
5. **Configurar expiración** apropiada para tokens
6. **Implementar blacklist** de tokens revocados
7. **Configurar CORS** apropiadamente
8. **Implementar auditoría** de sesiones
