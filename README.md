# Event Experience App - XX Congreso Nacional de la Abogacía (Full-Stack Next.js)

Esta es una aplicación completa para la gestión de eventos, diseñada para el "XX Congreso Nacional de la Abogacía". Ha sido re-arquitecturada desde una aplicación puramente frontend a una aplicación **Full-Stack** utilizando **Next.js 14+ (App Router)**, **Neon PostgreSQL (Serverless)** como base de datos y **Drizzle ORM** para la interacción con la base de datos.

## Características

*   **Autenticación segura:** Gestión de usuarios Administradores y Asistentes con JWT y cookies HTTP-only.
*   **Roles diferenciados:** Dashboards y funcionalidades específicas para cada rol.
    *   **STAFF (Administradores):**
        *   Dashboard con métricas clave (total de asistentes, check-ins).
        *   Gestión de asistentes (listado, búsqueda, actualización de check-in).
        *   Escáner de códigos QR para un check-in rápido y eficiente.
        *   Herramientas de IA: Asistente de Contenido (Gemini), Generador de Imágenes (Gemini), Herramienta de Transcripción (Gemini).
    *   **ASISTENTES (Usuarios finales):**
        *   Mi Perfil: Muestra el código QR personal, información del ticket y estado del check-in.
        *   Mi Agenda: Agenda personalizable con la opción de marcar sesiones favoritas, respetando el tipo de ticket.
        *   Listado de Ponentes y Patrocinadores.
        *   Hoteles recomendados.
        *   Herramientas de IA: Asistente de Voz Conversacional (Gemini Live), Explorador de Mapa (Google Maps Grounding).
        *   Descarga de constancia de asistencia al finalizar el evento (condicional).
*   **Diseño Moderno:** Interfaz de usuario limpia y minimalista, inspirada en Shadcn/UI, con Tailwind CSS y Lucide React.
*   **Modo Oscuro/Claro:** Soporte para preferencias de tema del usuario.
*   **API Real:** Todas las operaciones de datos ahora interactúan con una base de datos PostgreSQL real a través de API Routes de Next.js.
*   **Generación de Contenido AI:** Integración con la API de Google Gemini para diversas funcionalidades.

## Stack Tecnológico

*   **Framework:** Next.js 14+ (App Router)
*   **Lenguaje:** TypeScript
*   **Estilos:** Tailwind CSS
*   **Componentes UI:** Estilo Shadcn/UI, Lucide React (iconos)
*   **Base de Datos:** Neon PostgreSQL (Serverless)
*   **ORM:** Drizzle ORM
*   **Autenticación:** JWT (JSON Web Tokens) con `jose` y `bcryptjs`
*   **Validación:** Zod
*   **QR Scanning:** html5-qrcode
*   **QR Generation:** react-qr-code
*   **IA:** Google Gemini API (`@google/genai`)
*   **Hosting recomendado:** Vercel (para despliegue óptimo de Next.js y funciones serverless)

## Configuración y Despliegue

Sigue estos pasos para poner en marcha la aplicación.

### 1. Prerrequisitos

*   **Node.js:** Versión 18.x o superior.
*   **npm / yarn / pnpm:** Tu gestor de paquetes preferido.
*   **Cuenta de GitHub:** Para control de versiones y despliegue en Vercel.
*   **Cuenta de Neon.tech:** Para tu base de datos PostgreSQL serverless.
*   **Cuenta de Vercel:** Para desplegar tu aplicación Next.js.
*   **Clave API de Google Gemini:** Para las funcionalidades de IA. Asegúrate de que, para modelos como `gemini-3-pro-image-preview` o `veo-3.1-generate-preview`, la clave esté asociada a un **proyecto de GCP con facturación habilitada**.

### 2. Clonar el Repositorio

```bash
git clone [tu-repositorio-aqui]
cd event-experience-app
```

### 3. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz de tu proyecto con el siguiente contenido. **Reemplaza los placeholders con tus valores reales.**

