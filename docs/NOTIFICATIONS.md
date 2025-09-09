# 🔔 Sistema de Notificaciones con WebSocket

## 📋 Descripción General

El sistema de notificaciones implementa comunicación en tiempo real usando WebSockets (Socket.IO) para enviar notificaciones instantáneas a los usuarios. Las notificaciones se almacenan en la base de datos y se transmiten en tiempo real a través de WebSockets.

## 🏗️ Arquitectura del Sistema

### Componentes Principales:

1. **`Notification` Model** - Manejo de datos en la base de datos
2. **`NotificationController`** - Lógica de negocio y validaciones
3. **`WebSocketService`** - Servicio de WebSocket para comunicación en tiempo real
4. **`NotificationService`** - Servicio de notificaciones automáticas y programadas
5. **`notificationRoutes`** - Endpoints de la API REST

## 📊 Estructura de la Base de Datos

```sql
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('appointment', 'reminder', 'system', 'medical') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## 🔌 WebSocket Events

### Eventos del Cliente al Servidor:

- **`authenticate`** - Autenticar usuario
- **`join_user_room`** - Unirse a sala de usuario específico
- **`join_system_room`** - Unirse a notificaciones del sistema
- **`ping`** - Mantener conexión activa

### Eventos del Servidor al Cliente:

- **`authenticated`** - Confirmación de autenticación
- **`new_notification`** - Nueva notificación creada
- **`notification_updated`** - Notificación actualizada
- **`notification_read`** - Notificación marcada como leída
- **`appointment_notification`** - Notificación de cita
- **`reminder_notification`** - Notificación de recordatorio
- **`system_notification`** - Notificación del sistema
- **`medical_notification`** - Notificación médica
- **`pong`** - Respuesta al ping

## 🚀 API Endpoints

### Crear Notificaciones

```http
POST /api/notifications
POST /api/notifications/bulk
```

### Obtener Notificaciones

```http
GET /api/notifications/:id
GET /api/notifications/user/:user_id
GET /api/notifications/user/:user_id/unread
GET /api/notifications/user/:user_id/recent
GET /api/notifications/type/:type
GET /api/notifications/user/:user_id/unread-count
GET /api/notifications/user/:user_id/stats
```

### Actualizar Notificaciones

```http
PUT /api/notifications/:id
PATCH /api/notifications/:id/read
PATCH /api/notifications/:id/unread
PATCH /api/notifications/user/:user_id/read-all
```

### Eliminar Notificaciones

```http
DELETE /api/notifications/:id
DELETE /api/notifications/user/:user_id/cleanup
```

## 📝 Tipos de Notificaciones

### 1. **Appointment** - Notificaciones de Citas
- Confirmaciones de citas
- Cancelaciones
- Cambios de horario
- Recordatorios

### 2. **Reminder** - Recordatorios
- Recordatorios de citas
- Recordatorios de pagos
- Recordatorios de medicamentos

### 3. **System** - Notificaciones del Sistema
- Mantenimiento programado
- Actualizaciones del sistema
- Información general

### 4. **Medical** - Notificaciones Médicas
- Resultados de laboratorio
- Actualizaciones de historial médico
- Prescripciones

## 🔧 Configuración del Cliente

### Conexión WebSocket

```javascript
const socket = io();

// Autenticar usuario
socket.emit('authenticate', { user_id: 123 });

// Unirse a sala de usuario
socket.emit('join_user_room', { user_id: 123 });

// Escuchar notificaciones
socket.on('new_notification', (notification) => {
    console.log('Nueva notificación:', notification);
});
```

### Manejo de Eventos

```javascript
// Notificaciones de citas
socket.on('appointment_notification', (data) => {
    showAppointmentNotification(data);
});

// Notificaciones del sistema
socket.on('system_notification', (data) => {
    showSystemNotification(data);
});

