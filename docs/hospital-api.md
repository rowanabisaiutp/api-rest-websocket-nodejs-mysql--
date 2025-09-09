# API de Hospitales - Documentación

## Descripción General

La API de Hospitales permite gestionar la información de instituciones médicas en el sistema de citas médicas. Incluye operaciones CRUD completas, búsquedas por ubicación, y gestión de estadísticas.

## Endpoints

### 1. Obtener Todos los Hospitales

**GET** `/api/hospitals`

Obtiene una lista de todos los hospitales con opciones de filtrado y paginación.

#### Parámetros de Query

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `city` | string | No | Filtrar por ciudad |
| `state` | string | No | Filtrar por estado |
| `country` | string | No | Filtrar por país |
| `is_active` | boolean | No | Filtrar por estado activo |
| `limit` | number | No | Límite de resultados (1-100) |
| `offset` | number | No | Offset para paginación |

#### Ejemplo de Respuesta

```json
{
  "success": true,
  "message": "Hospitales obtenidos exitosamente",
  "data": {
    "hospitals": [
      {
        "id": 1,
        "name": "Hospital General",
        "address": "Av. Principal 123",
        "city": "Ciudad",
        "state": "Estado",
        "country": "País",
        "phone": "+1234567890",
        "email": "info@hospital.com",
        "is_active": true,
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 1,
    "count": 1
  }
}
```

### 2. Crear Hospital

**POST** `/api/hospitals`

Crea un nuevo hospital en el sistema. Solo administradores pueden crear hospitales.

#### Headers

```
Authorization: Bearer <token>
```

#### Cuerpo de la Petición

```json
{
  "name": "Hospital Nuevo",
  "address": "Dirección del hospital",
  "city": "Ciudad",
  "state": "Estado",
  "country": "País",
  "postal_code": "12345",
  "phone": "+1234567890",
  "email": "info@hospital.com",
  "website": "https://hospital.com",
  "description": "Descripción del hospital",
  "is_active": true
}
```

#### Campos Requeridos

- `name`: Nombre del hospital (3-200 caracteres)
- `address`: Dirección completa (10-500 caracteres)

#### Campos Opcionales

- `city`: Ciudad (2-100 caracteres)
- `state`: Estado/Provincia (2-100 caracteres)
- `country`: País (2-100 caracteres)
- `postal_code`: Código postal (máx 20 caracteres)
- `phone`: Teléfono (máx 20 caracteres)
- `email`: Email válido (máx 100 caracteres)
- `website`: URL válida (máx 200 caracteres)
- `description`: Descripción (máx 1000 caracteres)
- `is_active`: Estado activo (boolean, default: true)

#### Respuesta Exitosa