```dotenv
# Database URL for Neon PostgreSQL
DATABASE_URL="postgresql://[user]:[password]@[host]/[database]?sslmode=require"

# Secret for JWT token generation and verification.
# Generate a strong, random string (e.g., using `openssl rand -base64 32`)
JWT_SECRET="your_very_secret_jwt_key_here_please_change_this_in_production"

# API Key for Google Gemini. This should be a service account key or a secure API key.
# For client-side usage, it must be prefixed with NEXT_PUBLIC_
NEXT_PUBLIC_API_KEY="your_google_gemini_api_key_here"

# Base URL for fetching raw data from GitHub (used by lib/seed.ts)
NEXT_PUBLIC_GITHUB_RAW_DATA_BASE_URL="https://raw.githubusercontent.com/[your-github-user]/[your-repo]/main"

# Optional: Hostname for your app, primarily for secure cookie settings in production
# NEXT_PUBLIC_APP_HOSTNAME="yourapp.com"
```

*   **`DATABASE_URL`**: Obtén esta URL de los detalles de conexión de tu proyecto en `neon.tech`.
*   **`JWT_SECRET`**: Genera una cadena aleatoria y robusta. Es crucial para la seguridad de la autenticación.
*   **`NEXT_PUBLIC_API_KEY`**: Tu clave API de Google Gemini. `NEXT_PUBLIC_` es necesario para que sea accesible en el lado del cliente (para llamadas directas a Gemini desde el navegador).
*   **`NEXT_PUBLIC_GITHUB_RAW_DATA_BASE_URL`**: Asegúrate de que esta URL apunte a la rama `main` de tu repositorio de GitHub donde se encuentran tus archivos JSON de datos iniciales (`/data/`).

### 4. Instalar Dependencias

```bash
npm install # o yarn install o pnpm install
```

### 5. Configurar la Base de Datos (Drizzle ORM)

Primero, crearemos las tablas en tu base de datos de Neon y luego las sembraremos con datos iniciales.

**a. Crear el Proyecto en Neon.tech**
*   Ve a `console.neon.tech` y crea un nuevo proyecto de PostgreSQL.
*   Copia la `DATABASE_URL` (incluyendo `?sslmode=require`).

**b. Ejecutar Migraciones**
Esto creará el esquema de la base de datos (tablas, índices, etc.) definido en `lib/schema.ts` en tu base de datos de Neon.

```bash
npm run db:generate # Genera los archivos de migración
npm run db:migrate  # Aplica las migraciones a la DB de Neon
```

### 6. Sembrar Datos Iniciales (Seed)

Este script poblará tu base de datos de Neon con los datos iniciales de usuarios, asistentes, sesiones, ponentes, patrocinadores, opciones de tickets y hoteles. Leerá los archivos JSON desde la URL de GitHub especificada en `NEXT_PUBLIC_GITHUB_RAW_DATA_BASE_URL`.

```bash
npm run db:seed
```
**Importante:** Ejecuta `db:seed` **solo una vez** para la siembra inicial de la base de datos en desarrollo o en un nuevo entorno. No es parte del proceso de despliegue continuo de Vercel.

### 7. Ejecutar la Aplicación Localmente

```bash
npm run dev
```

Abre `http://localhost:3000` en tu navegador. La aplicación debería estar funcionando, conectada a tu base de datos de Neon.

### 8. Desplegar en Vercel

1.  **Conecta tu repositorio:** En Vercel, importa tu repositorio de GitHub. Vercel debería detectar automáticamente que es un proyecto Next.js.
2.  **Configura las Variables de Entorno:** Durante el proceso de configuración o en la sección "Environment Variables" de tu proyecto en Vercel, añade las mismas variables que configuraste en tu `.env.local`:
    *   `DATABASE_URL`
    *   `JWT_SECRET`
    *   `NEXT_PUBLIC_API_KEY`
    *   `NEXT_PUBLIC_GITHUB_RAW_DATA_BASE_URL`
3.  **Despliega:** Vercel construirá y desplegará tu aplicación. Los API Routes de Next.js se convertirán en Serverless Functions.

Una vez desplegada, tu aplicación estará en vivo, con frontend y backend funcionando perfectamente juntos.

## Credenciales de Acceso (Simuladas en `lib/seed.ts` por defecto)

Para probar la aplicación después de sembrar los datos:

**Administrador:**
*   Email: `admin@example.com`
*   Contraseña: `admin`

**Asistente (Pase Completo):**
*   Email: `attendee@example.com`
*   Contraseña: `attendee`

**Asistente (Pase Académico):**
*   Email: `academic@example.com`
*   Contraseña: `attendee`

**Asistente (Pase Social):**
*   Email: `social@example.com`
*   Contraseña: `attendee`

## Contacto

Para cualquier duda o mejora, no dudes en contactar al equipo de desarrollo.