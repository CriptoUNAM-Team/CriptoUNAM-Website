<div align="center">

<img src="criptounam/public/images/emblema-criptounam.png" alt="CriptoUNAM" width="120">

# CriptoUNAM

Comunidad Web3 de la UNAM: cursos, eventos, hackathones y proyectos.

**[criptounam.xyz](https://criptounam.xyz/)**

[Instagram](https://www.instagram.com/cripto_unam/) · [X](https://x.com/Cripto_UNAM) · [Telegram](https://t.me/+US3WLlw1uuU0ZjUx) · [Discord](https://discord.gg/wW4RZkyH)

</div>

## Lo nuevo

**Diciembre 2026**
- **Alianza con Bitget:** taller de trading algorítmico y posada de 4.º aniversario, torneo en [/trading](https://criptounam.xyz/trading) y activación navideña en [/activacion](https://criptounam.xyz/activacion).
- **Rifas reutilizables:** inscripción con Privy y UID de Bitget en [/rifa](https://criptounam.xyz/rifa), con ruleta en vivo en `/rifa/tombola`. Cada rifa se configura por slug.
- **Correo con Resend:** newsletter semanal, bienvenida, confirmación del torneo y premios. [Cómo funciona](docs/newsletter/EMAIL_RESEND.md).
- **Marketing:** generador de láminas en 3D con three.js en [`marketing/redes/`](marketing/redes/).

**Noviembre 2026**
- **Portada nueva:** tipográfica, con más de 100 fotos de la comunidad, la ruta del builder y cifras en vivo.
- **Campus pixel-art** de CriptoUNAM, con Ciudad Universitaria y Pumabús.
- **Proyectos insignia:** SEYF y UTONOMA en [/proyectos](https://criptounam.xyz/proyectos).

**Septiembre 2026**
- **GOYA HACK:** plataforma propia para equipos, entregas y dudas en [/hackathon](https://criptounam.xyz/hackathon), ya con la sección de ganadores.

![Campus pixel-art de CriptoUNAM](criptounam/public/images/campus/00-campus.jpg)

## Qué hay en el sitio

| Ruta | Qué es |
|---|---|
| [`/cursos`](https://criptounam.xyz/cursos) | Cursos con progreso y certificados |
| [`/hackathon`](https://criptounam.xyz/hackathon) | GOYA HACK: programa, guía, equipos, proyectos y ganadores |
| [`/proyectos`](https://criptounam.xyz/proyectos) | Proyectos de la comunidad |
| [`/eventos`](https://criptounam.xyz/eventos) | Eventos y talleres |
| [`/trading`](https://criptounam.xyz/trading) | Torneo de trading CriptoUNAM × Bitget |
| [`/rifa`](https://criptounam.xyz/rifa) · [`/activacion`](https://criptounam.xyz/activacion) | Rifas y activaciones |
| [`/recompensas`](https://criptounam.xyz/recompensas) · [`/juegos`](https://criptounam.xyz/juegos) | $PUMA y arcade |
| [`/newsletter`](https://criptounam.xyz/newsletter) · [`/comunidad`](https://criptounam.xyz/comunidad) | Artículos y comunidad |

## Estructura del repo

| Carpeta | Qué es |
|---|---|
| [`criptounam/`](criptounam/) | App web (Vite + React + TypeScript) y funciones de Vercel (`api/`) |
| [`criptounam-contracts/`](criptounam-contracts/) | Contratos Solidity (Foundry): PUMA, badges, drops |
| [`docs/`](docs/) | Guías de deploy, admin, PUMA, cursos, correo y SQL |
| [`marketing/`](marketing/) | Generadores de láminas para redes y encabezados de correo |
| [`supabase/`](supabase/) | Esquema, migraciones y políticas RLS de la base de datos |
| [`scripts/`](scripts/) | Utilidades (imágenes, datos del blog) |

**Stack:** React 18, Vite, Tailwind, Privy + wagmi/viem, Supabase, Resend, Vercel y Foundry sobre Avalanche. Los contratos están en Fuji (testnet).

## Arranque rápido (web)

```bash
git clone https://github.com/CriptoUNAM-Team/CriptoUNAM-Website.git
cd CriptoUNAM-Website/criptounam
cp .env.example .env.local   # rellena credenciales
npm install
npm run dev
```

Nunca subas `.env.local` ni claves: este repo es público.

## Contratos

```bash
cd criptounam-contracts
forge install                # la primera vez (OpenZeppelin + forge-std)
forge build
forge test
```

Playbook de Avalanche: [docs/contratos/DEPLOY_AVALANCHE.md](docs/contratos/DEPLOY_AVALANCHE.md).

## Deploy

Vercel despliega **`criptounam/`** (no muevas esa carpeta sin actualizar el proyecto en Vercel). Cada push a `main` va a producción.

## Contribuir

Abre un [issue](https://github.com/CriptoUNAM-Team/CriptoUNAM-Website/issues) o un pull request contra `main`.

Documentación: [índice](docs/README.md) · [overview del producto](docs/README_PROYECTO.md).
