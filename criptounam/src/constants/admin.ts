// Los organizadores entran por correo y la lista vive solo en el servidor
// (`ADMIN_EMAILS` en Vercel, sin prefijo VITE_: con él, los correos quedarían
// publicados en el bundle). El navegador pregunta por
// `/api/admin/lists?list=perfil`; ver `useAdmin`. Ninguna wallet da permisos.

// Configuración de permisos de admin
export const ADMIN_PERMISSIONS = {
  CREATE_COURSE: true,
  EDIT_COURSE: true,
  DELETE_COURSE: true,
  CREATE_NEWSLETTER: true,
  EDIT_NEWSLETTER: true,
  DELETE_NEWSLETTER: true,
  CREATE_EVENT: true,
  EDIT_EVENT: true,
  DELETE_EVENT: true,
  CREATE_NOTIFICATION: true,
  EDIT_NOTIFICATION: true,
  DELETE_NOTIFICATION: true,
} as const;

// Tipos de permisos
export type AdminPermission = keyof typeof ADMIN_PERMISSIONS; 