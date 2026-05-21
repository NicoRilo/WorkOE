import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Plus, Search } from 'lucide-react';
import api from '../services/api';

const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const weekDays = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];

const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Retorna la clase de color de Bootstrap basada en la prioridad de la OT.
 */
const getPriorityBadge = (prioridad) => {
    if (prioridad === 'Alta') return 'bg-danger';
    if (prioridad === 'Media') return 'bg-info';
    return 'bg-success';
};

/**
 * Mapea los campos del backend a una estructura estándar para el calendario.
 */
const normalizeOrden = (ot) => ({
    ...ot,
    idOrden: ot.idOrden ?? ot.id_orden ?? ot.id ?? '',
    titulo: ot.titulo ?? ot.title ?? '',
    descripcion: ot.descripcion ?? ot.description ?? '',
    prioridad: ot.prioridad ?? ot.priority ?? '',
    estado: ot.estado ?? ot.status ?? '',
    fechaEntrega: ot.fechaEntrega ?? ot.fecha_entrega ?? '',
    fechaCreacion: ot.fechaCreacion ?? ot.fecha_creacion ?? '',
    horasEstimadas: ot.horasEstimadas ?? ot.horas_estimadas ?? null,
    idUsuarioAsignado: ot.idUsuarioAsignado ?? ot.id_usuario_asignado ?? ''
});

/**
 * Vista de Calendario para la gestión visual de Órdenes de Trabajo.
 * Permite visualizar OTs por fecha de entrega y duplicar órdenes mediante 
 * funcionalidad de arrastrar y soltar (Drag & Drop).
 */
