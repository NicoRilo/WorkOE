import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatPTId } from '../utils/formatters';

const uniqueOptions = (items, key) => [...new Set(items.map((item) => item[key]).filter(Boolean))];

/**
 * Normaliza los datos de un Parte de Trabajo.
 * Resuelve inconsistencias de nombres entre el backend y el frontend, 
 * y vincula la información de la Orden de Trabajo relacionada.
 */
const normalizarParte = (parte, ordenes) => {
    // Normalizamos nombres de campos para pintar igual aunque el backend cambie camelCase/snake_case.
    const idOrden = parte.idOrden ?? parte.id_orden ?? parte.orden?.idOrden ?? parte.orden?.id_orden ?? '';
    const idUsuario = parte.idUsuario ?? parte.id_usuario ?? parte.usuario?.idUsuario ?? parte.usuario?.id_usuario ?? '';
    const fecha = parte.fecha ?? parte.fechaCreacion ?? parte.fecha_creacion ?? '';
    const horas = parte.horas ?? parte.horasReal ?? parte.horasRealizadas ?? parte.horas_realizadas ?? '';
    const orden = ordenes.find((ot) => String(ot.idOrden) === String(idOrden));
    const horasOT = parte.horasOT
        ?? parte.horas_ot
        ?? parte.horasOrden
        ?? parte.horas_orden
        ?? parte.horasRestantes
        ?? parte.horas_restantes
        ?? orden?.horas
        ?? orden?.horasOT
        ?? orden?.horas_ot
        ?? orden?.horasEstimadas
        ?? orden?.horas_estimadas
        ?? orden?.horasPrevistas
        ?? orden?.horas_previstas
        ?? '';

    return {
        ...parte,
        idParte: parte.idParte ?? parte.id_parte ?? parte.id ?? parte.idParteTrabajo ?? '',
        id_parte: parte.id_parte ?? parte.idParte ?? parte.id ?? parte.idParteTrabajo ?? '',
        idOrden: idOrden || orden?.idOrden || '',
        id_orden: idOrden || orden?.idOrden || '',
        idUsuario,
        id_usuario: idUsuario,
        trabajador: parte.trabajador || parte.nombreUsuario || parte.usuario?.nombre || parte.usuario?.username || (idUsuario ? `Usuario ${idUsuario}` : ''),
        fecha: fecha || orden?.fechaCreacion || '',
        fechaCreacion: fecha || orden?.fechaCreacion || '',
        fecha_creacion: fecha || orden?.fechaCreacion || '',
        comentario: parte.comentario || parte.incidencias || parte.observaciones || '',
        horas,
        horasUso: horas,
        horas_uso: horas,
        horasRealizadas: horas,
        horas_realizadas: horas,
        horasOT,
        horas_ot: horasOT
    };
};

/**
 * Página de listado general de Partes de Trabajo.
 * Incluye filtros por búsqueda global, trabajador y fecha, además de ordenación dinámica.
 */
