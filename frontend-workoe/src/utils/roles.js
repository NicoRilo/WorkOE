export const getUserRoleTexts = (usuario) => {
  if (!usuario) return [];

  // Acepta varios formatos porque el backend o futuras librerias pueden devolver roles distinto.
  const roles = [];
  if (typeof usuario.role === 'string') roles.push(usuario.role);
  if (typeof usuario.rol === 'string') roles.push(usuario.rol);
  if (Array.isArray(usuario.rol)) roles.push(...usuario.rol.map((item) => getRoleText(item)));
  if (Array.isArray(usuario.roles)) roles.push(...usuario.roles.map((item) => getRoleText(item)));
  if (Array.isArray(usuario.authorities)) roles.push(...usuario.authorities.map((item) => getRoleText(item)));
  if (usuario.rol && typeof usuario.rol === 'object') roles.push(getRoleText(usuario.rol));

  return roles.filter(Boolean).map((text) => String(text).toLowerCase());
};

export const isAdminUser = (usuario) =>
  getUserRoleTexts(usuario).some((rol) => rol.includes('admin') || rol.includes('administrador'));

const getRoleText = (role) => {
  if (!role) return '';
  if (typeof role === 'string') return role;
  return role.nombre || role.rol || role.nombreRol || role.role || role.authority || role.name || '';
};
