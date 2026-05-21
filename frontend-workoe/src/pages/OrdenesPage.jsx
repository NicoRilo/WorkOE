import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';
import { List, Clipboard, Clock, User, AlignLeft, BarChart3, Calendar as CalendarIcon, Search } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isAdminUser } from '../utils/roles';
import { formatOTId, normalizeEstado } from '../utils/formatters';

const getPriorityBadge = (prioridad) => {
    if (prioridad === 'Alta') return 'bg-danger';
    if (prioridad === 'Media') return 'bg-info';
    return 'bg-success';
};

const getEstadoBadge = (estado) => {
    if (estado === 'Cerrada') return 'bg-danger';
    return 'bg-success';
};

/**
 * Transforma el objeto OT del backend a una estructura predecible en el frontend,
 * manejando inconsistencias de nombres de campos (camelCase vs snake_case).
 */
const normalizeOrden = (ot) => {
    const usuarioAsignado = ot.usuarioAsignado ?? ot.usuario ?? ot.assignedUser ?? (ot.idUsuarioAsignado ? { idUsuario: ot.idUsuarioAsignado } : undefined);
    const idOrden = ot.idOrden ?? ot.id_orden ?? ot.id ?? '';
    const idUsuarioAsignado = ot.idUsuarioAsignado ?? ot.id_usuario_asignado ?? usuarioAsignado?.idUsuario ?? usuarioAsignado?.id_usuario ?? '';
    const nombreUsuarioAsignado = usuarioAsignado?.nombre ?? usuarioAsignado?.nombreCompleto ?? usuarioAsignado?.name ?? usuarioAsignado?.username ?? usuarioAsignado?.fullName ?? '';
    const fechaEntrega = ot.fechaEntrega ?? ot.fecha_entrega ?? ot.fpEntrega ?? ot.entrega ?? '';
    const fechaCierre = ot.fechaCierre ?? ot.fecha_cierre ?? '';
    const fechaCreacion = ot.fechaCreacion ?? ot.fecha_creacion ?? ot.createdAt ?? ot.created_at ?? '';
    const horasEstimadas = ot.horasEstimadas ?? ot.horas_estimadas ?? ot.estimatedHours ?? ot.horasPrevistas ?? null;
    const horasRealizadas = ot.horasRealizadas ?? ot.horas_realizadas ?? ot.horasEjecutadas ?? ot.horasTrabajadas ?? ot.realHours ?? null;
    const idEmpresa = ot.idEmpresa ?? ot.id_empresa ?? null;
    const idDepartamento = ot.idDepartamento ?? ot.id_departamento ?? null;

    return {
        ...ot,
        idOrden,
        idUsuarioAsignado,
        nombreUsuarioAsignado,
        idEmpresa,
        idDepartamento,
        descripcion: ot.descripcion ?? ot.description ?? '',
        titulo: ot.titulo ?? ot.title ?? '',
        prioridad: ot.prioridad ?? ot.priority ?? '',
        estado: normalizeEstado(ot.estado ?? ot.status ?? ''),
        fechaCreacion,
        fechaEntrega,
        fechaCierre,
        horasEstimadas,
        horasRealizadas,
        usuarioAsignado
    };
};

/**
 * Vista de Historial de Órdenes.
 * Implementa un patrón Master-Detail (Lista a la izquierda, detalle a la derecha)
 * con búsqueda reactiva y filtrado por asignación.
 */
