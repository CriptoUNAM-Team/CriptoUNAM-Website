/**
 * Entradas del blog / newsletter. Editar aquí para agregar o modificar notas.
 * El `id` se usa en la URL: /newsletter/:id
 *
 * Imágenes: UNA carpeta solo para newsletter → public/images/newsletter/
 * Cada imagen debe llamarse igual que el `id` de la entrada (ej. intro-blockchain-2024.jpg).
 * Ver public/images/newsletter/README.md y docs/newsletter/GUIA_NEWSLETTER_AGENTE.md
 */
/** Autoría de una foto con licencia libre: se muestra junto a las noticias. */
export interface CreditoFoto {
  autor: string
  url: string
  licencia?: string
  licenciaUrl?: string
}

export interface NewsletterEntryItem {
  id: string
  titulo: string
  contenido: string
  autor: string
  fecha: string
  imagen: string
  imagenAlt?: string
  /** Qué noticia cuenta la foto. */
  imagenPie?: string
  credito?: CreditoFoto
  /** Noticias de la edición que se asoman en la portada, cada una con su foto. */
  destacadas?: { lugar: string; titulo: string; imagen: string; alt: string; credito?: CreditoFoto }[]
  tags?: string[]
}

/** Versión de 800 px para tarjetas; solo las fotos de GOYA HACK la tienen. */
export const portadaChica = (src: string) => src.replace(/^(\/images\/goya-hack\/[\w-]+?)(-m)?\.webp$/, '$1-m.webp')

