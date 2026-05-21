import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Edit3, Trash2 } from 'lucide-react';
import api from '../services/api';

/**
 * Página de gestión de inventario del almacén.
 * Lista todos los productos y permite realizar acciones rápidas de edición y eliminación.
 */
const AlmacenPage = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await api.get('/almacen/productos');
        setProductos(Array.isArray(res.data) ? res.data : []);
      } catch {
        try {
          const res2 = await api.get('/almacen/productos');
          setProductos(Array.isArray(res2.data) ? res2.data : []);
        } catch (e) {
          console.error('No se pudo cargar productos de almacén', e);
          setProductos([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProductos();
  }, []);

  return (
    <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 px-3 gap-3">
        <div>
          <h2 className="fw-bold m-0 d-flex align-items-center gap-2 text-dark"><Building2 size={26} className="text-primary" /> Almacén</h2>
        </div>
        <a href="/almacen/nuevo" className="btn btn-primary btn-lg">Agregar producto</a>
      </div>

      <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white mx-3">
        <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-bold mb-1">Productos</h5>
            <p className="text-muted mb-0">Se muestran solo los productos actualmente en catálogo.</p>
          </div>
          <span className="badge bg-secondary">{productos.length} productos</span>
        </div>

        <div className="card-body p-0">
          {loading ? (
            <div className="p-4">Cargando...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                    <tr>
                      <th>Nombre</th>
                      <th>Categoría</th>
                      <th>Stock</th>
                      <th>Precio unit.</th>
                      <th>Valor total</th>
                      <th>Ubicación</th>
                      <th style={{ width: 160 }}>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                  {productos.map((p) => (
                    <tr key={p.idProducto || p.id}>
                      <td className="fw-semibold">{p.nombre || '-'}</td>
                      <td>{p.categoria || '-'}</td>
                      <td>{p.stockActual ?? p.stock ?? '-'}</td>
                      <td>{p.precioUnitario ?? p.precio ?? '-'}</td>
                      <td>{((p.precioUnitario ?? p.precio ?? 0) * (p.stockActual ?? p.stock ?? 0)).toFixed(2)}</td>
                      <td>{p.ubicacion || '-'}</td>
                      <td>
                        <div className="d-flex gap-2 justify-content-end">
                          <Link to="/almacen/nuevo" state={{ product: p }} className="btn btn-sm btn-outline-primary d-flex align-items-center gap-2">
                            <Edit3 size={14} /> Editar
                          </Link>
                          <button type="button" className="btn btn-sm btn-outline-danger d-flex align-items-center gap-2" onClick={async () => {
                            if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) return;
                            try {
                              await api.delete(`/almacen/productos/${p.idProducto ?? p.id}`);
                              setProductos((cur) => cur.filter((x) => String(x.idProducto ?? x.id) !== String(p.idProducto ?? p.id)));
                            } catch (err) {
                              console.error('Error eliminando producto', err);
                              alert('No se pudo eliminar el producto. Revisa el backend.');
                            }
                          }}>
                            <Trash2 size={14} /> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlmacenPage;
