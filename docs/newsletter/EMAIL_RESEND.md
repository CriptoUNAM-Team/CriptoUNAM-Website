# Correo con Resend

Todo el correo sale de **una sola Vercel Function**: `criptounam/api/email.ts`. La llave de Resend nunca llega al navegador.

## Por qué así

Antes había un `ResendService` en `src/` (el bundle del navegador). Cualquier variable que lee el front viaja en el JavaScript público. Si `VITE_RESEND_API_KEY` se llenaba, cualquiera podía abrir la consola y mandar correo como `@criptounam` a quien quisiera: phishing con nuestro dominio, cuota quemada y el dominio en listas de spam. Ese código se borró.

## Archivos

| Archivo | Qué hace |
|---|---|
| `api/email.ts` | Endpoint: `subscribe`, `confirm` y `unsubscribe` |
| `api/_lib/email/client.ts` | `sendEmail()`: único punto de envío. `normalizarEmail()` |
| `api/_lib/email/templates.ts` | Plantillas. `esc()` para todo dato de usuario |
| `api/_lib/email/tokens.ts` | Enlaces firmados con HMAC (confirmar / baja) |

## Flujo del newsletter (doble confirmación)

1. El Footer o `/newsletter` hacen `POST /api/email?action=subscribe`. Se guarda la fila con `activo=false` y sale un correo de confirmación.
2. El enlace `GET /api/email?action=confirm&token=…` pone `activo=true`, manda la bienvenida y redirige a `/newsletter?suscripcion=confirmada`.
3. La baja: `GET` muestra un botón y `POST` da de baja. También acepta one-click (RFC 8058); Gmail y Yahoo lo exigen en envíos masivos.

Contra abuso: 5 altas por IP cada 10 min, **2 correos de confirmación por destinatario al día** y misma respuesta exista o no la suscripción (no revela quién está suscrito).

## Variables (Vercel, sin `VITE_`)

| Variable | |
|---|---|
| `RESEND_API_KEY` | Llave con permiso **Sending access** y limitada al dominio. Nunca *Full access* |
| `RESEND_FROM_EMAIL` | `CriptoUNAM <hola@criptounam.xyz>`: el dominio debe estar verificado (SPF/DKIM) en Resend |
| `RESEND_REPLY_TO` | Opcional |
| `EMAIL_TOKEN_SECRET` | `openssl rand -base64 48`. Cambiarlo invalida los enlaces ya enviados |
| `APP_URL` | `https://criptounam.xyz` (base de los enlaces) |

Después del deploy, corre `supabase/email-newsletter.sql`: quita la inserción pública con la anon key.

## Añadir un correo nuevo

1. Escribe la plantilla en `templates.ts` y devuelve `{ subject, html, text }` usando `layout()`. **Escapa todo lo que venga de usuarios con `esc()`.**
2. Llama a `sendEmail({ to, plantilla, idempotencyKey, tags })` desde el endpoint que dispara el correo. Por ejemplo, desde `api/hackathon/admin.ts` al aceptar a un participante. `idempotencyKey` evita duplicados si la función se reintenta.
3. Si es masivo o de marketing, pasa `unsubscribeUrl` (crea el token con `crearToken(email, 'unsubscribe')`).
4. Si necesitas un endpoint nuevo, agrégalo como otra `action` en `api/email.ts`. El plan Hobby de Vercel admite 12 funciones y ya van 11.

Para envíos al newsletter completo conviene usar **Broadcasts** de Resend (audiencias y baja gestionadas por ellos) en lugar de un bucle de `sendEmail`.