const OrdenesPage = () => {
    const [ordenes, setOrdenes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [loading, setLoading] = useState(true);
    const [idOtSeleccionada, setIdOtSeleccionada] = useState(null);
    const [mostrarSoloAsignadas, setMostrarSoloAsignadas] = useState(false);
    const { user } = useAuth();
    const isAdmin = isAdminUser(user);
    const navigate = useNavigate();
    const location = useLocation();
    const idOrdenInicial = location.state?.idOrden;

    // Filtra las órdenes basándose en el texto de búsqueda y el toggle de "Mis OT"
    const ordenesFiltradas = useMemo(() => {
        const textoBusqueda = busqueda.trim().toLowerCase();
        const usuarioId = user?.idUsuario ?? user?.id;

        return ordenes.filter((ot) => {
            if (mostrarSoloAsignadas && usuarioId) {
                const asignado = ot.idUsuarioAsignado || ot.id_usuario_asignado || ot.idUsuario || ot.id_usuario;
                if (String(asignado) !== String(usuarioId)) return false;
            }

            if (!textoBusqueda) return true;

            return Object.values(ot).some((valor) =>
                String(valor ?? '').toLowerCase().includes(textoBusqueda)
            );
        });
    }, [busqueda, ordenes, mostrarSoloAsignadas, user]);

    const otSeleccionada = useMemo(() => {
        const seleccionada = ordenesFiltradas.find((ot) => ot.idOrden === idOtSeleccionada);
        return seleccionada || ordenesFiltradas[0] || null;
    }, [idOtSeleccionada, ordenesFiltradas]);

    const fetchOrdenes = useCallback(async () => {
        try {
            const res = await api.get('/ordenes');
            if (Array.isArray(res.data)) {
                const ordenesNormalizadas = res.data.map(normalizeOrden);
                setOrdenes(ordenesNormalizadas);
                setIdOtSeleccionada((idActual) => {
                    if (ordenesNormalizadas.length === 0) return null;
                    if (idOrdenInicial && ordenesNormalizadas.some((ot) => ot.idOrden === idOrdenInicial)) return idOrdenInicial;
                    return ordenesNormalizadas.some((ot) => ot.idOrden === idActual) ? idActual : ordenesNormalizadas[0].idOrden;
                });
            }
        } catch (err) {
            console.error("Error al cargar órdenes:", err);
        } finally {
            setLoading(false);
        }
    }, [idOrdenInicial]);

    useEffect(() => {
        fetchOrdenes();
    }, [fetchOrdenes]);

    const handleCerrarOT = async (id) => {
        if (!window.confirm("¿Estás seguro de que deseas cerrar esta orden?")) return;
        try {
            // Actualizamos el estado a 'Cerrada'
            await api.put(`/ordenes/${id}`, { ...otSeleccionada, estado: 'Cerrada' });
            alert("Orden cerrada con éxito");
            fetchOrdenes(); // Recargar datos
        } catch {
            alert("Error al cerrar la orden");
        }
    };

    const handleEliminarOT = async (id) => {
        if (!window.confirm("¿Estás seguro de que deseas eliminar esta orden? Esta acción no se puede deshacer.")) return;
        try {
            await api.delete(`/ordenes/${id}`);
            alert("Orden eliminada con éxito");
            fetchOrdenes();
        } catch {
            alert("Error al eliminar la orden");
        }
    };

    const handleModificar = () => {
        // Navegamos a CrearOT pasando el objeto de la OT en el 'state'
        navigate('/crear-ot', { state: { otParaEditar: otSeleccionada } });
    };

    if (loading) return <div className="p-5 text-center text-primary fw-bold">Cargando historial...</div>;

    return (
        <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 px-3">
                <h2 className="fw-bold m-0 d-flex align-items-center gap-2 text-dark">
                    <List className="text-primary" size={32} /> Historial de Órdenes
                </h2>
                <div className="d-flex align-items-center gap-2 w-100 justify-content-end" style={{ maxWidth: '500px' }}>
                    <div className="position-relative flex-grow-1">
                        <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
                        <input
                            type="text"
                            className="form-control rounded-pill ps-5 bg-white border shadow-sm"
                            placeholder="Buscar órdenes..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                    <div className="form-check form-switch ms-2">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="toggleAsignadas"
                            checked={mostrarSoloAsignadas}
                            onChange={(e) => setMostrarSoloAsignadas(e.target.checked)}
                        />
                        <label className="form-check-label small" htmlFor="toggleAsignadas">
                            Mis OT
                        </label>
                    </div>
                </div>
            </div>

            <div className="row g-4 px-3">
                {/* LISTA DE CARDS IZQUIERDA */}
                <div className="col-lg-4" style={{ maxHeight: '85vh', overflowY: 'auto' }}>
                    <div className="d-flex flex-column gap-3 pe-2">
                        {ordenesFiltradas.length > 0 ? (
                            ordenesFiltradas.map((ot) => (
                                <div 
                                    key={ot.idOrden}
                                    onClick={() => setIdOtSeleccionada(ot.idOrden)}
                                    className={`card border-0 shadow-sm rounded-4 position-relative ${otSeleccionada?.idOrden === ot.idOrden ? 'border-start border-primary border-4 shadow-lg' : ''}`}
                                    style={{
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        borderLeft: `4px solid ${ot.estado === 'Cerrada' ? '#dc3545' : '#198754'}`
                                    }}
                                >
                                    <div className="card-body p-3">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <span className="fw-bold text-primary small">{formatOTId(ot.idOrden)}</span>
                                            <span className={`badge rounded-pill ${getPriorityBadge(ot.prioridad)}`}>
                                                {ot.prioridad || 'Sin prioridad'}
                                            </span>
                                        </div>
                                        <h6 className="fw-bold text-dark mb-1 text-truncate">{ot.titulo}</h6>
                                        <div className="d-flex justify-content-between align-items-center mt-3">
                                            <span className="text-muted small d-flex align-items-center gap-1">
                                                <Clock size={14} /> {ot.fechaCreacion?.substring(0,10)}
                                            </span>
                                            <span className={`badge rounded-pill ${getEstadoBadge(ot.estado)}`}>{ot.estado || 'Abierta'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                                {busqueda.trim() ? "No hay órdenes que coincidan con la búsqueda." : "No hay órdenes registradas."}
                            </div>
                        )}
                    </div>
                </div>

                {/* DETALLE DERECHA */}
                <div className="col-lg-8">
                    {otSeleccionada ? (
                        <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white h-100">
                            <div className="card-header bg-white border-bottom p-4 d-flex flex-column flex-md-row justify-content-between align-items-start gap-3">
                                <div>
                                    <h3 className="fw-bold m-0 text-dark">{otSeleccionada.titulo}</h3>
                                    <span className="text-muted small">ID: {formatOTId(otSeleccionada.idOrden)}</span>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    {isAdmin && (
                                        <button className="btn btn-outline-danger btn-sm fw-bold" onClick={() => handleEliminarOT(otSeleccionada.idOrden)}>
                                            Eliminar OT
                                        </button>
                                    )}
                                    <span className={`badge px-3 py-2 fs-6 ${getEstadoBadge(otSeleccionada.estado)}`}>
                                        {otSeleccionada.estado || 'Abierta'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="card-body p-4">
                                <div className="row g-3 mb-4">
                                    <div className="col-md-3">
                                        <div className="p-3 bg-light rounded-4 border">
                                            <label className="text-muted small d-block mb-1 fw-bold"><User size={14}/> ASIGNADO</label>
                                            <span className="fw-bold text-dark">ID: {otSeleccionada.idUsuarioAsignado || otSeleccionada.usuarioAsignado?.idUsuario || otSeleccionada.usuarioAsignada?.id_usuario || 'Sin asignar'}</span>
                                            <div className="text-muted small">{otSeleccionada.nombreUsuarioAsignado || otSeleccionada.usuarioAsignado?.nombre || otSeleccionada.usuarioAsignado?.name || otSeleccionada.usuarioAsignado?.username || 'Sin nombre'}</div>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="p-3 bg-light rounded-4 border">
                                            <label className="text-muted small d-block mb-1 fw-bold"><CalendarIcon size={14}/> FECHA ENTREGA</label>
                                            <span className="fw-bold text-dark">{otSeleccionada.fechaEntrega ? new Date(otSeleccionada.fechaEntrega).toLocaleDateString() : 'Sin fecha'}</span>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="p-3 bg-light rounded-4 border">
                                            <label className="text-muted small d-block mb-1 fw-bold"><BarChart3 size={14}/> HORAS ESTIMADAS</label>
                                            <span className="fw-bold text-dark">{otSeleccionada.horasEstimadas ?? '0'}</span>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="p-3 bg-light rounded-4 border">
                                            <label className="text-muted small d-block mb-1 fw-bold"><Clock size={14}/> HORAS REALIZADAS</label>
                                            <span className="fw-bold text-dark">{otSeleccionada.horasRealizadas ?? '0'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <h5 className="fw-bold d-flex align-items-center gap-2 mb-3 text-dark">
                                        <AlignLeft size={20} className="text-primary" /> Descripción
                                    </h5>
                                    <div className="bg-light p-4 rounded-4 border" style={{ minHeight: '150px' }}>
                                        <p className="text-dark lh-lg mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                            {otSeleccionada.descripcion || "No hay descripción detallada."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="card-footer bg-white border-0 p-4 d-flex gap-3">
                                {otSeleccionada.estado !== 'Cerrada' || isAdmin ? (
                                    <button className="btn btn-primary btn-lg px-4 fw-bold shadow-sm" onClick={handleModificar}>
                                        Modificar OT
                                    </button>
                                ) : (
                                    <button className="btn btn-secondary btn-lg px-4 fw-bold shadow-sm" disabled>
                                        Modificar (solo admin)
                                    </button>
                                )}
                                {otSeleccionada.estado !== 'Cerrada' && (
                                    <button className="btn btn-outline-danger btn-lg px-4 fw-bold" onClick={() => handleCerrarOT(otSeleccionada.idOrden)}>
                                        Finalizar Orden
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-100 d-flex flex-column justify-content-center align-items-center bg-white rounded-4 shadow-sm border border-dashed py-5">
                            <Clipboard size={60} className="text-muted mb-3 opacity-25" />
                            <h5 className="text-muted">Selecciona una orden de trabajo</h5>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrdenesPage;
