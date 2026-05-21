import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { isAdminUser } from '../utils/roles';
import { Users } from 'lucide-react';

const getUserFormValues = (usuario) => ({
  nombre: usuario?.nombre || usuario?.name || '',
  email: usuario?.email || '',
  rol: usuario?.rol || usuario?.role || '',
  activo: usuario?.activo ?? true,
  departamentoId: usuario?.departamento?.idDepartamento ?? usuario?.departamento?.id_departamento ?? usuario?.departamento?.id ?? '',
  password: ''
});

/**
 * Panel de administración para la gestión de usuarios, roles y visualización de estadísticas de desempeño.
 * Solo accesible para usuarios con rol de Administrador.
 */
const RolesPage = () => {
  const { user } = useAuth();
  const isAdmin = isAdminUser(user);
  const [usuarios, setUsuarios] = useState([]);
  const [selected, setSelected] = useState(null);
  const [partes, setPartes] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [formValues, setFormValues] = useState({ nombre: '', email: '', rol: '', activo: true, departamentoId: '', password: '' });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchResources = async () => {
      try {
        const [usuariosRes, partesRes, ordenesRes, departamentosRes] = await Promise.all([
          api.get('/usuarios'),
          api.get('/partes-trabajo'),
          api.get('/ordenes'),
          api.get('/departamentos')
        ]);

        setUsuarios(Array.isArray(usuariosRes.data) ? usuariosRes.data : []);
        setPartes(Array.isArray(partesRes.data) ? partesRes.data : []);
        setOrdenes(Array.isArray(ordenesRes.data) ? ordenesRes.data : []);
        setDepartamentos(Array.isArray(departamentosRes.data) ? departamentosRes.data : []);
      } catch (err) {
        console.error('Error cargando datos de roles:', err);
      }
    };

    fetchResources();
  }, [isAdmin]);

  const selectedId = selected?.idUsuario ?? selected?.id ?? selected?.id_usuario;
  // Estadísticas calculadas para el usuario seleccionado
  const partsByUser = useMemo(() => {
    if (!selectedId) return [];
    return partes.filter((parte) => {
      const usuarioId = parte.usuario?.idUsuario ?? parte.idUsuario ?? parte.id_usuario;
      return String(usuarioId) === String(selectedId);
    });
  }, [selectedId, partes]);

  const ordersByUser = useMemo(() => {
    if (!selectedId) return [];
    return ordenes.filter((ot) => String(ot.idUsuarioAsignado ?? ot.id_usuario_asignado ?? ot.usuarioAsignado?.idUsuario ?? '') === String(selectedId));
  }, [selectedId, ordenes]);

  const totalHours = useMemo(() => {
    return partsByUser.reduce((sum, parte) => {
      const hours = Number(parte.horasRealizadas ?? parte.horas_realizadas ?? parte.horasReal ?? parte.horas ?? 0);
      return sum + (Number.isFinite(hours) ? hours : 0);
    }, 0);
  }, [partsByUser]);

  const handleSelectUser = (usuario) => {
    setSelected(usuario);
    setFormValues(getUserFormValues(usuario));
    setFeedback(null);
  };

  const handleChange = (key, value) => {
    setFormValues((current) => ({ ...current, [key]: value }));
  };

  const handleSave = async () => {
    if (!selectedId) return;
    try {
      const payload = {
        ...selected,
        nombre: formValues.nombre.trim(),
        email: formValues.email.trim(),
        rol: formValues.rol.trim(),
        activo: formValues.activo,
        departamento: formValues.departamentoId ? { idDepartamento: Number(formValues.departamentoId) } : null
      };

      // Incluye la contraseña solo si se ha ingresado una nueva
      if (formValues.password && formValues.password.trim() !== '') {
        payload.password = formValues.password;
      }

      await api.put(`/usuarios/${selectedId}`, payload);
      setUsuarios((current) => current.map((u) => (String(u.idUsuario ?? u.id ?? u.id_usuario) === String(selectedId) ? payload : u)));
      setFeedback({ type: 'success', message: 'Usuario actualizado correctamente.' });
    } catch (err) {
      console.error('Error actualizando usuario:', err);
      setFeedback({ type: 'error', message: 'Error al guardar los cambios. Verifica el backend.' });
    }
  };

  if (!isAdmin) return <div className="p-5">Acceso no autorizado.</div>;

  return (
    <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4 px-3">
        <div>
          <h2 className="fw-bold mb-1 d-flex align-items-center gap-2"><Users size={26} className="text-primary" /> Gestión de Roles y Usuarios</h2>
        </div>
      </div>

      <div className="row gx-4 gy-4 px-3">
        <div className="col-lg-4">
          <div className="card shadow-lg rounded-4 border-0 bg-white h-100">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Usuarios</h5>
              <div className="list-group">
                {usuarios.map((usuario) => {
                  const uid = usuario.idUsuario ?? usuario.id ?? usuario.id_usuario;
                  const name = usuario.nombre || usuario.name || usuario.email;
                  const active = usuario.activo === false ? ' (Inactivo)' : '';
                  return (
                    <button
                      key={uid}
                      type="button"
                      className={`list-group-item list-group-item-action ${selectedId === String(uid) ? 'active' : ''}`}
                      onClick={() => handleSelectUser(usuario)}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span>{name}</span>
                        <small className="text-muted">{String(uid)}</small>
                      </div>
                      <div className="small text-muted">{(usuario.rol || usuario.role || 'Sin rol') + active}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-lg rounded-4 border-0 bg-white">
            <div className="card-body">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
                <div>
                  <h5 className="fw-bold mb-2">Detalles de usuario</h5>
                  <p className="text-muted mb-0">Edita campos y guarda los cambios.</p>
                </div>
                {selected && <span className="badge bg-primary">{partsByUser.length} partes · {ordersByUser.length} órdenes</span>}
              </div>

              {!selected && (
                <div className="text-center py-5 text-muted">Selecciona un usuario para ver más información.</div>
              )}

              {selected && (
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Nombre</label>
                    <input type="text" className="form-control bg-light" value={formValues.nombre} onChange={(e) => handleChange('nombre', e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Email</label>
                    <input type="email" className="form-control bg-light" value={formValues.email} onChange={(e) => handleChange('email', e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Rol</label>
                    <input type="text" className="form-control bg-light" value={formValues.rol} onChange={(e) => handleChange('rol', e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Contraseña (dejar en blanco para no cambiar)</label>
                    <input type="password" className="form-control bg-light" value={formValues.password} onChange={(e) => handleChange('password', e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Activo</label>
                    <select className="form-select bg-light" value={formValues.activo ? 'true' : 'false'} onChange={(e) => handleChange('activo', e.target.value === 'true')}>
                      <option value="true">Sí</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Departamento</label>
                    <select className="form-select bg-light" value={formValues.departamentoId} onChange={(e) => handleChange('departamentoId', e.target.value)}>
                      <option value="">Sin departamento</option>
                      {departamentos.map((depto) => (
                        <option key={depto.idDepartamento || depto.id} value={depto.idDepartamento || depto.id}>{depto.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Empresa</label>
                    <input type="text" className="form-control bg-light" value={selected.empresa?.nombre || selected.empresa?.name || 'No disponible'} readOnly />
                  </div>

                  {feedback && (
                    <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-danger'} col-12`}>{feedback.message}</div>
                  )}

                  <div className="col-12 d-flex justify-content-end gap-2">
                    <button type="button" className="btn btn-outline-secondary" onClick={() => handleSelectUser(selected)}>Restablecer</button>
                    <button type="button" className="btn btn-primary" onClick={handleSave}>Guardar cambios</button>
                  </div>

                  <div className="col-12 mt-4">
                    <div className="row g-3">
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-light">
                          <div className="text-uppercase text-muted small">Partes creadas</div>
                          <div className="fw-bold fs-4">{partsByUser.length}</div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-light">
                          <div className="text-uppercase text-muted small">Órdenes asignadas</div>
                          <div className="fw-bold fs-4">{ordersByUser.length}</div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-light">
                          <div className="text-uppercase text-muted small">Horas reportadas</div>
                          <div className="fw-bold fs-4">{totalHours.toFixed(1)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <h6 className="fw-bold mb-3">Resumen detallado</h6>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <div className="border rounded-4 p-3 bg-white shadow-sm">
                          <span className="text-muted small">Primer parte</span>
                          <div className="fw-bold">{partsByUser[0]?.idParte ? `PT-${String(partsByUser[0].idParte).padStart(3, '0')}` : 'N/A'}</div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="border rounded-4 p-3 bg-white shadow-sm">
                          <span className="text-muted small">Última orden</span>
                          <div className="fw-bold">{ordersByUser[0]?.titulo || ordersByUser[0]?.descripcion || 'N/A'}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="row g-3">
                      <div className="col-lg-6">
                        <div className="border rounded-4 p-3 bg-white shadow-sm h-100">
                          <h6 className="fw-bold">Órdenes asignadas</h6>
                          {ordersByUser.length === 0 ? (
                            <p className="text-muted mb-0">No hay órdenes asignadas a este usuario.</p>
                          ) : (
                            <ul className="list-unstyled mb-0">
                              {ordersByUser.slice(0, 5).map((ot) => (
                                <li key={ot.idOrden || ot.id} className="mb-2">
                                  <strong>{ot.titulo || ot.descripcion || `OT ${ot.idOrden}`}</strong>
                                  <div className="small text-muted">Estado: {ot.estado || ot.status || 'N/A'}</div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="border rounded-4 p-3 bg-white shadow-sm h-100">
                          <h6 className="fw-bold">Partes de trabajo</h6>
                          {partsByUser.length === 0 ? (
                            <p className="text-muted mb-0">No hay partes asociadas a este usuario.</p>
                          ) : (
                            <ul className="list-unstyled mb-0">
                              {partsByUser.slice(0, 5).map((parte) => (
                                <li key={parte.idParte || parte.id} className="mb-2">
                                  <strong>{parte.idParte ? `PT-${String(parte.idParte).padStart(3, '0')}` : 'PT'}</strong>
                                  <div className="small text-muted">Horas: {parte.horasRealizadas ?? parte.horas ?? '-'}</div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolesPage;
