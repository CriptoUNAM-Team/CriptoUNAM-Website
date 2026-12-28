# Reactivar contratos

Recompensas, misiones, drops, pago de cursos y certificados NFT están **apagados**, con el código en su lugar.
El interruptor vive en `criptounam/src/config/contratos.ts`.

## Encender

1. Desplegar los contratos nuevos desde wallets nuevas.
2. En Vercel, navegador: `VITE_CONTRATOS_ACTIVOS=si`, `VITE_CHAIN_ID`, `VITE_RPC_URL`, `VITE_EXPLORER_URL`,
   `VITE_PUMA_TOKEN_ADDRESS`, `VITE_BADGES_CONTRACT_ADDRESS`, `VITE_DROPS_CONTRACT_ADDRESS`.
3. En Vercel, servidor: `CONTRATOS_ACTIVOS=si`, `AVAX_RPC_URL`, `BADGES_CONTRACT`, `MINTER_PRIVATE_KEY` (wallet nueva y
   dedicada) y, si aplica, `PUMA_TOKEN` y `CERT_PUMA_REWARD`.
4. Volver a desplegar y probar en Preview antes de producción.

Las direcciones dadas de baja están vetadas en `contratos.ts` y `api/courses/auto-certificate.ts`: aunque sigan en una
variable, no se usan. Los precios de los cursos siguen en `src/constants/cursos*.ts` y vuelven al encender.

## Ojo con la interfaz

Lo cableado habla con la interfaz de `PUMAToken`, `CriptoUNAMDrops` y `CriptoUNAMBadges`. Si los contratos nuevos
cambian funciones (por ejemplo, reclamos con voucher firmado), hay que adaptar primero:

| Función | Dónde |
|---|---|
| Misiones | `src/hooks/usePumaMissions.ts`, `src/components/Puma/PumaMissionsSection.tsx`, `PumaRunnerGame.tsx` |
| Pago de cursos | `src/hooks/usePumaPayment.ts`, `src/components/Cursos/CoursePumaPayment.tsx` |
| Drops y códigos | `src/hooks/useDrops.ts`, `src/components/Puma/DropCodeClaim.tsx` |
| Credenciales | `src/hooks/useCriptoUnamBadges.ts`, `api/courses/auto-certificate.ts` |
| Saldo y nivel | `src/hooks/usePumaTokenBalance.ts`, `src/pages/Perfil.tsx` |
| Panel | `src/pages/AdminPuma.tsx` |

El acceso de organizadores es solo por correo. Eso no cambia al encender.
