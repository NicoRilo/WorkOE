// src/pages/CrearOTPage.jsx
import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom'; // Añadidos para la lógica de navegación
import api from '../services/api'; 
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { ClipboardCheck, Info, Clock, ChevronDown, ChevronUp, Layers, FileText, Wrench } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isAdminUser } from '../utils/roles';
import { formatOTId, normalizeEstado } from '../utils/formatters';

/**
 * Utilidad para formatear fechas de la API al formato requerido por inputs HTML date (YYYY-MM-DD).
 */
const formatDateForInput = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        const stringValue = String(value);
        return stringValue.length >= 10 ? stringValue.slice(0, 10) : '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Página principal de gestión de Órdenes de Trabajo.
 * Permite: Crear/Editar OTs, añadir Notas Técnicas y registrar Partes de Trabajo con materiales.
 */
const CrearOTPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const otParaEditar = location.state?.otParaEditar;
    const [date, setDate] = useState(new Date());
    const [todasLasOrdenes, setTodasLasOrdenes] = useState([]); 
    const [ultimaOT, setUltimaOT] = useState(null);
    const [mostrarDetalleUltima, setMostrarDetalleUltima] = useState(false);
    const [esEdicion, setEsEdicion] = useState(Boolean(otParaEditar)); // Estado para saber si estamos editando
    const [seccionActiva, setSeccionActiva] = useState('orden');
    const [notasTecnicas, setNotasTecnicas] = useState([]);
    const [nuevaNota, setNuevaNota] = useState('');
    const [partesLocales, setPartesLocales] = useState([]);
    const [parteForm, setParteForm] = useState({ idUsuario: '', horas: '', comentario: '', materiales: [{ idAlmacen: '', cantidad: '' }] });
    const [departamentos, setDepartamentos] = useState([]);
    const [usuariosDisponibles, setUsuariosDisponibles] = useState([]);
    const [productosAlmacen, setProductosAlmacen] = useState([]);
    const [usuarioActual, setUsuarioActual] = useState({ idUsuario: 1, nombre: 'Usuario' });
    const { user } = useAuth();
    const isAdmin = isAdminUser(user);
    
    const [formData, setFormData] = useState(() => otParaEditar ? {
        ...otParaEditar,
        idOrden: otParaEditar.idOrden,
        titulo: otParaEditar.titulo || '',
        descripcion: otParaEditar.descripcion || '',
        horasEstimadas: otParaEditar.horasEstimadas ?? '',
        prioridad: otParaEditar.prioridad || '',
        estado: normalizeEstado(otParaEditar.estado),
        fechaEntrega: formatDateForInput(otParaEditar.fechaEntrega ?? otParaEditar.fecha_entrega ?? ''),
        idEmpresa: otParaEditar.idEmpresa || 1,
        idUsuarioAsignado: otParaEditar.idUsuarioAsignado || '',
        idDepartamento: otParaEditar.idDepartamento || ''
    } : {
        titulo: '', descripcion: '', horasEstimadas: '', prioridad: '', estado: 'Abierta',
        fechaEntrega: '', idEmpresa: 1, idUsuarioAsignado: '', idDepartamento: ''
    });

    // Carga inicial de datos maestros (usuarios, departamentos, stock)
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
        obtenerDatos();
        obtenerDepartamentos();
        obtenerUsuarios();
        obtenerProductosAlmacen();
    }, []);

    // Carga historial y partes cuando se selecciona una OT específica
    useEffect(() => {
        if (formData.idOrden) {
            cargarDatosRelacionados(formData.idOrden);
        } else {
            setNotasTecnicas([]);
            setPartesLocales([]);
        }
    }, [formData.idOrden]);

    // Sincroniza datos del usuario actual con el formulario
    useEffect(() => {
        if (user) {
            setUsuarioActual(user);
            setParteForm((current) => ({ ...current, idUsuario: user.idUsuario }));
            setFormData((current) => ({
                ...current,
                idUsuarioAsignado: current.idUsuarioAsignado || user.idUsuario,
                idEmpresa: current.idEmpresa || user.empresa?.idEmpresa || 1
            }));
        }
    }, [user]);

    async function obtenerDepartamentos() {
        try {
            const res = await api.get('/departamentos');
            if (Array.isArray(res.data)) {
                setDepartamentos(res.data);
            }
        } catch (err) {
            console.error("Error al cargar departamentos:", err);
        }
    }

    async function obtenerUsuarios() {
        try {
            const res = await api.get('/usuarios');
            if (Array.isArray(res.data)) {
                setUsuariosDisponibles(res.data);
            }
        } catch (err) {
            console.error("Error al cargar usuarios:", err);
            setUsuariosDisponibles([]);
        }
    }

    // Filtrado de órdenes para el widget del calendario lateral
    const ordenesDelDia = useMemo(() => {
        if (todasLasOrdenes.length > 0) {
            const fechaSeleccionada = date.toLocaleDateString();
            return todasLasOrdenes.filter(ot => {
                const fechaOT = new Date(ot.fechaCreacion).toLocaleDateString();
                return fechaOT === fechaSeleccionada;
            });
        }
        return [];
    }, [date, todasLasOrdenes]);

    async function obtenerDatos() {
        try {
            const res = await api.get('/ordenes');
            if (Array.isArray(res.data)) {
                setTodasLasOrdenes(res.data);
                setUltimaOT(res.data[res.data.length - 1]);
            }
        } catch (err) { console.error("Error al refrescar datos", err); }
    }

    async function obtenerProductosAlmacen() {
        try {
            const res = await api.get('/almacen/productos');
            if (Array.isArray(res.data)) {
                setProductosAlmacen(res.data);
            }
        } catch (err) {
            console.error('Error al cargar productos de almacén:', err);
            setProductosAlmacen([]);
        }
    }

    /**
     * Obtiene el historial de notas y partes de una OT específica.
     */
    async function cargarDatosRelacionados(idOrden) {
        try {
            let notasRes = await api.get(`/notas-tecnicas?idOrden=${idOrden}`);
            if (!Array.isArray(notasRes.data)) {
                notasRes = await api.get(`/notas-tecnicas?id_orden=${idOrden}`);
            }
            setNotasTecnicas(Array.isArray(notasRes.data) ? notasRes.data : []);
        } catch {
            setNotasTecnicas([]);
        }

        try {
            let partesRes = await api.get(`/partes-trabajo?idOrden=${idOrden}`);
            if (!Array.isArray(partesRes.data)) {
                partesRes = await api.get(`/partes-trabajo?id_orden=${idOrden}`);
            }
            setPartesLocales(Array.isArray(partesRes.data) ? partesRes.data.map(normalizeParteLocal) : []);
        } catch {
            try {
                let partesRes = await api.get(`/partes?idOrden=${idOrden}`);
                if (!Array.isArray(partesRes.data)) {
                    partesRes = await api.get(`/partes?id_orden=${idOrden}`);
                }
                setPartesLocales(Array.isArray(partesRes.data) ? partesRes.data.map(normalizeParteLocal) : []);
            } catch {
                setPartesLocales([]);
            }
        }
    }

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const toOptionalNumber = (value) => {
        if (value === '' || value === null || value === undefined) return null;
        return Number(value);
    };

    /**
     * Normaliza los diferentes nombres de campos que pueden venir del backend 
     * para los Partes de Trabajo (compatibilidad con diferentes versiones de la API).
     */
    /**
     * Faltaria refactorizar esta parte ya que es un poco redundante, pero por ahora se deja asi para asegurar compatibilidad con distintas versiones de la API que puedan tener distintos nombres de campos.
     * Un poco arto de no tener nombres claros, jejje
     */
        
    const normalizeParteLocal = (parte) => {
        const idOrden = parte.idOrden ?? parte.id_orden ?? parte.orden?.idOrden ?? parte.orden?.id_orden ?? '';
        const idUsuario = parte.idUsuario ?? parte.id_usuario ?? parte.usuario?.idUsuario ?? parte.usuario?.id_usuario ?? '';
        const horas = parte.horas ?? parte.horasUso ?? parte.horas_uso ?? parte.horasReal ?? parte.horasRealizadas ?? parte.horas_realizadas ?? 0;
        const horasUso = parte.horasUso ?? parte.horas_uso ?? parte.horas ?? horas;
        const horasOT = parte.horasOT ?? parte.horas_ot ?? parte.horasOrden ?? parte.horas_orden ?? parte.horasOrdenadas ?? horas;
        const fechaCreacion = parte.fechaCreacion ?? parte.fecha_creacion ?? parte.fecha ?? parte.createdAt ?? parte.created_at ?? '';

        return {
            ...parte,
            idParte: parte.idParte ?? parte.id_parte ?? parte.id ?? parte.idParteTrabajo ?? '',
            id_parte: parte.id_parte ?? parte.idParte ?? parte.id ?? parte.idParteTrabajo ?? '',
            idOrden,
            id_orden: idOrden,
            orden: parte.orden ?? (idOrden ? { idOrden } : undefined),
            idUsuario,
            id_usuario: idUsuario,
            usuario: parte.usuario ?? (idUsuario ? { idUsuario } : undefined),
            trabajador: parte.trabajador || parte.nombreUsuario || parte.usuario?.nombre || parte.usuario?.username || (idUsuario ? `Usuario ${idUsuario}` : 'Usuario'),
            comentario: parte.comentario || parte.incidencias || parte.observaciones || '',
            horas,
            horasUso,
            horas_uso: horasUso,
            horasOT,
            horas_ot: horasOT,
            fechaCreacion,
            fecha_creacion: fechaCreacion,
            materialesUsados: parte.materialesUsados ?? parte.materiales_usados ?? parte.materiales ?? []
        };
    };

    /**
     * Mapea el estado local del formulario al objeto que espera el backend (incluyendo relaciones JPA).
     */
    const prepararPayloadOrden = () => ({
        ...formData,
        titulo: formData.titulo || '',
        descripcion: formData.descripcion || '',
        horasEstimadas: toOptionalNumber(formData.horasEstimadas),
        prioridad: formData.prioridad || '',
        estado: normalizeEstado(formData.estado),
        fechaEntrega: formData.fechaEntrega ? new Date(formData.fechaEntrega).toISOString() : null,
        fecha_entrega: formData.fechaEntrega ? new Date(formData.fechaEntrega).toISOString() : null,
        idEmpresa: Number(formData.idEmpresa) || 1,
        empresa: { idEmpresa: Number(formData.idEmpresa) || 1 },
        idUsuarioAsignado: toOptionalNumber(formData.idUsuarioAsignado),
        usuarioAsignado: formData.idUsuarioAsignado ? { idUsuario: toOptionalNumber(formData.idUsuarioAsignado) } : null,
        idDepartamento: toOptionalNumber(formData.idDepartamento),
        departamento: formData.idDepartamento ? { idDepartamento: toOptionalNumber(formData.idDepartamento) } : null
    });

    /**
     * Envía una nueva nota técnica al servidor.
     */
    const guardarNotaTecnica = async (e) => {
        e.preventDefault();
        const texto = nuevaNota.trim();
        if (!texto) return;
        if (!formData.idOrden) {
            alert('Primero guarda la OT para poder asociarle notas técnicas.');
            return;
        }

        try {
            const payload = {
                contenido: texto,
                fecha: new Date().toISOString(),
                orden: { idOrden: Number(formData.idOrden) },
                usuario: { idUsuario: Number(usuarioActual.idUsuario) },
                idOrden: Number(formData.idOrden),
                id_orden: Number(formData.idOrden),
                idUsuario: Number(usuarioActual.idUsuario),
                id_usuario: Number(usuarioActual.idUsuario)
            };
            const res = await api.post('/notas-tecnicas', payload);
            const nuevaNota = res.data || payload;
            setNotasTecnicas([...notasTecnicas, {
                ...nuevaNota,
                usuarioNombre: usuarioActual.nombre
            }] );
            setNuevaNota('');
        } catch (error) {
            console.error('Error al guardar nota técnica:', error);
            alert('No se pudo guardar la nota técnica. Revisa que exista el endpoint /notas-tecnicas.');
        }
    };

    /**
     * Proceso complejo: Registra el Parte de Trabajo y, tras obtener el ID, 
     * registra cada material usado en el endpoint de almacén.
     */
    const guardarParteTrabajo = async (e) => {
        e.preventDefault();
        const horas = Number(parteForm.horas);
        const comentario = parteForm.comentario?.trim();
        const materiales = (parteForm.materiales || []).filter((item) => item.idAlmacen && Number(item.cantidad) > 0);

        if (!usuarioActual?.idUsuario || !horas || horas <= 0 || !comentario) {
            alert('Debes completar los datos del parte: trabajador, horas de uso y comentario.');
            return;
        }
        if (!formData.idOrden) {
            alert('Primero guarda la OT para poder asociarle partes de trabajo.');
            return;
        }

        try {
            // Primero se crea el parte; despues se registran consumos de almacen asociados.
            const payload = {
                fechaCreacion: new Date().toISOString(),
                horasRealizadas: horas,
                horasOT: horas,
                comentario,
                orden: { idOrden: Number(formData.idOrden) },
                usuario: { idUsuario: Number(usuarioActual.idUsuario) }
            };

            const res = await api.post('/partes-trabajo', payload);
            const newParteData = res.data || payload;
            const parteId = newParteData.idParte ?? newParteData.id_parte ?? newParteData.id;

            const materialResults = [];
            for (const material of materiales) {
                try {
                    const usoPayload = {
                        idAlmacen: Number(material.idAlmacen),
                        idParte: Number(parteId),
                        cantidad: Number(material.cantidad)
                    };
                    const usoRes = await api.post('/almacen/usar-material', usoPayload);
                    materialResults.push(usoRes.data || usoPayload);
                } catch (error) {
                    console.error('Error registrando material usado:', error);
                    alert('El parte se creó, pero ocurrió un error al registrar uno o más materiales. Revisa el stock o el backend.');
                }
            }

            const nuevoParte = normalizeParteLocal({
                ...newParteData,
                comentario: newParteData.comentario ?? comentario,
                trabajador: newParteData.usuario?.nombre || usuarioActual.nombre,
                materialesUsados: materialResults.length > 0 ? materialResults : newParteData.materialesUsados ?? []
            });

            setPartesLocales([nuevoParte, ...partesLocales]);
            setParteForm({ idUsuario: usuarioActual.idUsuario, horas: '', comentario: '', materiales: [{ idAlmacen: '', cantidad: '' }] });
        } catch (error) {
            console.error('Error al guardar parte de trabajo:', error);
            alert('No se pudo guardar el parte de trabajo. Revisa que exista el endpoint /partes-trabajo.');
        }
    };

    /**
     * Maneja la persistencia de la OT (Creación o Actualización).
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (esEdicion && formData.estado === 'Cerrada' && !isAdmin) {
            alert('Esta orden está cerrada. Solo un administrador puede modificarla.');
            return;
        }

        try {
            const payload = prepararPayloadOrden();

            if (esEdicion) {
                // LÓGICA DE ACTUALIZACIÓN (PUT)
                await api.put(`/ordenes/${formData.idOrden}`, payload);
                alert("¡OT Actualizada correctamente!");
                navigate('/ordenes'); // Volvemos al historial después de editar
            } else {
                // LÓGICA DE CREACIÓN (POST)
                const res = await api.post('/ordenes', payload);
                alert("¡OT Guardada!");
                await obtenerDatos();
                if (res.data?.idOrden) {
                    setFormData({ ...formData, ...res.data });
                    setEsEdicion(true);
                } else {
                    setFormData({ ...formData, titulo: '', descripcion: '', horasEstimadas: '', idUsuarioAsignado: '', idDepartamento: '', prioridad: '' });
                }
            }
        } catch { 
            alert(esEdicion ? "Error al actualizar" : "Error al guardar"); 
        }
    };

    return (
        <div className="container-fluid d-flex flex-column p-4 h-100" style={{ backgroundColor: '#f4f6f9' }}>
            
            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom flex-shrink-0">
                <h2 className="fw-bold m-0 d-flex align-items-center gap-2">
                    <ClipboardCheck className="text-primary" size={32} /> 
                    {esEdicion ? "Modificando OT" : "Gestión de OT"}
                </h2>
            </div>

            <div className="row g-4 flex-grow-1 overflow-hidden">
                
                {/* COLUMNA IZQUIERDA */}
                <div className="col-lg-3 d-flex flex-column gap-3 overflow-auto h-100 pb-4">
                    <div className="card shadow-sm border-0 rounded-4">
                        <div className="card-body p-3">
                            <h6 className="fw-bold mb-3 text-muted small text-uppercase d-flex align-items-center gap-2">
                                <Layers size={16}/> Secciones
                            </h6>
                            <ul className="nav flex-column gap-1">
                                <li className="nav-item">
                                    <button type="button" className={`nav-link w-100 text-start py-2 px-3 rounded ${seccionActiva === 'orden' ? 'bg-primary bg-opacity-10 text-primary fw-bold' : 'text-muted small fw-medium'}`} onClick={() => setSeccionActiva('orden')}>
                                        {esEdicion ? "Editando Orden" : "Nueva Orden"}
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button type="button" className={`nav-link w-100 text-start py-2 px-3 rounded ${seccionActiva === 'notas' ? 'bg-primary bg-opacity-10 text-primary fw-bold' : 'text-muted small fw-medium'}`} onClick={() => setSeccionActiva('notas')}>
                                        Notas Técnicas
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button type="button" className={`nav-link w-100 text-start py-2 px-3 rounded ${seccionActiva === 'partes' ? 'bg-primary bg-opacity-10 text-primary fw-bold' : 'text-muted small fw-medium'}`} onClick={() => setSeccionActiva('partes')}>
                                        Partes de Trabajo
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="card shadow-sm border-0 rounded-4 p-3 bg-white">
                        <Calendar onChange={setDate} value={date} className="border-0 w-100" />
                    </div>

                    <div className="card shadow-sm border-0 rounded-4 p-3 bg-white flex-grow-1">
                        <h6 className="fw-bold mb-3 text-muted small text-uppercase">OT del {date.toLocaleDateString('es-ES', { day:'2-digit', month:'short' })}</h6>
                        <div className="overflow-auto" style={{ maxHeight: '200px' }}>
                            {ordenesDelDia.length > 0 ? (
                                ordenesDelDia.map(ot => (
                                    <button
                                        key={ot.idOrden}
                                        type="button"
                                        className="btn btn-light text-start w-100 p-2 mb-2 border-bottom"
                                        onClick={() => navigate('/ordenes', { state: { idOrden: ot.idOrden } })}
                                    >
                                        <div className="d-flex justify-content-between">
                                            <span className="fw-bold text-primary small">{formatOTId(ot.idOrden)}</span>
                                            <span className="badge bg-light text-dark extra-small" style={{fontSize:'0.6rem'}}>{ot.prioridad}</span>
                                        </div>
                                        <p className="m-0 small fw-medium text-truncate">{ot.titulo}</p>
                                    </button>
                                ))
                            ) : (
                                <p className="text-muted small text-center py-3">No hay registros</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA */}
                <div className="col-lg-9 d-flex flex-column h-100 overflow-auto pb-4">
                    {seccionActiva === 'orden' && (
                    <div className="card shadow-sm border-0 rounded-4 p-5 mb-4 position-relative">
                        <div className="position-absolute top-0 end-0 mt-4 me-5 text-end">
                            <h3 className="fw-bold italic text-secondary" style={{ fontStyle: 'italic' }}>{esEdicion ? `EDITANDO ${formatOTId(formData.idOrden)}` : "OT: NUEVA"}</h3>
                        </div>
                        <h4 className="fw-bold mb-5 text-muted border-bottom pb-2">{esEdicion ? "Actualizar Información" : "Información de la Orden"}</h4>
                        
                        <form onSubmit={handleSubmit} className="row g-4">
                            <div className="col-12">
                                <label className="form-label fw-bold small">Título</label>
                                <input name="titulo" type="text" className="form-control bg-light" value={formData.titulo} onChange={handleChange} required />
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-bold small">Descripción</label>
                                <textarea name="descripcion" className="form-control bg-light" rows="3" value={formData.descripcion} onChange={handleChange}></textarea>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-bold small">Horas OT</label>
                                <input
                                    name="horasEstimadas"
                                    type="number"
                                    min="0"
                                    step="0.25"
                                    className="form-control bg-light"
                                    value={formData.horasEstimadas}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-bold small">Fecha de entrega</label>
                                <input
                                    name="fechaEntrega"
                                    type="date"
                                    className="form-control bg-light"
                                    value={formData.fechaEntrega}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold small">Recurso Encargado</label>
                                <select name="idUsuarioAsignado" className="form-select bg-light" value={formData.idUsuarioAsignado} onChange={handleChange}>
                                    <option value="">Seleccionar...</option>
                                    {usuariosDisponibles.map((usuario) => {
                                        const usuarioId = usuario.idUsuario ?? usuario.id ?? usuario.id_usuario ?? '';
                                        const usuarioNombre = usuario.nombre ?? usuario.name ?? usuario.username ?? usuario.email ?? `Usuario ${usuarioId}`;
                                        return (
                                            <option key={usuarioId} value={usuarioId}>{usuarioNombre}</option>
                                        );
                                    })}
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold small">Departamento</label>
                                <select name="idDepartamento" className="form-select bg-light" value={formData.idDepartamento} onChange={handleChange}>
                                    <option value="">Seleccionar...</option>
                                    {departamentos.map(depto => (
                                        <option key={depto.idDepartamento} value={depto.idDepartamento}>
                                            {depto.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4 mt-5">
                                <select name="prioridad" className="form-select border-dark fw-bold" value={formData.prioridad} onChange={handleChange} required>
                                    <option value="">Prioridad</option>
                                    <option value="Alta">Alta</option>
                                    <option value="Media">Media</option>
                                    <option value="Baja">Baja</option>
                                </select>
                            </div>
                            <div className="col-md-8 mt-5 text-end d-flex justify-content-end gap-2">
                                {esEdicion && (
                                    <button type="button" className="btn btn-outline-secondary btn-lg px-4 fw-bold" onClick={() => navigate('/ordenes')}>CANCELAR</button>
                                )}
                                <button type="submit" className="btn btn-primary btn-lg px-5 fw-bold shadow">
                                    {esEdicion ? "ACTUALIZAR CAMBIOS" : "GUARDAR ORDEN"}
                                </button>
                            </div>
                        </form>
                    </div>
                    )}

                    {seccionActiva === 'notas' && (
                    <div className="card shadow-sm border-0 rounded-4 p-5 mb-4">
                        <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <FileText className="text-primary" size={24} /> Notas Técnicas
                        </h4>
                        <form onSubmit={guardarNotaTecnica} className="mb-4">
                            <label className="form-label fw-bold small">Nueva nota</label>
                            <textarea
                                className="form-control bg-light"
                                rows="4"
                                value={nuevaNota}
                                onChange={(e) => setNuevaNota(e.target.value)}
                                placeholder="Añade una observación técnica de la OT..."
                            />
                            <div className="text-end mt-3">
                                <button className="btn btn-primary px-4 fw-bold" type="submit">GUARDAR NOTA</button>
                            </div>
                        </form>

                        <div className="d-flex flex-column gap-3">
                            {notasTecnicas.length > 0 ? notasTecnicas.map((nota) => (
                                <div className="border rounded-3 p-3 bg-light shadow-sm" key={nota.idNota || nota.id || nota.fecha}>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div>
                                            <div className="small fw-bold text-muted">{nota.fecha ? new Date(nota.fecha).toLocaleString('es-ES') : '-'}</div>
                                            <div className="small text-primary fw-bold">{nota.usuarioNombre || nota.usuario?.nombre || 'Usuario'}</div>
                                        </div>
                                    </div>
                                    <p className="mb-0 text-dark">{nota.contenido || nota.texto || nota.comentario || nota.descripcion}</p>
                                </div>
                            )) : (
                                <p className="text-muted text-center py-4 mb-0">Todavía no hay notas técnicas.</p>
                            )}
                        </div>
                    </div>
                    )}

                    {seccionActiva === 'partes' && (
                    <div className="card shadow-sm border-0 rounded-4 p-5 mb-4">
                        <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <Wrench className="text-primary" size={24} /> Partes de Trabajo
                        </h4>
                        <form onSubmit={guardarParteTrabajo} className="row g-3 mb-4">
                            <div className="col-md-4">
                                <label className="form-label fw-bold small">Trabajador</label>
                                <div className="form-control bg-light text-dark fw-bold">
                                    {usuarioActual.nombre || 'Usuario actual'}
                                </div>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold small">Horas uso</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="form-control bg-light"
                                    value={parteForm.horas}
                                    onChange={(e) => setParteForm({ ...parteForm, horas: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="col-md-5">
                                <label className="form-label fw-bold small">Comentario</label>
                                <input
                                    required
                                    className="form-control bg-light"
                                    value={parteForm.comentario}
                                    onChange={(e) => setParteForm({ ...parteForm, comentario: e.target.value })}
                                    placeholder="Incidencia u observación"
                                />
                            </div>
                            <div className="col-12">
                                <div className="border rounded-4 p-3 bg-light">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <label className="form-label fw-bold small mb-1 d-block">Materiales usados</label>
                                            <div className="small text-muted">Selecciona los productos y cantidades que usó este parte.</div>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-primary"
                                            onClick={() => setParteForm({
                                                ...parteForm,
                                                materiales: [...(parteForm.materiales || []), { idAlmacen: '', cantidad: '' }]
                                            })}
                                        >
                                            Agregar material
                                        </button>
                                    </div>
                                    {(parteForm.materiales || []).map((material, index) => (
                                        <div className="row g-3 align-items-end mb-3" key={index}>
                                            <div className="col-md-6">
                                                <select
                                                    className="form-select bg-white"
                                                    value={material.idAlmacen}
                                                    onChange={(e) => {
                                                        const materiales = [...parteForm.materiales];
                                                        materiales[index] = { ...materiales[index], idAlmacen: e.target.value };
                                                        setParteForm({ ...parteForm, materiales });
                                                    }}
                                                >
                                                    <option value="">Seleccionar producto</option>
                                                    {productosAlmacen.map((producto) => (
                                                        <option key={producto.idAlmacen || producto.id} value={producto.idAlmacen || producto.id}>
                                                            {producto.nombre || producto.descripcion || 'Producto'}
                                                            {producto.stockActual != null ? ` (stock ${producto.stockActual})` : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-md-4">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    className="form-control bg-white"
                                                    placeholder="Cantidad"
                                                    value={material.cantidad}
                                                    onChange={(e) => {
                                                        const materiales = [...parteForm.materiales];
                                                        materiales[index] = { ...materiales[index], cantidad: e.target.value };
                                                        setParteForm({ ...parteForm, materiales });
                                                    }}
                                                />
                                            </div>
                                            <div className="col-md-2 d-grid">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => {
                                                        const materiales = [...parteForm.materiales];
                                                        materiales.splice(index, 1);
                                                        setParteForm({ ...parteForm, materiales });
                                                    }}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="col-12 text-end">
                                <button className="btn btn-primary px-4 fw-bold" type="submit">AÑADIR PARTE</button>
                            </div>
                        </form>

                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Trabajador</th>
                                        <th>Horas uso</th>
                                        <th>Fecha creación</th>
                                        <th>Comentario</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {partesLocales.map((parte) => {
                                        const trabajadorNombre = parte.usuario?.nombre || parte.trabajador || usuarioActual.nombre || `Usuario ${parte.idUsuario}`;
                                        return (
                                            <tr key={parte.idParte || parte.id || `${parte.idUsuario}-${parte.fechaCreacion || parte.fecha}`}>
                                                <td>{trabajadorNombre}</td>
                                                <td>{parte.horasUso || parte.horas || '-'}</td>
                                                <td>{parte.fechaCreacion ? new Date(parte.fechaCreacion).toLocaleString() : '-'}</td>
                                                <td>{parte.comentario || '-'}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            {partesLocales.length === 0 && (
                                <p className="text-muted text-center py-4 mb-0">Todavía no hay partes de trabajo añadidos.</p>
                            )}
                        </div>
                    </div>
                    )}

                    {/* CARD ÚLTIMA ACTIVIDAD*/}
                    <div className="card shadow-sm border-0 rounded-4 p-4 bg-white border-start border-primary border-4">
                        <div className="d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-primary bg-opacity-10 p-3 rounded-circle"><Info className="text-primary" size={24} /></div>
                                <div>
                                    <h6 className="fw-bold m-0">Última OT creada</h6>
                                    <p className="text-muted m-0 small">{ultimaOT ? ultimaOT.titulo : "No hay órdenes hoy"}</p>
                                </div>
                            </div>
                            <button 
                                className="btn btn-sm btn-light border shadow-sm px-4 d-flex align-items-center gap-2 fw-bold"
                                onClick={() => setMostrarDetalleUltima(!mostrarDetalleUltima)}
                            >
                                {mostrarDetalleUltima ? <><ChevronUp size={16}/> Ocultar</> : <><ChevronDown size={16}/> Ver detalle</>}
                            </button>
                        </div>

                        {mostrarDetalleUltima && ultimaOT && (
                            <div className="mt-4 pt-3 border-top animate__animated animate__fadeIn">
                                <div className="row g-3 p-3 bg-light rounded-3 shadow-inner">
                                    <div className="col-md-2 border-end">
                                        <span className="d-block text-muted small fw-bold">ID INTERNO</span>
                                        <span className="fw-bold text-primary">{formatOTId(ultimaOT.idOrden)}</span>
                                    </div>
                                    <div className="col-md-5 border-end px-4">
                                        <span className="d-block text-muted small fw-bold">DESCRIPCIÓN TÉCNICA</span>
                                        <p className="small m-0 text-dark">{ultimaOT.descripcion || "Sin descripción adicional"}</p>
                                    </div>
                                    <div className="col-md-2 border-end text-center">
                                        <span className="d-block text-muted small fw-bold">PRIORIDAD</span>
                                        <span className={`badge ${ultimaOT.prioridad === 'Alta' ? 'bg-danger' : 'bg-info'} mt-1`}>{ultimaOT.prioridad}</span>
                                    </div>
                                    <div className="col-md-3 text-center">
                                        <span className="d-block text-muted small fw-bold">CREADA EL</span>
                                        <span className="small d-block mt-1"><Clock size={12}/> {new Date(ultimaOT.fechaCreacion).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CrearOTPage;
