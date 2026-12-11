# Alfax AI — GitHub + Vercel

## Incluye
- Interfaz Alfax AI con perfil de invitado y perfil editable con Supabase.
- Chat conectado a OpenAI mediante una función privada de servidor.
- Emojis moderados: normalmente 0–3 cuando encajan.
- Texto de respuesta mostrado progresivamente y con pausas más naturales.
- Sin botón de modo imagen: solo genera una imagen cuando el usuario lo pide claramente.
- Funciones Vercel en `api/chat.mjs` y `api/image.mjs`.

## Publicar
1. Crea un repositorio en GitHub.
2. Sube el contenido de esta carpeta directamente a la raíz del repositorio.
3. En Vercel, importa el repositorio.
4. En Vercel → Project Settings → Environment Variables, configura `OPENAI_API_KEY`.
5. Opcional: `OPENAI_MODEL=gpt-5.5` y `OPENAI_IMAGE_MODEL=gpt-image-2.5-flare`.
6. Haz Deploy.

La web llama a `/api/chat` y `/api/image`, que Vercel ejecuta en el servidor. GitHub Pages por sí solo no puede ejecutar estas funciones privadas.

## Perfil y cuentas (Supabase)
Completa `public/config.js` con `supabaseUrl` y `supabaseAnonKey` (solo la clave anon/public). Configura redirect URLs para el dominio de Vercel, activa los proveedores de acceso que vayas a usar, configura correo/SMTP y crea un bucket Storage llamado `avatars` con políticas adecuadas por usuario.

Nunca coloques la clave `service_role` ni `OPENAI_API_KEY` en el navegador o en GitHub.

## Límites importantes
- No se pueden probar llamadas reales a OpenAI ni Supabase sin credenciales válidas y despliegue.
- El uso de OpenAI API puede generar cargos separados de ChatGPT. La clave y los límites de gasto deben ser administrados por el adulto responsable del proyecto.
- Estas funciones no incorporan cuotas persistentes por usuario. Antes de compartir el sitio públicamente, configura límites/controles de uso en el proveedor.
- Los archivos adjuntos solo muestran el nombre; todavía no se analiza el contenido.
