# 🚀 Guía de Deployment en Vercel - API Citas Médicas

## 📋 Requisitos Previos

1. **Cuenta en Vercel** - [vercel.com](https://vercel.com)
2. **Base de datos MySQL** en la nube (recomendaciones):
   - [PlanetScale](https://planetscale.com) - Gratuito hasta 5GB
   - [Railway](https://railway.app) - Fácil de configurar
   - [AWS RDS](https://aws.amazon.com/rds/) - Escalable
   - [Google Cloud SQL](https://cloud.google.com/sql) - Confiable

## 🔧 Pasos para Deployment

### 1. Preparar el Repositorio

```bash
# Asegurarse de que todos los cambios estén commitados
git add .
git commit -m "Configuración para Vercel"
git push origin main
```

### 2. Configurar Variables de Entorno en Vercel

Ve a tu proyecto en Vercel → Settings → Environment Variables y agrega:

#### **🗄️ Base de Datos:**
```env
DB_HOST=tu-host-mysql.com
DB_USER=tu-usuario
DB_PASSWORD=tu-password-segura
DB_NAME=api_citas
DB_PORT=3306
```

#### **🔐 JWT y Seguridad:**
```env
JWT_SECRET=tu-jwt-secret-muy-seguro-aqui
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=tu-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

#### **📧 Email (SMTP):**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-app-password
```

#### **🌐 URLs y Configuración:**
```env
NODE_ENV=production
FRONTEND_URL=https://tu-frontend-domain.vercel.app
LOG_LEVEL=info
ENABLE_REQUEST_LOGGING=true
VERCEL=1
```

#### **📡 Notificaciones Externas (Webhooks):**
```env
EXTERNAL_NOTIFICATIONS_ENABLED=true
WEBHOOK_URL=https://your-external-app.com/webhooks/citas-api
WEBHOOK_URL_1=https://app1.com/api/webhooks
WEBHOOK_URL_2=https://app2.com/api/webhooks
# ... hasta WEBHOOK_URL_5
```

### 3. Importar Proyecto en Vercel

1. **Conectar GitHub**:
   - Ve a [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "Import Project"
   - Conecta tu repositorio de GitHub

2. **Configurar Build**:
   - Framework Preset: **Other**
   - Build Command: `npm install`
   - Output Directory: (dejar vacío)
   - Install Command: `npm install`

3. **Deploy**:
   - Click "Deploy"
   - Vercel detectará automáticamente el `vercel.json`

### 4. Configurar Base de Datos

#### **Crear Base de Datos:**
```sql
-- Ejecutar en tu proveedor de MySQL
CREATE DATABASE api_citas;
USE api_citas;

-- Importar el schema completo
-- (copiar contenido de database_schema.sql)
```

#### **Configurar Conexión:**
- Asegúrate de que tu DB permita conexiones externas
- Whitelist de IPs para Vercel (si es necesario)
- SSL habilitado (recomendado)

### 5. Verificar Deployment

Una vez deployado, verifica:

1. **API Health**: `https://tu-app.vercel.app/api/info`
2. **Swagger Docs**: `https://tu-app.vercel.app/api-docs`
3. **Test Endpoint**: `https://tu-app.vercel.app/api/users/register`

## 🔧 URLs del Proyecto Deployado

- **🌐 API Base**: `https://tu-app.vercel.app`
- **📚 Documentación**: `https://tu-app.vercel.app/api-docs`
- **📋 Esquemas JSON**: `https://tu-app.vercel.app/api-docs.json`
- **ℹ️ Info del API**: `https://tu-app.vercel.app/api/info`

## 🛠️ Comandos Útiles

### **Deploy desde CLI:**
```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy a producción
vercel --prod
```

### **Ver Logs:**
```bash
vercel logs
```

### **Variables de Entorno:**
```bash
# Listar variables
vercel env ls

# Agregar variable
vercel env add
```

## ⚠️ Consideraciones Importantes

### **1. Limitaciones de Vercel:**
- **Tiempo máximo de ejecución**: 30 segundos (configurado)
- **Tamaño de respuesta**: 6MB máximo
- **Memory limit**: 1GB en plan gratuito
- **Bandwidth**: 100GB/mes en plan gratuito

### **2. Notificaciones Externas (Webhooks):**
- **✅ IMPLEMENTADO**: Sistema de webhooks para aplicaciones externas
- **Eventos soportados**:
  - `user.created` - Nuevo usuario registrado
  - `appointment.created` - Nueva cita creada
  - `appointment.updated` - Cita actualizada
  - `appointment.status_changed` - Estado de cita cambiado
  - `appointment.deleted` - Cita eliminada
- **Configuración**: Hasta 6 URLs de webhook simultáneas
- **Timeout**: 5 segundos por webhook
- **Reintentos**: Automáticos en caso de fallo

### **3. Archivos Estáticos:**
- Usar Vercel para servir archivos estáticos
- O integrar con [Cloudinary](https://cloudinary.com) para imágenes

### **4. Base de Datos:**
- **⚠️ CRÍTICO**: Usar conexiones persistentes
- Pool de conexiones configurado
- Timeout de conexión apropiado

## 🚨 Troubleshooting

### **Error: Cannot connect to database**
```bash
# Verificar variables de entorno
vercel env ls

# Verificar conectividad
vercel logs
```

### **Error: Function timeout**
- Revisar queries SQL lentas
- Optimizar middleware pesado
- Aumentar `maxDuration` en `vercel.json`

### **Error: Memory limit exceeded**
- Optimizar imports
- Revisar memory leaks
- Usar streaming para responses grandes

## 📈 Monitoreo Post-Deployment

1. **Vercel Analytics**: Habilitado automáticamente
2. **Error Tracking**: Logs en Vercel Dashboard
3. **Performance**: Métricas en Vercel Speed Insights
4. **Uptime**: Usar [Uptime Robot](https://uptimerobot.com) o similar

## 🔐 Seguridad en Producción

- ✅ **HTTPS**: Automático en Vercel
- ✅ **Variables de entorno**: Encriptadas
- ✅ **CORS**: Configurado apropiadamente
- ✅ **Rate limiting**: Implementado
- ✅ **Validación de entrada**: En todos los endpoints
- ✅ **Logging**: Sistema completo implementado

---

**¡Tu API de Citas Médicas estará lista para producción en Vercel!** 🎉