const PartesTrabajoPage = () => {
    const [partes, setPartes] = useState([]);
    const [usuariosEmpresa, setUsuariosEmpresa] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        trabajador: '',
        fechaCreacion: '',
        sort: 'id_parte'
    });
    const { user } = useAuth();

    // Carga inicial de órdenes y partes para tener toda la información cruzada
    useEffect(() => {
        const fetchData = async () => {
            let ordenesData = [];

            try {
                const ordenesRes = await api.get('/ordenes');
                ordenesData = Array.isArray(ordenesRes.data) ? ordenesRes.data : [];
            } catch (error) {
                console.error('Error al cargar órdenes para partes:', error);
            }

            try {
                const partesRes = await api.get('/partes-trabajo');
                const partesData = Array.isArray(partesRes.data) ? partesRes.data : [];
                setPartes(partesData.map((parte) => normalizarParte(parte, ordenesData)));
            } catch {
                try {
                    const partesRes = await api.get('/partes');
                    const partesData = Array.isArray(partesRes.data) ? partesRes.data : [];
                    setPartes(partesData.map((parte) => normalizarParte(parte, ordenesData)));
                } catch (error) {
                    console.error('Error al cargar partes de trabajo:', error);
                    setPartes([]);
                }
            }

            setLoading(false);
        };

        fetchData();
    }, []);

    useEffect(() => {
        const fetchUsuariosEmpresa = async () => {
            if (!user) return;
            try {
                const res = await api.get('/usuarios');
                const usuarios = Array.isArray(res.data) ? res.data : [];
                const empresaId = user?.empresa?.idEmpresa ?? user?.empresa?.id_empresa ?? user?.empresa?.id ?? null;
                const filteredUsuarios = empresaId
                    ? usuarios.filter((usuario) => {
                        const usuarioEmpresaId = usuario?.empresa?.idEmpresa ?? usuario?.empresa?.id_empresa ?? usuario?.empresa?.id ?? null;
                        return String(usuarioEmpresaId) === String(empresaId);
                    })
                    : usuarios;
                setUsuariosEmpresa(filteredUsuarios);
            } catch (error) {
                console.error('Error al cargar usuarios de la empresa:', error);
                setUsuariosEmpresa([]);
            }
        };

        fetchUsuariosEmpresa();
    }, [user]);

    // Lógica de filtrado y ordenación reactiva
    const filteredPartes = useMemo(() => {
        const query = filters.search.trim().toLowerCase();

        return [...partes]
            .filter((parte) => !filters.trabajador || parte.trabajador === filters.trabajador)
            .filter((parte) => {
                if (!filters.fechaCreacion) return true;
                const parteFecha = parte.fechaCreacion ? new Date(parte.fechaCreacion).toISOString().slice(0, 10) : '';
                return parteFecha === filters.fechaCreacion;
            })
            .filter((parte) => {
                if (!query) return true;
                return Object.values(parte).some((value) =>
                    String(value ?? '').toLowerCase().includes(query)
                );
            })
            .sort((a, b) => String(a[filters.sort] ?? '').localeCompare(String(b[filters.sort] ?? ''), 'es', { numeric: true }));
    }, [filters, partes]);

    const setFilter = (key, value) => {
        setFilters((current) => ({ ...current, [key]: value }));
    };

    const trabajadores = uniqueOptions(partes, 'trabajador');
    const trabajadoresEmpresa = usuariosEmpresa.length > 0
        ? usuariosEmpresa.map((usuario) => usuario.nombre ?? usuario.name ?? usuario.username ?? usuario.email).filter(Boolean)
        : trabajadores;

    if (loading) return <div className="p-5 text-center text-primary fw-bold">Cargando partes...</div>;

    return (
        <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 px-3">
                <h2 className="fw-bold m-0 d-flex align-items-center gap-2 text-dark">
                    <ClipboardList className="text-primary" size={32} /> Partes de Trabajo
                </h2>
                <div className="position-relative w-100" style={{ maxWidth: '360px' }}>
                    <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
                    <input
                        className="form-control rounded-pill ps-5 bg-white border shadow-sm"
                        value={filters.search}
                        onChange={(event) => setFilter('search', event.target.value)}
                        placeholder="Buscar partes..."
                    />
                </div>
            </div>

            <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white mx-3">
                <div className="card-header bg-white border-bottom p-4">
                    <div className="row g-3 justify-content-end">
                        <div className="col-md-3 col-xl-2">
                            <select className="form-select rounded-pill fw-bold" value={filters.trabajador} onChange={(event) => setFilter('trabajador', event.target.value)}>
                                <option value="">Todos los trabajadores</option>
                                {trabajadoresEmpresa.map((trabajador) => <option key={trabajador} value={trabajador}>{trabajador}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3 col-xl-3">
                            <input
                                type="date"
                                className="form-control rounded-pill fw-bold"
                                value={filters.fechaCreacion}
                                onChange={(event) => setFilter('fechaCreacion', event.target.value)}
                                placeholder="Fecha creación"
                            />
                        </div>
                        <div className="col-md-3 col-xl-2">
                            <select className="form-select rounded-pill fw-bold" value={filters.sort} onChange={(event) => setFilter('sort', event.target.value)}>
                                <option value="id_parte">Ordenar por: id_parte</option>
                                <option value="horas_uso">Ordenar por: horas_uso</option>
                                <option value="horas_ot">Ordenar por: horas_ot</option>
                                <option value="id_orden">Ordenar por: id_orden</option>
                                <option value="id_usuario">Ordenar por: id_usuario</option>
                                <option value="comentario">Ordenar por: comentario</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4 py-3">ID</th>
                                    <th>OT</th>
                                    <th>Trabajador</th>
                                    <th>Fecha creación</th>
                                    <th>Comentario</th>
                                    <th>Horas uso</th>
                                    <th>Horas OT</th>
                                    <th>Materiales</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPartes.map((parte) => (
                                    <tr key={parte.idParte || `${parte.idOrden}-${parte.idUsuario}-${parte.fecha}`}>
                                        <td className="ps-4 fw-bold">{parte.idParte ? formatPTId(parte.idParte) : '-'}</td>
                                        <td>{parte.idOrden ? `OT-${String(parte.idOrden).padStart(3, '0')}` : '-'}</td>
                                        <td>{parte.trabajador || '-'}</td>
                                        <td>{parte.fechaCreacion ? new Date(parte.fechaCreacion).toLocaleDateString('es-ES') : '-'}</td>
                                        <td>{parte.comentario || '-'}</td>
                                        <td>{parte.horasUso || '-'}</td>
                                        <td>{parte.horasOT || '-'}</td>
                                        <td>
                                            {Array.isArray(parte.materialesUsados) && parte.materialesUsados.length > 0 ? (
                                                <details>
                                                    <summary className="text-primary" style={{ cursor: 'pointer' }}>
                                                        Ver {parte.materialesUsados.length}
                                                    </summary>
                                                    <ul className="list-unstyled mt-2 mb-0 small text-muted">
                                                        {parte.materialesUsados.map((mat, index) => (
                                                            <li key={`${mat.idAlmacen || mat.id || index}`}>
                                                                {mat.nombre || mat.descripcion || 'Producto'} - {mat.stockActual ?? mat.cantidad ?? '0'} {mat.unidadMedida || ''}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </details>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredPartes.length === 0 && (
                        <div className="text-center py-5 text-muted">
                            {partes.length === 0 ? 'No hay partes de trabajo registrados.' : 'No hay partes que coincidan con los filtros.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PartesTrabajoPage;
