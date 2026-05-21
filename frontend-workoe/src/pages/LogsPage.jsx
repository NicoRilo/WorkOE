import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { NotebookTabs } from 'lucide-react';

/**
 * Página de visualización de registros de actividad del sistema (Logs).
 * Proporciona un resumen cuantitativo de eventos por nivel (INFO, WARN, ERROR).
 */
const LogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/logs');
        setLogs(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Error cargando logs:', err);
        setBackendError('No se pudieron cargar los logs. Comprueba el backend en /api/logs.');
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  /**
   * Formatea valores complejos (como objetos de usuario o fechas) para su visualización
   * segura en la tabla de logs.
   */
  const formatLogValue = (value) => {
    if (value == null) return '';
    if (typeof value === 'object') {
      if (value.nombre) return value.nombre;
      if (value.email) return value.email;
      if (value.rol) return value.rol;
      if (value.role) return value.role;
      return JSON.stringify(value);
    }
    return String(value);
  };

  // Cálculo de totales para el widget de resumen
  const summary = useMemo(() => {
    const total = logs.length;
    const info = logs.filter((log) => String(formatLogValue(log.nivel || log.accion)).toUpperCase().includes('INFO')).length;
    const warn = logs.filter((log) => String(formatLogValue(log.nivel || log.accion)).toUpperCase().includes('WARN')).length;
    const error = logs.filter((log) => String(formatLogValue(log.nivel || log.accion)).toUpperCase().includes('ERROR')).length;
    return { total, info, warn, error };
  }, [logs]);

  

  return (
    <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4 px-3">
        <div>
          <h2 className="fw-bold mb-1 d-flex align-items-center gap-2"><NotebookTabs size={26} className="text-primary" /> Logs del Sistema</h2>
        </div>
      </div>

      <div className="row gx-4 gy-4 px-3">
        <div className="col-lg-4">
          <div className="card border-0 shadow-lg rounded-4 p-4 h-100 bg-white">
            <h5 className="fw-bold mb-3">Resumen</h5>
            <div className="d-flex flex-column gap-3">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">Total de eventos</span>
                <strong>{summary.total}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">INFO</span>
                <strong>{summary.info}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">WARN</span>
                <strong>{summary.warn}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">ERROR</span>
                <strong>{summary.error}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-lg rounded-4 bg-white mx-3 mt-4 p-4">
        <h5 className="fw-bold mb-3"><NotebookTabs size={18} className="me-2 text-primary" /> Eventos recientes</h5>
        {backendError && <div className="alert alert-warning mt-2">{backendError}</div>}
        {loading ? (
          <div className="text-center py-4 text-muted">Cargando eventos...</div>
        ) : (
          <div className="list-group" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {logs.length === 0 ? (
              <div className="text-center p-4 text-muted">No hay eventos registrados.</div>
            ) : (
              logs.map((log, index) => (
                <div key={`${log.idLog || log.accion || index}-${index}`} className="list-group-item border-0 rounded-4 mb-3 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div>
                      <div className="fw-bold">{formatLogValue(log.nivel || log.accion || 'INFO')}</div>
                      <div className="small text-muted">{new Date(log.fecha || log.timestamp || log.createdAt || '').toLocaleString('es-ES') || 'Sin fecha'}</div>
                    </div>
                    <div className="text-end">
                      <div className="small text-muted">{formatLogValue(log.usuario || log.origen || log.afectado || '')}</div>
                      <div className="badge bg-secondary mt-1">{log.idEntidad ? `ID ${formatLogValue(log.idEntidad)}` : 'N/A'}</div>
                    </div>
                  </div>
                  <p className="mt-3 mb-0 text-dark">{formatLogValue(log.mensaje || log.message || log.accion || '')}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LogsPage;