// Notificaciones médicas
socket.on('medical_notification', (data) => {
    showMedicalNotification(data);
});
```

## 📊 Funcionalidades Avanzadas

### 1. **Notificaciones Automáticas**
- Recordatorios de citas (30 min y 1 hora antes)
- Limpieza automática de notificaciones antiguas
- Verificación periódica de citas próximas

### 2. **Notificaciones Masivas**
- Envío a múltiples usuarios
- Filtrado por tipo o grupo
- Programación de notificaciones

### 3. **Estadísticas y Análisis**
- Conteo de notificaciones no leídas
- Distribución por tipo
- Actividad reciente

### 4. **Gestión de Estado**
- Marcado como leído/no leído
- Eliminación selectiva
- Limpieza automática

## 🧪 Pruebas y Demostración

### Página de Pruebas

Accede a `/notifications.html` para probar el sistema:

1. **Autenticación**: Ingresa tu ID de usuario
2. **Conexión WebSocket**: Únete a salas de notificaciones
3. **Crear Notificaciones**: Prueba diferentes tipos
4. **Ver en Tiempo Real**: Observa las notificaciones instantáneas

### Ejemplo de Uso con Postman

```json
{
    "user_id": 1,
    "title": "Nueva Cita Programada",
    "message": "Tu cita ha sido confirmada para mañana a las 10:00 AM",
    "type": "appointment"
}
```

## 🔒 Seguridad y Validaciones

### Validaciones Implementadas:

- ✅ Verificación de existencia de usuario
- ✅ Validación de tipos de notificación
- ✅ Verificación de permisos de usuario
- ✅ Sanitización de datos de entrada

### Autenticación WebSocket:

- Autenticación por ID de usuario
- Salas privadas por usuario
- Verificación de conexión activa

## 📱 Integración con Frontend

### React/Vue/Angular

```javascript
// Hook personalizado para React
function useNotifications(userId) {
    const [notifications, setNotifications] = useState([]);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const newSocket = io();
        
        newSocket.emit('authenticate', { user_id: userId });
        newSocket.emit('join_user_room', { user_id: userId });
        
        newSocket.on('new_notification', (notification) => {
            setNotifications(prev => [notification, ...prev]);
        });
        
        setSocket(newSocket);
        
        return () => newSocket.close();
    }, [userId]);

    return { notifications, socket };
}
```

### Vanilla JavaScript

```javascript
class NotificationManager {
    constructor(userId) {
        this.userId = userId;
        this.socket = null;
        this.notifications = [];
        this.init();
    }

    init() {
        this.socket = io();
        this.socket.emit('authenticate', { user_id: this.userId });
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.socket.on('new_notification', (notification) => {
            this.addNotification(notification);
            this.showToast(notification);
        });
    }

    addNotification(notification) {
        this.notifications.unshift(notification);
        this.renderNotifications();
    }
}
```

## 🚨 Manejo de Errores

### Errores Comunes:

1. **Conexión Perdida**
   - Reconexión automática
   - Notificación al usuario
   - Estado de conexión visible

2. **Autenticación Fallida**
   - Validación de ID de usuario
   - Mensaje de error claro
   - Reintento de autenticación

3. **Notificaciones Duplicadas**
   - Verificación de ID único
   - Prevención de duplicados
   - Limpieza automática

## 📈 Monitoreo y Logs

### Logs del Sistema:

```javascript
// Conexiones WebSocket
console.log(`Usuario conectado: ${socket.id}`);
console.log(`Usuario ${userId} autenticado en socket ${socket.id}`);

// Notificaciones enviadas
console.log(`Recordatorio enviado para cita ${appointmentId}`);

// Estadísticas de conexión
console.log(`Total conexiones: ${io.engine.clientsCount}`);
```

### Métricas de Rendimiento:

- Número de conexiones activas
- Tiempo de respuesta de notificaciones
- Tasa de entrega exitosa
- Uso de memoria y CPU

## 🔄 Mantenimiento y Limpieza

### Tareas Programadas:

- **Cada 15 minutos**: Verificar citas próximas
- **Diariamente a las 2 AM**: Limpiar notificaciones antiguas
- **Cada 30 segundos**: Ping/Pong para mantener conexiones

### Limpieza Automática:

```javascript
// Eliminar notificaciones leídas de más de 30 días
await Notification.deleteOld(userId, 30);
```

## 🎯 Casos de Uso Comunes

### 1. **Recordatorio de Cita**
```javascript
// Enviar recordatorio 30 minutos antes
await notificationService.sendAppointmentReminder(appointment, 30);
```

### 2. **Notificación del Sistema**
```javascript
// Notificar mantenimiento programado
await notificationService.sendSystemNotification(
    userId, 
    'Mantenimiento Programado', 
    'El sistema estará en mantenimiento mañana de 2:00 AM a 4:00 AM'
);
```

### 3. **Confirmación de Pago**
```javascript
// Notificar pago exitoso
await notificationService.sendSystemNotification(
    userId,
    'Pago Confirmado',
    'Tu pago de $150.00 ha sido procesado exitosamente'
);
```

## 🔮 Futuras Mejoras

### Funcionalidades Planificadas:

1. **Notificaciones Push** - Integración con FCM/APNS
2. **Plantillas Personalizables** - Sistema de plantillas HTML
3. **Programación Avanzada** - Notificaciones con fecha/hora específica
4. **Filtros Inteligentes** - Preferencias de usuario por tipo
5. **Análisis Avanzado** - Métricas detalladas de engagement
6. **Integración con Email** - Notificaciones por correo electrónico

## 📚 Recursos Adicionales

- [Documentación de Socket.IO](https://socket.io/docs/)
- [Guía de WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [Patrones de Notificaciones](https://www.nngroup.com/articles/notification-systems/)
- [Mejores Prácticas de UX](https://www.smashingmagazine.com/2016/05/better-notification-ux/)

---

**Sistema de Notificaciones v1.0** - Implementado con WebSockets para comunicación en tiempo real
