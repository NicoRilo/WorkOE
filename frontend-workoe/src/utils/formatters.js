export const formatOTId = (id) => `OT-${String(id).padStart(3, '0')}`;

export const formatPTId = (id) => `PT-${String(id).padStart(3, '0')}`;

export const normalizeEstado = (estado) => {
  const valor = String(estado ?? '').trim().toLowerCase();
  return valor.includes('cerr') ? 'Cerrada' : 'Abierta';
};

//Formatos para logs, que pueden tener distintos formatos dependiendo de la fuente (nivel, accion, etc). Se intenta extraer un valor legible y representativo para mostrar de forma mas
