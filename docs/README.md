# Documentación CriptoUNAM

Guías del sitio, contratos y operación. El código vive en `criptounam/` (web + `api/`) y `criptounam-contracts/` (Solidity). Overview del producto: [README_PROYECTO.md](README_PROYECTO.md).

| Carpeta | Qué hay |
|---|---|
| [`setup/`](setup/) | Arranque local, build y deploy en Vercel |
| [`contratos/`](contratos/) | $PUMA, badges, drops: deploy en Avalanche, integración en el front, cobro de cursos |
| [`admin/`](admin/) | Panel de administración |
| [`cursos/`](cursos/) | Cursos, certificados NFT y puntos |
| [`newsletter/`](newsletter/) | Newsletter, **correo con Resend** y guía para redactar entradas |
| [`hackathon/`](hackathon/) | Plataforma del hackathon y correos de Goya Hack |
| [`sql/`](sql/) | Qué SQL de [`../supabase/`](../supabase/) está en uso y en qué orden correrlo |
| [`imagenes/`](imagenes/) | Conversión de imágenes y convenciones de carpetas en `public/images` |
| [`historico/`](historico/) | Planes y pendientes viejos. Consulta, no fuente de verdad |

## Lo más usado

| Doc | Tema |
|---|---|
| [setup/QUICK_SETUP.md](setup/QUICK_SETUP.md) | Setup local |
| [setup/BUILD_VERCEL.md](setup/BUILD_VERCEL.md) | Build en Vercel |
| [contratos/DEPLOY_AVALANCHE.md](contratos/DEPLOY_AVALANCHE.md) | Deploy Fuji / C-Chain (Foundry) |
| [newsletter/EMAIL_RESEND.md](newsletter/EMAIL_RESEND.md) | Cómo funciona el correo y cómo añadir uno nuevo |
| [hackathon/PLATAFORMA_HACKATHON_DESPLIEGUE.md](hackathon/PLATAFORMA_HACKATHON_DESPLIEGUE.md) | Envs y despliegue de la plataforma del hackathon |
| [sql/SQL_ARCHIVOS_EN_USO.md](sql/SQL_ARCHIVOS_EN_USO.md) | SQL vigente |

`goya-hack/` y `propuestas/` son internas y están en `.gitignore`: no se publican.
