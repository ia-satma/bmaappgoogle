# 🚀 Setup Instructions

## Para Previsualización en Bolt.new o Entornos de Desarrollo

### 1️⃣ Variables de Entorno Requeridas

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```bash
# Database Connection (Requerido para funcionalidad completa)
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require

# JWT Secret (Requerido para autenticación)
JWT_SECRET=tu-clave-secreta-super-segura-minimo-32-caracteres

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2️⃣ Configurar Base de Datos con Neon

1. **Crear cuenta en Neon**: https://console.neon.tech
2. **Crear un nuevo proyecto**
3. **Copiar la Connection String**:
   - Ve a Dashboard → Connection Details
   - Copia el string que comienza con `postgresql://`
4. **Pegar en tu `.env`** como valor de `DATABASE_URL`

### 3️⃣ Instalar Dependencias e Inicializar DB

```bash
# Instalar paquetes
npm install

# Aplicar el schema a la base de datos
npm run db:push

# Poblar con datos de ejemplo (opcional)
npm run db:seed
```

### 4️⃣ Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:3000

---

## 🔐 Usuarios de Prueba (Después de Seed)

Una vez ejecutado `npm run db:seed`, puedes iniciar sesión con:

### Admin
- **Email**: admin@example.com
- **Password**: attendee

### Asistentes
- **Email**: attendee@example.com | **Password**: attendee | **Tipo**: FULL
- **Email**: academic@example.com | **Password**: attendee | **Tipo**: ACADEMIC
- **Email**: social@example.com | **Password**: attendee | **Tipo**: SOCIAL

---

## ⚠️ Nota Importante para Bolt.new

Si estás previsualizando en Bolt.new y NO tienes una base de datos configurada:

1. La aplicación **buildeará correctamente** gracias al fallback en `lib/db.ts`
2. Sin embargo, las **funcionalidades de base de datos NO funcionarán** (login, dashboard, etc.)
3. Para funcionalidad completa, necesitas configurar Neon como se describe arriba

**Solución Rápida para Preview**:
- La UI y componentes visuales se verán correctamente
- Para funcionalidad completa, configura DATABASE_URL en las variables de entorno de Bolt

---

## 📁 Estructura del Proyecto

```
/app
  ├── (auth)              # Páginas de autenticación
  ├── (dashboard)
  │   ├── admin           # Dashboard de administrador
  │   └── attendee        # Dashboard de asistente
  └── api                 # API Routes (Next.js)
/components
  ├── ui                  # Componentes UI base
  └── ...                 # Componentes de features
/lib
  ├── db.ts              # Configuración de Drizzle ORM
  ├── schema.ts          # Schema de base de datos
  └── auth.ts            # Utilidades de autenticación
/features
  ├── attendees          # Server actions para asistentes
  └── sessions           # Server actions para sesiones
```

---

## 🛠️ Comandos Disponibles

```bash
npm run dev              # Servidor de desarrollo
npm run build            # Build de producción
npm run start            # Servidor de producción
npm run lint             # Linter
npm run db:push          # Aplicar schema a DB (sin migraciones)
npm run db:generate      # Generar migraciones
npm run db:seed          # Poblar DB con datos de ejemplo
```

---

## 🔗 Enlaces Útiles

- **Neon Database**: https://neon.tech
- **Drizzle ORM Docs**: https://orm.drizzle.team
- **Next.js Docs**: https://nextjs.org/docs
- **Deployment Guide**: Ver README.md

---

## 💡 Solución de Problemas

### Error: "No database connection string was provided"
- **Causa**: Falta `DATABASE_URL` en el archivo `.env`
- **Solución**: Crea `.env` con la variable (ver paso 1 arriba)

### Error en build: "Failed to collect page data"
- **Causa**: DATABASE_URL no es válida o DB no está accesible
- **Solución**: Verifica que tu DB de Neon esté activa y la URL sea correcta

### La aplicación carga pero login no funciona
- **Causa**: DB no está seeded o no tiene usuarios
- **Solución**: Ejecuta `npm run db:seed`

---

**¿Necesitas ayuda?** Abre un issue en el repositorio.