export const newsletterData: NewsletterEntryItem[] = [
  {
    id: 'recuento-2026-12-28',
    titulo: 'Lo que pasó hoy en el mundo, y cómo nos toca',
    autor: 'CriptoUNAM',
    fecha: '2026-12-28',
    imagen: '/images/newsletter/2026-12-28/habana.webp',
    imagenAlt: 'Vista de La Habana desde la bahía, con el Capitolio al centro',
    imagenPie: 'Cuba rompe relaciones con Estados Unidos y México condena el ataque en La Habana.',
    credito: { autor: 'Herbert wie', url: 'https://commons.wikimedia.org/wiki/File:Skyline_Malecon_Havanna.jpg', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es' },
    destacadas: [
      {
        lugar: 'China y EE.UU.',
        titulo: 'China advierte que responderá por los chips',
        imagen: '/images/newsletter/2026-12-28/chips.webp',
        alt: 'Un chip visto de cerca, con sus conexiones doradas',
        credito: { autor: 'Mister rf', url: 'https://commons.wikimedia.org/wiki/File:ICM7107x.jpg', licencia: 'CC BY-SA 4.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es' },
      },
      {
        lugar: 'Medio Oriente',
        titulo: 'Ormuz sigue en tensión y el petróleo ronda los 90 dólares',
        imagen: '/images/newsletter/2026-12-28/ormuz.webp',
        alt: 'El estrecho de Ormuz desde el espacio',
        credito: { autor: 'Agencia Espacial Europea (ESA)', url: 'https://commons.wikimedia.org/wiki/File:Strait_of_Hormuz.png' },
      },
      {
        lugar: 'Ecuador',
        titulo: 'La Asamblea aprueba pagar con dólares digitales',
        imagen: '/images/newsletter/2026-12-28/ecuador.webp',
        alt: 'Fachada de la Asamblea Nacional del Ecuador, en Quito',
        credito: { autor: 'Asamblea Nacional del Ecuador', url: 'https://commons.wikimedia.org/wiki/File:FACHADA_ASAMBLEA_NACIONAL._QUITO,_10_DE_ENERO_2020.jpg', licencia: 'CC BY-SA 2.0', licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.0/deed.es' },
      },
    ],
    tags: ['Noticias', 'Internacional', 'Bitcoin', 'Comunidad'],
    contenido: `Lo más importante del 28 de diciembre en el mundo y lo que nos toca de cerca. Lo lees en tres minutos.

## Siete noticias para entender el día

1. **Cuba rompe relaciones con EE.UU.** Washington bombardeó un astillero militar en La Habana porque, según dice, ahí se fabricaban drones de ataque. Cuba lo niega. México condenó el ataque.

2. **China advierte que responderá por los chips.** EE.UU. limitará más la venta de chips avanzados a partir de enero.

3. **Ucrania: terminó la tregua de Navidad.** Los ataques rusos dejaron al menos 12 muertos, según el conteo del domingo.

4. **Medio Oriente sigue en tensión.** Se incendiaron más barcos petroleros en el estrecho de Ormuz y el petróleo ronda los 90 dólares por barril.

5. **Serbia: gana el candidato del movimiento estudiantil.** Radomir Saičić obtuvo cerca de 85% de los votos, con poca participación.

6. **Congo: el ébola supera las 7,000 muertes.** No hay vacuna aprobada para esta variante.

7. **México, rumbo a 2027.** Economistas esperan que la economía crezca entre 1.8% y 2%, y que los precios suban cerca de 4%.

**Cómo te toca:** estas tensiones mueven el precio del petróleo, de los chips y de las inversiones. Hoy las bolsas de EE.UU. bajaron y Bitcoin también bajó.

*Fuente:* [Al Jazeera](https://www.aljazeera.com/news/2026/12/28/cuba-warns-it-will-respond-forcefully-to-any-further-us-attacks) · [BNN Bloomberg / Reuters](https://www.bnnbloomberg.ca/business/international/2026/12/23/china-weighs-broader-rare-earth-export-curbs-in-showdown-over-us-chip-bill-sources-say-reuters-exclusive/) · [CBC / AP](https://www.cbc.ca/news/world/russia-ukraine-attacks-drones-9.7475319) · [EFE en Infobae](https://www.infobae.com/america/agencias/2026/12/28/temas-del-dia-de-internacional-del-lunes-28-de-diciembre-1200-gmt/) · [Euronews](https://www.euronews.com/2026/12/28/student-movement-backed-radomir-saicic-wins-serbian-presidency-vows-to-be-president-for-al) · [PBS](https://www.pbs.org/newshour/health/congos-fastest-growing-ebola-outbreak-tops-7000-deaths-as-violence-hinders-response) · [Expansión](https://expansion.mx/economia/2026/12/28/mexico-2027-inflacion-presiones-fiscales-tmec)

## Si en una videollamada te piden instalar algo, cuelga

Un contacto te manda la liga de una llamada. Ves su cara, pero “falla el audio” y te pide instalar un arreglo. La cara era un video grabado, su cuenta estaba robada y el arreglo es un virus. El FBI atribuye a esta operación norcoreana más de 400 millones de dólares robados en cripto.

**Qué hacer:** no instales nada durante una llamada y confirma por teléfono que de verdad hablas con esa persona.

*Fuente:* [Unchained, con datos del WSJ](https://www.yahoo.com/news/world/articles/separate-north-korean-group-hacked-101021594.html)

## Ecuador y Bitcoin

**Ecuador quiere pagar con dólares digitales.** Su Asamblea aprobó una reforma para usar stablecoins en pagos y remesas. El presidente tiene 30 días para objetarla. Antes de usar una, revisa quién la emite y qué la respalda.

**Bitcoin: unos frenan y otros compran.** Strategy no compró la semana de Navidad, pero a los fondos de Bitcoin de EE.UU. les entraron 282 millones de dólares el 24 de diciembre. Aun así, en el mes llevaban unos 1,700 millones de salidas.

*Fuente:* [CoinMarketCap](https://coinmarketcap.com/academy/es/article/ecuador-stablecoins-payment-system-reform-vote) · [Cointelegraph](https://cointelegraph.com/news/strategy-skips-bitcoin-buy-243m-strc-repurchase) · [Cryptopolitan](https://www.cryptopolitan.com/bitcoin-etfs-holiday-week-green-282m-inflow/)

## Un hackathon en línea en enero

El Solana Latam Hackathon es del 22 al 25 de enero, por Zoom. Puedes entrar por tu cuenta o en equipo de hasta tres personas, y hay 5,000 USDC en premios. El registro cierra el 21 de enero. Lo organiza WayLearn.

*Fuente:* [Registro y bases en Luma](https://luma.com/0297qcl0)

## PaperPay: leer un artículo científico por 50 centavos de dólar

Un artículo académico puede costar casi 40 dólares. El equipo Stroops propuso pagar solo por el que vas a leer, con USDC en la red Stellar, y ganó el tercer lugar del track Stellar en GOYA HACK. Por ahora es una demostración con dinero de prueba.

*Fuente:* [Ficha del proyecto](https://criptounam.xyz/hackathon/proyectos/2e37ca56-1b03-4c92-89c2-118979ae1785)

Contenido educativo, no es asesoría financiera: invertir en criptoactivos implica riesgo de pérdida.`,
  },
  {
    id: 'intro-blockchain-2024',
    titulo: 'Introducción a Blockchain en la UNAM: El Comienzo de una Nueva Era',
    autor: 'CriptoUNAM',
    fecha: '2024-09-15',
    imagen: '/images/goya-hack/stand-1.webp',
    imagenAlt: 'El pasillo de la Facultad de Ingeniería, lleno frente al stand',
    imagenPie: 'El pasillo de la Facultad de Ingeniería, lleno frente al stand. Foto de GOYA HACK 2026.',
    tags: ['Blockchain', 'Educación', 'UNAM'],
    contenido: `# El Despertar de la Blockchain en la Universidad Nacional

La tecnología blockchain ha dejado de ser una simple "moda pasajera" para convertirse en la columna vertebral de la próxima generación de internet. En la Universidad Nacional Autónoma de México (UNAM), reconocemos la importancia crítica de preparar a nuestros estudiantes para esta revolución tecnológica. **CriptoUNAM** nace con esa misión: ser el puente entre la academia y el ecosistema Web3.

## Más allá de Bitcoin

Cuando escuchamos "blockchain", es inevitable pensar en Bitcoin y criptomonedas. Sin embargo, en CriptoUNAM queremos ampliar esa visión. La tecnología de cadena de bloques representa un cambio de paradigma en cómo manejamos la **confianza digital**.

> "La blockchain es una máquina de confianza. Permite que personas que no se conocen colaboren sin necesidad de un intermediario central."

### Nuestros Pilares Educativos

Para este ciclo 2024-2025, hemos diseñado un programa integral que abarca desde lo básico hasta lo avanzado:

1.  **Alfabetización Cripto:** Talleres de "Mi primera wallet" para entender la custodia personal, la seguridad y las llaves privadas.
2.  **Desarrollo Técnico:** Cursos de programación en Solidity y Rust para aquellos ingenieros que deseen construir la infraestructura del futuro.
3.  **Investigación Académica:** Fomentamos tesis y proyectos de investigación que exploren el impacto sociopolítico y económico de la descentralización en México.

## ¿Por qué ahora?

México es uno de los países líderes en adopción de criptomonedas en Latinoamérica. Según informes de **Chainalysis**, el envío de remesas y la necesidad de servicios financieros alternativos impulsan el uso real de esta tecnología. La UNAM, como máxima casa de estudios, tiene la responsabilidad de liderar la discusión técnica y ética sobre estas herramientas.

Te invitamos a sumarte a nuestros próximos eventos. No importa si estudias Ingeniería, Derecho, Economía o Artes; la Web3 es multidisciplinaria y necesita de todos los talentos.

### Fuentes y Lecturas Recomendadas
*   [Chainalysis: The 2024 Geography of Cryptocurrency Report](https://www.chainalysis.com/blog/latin-america-cryptocurrency-adoption/)
*   [Bitcoin Whitepaper (Español)](https://bitcoin.org/files/bitcoin-paper/bitcoin_es_latam.pdf)`,
  },
  {
    id: 'fundamentos-blockchain-2024',
    titulo: 'Fundamentos de Blockchain: Entendiendo la Tecnología Detrás del Hype',
    autor: 'CriptoUNAM',
    fecha: '2024-10-01',
    imagen: '/images/goya-hack/talleres-3.webp',
    imagenAlt: 'Taller en el salón',
    imagenPie: 'Taller en el salón. Foto de GOYA HACK 2026.',
    tags: ['Blockchain', 'Educación', 'Tecnología'],
    contenido: `# Descifrando la Cadena de Bloques

Es común perderse entre términos como *hash*, *nodo*, *consenso* y *token*. Pero, ¿qué es realmente una blockchain? En términos simples, es un libro mayor de contabilidad (ledger) que es **compartido, inmutable y verificable**. A diferencia de una base de datos tradicional controlada por un banco o una empresa (como Facebook o Google), una blockchain vive en miles de computadoras alrededor del mundo al mismo tiempo.

## Los Tres Pilares de la Blockchain

Para entender por qué esta tecnología es revolucionaria, debemos analizar sus tres características fundamentales:

### 1. Descentralización
En una red centralizada, si el servidor principal falla, todo el sistema cae. En una blockchain, la información está replicada en miles de nodos. Si un nodo se desconecta, la red sigue funcionando sin problemas. Esto la hace increíblemente resistente a censura y ataques.

### 2. Inmutabilidad
Una vez que un dato se escribe en un bloque y este se añade a la cadena, es matemáticamente casi imposible modificarlo. Esto se logra mediante **criptografía**. Cada bloque contiene una "huella digital" (hash) del bloque anterior. Si alguien intenta cambiar un dato de hace 5 años, tendría que recalcular toda la cadena desde entonces, lo cual requeriría una energía computacional inmensa.

### 3. Transparencia
Aunque la identidad de los usuarios puede ser pseudónima (representada por direcciones alfanuméricas), todas las transacciones son públicas. Cualquiera puede auditar la red en tiempo real usando exploradores de bloques como [Etherscan](https://etherscan.io/) o [Mempool.space](https://mempool.space/).

## ¿Por qué es relevante para un estudiante de la UNAM?

La blockchain no solo sirve para dinero digital. Sus aplicaciones son vastas:
*   **Identidad Digital:** Credenciales académicas infalsificables (Soulbound Tokens).
*   **Cadenas de Suministro:** Trazabilidad total de alimentos y medicinas.
*   **Gobernanza:** Sistemas de votación transparentes y a prueba de fraude.

> "Blockchain es al valor lo que el protocolo TCP/IP fue a la información. Estamos construyendo las carreteras del futuro financiero."

No te quedes fuera de esta transformación. Aprender los fundamentos hoy te dará una ventaja competitiva enorme en el mercado laboral de la próxima década.

### Referencias
*   [Anders Brownworth: Blockchain Demo (Visual)](https://andersbrownworth.com/blockchain/)
*   [Ethereum Foundation: Introduction to Blockchain](https://ethereum.org/en/developers/docs/intro-to-ethereum/)`,
  },
  {
    id: 'defi-fundamentals-workshop',
    titulo: 'Workshop DeFi: Revolucionando las Finanzas desde la UNAM',
    autor: 'CriptoUNAM',
    fecha: '2024-03-22',
    imagen: '/images/goya-hack/auditorio-3.webp',
    imagenAlt: 'Conferencia en el escenario',
    imagenPie: 'Conferencia en el escenario. Foto de GOYA HACK 2026.',
    tags: ['DeFi', 'Ethereum', 'Educación'],
    contenido: `# Finanzas Sin Bancos: Resumen del Workshop DeFi

El pasado 22 de marzo, el Auditorio Ho Chi Minh de la Facultad de Economía fue testigo de una discusión profunda sobre el futuro del dinero. Nuestro workshop de **Fundamentos de Finanzas Descentralizadas (DeFi)** reunió a estudiantes de economía e ingeniería para explorar cómo los protocolos abiertos están desafiando a la banca tradicional.

## ¿Qué aprendimos?

El taller se centró en desmitificar los componentes clave del ecosistema DeFi en Ethereum. A diferencia de las FinTech (que simplemente digitalizan procesos bancarios tradicionales), DeFi construye un sistema financiero totalmente nuevo desde cero.

### Temas Clave:

1.  **DEXs (Exchanges Descentralizados):**
    Analizamos el funcionamiento de **Uniswap** y el modelo de *Automated Market Maker* (AMM). Explicamos la fórmula constante de producto ($x * y = k$) que permite el intercambio de activos sin necesidad de un libro de órdenes centralizado.

2.  **Lending & Borrowing:**
    Exploramos protocolos como **Aave**, donde los usuarios pueden depositar activos para ganar interés o pedir préstamos sobrecolateralizados sin burocracia ni aprobación de crédito. ¡Todo gestionado por código!

3.  **Stablecoins:**
    La importancia de monedas como DAI o USDC para mantener la estabilidad en un mercado volátil. Discutimos la diferencia entre stablecoins centralizadas (respaldadas por fiat en un banco) y descentralizadas (respaldadas por criptoactivos on-chain).

## La Práctica hace al Maestro

Los asistentes no solo escucharon teoría; realizaron su primer *swap* en una testnet y aprendieron a interactuar con un contrato inteligente de préstamo.

> "DeFi permite que cualquier persona con conexión a internet acceda a servicios financieros globales. Es la democratización total del capital."

Si te perdiste este evento, no te preocupes. Estamos preparando una segunda edición con temas más avanzados como *Yield Farming* y *Flash Loans*. Mantente atento a nuestras redes.

### Recursos del Taller
*   [Uniswap Whitepaper v2](https://uniswap.org/whitepaper.pdf)
*   [Aave Documentation](https://docs.aave.com/hub/)
*   [DefiLlama (Analytics)](https://defillama.com/)`,
  },
  {
    id: 'intro-smart-contracts-solidity',
    titulo: 'Tu Primer Smart Contract: Programando la Confianza con Solidity',
    autor: 'DevTeam CriptoUNAM',
    fecha: '2024-10-15',
    imagen: '/images/goya-hack/talleres-1.webp',
    imagenAlt: 'Taller de contratos inteligentes',
    imagenPie: 'Taller de contratos inteligentes. Foto de GOYA HACK 2026.',
    tags: ['Blockchain', 'Programación', 'Solidity', 'Ethereum'],
    contenido: `# El Código es la Ley: Introducción a Solidity

Los **Smart Contracts** (contratos inteligentes) son la pieza fundamental que hace a Ethereum "programable". A diferencia de Bitcoin, que es principalmente una calculadora de transacciones, Ethereum es una computadora mundial (EVM - Ethereum Virtual Machine). Y el lenguaje principal para hablarle a esta computadora es **Solidity**.

## ¿Qué es un Smart Contract?

Es un programa que vive en la blockchain y se ejecuta exactamente como fue programado. No puede ser detenido, censurado ni modificado (generalmente) una vez desplegado. Esto permite crear reglas de negocio que se auto-ejecutan sin necesidad de confiar en una contraparte humana.

## Tu Primer "Hola Mundo" en Web3

Para empezar, no necesitas instalar nada complejo. Herramientas como [Remix IDE](https://remix.ethereum.org) te permiten escribir, compilar y desplegar contratos desde tu navegador.

### Estructura Básica

Analicemos un contrato simple de almacenamiento:

\`\`\`solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AlmacenamientoSimple {
    // Variable de estado: se guarda permanentemente en la blockchain
    uint256 private dato;

    // Evento para notificar al frontend cuando algo cambia
    event DatoCambiado(uint256 nuevoValor);

    // Función para guardar un valor (cuesta Gas)
    function guardar(uint256 _nuevoDato) public {
        dato = _nuevoDato;
        emit DatoCambiado(_nuevoDato);
    }

    // Función para leer el valor (gratis, no cuesta Gas)
    function leer() public view returns (uint256) {
        return dato;
    }
}
\`\`\`

### Conceptos Críticos

*   **Gas:** Cada operación de escritura en Ethereum cuesta "gas" (pagado en ETH). Esto evita bucles infinitos y spam en la red.
*   **Visibilidad (public, private, view):** Define quién puede llamar a la función y si modifica el estado.
*   **Tipos de Datos:** \`uint256\` (entero sin signo), \`address\` (dirección de wallet), \`mapping\` (diccionarios).

## ¿Cómo aprender más?

La curva de aprendizaje puede ser empinada, pero los recursos son abundantes. En CriptoUNAM recomendamos empezar por **CryptoZombies**, un curso interactivo donde aprendes a construir un juego en Solidity.

> "Ser desarrollador de Smart Contracts es como programar cohetes: si cometes un error, el costo puede ser astronómico. La seguridad y la auditoría son primordiales."

### Recursos para Desarrolladores
*   [Documentación Oficial de Solidity](https://docs.soliditylang.org/)
*   [CryptoZombies](https://cryptozombies.io/)
*   [OpenZeppelin Contracts (Estándares de Seguridad)](https://www.openzeppelin.com/contracts)`,
  },
  {
    id: 'bitcoin-day-2024',
    titulo: 'Bitcoin Day en FES Acatlán: Innovación y Comunidad',
    autor: 'CriptoUNAM',
    fecha: '2024-05-07',
    imagen: '/images/goya-hack/auditorio-1.webp',
    imagenAlt: 'El auditorio Javier Barros Sierra',
    imagenPie: 'El auditorio Javier Barros Sierra. Foto de GOYA HACK 2026.',
    tags: ['Bitcoin', 'Eventos', 'Web3'],
    contenido: `# Celebrando al Rey: Relatoría del Bitcoin Day

El pasado 7 de mayo, la FES Acatlán se pintó de naranja. El **Bitcoin Day** fue un evento hito para nuestra comunidad, reuniendo a expertos, desarrolladores y curiosos para hablar sobre la criptomoneda que inició todo.

## Más allá de la Reserva de Valor

Aunque muchos ven a Bitcoin solo como "oro digital", el evento se centró en las innovaciones técnicas que están ocurriendo sobre la red.

### Charlas Destacadas

1.  **La Revolución de Lightning Network:**
    Discutimos cómo la capa 2 de Bitcoin permite micropagos instantáneos y casi gratuitos. Vimos una demo en vivo comprando un café usando Lightning, demostrando que Bitcoin sí puede ser un medio de pago eficiente para el día a día.

2.  **Ordinals y BRC-20:**
    El polémico pero fascinante mundo de los "NFTs en Bitcoin". Explicamos cómo la actualización *Taproot* permitió inscribir datos arbitrarios en satoshis individuales, abriendo una nueva economía de coleccionables digitales directamente en la blockchain de Bitcoin.

3.  **Bitcoin y Energía:**
    Desmitificamos el impacto ambiental. Se presentaron datos sobre cómo la minería de Bitcoin está incentivando el uso de energías renovables y estabilizando redes eléctricas al actuar como un comprador de energía de último recurso.

## Networking y Comunidad

Lo más valioso fue ver a estudiantes de diferentes carreras debatiendo. Desde filósofos cuestionando la naturaleza del dinero, hasta ingenieros revisando el código de Bitcoin Core.

> "Bitcoin es la separación del dinero y el Estado. Entender esto es crucial para la soberanía individual en el siglo XXI."

Agradecemos a **Bitcoin Monks** y a todos los patrocinadores por hacer posible este evento. ¡La adopción estudiantil está más fuerte que nunca!

### Fuentes Consultadas
*   [Lightning Network Whitepaper](https://lightning.network/lightning-network-paper.pdf)
*   [Bitcoin Mining Council: Q4 2023 Report](https://bitcoinminingcouncil.com/)`,
  },
  {
    id: 'frontend-dapps-web3',
    titulo: 'Frontend para dApps: La Guía Definitiva para Conectar Web3 con React',
    autor: 'DevTeam CriptoUNAM',
    fecha: '2024-11-01',
    imagen: '/images/goya-hack/construir-2.webp',
    imagenAlt: 'Un equipo programando su proyecto',
    imagenPie: 'Un equipo programando su proyecto. Foto de GOYA HACK 2026.',
    tags: ['Web3', 'Frontend', 'React', 'Programación'],
    contenido: `# El Puente hacia la Blockchain: Desarrollo Frontend Web3

Construir un Smart Contract es solo la mitad de la batalla. Para que los usuarios normales puedan usar tu aplicación, necesitas una interfaz web amigable. Aquí es donde el desarrollo Frontend tradicional (React, Vue) se encuentra con el mundo Web3.

## El Stack Moderno de Web3

Olvídate de inyectar \`Web3.js\` manualmente. En 2024, las herramientas han madurado para ofrecer una experiencia de desarrollador (DX) increíble.

### 1. Wagmi (We Are Gonna Make It)
Es una colección de **React Hooks** que simplifican enormemente la interacción con Ethereum. Hacen todo el trabajo sucio: caché, gestión de estado de la wallet, y recarga automática de datos.

\`\`\`tsx
import { useAccount, useBalance } from 'wagmi'

function PerfilUsuario() {
  const { address, isConnected } = useAccount()
  const { data } = useBalance({ address })

  if (isConnected) return <div>Conectado: {address} - Saldo: {data?.formatted} ETH</div>
  return <div>Por favor conecta tu wallet</div>
}
\`\`\`

### 2. Viem
Es el reemplazo moderno de Ethers.js. Es una librería de bajo nivel, ultraligera y tipada con TypeScript, que maneja las llamadas JSON-RPC. Es el motor que impulsa a Wagmi.

### 3. RainbowKit / ConnectKit
Ya no tienes que construir de cero el modal de "Connect Wallet". Estas librerías te dan componentes UI hermosos y listos para usar que soportan MetaMask, WalletConnect, Coinbase Wallet y más.

## Retos del Frontend Web3

Desarrollar para blockchain tiene desafíos únicos que no existen en Web2:
*   **Gestión de Redes:** Tu app debe saber si el usuario está en Mainnet, Sepolia o Polygon, y pedirle que cambie de red si es necesario.
*   **Latencia y Finalidad:** Las transacciones no son instantáneas. Debes diseñar UIs que manejen estados de "Pendiente", "Confirmado" y "Fallido" de forma elegante (Toast notifications son tus mejores amigas).
*   **Lectura de BigInts:** En Solidity, los números pueden ser enormes (256 bits). JavaScript no los maneja nativamente bien, por lo que usaremos \`BigInt\` frecuentemente.

> "Una gran dApp no se siente como una dApp. Se siente como una app normal, pero con superpoderes de propiedad digital."

### Tutoriales Recomendados
*   [Documentación de Wagmi](https://wagmi.sh/)
*   [RainbowKit Docs](https://www.rainbowkit.com/docs/introduction)
*   [Scaffold-ETH 2](https://scaffoldeth.io/) (El mejor starter kit)`,
  },
  {
    id: 'ethereum-verge-upgrade',
    titulo: "La Próxima Actualización de Ethereum: The Verge y el Futuro Stateless",
    contenido: `# Ethereum Rumbo a la Eficiencia Máxima: Entendiendo The Verge 

La evolución de Ethereum no se detuvo con el "Merge" (cuando pasamos a Proof-of-Stake). Según el roadmap actualizado de Vitalik Buterin, nos acercamos a una fase crítica: **The Verge**. Esta actualización promete resolver uno de los mayores cuellos de botella de la blockchain: el crecimiento desmedido de los datos que los validadores deben almacenar.

## El Problema del Estado (State Bloat)

Actualmente, para ser un validador completo en Ethereum, necesitas almacenar cientos de gigabytes de datos históricos y el "estado" actual (cuentas, saldos, contratos). Esto centraliza la red, ya que solo personas con hardware potente y discos SSD grandes pueden participar.

## La Solución: Verkle Trees

Aquí entra la magia de **The Verge**. Su núcleo es la implementación de **Verkle Trees** (una evolución matemática de los Merkle Trees).

### ¿Qué permiten los Verkle Trees?
Permiten "pruebas" (proofs) mucho más pequeñas. Esto habilita los **Stateless Clients** (Clientes Sin Estado). En el futuro, un validador no necesitará tener *todo* el estado de Ethereum en su disco duro. Podrá recibir un bloque junto con una "prueba" criptográfica de que los datos son correctos, verificarla en milisegundos y aprobar el bloque.

> "El objetivo es que sea posible verificar la cadena de Ethereum desde un teléfono móvil o incluso un reloj inteligente. Esa es la verdadera descentralización." — Vitalik Buterin

## Impacto en el Ecosistema

1.  **Mayor Descentralización:** Al bajar los requisitos de hardware (disco duro), más usuarios domésticos podrán correr nodos validadores (Solo Staking).
2.  **Sincronización Instantánea:** Los nuevos nodos podrán unirse a la red casi al instante, sin esperar días para descargar la historia de la cadena.
3.  **Preparación para zk-EVM:** Los Verkle Trees son más amigables con la criptografía de conocimiento cero (Zero-Knowledge), allanando el camino para futuras mejoras de privacidad y escalabilidad.

Esta actualización, prevista para finales de 2025 o inicios de 2026, marcará el fin de la era del "hardware pesado" para Ethereum.

### Fuentes Reales y Roadmap
*   [Ethereum Roadmap: The Verge](https://ethereum.org/en/roadmap/verge/)
*   [Vitalik Buterin: Endgame (Blog)](https://vitalik.eth.limo/general/2021/12/06/endgame.html)
*   [EIP-6800: Ethereum Improvement Proposal for Verkle Trees](https://eips.ethereum.org/EIPS/eip-6800)`,
    autor: 'Equipo Técnico CriptoUNAM',
    fecha: '15 de Septiembre, 2025',
    imagen: '/images/goya-hack/talleres-5.webp',
    imagenAlt: 'Taller para desplegar tu propia red en Avalanche',
    imagenPie: 'Taller para desplegar tu propia red en Avalanche. Foto de GOYA HACK 2026.',
    tags: ['Ethereum', 'Tecnología', 'Blockchain']
  },
  {
    id: 'recap-hackathon-2025',
    titulo: 'Resumen: Hackathon CriptoUNAM 2025 - Rompiendo Récords',
    contenido: `# 48 Horas de Innovación: Recap del Hackathon CriptoUNAM 2025

El pasado fin de semana, los pasillos de la Facultad de Ingeniería se transformaron en el epicentro de la innovación Web3 en México. Con más de **300 participantes** registrados, el **Hackathon CriptoUNAM 2025** no solo fue nuestro evento más grande hasta la fecha, sino una demostración contundente del talento que existe en nuestra universidad.

## El Reto

Los estudiantes tuvieron 48 horas para construir soluciones funcionales en tres tracks principales:
1.  **DeFi Institucional:** Protocolos que cumplan con regulación pero mantengan la esencia descentralizada.
2.  **Impacto Social y DAOs:** Herramientas para mejorar la gobernanza en comunidades locales.
3.  **Infraestructura:** Mejoras en capas 2 y herramientas de privacidad (Privacy Pools).

## Proyectos Ganadores

La calidad del código fue excepcional. Los jueces, provenientes de empresas líderes como **StarkWare**, **Consensys** y **Bitso**, tuvieron una tarea difícil.

### 🥇 1er Lugar: EcoSwap (Track DeFi)
Un *Automated Market Maker* (AMM) diseñado específicamente para el comercio de bonos de carbono tokenizados. Utiliza oráculos de **Chainlink** para verificar datos satelitales de reforestación en tiempo real antes de liberar los fondos.
*   *Premio:* $5,000 USD y auditoría gratuita de código.

### 🥈 2do Lugar: UNAM-DAO (Track Social)
Un sistema de votación cuadrática para la asignación de presupuestos en facultades. Utiliza pruebas de conocimiento cero (ZK-Proofs) para garantizar que el voto sea anónimo pero verificable, asegurando que solo alumnos activos puedan participar.

### 🥉 3er Lugar: CertiChain (Track Infra)
Una solución de identidad soberana (DID) para emitir títulos universitarios que son verificables instantáneamente por empleadores globales, cumpliendo con el estándar W3C.

> "Lo que vimos este fin de semana no son solo proyectos escolares; son startups en potencia listas para recibir inversión." — Juez invitado de VCs Latam.

¡Gracias a todos los mentores, voluntarios y patrocinadores! Nos vemos en la edición 2026.

### Enlaces del Evento
*   [Repositorio de Proyectos (GitHub)](https://github.com/CriptoUNAM/Hackathon-2025-Projects)
*   [Galería de Fotos Oficial](https://instagram.com/criptounam)`,
    autor: 'Comunidad CriptoUNAM',
    fecha: '20 de Octubre, 2025',
    imagen: '/images/goya-hack/construir-1.webp',
    imagenAlt: 'Equipos trabajando en el Centro de Ingeniería Avanzada',
    imagenPie: 'Equipos trabajando en el Centro de Ingeniería Avanzada. Foto de GOYA HACK 2026.',
    tags: ['Comunidad', 'Hackathon', 'Eventos']
  },
  {
    id: 'defi-regulation-2025',
    titulo: 'Actualización de Regulación DeFi 2025: Ley Fintech 2.0 y Estándares Globales',
    contenido: `# Regulación DeFi: Navegando las Aguas Legales en 2025

El 2025 ha marcado un punto de inflexión para la industria. Durante años, DeFi (Finanzas Descentralizadas) operó en una zona gris. Hoy, con la implementación de nuevos marcos regulatorios a nivel global y local, las reglas del juego están cambiando. Para los desarrolladores y usuarios mexicanos, entender la "Ley Fintech 2.0" es vital.

## El Contexto Global: MiCA y GAFI

Europa marcó la pauta con la implementación total de **MiCA (Markets in Crypto-Assets)** en 2024. Este reglamento ha obligado a los emisores de stablecoins a mantener reservas líquidas 1:1 auditadas. México, siguiendo las recomendaciones del **GAFI (Grupo de Acción Financiera Internacional)**, ha comenzado a alinear sus normativas.

## Situación en México: Hacia la Claridad Fiscal

La actualización regulatoria de este año en México se centra en tres pilares, según lo discutido en el reciente *Fintech Summit Americas 2025*:

### 1. Fiscalización de Staking y Yield
El SAT ha emitido criterios más claros. Los ingresos derivados del *staking* o *yield farming* ahora deben declararse de manera similar a los intereses financieros, separando la ganancia de capital del activo principal.

### 2. KYC en Protocolos (El gran debate)
Se está discutiendo la implementación de pruebas de identidad (KYC) no invasivas para interactuar con ciertos pools de liquidez regulados. Proyectos como **Aave Arc** ya exploraron esto, y parece ser el camino para atraer capital institucional (fondos de pensiones, bancos) a DeFi.

### 3. DAOs como Personas Jurídicas
Una propuesta legislativa busca otorgar reconocimiento legal limitado a las Organizaciones Autónomas Descentralizadas (DAOs), permitiéndoles firmar contratos y poseer activos en el mundo real (Real World Assets) bajo una figura similar a las cooperativas digitales.

> "La regulación no busca matar a DeFi, sino integrarlo de manera segura a la economía global. La resistencia a la censura debe convivir con la prevención del lavado de dinero."

Como comunidad universitaria, nuestra postura es clara: abogamos por una regulación inteligente que proteja al usuario sin asfixiar la innovación tecnológica.

### Fuentes Legales y Noticias
*   [Informe Fintech México 2025](https://www.fintechmexico.org/)
*   [Reglamento MiCA (Unión Europea)](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) (Referencia global)`,
    autor: 'Área Legal',
    fecha: '10 de Noviembre, 2025',
    imagen: '/images/goya-hack/auditorio-5.webp',
    imagenAlt: 'Conferencia vista desde las butacas',
    imagenPie: 'Conferencia vista desde las butacas. Foto de GOYA HACK 2026.',
    tags: ['DeFi', 'Regulación', 'Legal']
  },
  {
    id: 'year-review-2025',
    titulo: 'Resumen del Año: Adopción Blockchain rompe barreras en 2025',
    contenido: `# 2025: El Año en que Crypto se hizo Invisible

Al mirar atrás, el 2025 será recordado no por un mercado alcista eufórico, sino por algo más importante: la **invisibilidad de la tecnología**. Finalmente, las aplicaciones Web3 empezaron a sentirse como aplicaciones normales, eliminando la fricción que detenía la adopción masiva.

## Cifras que definieron el año

### 1. Stablecoins > Visa
Según datos recientes de **TRM Labs** y **Chainalysis**, el volumen de transacciones en stablecoins (USDT, USDC, PYUSD) superó los **$4 trillones de dólares** en la primera mitad de 2025, rivalizando con redes de pago tradicionales como Visa. La narrativa cambió de "especulación" a "utilidad de pagos".

### 2. Instituciones "On-Chain"
Más de 50 empresas del Fortune 100 ahora corren algún tipo de nodo o infraestructura blockchain. La tokenización de activos del mundo real (RWA) —como bonos del tesoro y bienes raíces— alcanzó los $100 mil millones en TVL (Total Value Locked).

### 3. Layer 2 es el Estándar
Interactuar directamente con Ethereum Mainnet es cosa del pasado para el usuario promedio. Redes como **Arbitrum**, **Optimism** y **Base** procesaron el 95% de las transacciones, con costos de gas inferiores a $0.01 centavos. La actualización *Dencun* de 2024 rindió sus frutos este año.

## El fin de "Crypto" como nicho

Ya no hablamos de "Crypto Twitter" o "Crypto Gaming". Hablamos de Finanzas y Videojuegos. Los juegos Web3 lanzados este año priorizaron la diversión sobre los incentivos económicos, atrayendo a millones de *gamers* que ni siquiera saben que están usando una wallet.

> "La tecnología es verdaderamente transformadora cuando se vuelve aburrida e invisible."

El 2025 probó que la infraestructura está lista. El 2026 será sobre las aplicaciones sociales y de consumo que se montarán sobre ella.

### Informes de Industria
*   [Precedence Research: Blockchain Market Size 2025](https://www.precedenceresearch.com/blockchain-technology-market)
*   [TRM Labs: Crypto Illicit Finance Report 2025](https://www.trmlabs.com/)`,
    autor: 'Editorial CriptoUNAM',
    fecha: '28 de Diciembre, 2025',
    imagen: '/images/goya-hack/premiacion-1.webp',
    imagenAlt: 'Equipos premiados, mentores y organización',
    imagenPie: 'Equipos premiados, mentores y organización. Foto de GOYA HACK 2026.',
    tags: ['Análisis', 'Adopción', 'Resumen']
  },
  {
    id: 'trends-watch-2026',
    titulo: 'Tendencias a Observar en 2026: IA Descentralizada y Abstracción Total',
    contenido: `# Predicciones 2026: La Convergencia Tecnológica

¿Qué sigue después de un año de adopción institucional? Para el 2026, las tendencias apuntan a una fusión profunda entre tecnologías emergentes. Ya no veremos a Blockchain, Inteligencia Artificial y IoT como silos separados, sino como capas de un mismo stack tecnológico descentralizado.

## 1. DeAI (Decentralized AI)
La gran narrativa del 2026 será la **Inteligencia Artificial Descentralizada**.
Actualmente, la IA está controlada por un puñado de gigantes tecnológicos. DeAI propone:
*   **Mercados de Cómputo:** Usar GPUs ociosas de usuarios en todo el mundo para entrenar modelos (tipo Render o Akash, pero para training).
*   **Provably Fair AI:** Usar criptografía (ZKML - Zero Knowledge Machine Learning) para verificar que un modelo de IA no ha sido manipulado y que el output proviene del input correcto.
*   **Data DAOs:** Usuarios que son dueños de sus datos y cobran regalías cuando las IAs aprenden de ellos.

## 2. Abstracción de Cuenta (Account Abstraction) Total
La frase *"Not your keys, not your coins"* evolucionará. La gestión de llaves privadas (las 12 palabras) desaparecerá para el usuario final.
*   Reglas como el estándar **ERC-4337** permitirán recuperación social (tus amigos pueden ayudarte a recuperar tu cuenta si pierdes el acceso) y autenticación biométrica (FaceID) directa en la blockchain.
*   Las *Smart Accounts* serán el estándar por defecto.

## 3. Identidad Soberana y Privacidad
Con el avance de las IAs generativas y los Deepfakes, verificar "quién es humano" será el caso de uso más importante. Protocolos como **World ID** o soluciones basadas en *Web of Trust* se volverán infraestructura crítica para navegar internet.

> "El 2026 no se tratará de comprar monedas, sino de reclamar nuestra soberanía digital en la era de la Inteligencia Artificial."

Prepárate, estudia y construye. Las herramientas nunca han sido tan poderosas como ahora.

### Lecturas Futuras
*   [Messari Crypto Theses 2026 (Proyección)](https://messari.io/)
*   [Vitalik Buterin: The Convergence of AI and Crypto](https://vitalik.eth.limo/general/2024/01/30/cryptoai.html)`,
    autor: 'Vitalik Fan',
    fecha: '5 de Enero, 2026',
    imagen: '/images/goya-hack/auditorio-2.webp',
    imagenAlt: 'La presentación en el escenario',
    imagenPie: 'La presentación en el escenario. Foto de GOYA HACK 2026.',
    tags: ['Tendencias', 'Futuro', 'AI']
  },
  {
    id: 'ai-openclau-claucode-herramientas-2026',
    titulo: 'IA en 2026: OpenClau, ClauCode y las Herramientas que Todo Dev Debe Conocer',
    autor: 'CriptoUNAM',
    fecha: '2026-01-15',
    imagen: '/images/goya-hack/construir-5.webp',
    imagenAlt: 'Resolviendo un problema entre dos',
    imagenPie: 'Resolviendo un problema entre dos. Foto de GOYA HACK 2026.',
    tags: ['AI', 'OpenClau', 'ClauCode', 'Herramientas', '2026'],
    contenido: `# IA Generativa y Desarrollo en 2026: OpenClau, ClauCode y Más

El ecosistema de herramientas de IA para desarrolladores ha explotado en los últimos meses. En CriptoUNAM te resumimos las que no puedes ignorar en 2026.

## OpenClau y ClauCode

**OpenClau** y **ClauCode** representan la nueva ola de asistentes de código abierto y especializados en programación. A diferencia de asistentes genéricos, están optimizados para entender contexto técnico, documentación de APIs y buenas prácticas de seguridad (crucial en smart contracts).

*   **OpenClau:** Ideal para explorar código legacy y generar documentación automática.
*   **ClauCode:** Enfocado en flujos de desarrollo Web3: Solidity, pruebas, despliegue en testnets.

## Herramientas de IA que Todo Dev Debe Probar en 2026

1.  **Asistentes de código en IDE:** Integraciones nativas en VS Code/Cursor que sugieren completado, refactors y explicaciones en tiempo real.
2.  **Generación de tests:** IA que escribe unit tests y casos edge a partir de tu contrato o función.
3.  **Auditoría asistida:** Herramientas que escanean contratos y señalan patrones de riesgo (reentrancy, overflow) antes de una auditoría formal.
4.  **Documentación y tutoriales:** Generación de guías y ejemplos a partir de tu repo o de documentación oficial.

> "La IA no reemplaza al desarrollador; amplifica su capacidad para iterar más rápido y con menos errores. En Web3, donde un bug puede costar millones, eso es oro."

Mantente al día en nuestro canal de Discord y newsletter para talleres prácticos con estas herramientas.

### Recursos
*   Documentación oficial de las herramientas que menciones en tu stack.
*   Cursos CriptoUNAM: módulos de Solidity y buenas prácticas.`
  },
  {
    id: 'guia-solidity-2026',
    titulo: 'Guía Definitiva para Empezar con Solidity en 2026',
    autor: 'DevTeam CriptoUNAM',
    fecha: '2026-01-20',
    imagen: '/images/goya-hack/talleres-2.webp',
    imagenAlt: 'Así se declara un contrato',
    imagenPie: 'Así se declara un contrato. Foto de GOYA HACK 2026.',
    tags: ['Solidity', 'Ethereum', 'Guía', 'Smart Contracts'],
    contenido: `# Tu Ruta de Aprendizaje en Solidity para 2026

Solidity sigue siendo el lenguaje rey para contratos inteligentes en Ethereum y en muchas EVM-compatible chains. Esta guía te lleva de cero a tu primer contrato desplegado en 2026.

## Paso 1: Entorno de Desarrollo

*   **Remix IDE:** Sigue siendo la forma más rápida de escribir, compilar y desplegar sin instalar nada. Ideal para prototipos.
*   **Foundry o Hardhat:** Para proyectos serios. Foundry (Rust) es extremadamente rápido para tests; Hardhat (JavaScript/TypeScript) tiene un ecosistema enorme de plugins.

## Paso 2: Conceptos que Debes Dominar

1.  **Tipos de datos:** \`uint256\`, \`address\`, \`mapping\`, \`struct\`, \`enum\`.
2.  **Visibilidad y modificadores:** \`public\`, \`private\`, \`internal\`, \`external\`; \`view\`, \`pure\`, \`payable\`.
3.  **Eventos y logs:** Es la forma estándar de comunicar al frontend qué pasó en una transacción.
4.  **Seguridad básica:** Reentrancy, overflow/underflow (Solidity 0.8+ los previene por defecto), y el uso de OpenZeppelin.

## Paso 3: Desplegar en Testnet

Usa **Sepolia** o **Base Sepolia** para no gastar dinero real. Obtén ETH de grifo, conecta MetaMask o WalletConnect y despliega desde Remix o con scripts en Foundry/Hardhat.

> "La mejor forma de aprender Solidity es escribiendo y rompiendo cosas en testnet. No tengas miedo a fallar."

En CriptoUNAM tenemos cursos con guías paso a paso y cuestionarios para afianzar cada módulo. ¡Te esperamos!

### Recursos
*   [Docs Solidity](https://docs.soliditylang.org/)
*   [CryptoZombies](https://cryptozombies.io/)
*   [OpenZeppelin Contracts](https://www.openzeppelin.com/contracts)`
  },
  {
    id: 'guia-stellar-novedades-febrero-2026',
    titulo: 'Guía de Stellar y Novedades de Febrero 2026',
    autor: 'CriptoUNAM',
    fecha: '2026-02-01',
    imagen: '/images/goya-hack/premiacion-2.webp',
    imagenAlt: 'Premiación del track Stellar',
    imagenPie: 'Premiación del track Stellar. Foto de GOYA HACK 2026.',
    tags: ['Stellar', 'XLM', 'Guía', 'Febrero 2026', 'Blockchain'],
    contenido: `# Stellar (XLM): Guía Rápida y Qué Esperar en Febrero 2026

Stellar es una red de pagos abierta diseñada para conectar instituciones financieras, sistemas de pago y personas. Si aún no la conoces, esta guía te pone al día.

## ¿Qué es Stellar?

*   **Red de pagos:** Enfocada en transferencias rápidas y baratas entre cualquier par de activos (XLM, stablecoins, activos tokenizados).
*   **Anclores (Anchors):** Entidades que emiten activos en la red (por ejemplo, una stablecoin respaldada por dólares).
*   **Cuentas y llaves:** Cada cuenta tiene una clave pública y una secreta; las transacciones se firman con la clave secreta.

## Conceptos Clave

1.  **Lumens (XLM):** La criptomoneda nativa. Se usa para pagar fees y mantener reservas en cuentas.
2.  **Operaciones:** Pagos, creación de ofertas (DEX nativo), cambios de confianza (trustlines) para recibir activos emitidos por anclores.
3.  **Soroban:** La capa de smart contracts de Stellar, que acerca capacidades similares a Ethereum pero con fees y latencia muy bajas.

## Novedades de Febrero 2026

*   **Actualizaciones de protocolo:** Revisa el [blog oficial de Stellar](https://stellar.org/blog) y las notas de versión de **Soroban** para nuevas opcodes o mejoras de rendimiento.
*   **Adopción institucional:** Stellar suele anunciar alianzas con empresas de remesas y bancos; febrero suele traer noticias post-CES y arranque de año fiscal.
*   **Herramientas para devs:** SDKs en JavaScript, Rust y Go; integración con billeteras y APIs de anclores para emisión y transferencia de activos.

> "Stellar es ideal cuando tu caso de uso es pagos cross-border o tokenización de activos del mundo real con bajos costos y alta velocidad."

Si quieres profundizar en Stellar y Soroban, en CriptoUNAM preparamos talleres y material específico. Suscríbete al newsletter y únete a nuestro Discord para fechas.

### Recursos
*   [Stellar Developers](https://developers.stellar.org/)
*   [Soroban Documentation](https://soroban.stellar.org/)
*   [Stellar Blog](https://stellar.org/blog)`
  },
  {
    "id": "pumax402-stellar-hackathon",
    "titulo": "Construímos un sistema de pagos para agentes de IA en Stellar y esto es lo que aprendí",
    "autor": "Edgadafi",
    "fecha": "2026-04-20",
    imagen: '/images/goya-hack/construir-3.webp',
    imagenAlt: 'Mesas de trabajo junto al muro de cristal',
    imagenPie: 'Mesas de trabajo junto al muro de cristal. Foto de GOYA HACK 2026.',
    "tags": [
      "Stellar",
      "Web3",
      "Hackathon",
      "Blockchain",
      "UNAM"
    ],
    "contenido": "# Construímos un sistema de pagos para agentes de IA en Stellar\n\nHay momentos en los que estás en medio de algo y no tienes certeza de si va a funcionar. Tienes el código corriendo, los logs pasan frente a tus ojos, y de repente ves la línea que lo confirma todo:\n\nHTTP 402 → firma automática → pago USDC en Stellar → HTTP 200\n\nUn agente de IA acaba de pagar solo. Sin que yo hiciera nada. En menos de 5 segundos. Ese fue el momento en que supe que lo que estábamos construyendo era real.\n\n## Por qué me metí a esto\n\nTodo empezó con una pregunta: ¿cómo paga un agente de IA por los servicios que necesita? Un humano abre una cuenta, ingresa su tarjeta, se suscribe. Un agente no puede hacer nada de eso. No tiene identidad legal. No tiene RFC. No puede firmar un contrato.\n\nEl protocolo **x402** cambia eso. Cuando un agente pide información a un servidor, el servidor responde con HTTP 402 — Pago Requerido — junto con las instrucciones. El agente firma la transacción automáticamente con su wallet de Stellar y reintenta. Sin cuentas. Sin suscripciones. Sin humano intermediario.\n\n## Por qué Stellar\n\nLos fees de red son de $0.00001 por transacción. En muchas otras blockchains, el costo del gas superaría el valor del micropago mismo. Stellar tiene USDC nativo, liquidación en ~5 segundos, y el facilitador de OpenZeppelin que cubre los fees automáticamente.\n\n## Qué construímos : PumaX402\n\nParticipar en **Stellar Hacks: Agents 2026** en DoraHacks fue el detonador — un hackathon global con $10,000 USD y más de 261 equipos. En cinco semanas construímos **PumaX402**: un hub de servicios x402 en Stellar que permite a cualquier agente de IA descubrir, pagar y consumir APIs de inteligencia de forma autónoma.\n\nEl sistema tiene tres capas: el **catálogo** (directorio público de servicios con UI y API REST), el **cliente MCP** (conecta con Claude y Cursor, maneja el ciclo de pago automáticamente), y los **servicios propios de inteligencia**:\n\n*   *Energy Signal:* precio del petróleo WTI/Brent + señal IA (BUY/SELL/HOLD) + impacto en tipo de cambio LATAM\n*   *Geopolitical Risk:* score de riesgo geopolítico 0-100 para LATAM, Golfo Pérsico y Europa\n*   *Stellar DEX Signal:* señales del mercado del DEX nativo de Stellar\n*   *Agent Pulse:* estado de la red para contexto antes de ejecutar operaciones\n\nPrecio por consulta: $0.001 a $0.10 USDC. Sin cuenta. Sin contrato.\n\n## El momento que cambió todo\n\nCursor Agent preguntó algo → MCP detectó que necesitaba datos → GET /v1/pulse → recibió HTTP 402 → firmó automáticamente con la wallet de Stellar → pagó USDC en testnet, transacción real on-chain → recibió el JSON → Cursor respondió al usuario. El humano no vio ningún pago. El agente lo manejó solo.\n\n## Por qué esto importa para México y LATAM\n\nCon el petróleo a $120/barril, el tipo de cambio del peso está bajo presión. Un CFO en Guadalajara que compra materias primas no tiene acceso a análisis en tiempo real — Bloomberg Terminal cuesta $24,000 USD al año. PumaX402 cambia eso: por $0.10 de USDC, cualquier agente consulta ese análisis sin cuenta, sin contrato. Democratización real de información financiera. Desde México.\n\n## Lo que sigue\n\nEl hub está en producción. El repo es público. El MCP se instala en Cursor con cinco líneas. La Stellar Development Foundation, Amazon, Google, Mastercard y Visa acaban de unirse a la x402 Foundation. Stellar maneja el 65% de todas las transacciones x402 del mundo. México puede ser parte de esta infraestructura desde el principio.\n\n### Recursos\n*   [Repositorio PumaX402](https://github.com/MarxMad/Agenticx402)\n*   [Hub en vivo](https://agenticx402-production.up.railway.app)\n*   [Protocolo x402](https://x402.org)\n*   [Stellar Developers](https://developers.stellar.org/docs/build/apps/x402)"
  }
]