```json
{
  "success": true,
  "message": "Hospital creado exitosamente",
  "data": {
    "hospital": {
      "id": 2,
      "name": "Hospital Nuevo",
      "address": "Dirección del hospital",
      "city": "Ciudad",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 3. Obtener Hospital por ID

**GET** `/api/hospitals/:id`

Obtiene la información detallada de un hospital específico.

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | number | Sí | ID del hospital |

#### Respuesta

```json
{
  "success": true,
  "message": "Hospital obtenido exitosamente",
  "data": {
    "hospital": {
      "id": 1,
      "name": "Hospital General",
      "address": "Av. Principal 123",
      "city": "Ciudad",
      "state": "Estado",
      "country": "País",
      "postal_code": "12345",
      "phone": "+1234567890",
      "email": "info@hospital.com",
      "website": "https://hospital.com",
      "description": "Hospital general de la ciudad",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 4. Actualizar Hospital

**PUT** `/api/hospitals/:id`

Actualiza la información de un hospital existente. Solo administradores pueden actualizar hospitales.

#### Headers

```
Authorization: Bearer <token>
```

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | number | Sí | ID del hospital |

#### Cuerpo de la Petición

```json
{
  "name": "Hospital Actualizado",
  "phone": "+0987654321",
  "email": "nuevo@hospital.com"
}
```

#### Respuesta

```json
{
  "success": true,
  "message": "Hospital actualizado exitosamente",
  "data": {
    "hospital": {
      "id": 1,
      "name": "Hospital Actualizado",
      "phone": "+0987654321",
      "email": "nuevo@hospital.com",
      "updated_at": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

### 5. Eliminar Hospital (Soft Delete)

**DELETE** `/api/hospitals/:id`

Desactiva un hospital (soft delete). Solo administradores pueden eliminar hospitales.

#### Headers

```
Authorization: Bearer <token>
```

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | number | Sí | ID del hospital |

#### Respuesta

```json
{
  "success": true,
  "message": "Hospital eliminado exitosamente",
  "data": null
}
```

### 6. Eliminar Hospital Permanentemente

**DELETE** `/api/hospitals/:id/permanent`

Elimina permanentemente un hospital del sistema. Solo administradores pueden realizar esta acción.

#### Headers

```
Authorization: Bearer <token>
```

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | number | Sí | ID del hospital |

### 7. Activar Hospital

**PATCH** `/api/hospitals/:id/activate`

Reactiva un hospital previamente desactivado. Solo administradores pueden activar hospitales.

#### Headers

```
Authorization: Bearer <token>
```

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | number | Sí | ID del hospital |

### 8. Obtener Hospitales por Ciudad

**GET** `/api/hospitals/city/:city`

Obtiene todos los hospitales de una ciudad específica.

#### Parámetros de Ruta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `city` | string | Sí | Nombre de la ciudad |

#### Parámetros de Query

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `limit` | number | No | Límite de resultados |
| `offset` | number | No | Offset para paginación |
| `is_active` | boolean | No | Filtrar por estado activo |

### 9. Obtener Hospitales con Doctores

**GET** `/api/hospitals/with-doctors`

Obtiene hospitales que tienen doctores asociados, incluyendo el conteo de doctores.

#### Parámetros de Query

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `city` | string | No | Filtrar por ciudad |
| `limit` | number | No | Límite de resultados |

#### Respuesta

```json
{
  "success": true,
  "message": "Hospitales con doctores obtenidos exitosamente",
  "data": {
    "hospitals": [
      {
        "id": 1,
        "name": "Hospital General",
        "city": "Ciudad",
        "doctor_count": 5
      }
    ],
    "count": 1
  }
}
```

### 10. Obtener Estadísticas

**GET** `/api/hospitals/stats`

Obtiene estadísticas generales de los hospitales en el sistema.

#### Respuesta

```json
{
  "success": true,
  "message": "Estadísticas de hospitales obtenidas exitosamente",
  "data": {
    "totalActive": 10,
    "statsByCity": [
      {
        "city": "Ciudad A",
        "total": 5,
        "active": 4
      },
      {
        "city": "Ciudad B",
        "total": 3,
        "active": 3
      }
    ]
  }
}
```

## Códigos de Estado HTTP

| Código | Descripción |
|--------|-------------|
| 200 | OK - Petición exitosa |
| 201 | Created - Recurso creado exitosamente |
| 400 | Bad Request - Datos de entrada inválidos |
| 401 | Unauthorized - Token no válido o expirado |
| 403 | Forbidden - No tiene permisos para la acción |
| 404 | Not Found - Hospital no encontrado |
| 500 | Internal Server Error - Error interno del servidor |

## Validaciones

### Crear/Actualizar Hospital

- **Nombre**: 3-200 caracteres, requerido
- **Dirección**: 10-500 caracteres, requerida
- **Ciudad**: 2-100 caracteres, opcional
- **Estado**: 2-100 caracteres, opcional
- **País**: 2-100 caracteres, opcional
- **Código Postal**: máximo 20 caracteres, opcional
- **Teléfono**: máximo 20 caracteres, opcional
- **Email**: formato válido, máximo 100 caracteres, opcional
- **Website**: URL válida, máximo 200 caracteres, opcional
- **Descripción**: máximo 1000 caracteres, opcional

### Filtros de Listado

- **Límite**: 1-100, opcional
- **Offset**: 0 o mayor, opcional
- **Ciudad, Estado, País**: strings válidos, opcionales
- **is_active**: boolean, opcional

## Autenticación

La mayoría de endpoints requieren autenticación mediante JWT token en el header:

```
Authorization: Bearer <jwt_token>
```

## Roles Requeridos

- **Lectura**: Público (sin autenticación)
- **Crear/Actualizar/Eliminar**: Solo administradores (`admin`)

## Notas Importantes

1. **Soft Delete**: Al eliminar un hospital, solo se marca como inactivo, no se elimina físicamente de la base de datos.

2. **Validación de Contacto**: Se recomienda que cada hospital tenga al menos un método de contacto (teléfono o email).

3. **Eliminación Permanente**: Solo se puede eliminar permanentemente un hospital si no tiene doctores asociados.

4. **Email de Bienvenida**: Al crear un hospital con email, se envía automáticamente un correo de bienvenida.

5. **Búsqueda**: Los hospitales se pueden buscar por nombre, ciudad, dirección o estado.

## Ejemplos de Uso

### Crear un Hospital

```bash
curl -X POST http://localhost:3000/api/hospitals \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hospital San José",
    "address": "Calle San José 456",
    "city": "Medellín",
    "state": "Antioquia",
    "country": "Colombia",
    "phone": "+574123456789",
    "email": "info@hospitalsanjose.com"
  }'
```

### Obtener Hospitales por Ciudad

```bash
curl "http://localhost:3000/api/hospitals/city/Medellín?limit=10"
```

### Actualizar Hospital

```bash
curl -X PUT http://localhost:3000/api/hospitals/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+574987654321",
    "website": "https://hospitalsanjose.com"
  }'
```