const CalendarPage = () => {
    const navigate = useNavigate();
    const [ordenes, setOrdenes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [copiaPendiente, setCopiaPendiente] = useState(null);

    useEffect(() => {
        const fetchOrdenes = async () => {
            try {
                const res = await api.get('/ordenes');
                setOrdenes(Array.isArray(res.data) ? res.data.map(normalizeOrden) : []);
            } catch (error) {
                console.error('Error al cargar ordenes para calendario:', error);
                setOrdenes([]);
            }
        };

        fetchOrdenes();
    }, []);

    // Filtrado para la barra lateral de búsqueda
    const ordenesFiltradas = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        if (!texto) return ordenes;

        return ordenes.filter((ot) =>
            Object.values(ot).some((valor) =>
                String(valor ?? '').toLowerCase().includes(texto)
            )
        );
    }, [busqueda, ordenes]);

    // Genera la cuadrícula de días del mes actual incluyendo huecos iniciales
    const diasCalendario = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const primerDia = new Date(year, month, 1);
        const totalDias = new Date(year, month + 1, 0).getDate();
        const huecosIniciales = primerDia.getDay();

        return [
            ...Array.from({ length: huecosIniciales }, () => null),
            ...Array.from({ length: totalDias }, (_, index) => new Date(year, month, index + 1))
        ];
    }, [currentDate]);

    // Agrupa las órdenes por fecha para mostrarlas en los días del calendario
    const ordenesPorDia = useMemo(() => {
        return ordenes.reduce((acc, ot) => {
            if (!ot.fechaEntrega) return acc;
            const key = String(ot.fechaEntrega).slice(0, 10);
            acc[key] = [...(acc[key] || []), ot];
            return acc;
        }, {});
    }, [ordenes]);

    const cambiarMes = (offset) => {
        setCurrentDate((date) => new Date(date.getFullYear(), date.getMonth() + offset, 1));
    };

    /**
     * Maneja el evento de soltar una OT sobre un día específico para iniciar el proceso de copia.
     */
    const handleDrop = (event, day) => {
        event.preventDefault();
        const idOrden = event.dataTransfer.getData('text/plain');
        if (!idOrden || !day) return;

        const orden = ordenes.find((ot) => String(ot.idOrden) === String(idOrden));
        if (!orden) return;

        setCopiaPendiente({ orden, fechaEntrega: getDateKey(day) });
    };

    /**
     * Crea una nueva OT basada en una existente tras la confirmación del modal.
     */
    const confirmarCopia = async () => {
        if (!copiaPendiente) return;

        const { orden, fechaEntrega } = copiaPendiente;
        const ahora = new Date();
        const payload = {
            titulo: orden.titulo,
            descripcion: orden.descripcion || '',
            estado: 'Abierta',
            idEmpresa: 1,
            fechaCreacion: ahora.toISOString(),
            fechaEntrega: `${fechaEntrega}T00:00:00`
        };

        try {
            const res = await api.post('/ordenes', payload);
            const nuevaOrden = res.data && typeof res.data === 'object' ? res.data : payload;

            setOrdenes((current) => [...current, nuevaOrden]);
            setCopiaPendiente(null);
        } catch (error) {
            console.error('Error al crear OT desde calendario:', error);
            alert('No se pudo crear la nueva OT. Revisa que el backend acepte crear ordenes desde el calendario.');
        }
    };

    return (
        <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 px-3">
                <h2 className="fw-bold m-0 d-flex align-items-center gap-2 text-dark">
                    <CalendarDays className="text-primary" size={32} /> Calendario OT
                </h2>
                <button className="btn btn-primary fw-bold d-flex align-items-center gap-2 px-4" onClick={() => navigate('/crear-ot')}>
                    <Plus size={18} /> Crear OT
                </button>
            </div>

            <div className="row g-4 px-3">
                <div className="col-lg-4 col-xl-3">
                    <div className="card border-0 shadow-sm rounded-4" style={{ minHeight: 0 }}>
                        <div className="card-body p-3">
                            <div className="position-relative mb-3">
                                <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
                                <input
                                    className="form-control rounded-pill ps-5 bg-light border-0"
                                    value={busqueda}
                                    onChange={(event) => setBusqueda(event.target.value)}
                                    placeholder="Buscar OT..."
                                />
                            </div>

                            <p className="text-muted small fw-bold text-uppercase mb-3">Arrastra una OT a un dia</p>
                            <div className="d-flex flex-column gap-3" style={{ maxHeight: 'calc(100vh - 340px)', overflowY: 'auto' }}>
                                {ordenesFiltradas.map((ot) => (
                                    <div
                                        key={ot.idOrden}
                                        draggable
                                        onDragStart={(event) => event.dataTransfer.setData('text/plain', String(ot.idOrden))}
                                        onClick={() => navigate('/ordenes', { state: { idOrden: ot.idOrden } })}
                                        className="card border-0 rounded-3 shadow-sm bg-light"
                                        style={{ cursor: 'grab', borderLeft: `4px solid ${getPriorityBadge(ot.prioridad) === 'bg-danger' ? '#dc3545' : getPriorityBadge(ot.prioridad) === 'bg-info' ? '#0dcaf0' : '#198754'}` }}
                                    >
                                        <div className="card-body p-3">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <span className="fw-bold text-primary small">OT-{String(ot.idOrden).padStart(3, '0')}</span>
                                                <span className={`badge rounded-pill ${getPriorityBadge(ot.prioridad)}`}>{ot.prioridad || '-'}</span>
                                            </div>
                                            <h6 className="fw-bold text-dark mb-2 text-truncate">{ot.titulo}</h6>
                                            <span className="text-muted small d-flex align-items-center gap-1">
                                                <Clock size={14} /> {ot.fechaCreacion ? `Creación: ${String(ot.fechaCreacion).slice(0, 10)}` : 'Sin fecha'}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                                {ordenesFiltradas.length === 0 && (
                                    <div className="text-center py-5 bg-light rounded-4 text-muted">
                                        No hay ordenes para mostrar.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8 col-xl-9 d-flex flex-column gap-4">
                    <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white">
                        <div className="card-header bg-white border-bottom p-3 d-flex justify-content-between align-items-center">
                            <button className="btn btn-light border rounded-circle" onClick={() => cambiarMes(-1)} aria-label="Mes anterior">
                                <ChevronLeft size={18} />
                            </button>
                            <h4 className="fw-bold mb-0">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
                            <button className="btn btn-light border rounded-circle" onClick={() => cambiarMes(1)} aria-label="Mes siguiente">
                                <ChevronRight size={18} />
                            </button>
                        </div>

                        <div className="card-body p-3">
                            <div className="d-grid mb-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
                                {weekDays.map((day) => (
                                    <div className="text-center small fw-bold text-muted py-2" key={day}>{day}</div>
                                ))}
                            </div>

                            <div className="d-grid gap-2" style={{ gridTemplateColumns: 'repeat(7, minmax(90px, 1fr))' }}>
                                {diasCalendario.map((day, index) => {
                                    const dayKey = day ? getDateKey(day) : `empty-${index}`;
                                    const dayOrdenes = day ? ordenesPorDia[dayKey] || [] : [];
                                    const isToday = day && getDateKey(day) === getDateKey(new Date());

                                    return (
                                        <div
                                            key={dayKey}
                                            onDragOver={(event) => day && event.preventDefault()}
                                            onDrop={(event) => handleDrop(event, day)}
                                            className={`border rounded-3 bg-white p-2 ${day ? '' : 'opacity-0'} ${isToday ? 'border-primary shadow-sm' : ''}`}
                                            style={{ minHeight: '112px' }}
                                        >
                                            {day && (
                                                <>
                                                    <div className={`fw-bold small mb-2 ${isToday ? 'text-primary' : 'text-dark'}`}>{day.getDate()}</div>
                                                    <div className="d-flex flex-wrap gap-1">
                                                        {dayOrdenes.map((ot) => (
                                                            <button
                                                                key={ot.idOrden}
                                                                className={`btn ${getPriorityBadge(ot.prioridad)} rounded-circle p-0 text-white fw-bold`}
                                                                onClick={() => navigate('/ordenes', { state: { idOrden: ot.idOrden } })}
                                                                title={`OT #${ot.idOrden} - ${ot.titulo}`}
                                                                style={{ width: '28px', height: '28px', fontSize: '0.7rem' }}
                                                            >
                                                                {ot.idOrden}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="card border-0 shadow-lg rounded-4 bg-light p-4">
                        <h6 className="fw-bold mb-3 text-muted small text-uppercase">OT del día seleccionado</h6>
                        <div className="d-flex flex-column gap-2" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                            {ordenesPorDia[getDateKey(currentDate)] && ordenesPorDia[getDateKey(currentDate)].length > 0 ? (
                                ordenesPorDia[getDateKey(currentDate)].map((ot) => (
                                    <div key={ot.idOrden} className="bg-white rounded-3 p-3 shadow-sm border-start border-4" style={{ borderColor: getPriorityBadge(ot.prioridad) === 'bg-danger' ? '#dc3545' : getPriorityBadge(ot.prioridad) === 'bg-info' ? '#0dcaf0' : '#198754' }}>
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <span className="fw-bold text-primary">OT-{String(ot.idOrden).padStart(3, '0')}</span>
                                            <span className={`badge rounded-pill ${getPriorityBadge(ot.prioridad)}`}>{ot.prioridad || '-'}</span>
                                        </div>
                                        <h6 className="fw-bold text-dark mb-1 text-truncate">{ot.titulo}</h6>
                                        <p className="text-muted small mb-0">{ot.descripcion?.substring(0, 50)}...</p>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 text-muted small">
                                    No hay OT para este día
                                </div>
                            )}
                        </div>
                    </div>

                    <p className="text-muted small mb-0">
                        Arrastra una OT a un dia y confirma para crear una nueva OT con el mismo titulo y descripcion.
                    </p>
                </div>
            </div>

            {copiaPendiente && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 rounded-4 shadow-lg">
                            <div className="modal-header border-0">
                                <h5 className="modal-title fw-bold">Crear OT para este dia</h5>
                                <button type="button" className="btn-close" onClick={() => setCopiaPendiente(null)} aria-label="Cerrar"></button>
                            </div>
                            <div className="modal-body">
                                <p className="mb-2">Vas a crear una nueva OT para este dia:</p>
                                <div className="bg-light rounded-3 p-3">
                                    <div className="fw-bold text-primary">Basada en OT-{String(copiaPendiente.orden.idOrden).padStart(3, '0')}</div>
                                    <div className="fw-bold">{copiaPendiente.orden.titulo}</div>
                                    <div className="text-muted small mt-1">Fecha: {copiaPendiente.fechaEntrega}</div>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-light border fw-bold" onClick={() => setCopiaPendiente(null)}>Cancelar</button>
                                <button type="button" className="btn btn-primary fw-bold px-4" onClick={confirmarCopia}>Crear OT</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarPage;
