# API Citas Médicas 🏥

API REST para gestión de citas médicas con Node.js, Express y MySQL.

## 🚀 Configuración Inicial

### 1. Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto con:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=citas_medicas_db

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Base de Datos
```bash
# Opción 1: Script automático
npm run setup-db

# Opción 2: Manual (MySQL)
mysql -u root -p < database_schema.sql
```

### 4. Iniciar Servidor
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## 📊 Estructura de la Base de Datos

- **`users`** - Usuarios del sistema
- **`doctors`** - Información de doctores
- **`patients`** - Información de pacientes
- **`hospitals`** - Hospitales
- **`clinics`** - Clínicas
- **`appointments`** - Citas médicas
- **`specialties`** - Especialidades médicas
- **`schedules`** - Horarios disponibles
- **`medical_records`** - Historial médico
- **`notifications`** - Notificaciones
- **`payments`** - Pagos
- **`reviews`** - Reseñas

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo con nodemon
- `npm start` - Servidor de producción
- `npm run setup-db` - Configurar base de datos
- `npm test` - Ejecutar tests

## 🌐 Endpoints

- `GET /api/users` - Listar usuarios
- `POST /api/users` - Crear usuario
- `GET /api/users/:id` - Obtener usuario por ID
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

## 📱 Módulos de la App Móvil

### Para Pacientes:
1. **Perfil** - Información personal y médica
2. **Mapas** - Ubicación de hospitales/clínicas
3. **Calendario** - Agendar citas con horarios disponibles
4. **Notificaciones** - Bandeja de notificaciones
5. **Historial** - Historial de citas médicas

## 🛠️ Tecnologías

- **Backend:** Node.js, Express
- **Base de Datos:** MySQL
- **Autenticación:** JWT
- **Validación:** Joi
- **Seguridad:** Helmet, CORS
- **Encriptación:** bcryptjs

## 📝 Notas

- Asegúrate de que MySQL esté corriendo en el puerto 3306
- El usuario `root` debe tener permisos para crear bases de datos
- La base de datos se creará automáticamente si no existe
