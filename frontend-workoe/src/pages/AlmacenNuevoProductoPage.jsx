import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2 } from 'lucide-react';
import api from '../services/api';

const categorias = ['HERRAMIENTA', 'SOFTWARE', 'HARDWARE', 'UTILIDAD', 'CONSUMIBLE'];

/**
 * Inicializa el estado del formulario. 
 * Si se recibe un producto (modo edición), precarga sus valores; si no, devuelve campos vacíos.
 */
const getInitialForm = (product) => ({
  nombre: product?.nombre || '',
  descripcion: product?.descripcion || '',
  categoria: product?.categoria || '',
  marca: product?.marca || '',
  modelo: product?.modelo || '',
  stockActual: product?.stockActual ?? product?.stock ?? '',
  stockMinimo: product?.stockMinimo ?? product?.stock_minimo ?? '',
  precioUnitario: product?.precioUnitario ?? product?.precio ?? '',
  peso: product?.peso ?? '',
  unidadMedida: product?.unidadMedida || product?.unidad_medida || '',
  ubicacion: product?.ubicacion || ''
});

/**
 * Página para la creación y edición de productos en el almacén.
 * Maneja la lógica de validación, envío de datos y eliminación.
 */
const AlmacenNuevoProductoPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Si llegamos desde "Editar", React Router trae el producto en location.state.
  const incomingProduct = location.state?.product;
  const isEdit = Boolean(incomingProduct);
  const productId = incomingProduct?.idProducto ?? incomingProduct?.id;
  const [form, setForm] = useState(() => getInitialForm(incomingProduct));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = isEdit ? 'Editar producto - Almacén' : 'Nuevo producto - Almacén';
  }, [isEdit]);

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  /**
   * Envía los datos al servidor. Realiza un POST para nuevos o PUT para existentes.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        categoria: form.categoria,
        marca: form.marca.trim(),
        modelo: form.modelo.trim(),
        stockActual: Number(form.stockActual) || 0,
        stockMinimo: Number(form.stockMinimo) || 0,
        precioUnitario: Number(form.precioUnitario) || 0,
        peso: Number(form.peso) || 0,
        unidadMedida: form.unidadMedida.trim(),
        ubicacion: form.ubicacion.trim()
      };

      if (isEdit && productId) {
        await api.put(`/almacen/productos/${productId}`, payload);
      } else {
        await api.post('/almacen/productos', payload);
      }
      navigate('/almacen');
    } catch (err) {
      console.error('Error guardando producto de almacén', err);
      setError('No se pudo crear el producto. Revisa el backend y los campos requeridos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid py-4 bg-light" style={{ minHeight: '100vh' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 px-3">
        <div>
          <h2 className="fw-bold m-0 d-flex align-items-center gap-2">{isEdit ? <><Edit3 size={26} className="text-primary" />Editar producto</> : <><PlusCircle size={26} className="text-primary" />Nuevo producto de Almacén</>}</h2>
        </div>
        {isEdit && (
          <button type="button" className="btn btn-outline-danger" onClick={async () => {
            if (!confirm('¿Eliminar este producto?')) return;
            try {
              await api.delete(`/almacen/productos/${productId}`);
              navigate('/almacen');
            } catch (err) {
              console.error('Error eliminando producto', err);
              alert('No se pudo eliminar el producto. Revisa el backend.');
            }
          }}><Trash2 size={16} /> Eliminar</button>
        )}
      </div>

      <div className="card border-0 shadow-lg rounded-4 bg-white mx-3 p-4">
        <form onSubmit={handleSubmit} className="row g-4">

          <div className="col-md-6">
            <label className="form-label fw-bold">Nombre</label>
            <input type="text" className="form-control" value={form.nombre} onChange={(e) => handleChange('nombre', e.target.value)} required />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-bold">Categoría</label>
            <select className="form-select" value={form.categoria} onChange={(e) => handleChange('categoria', e.target.value)} required>
              <option value="">Seleccionar categoría</option>
              {categorias.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label fw-bold">Marca</label>
            <input type="text" className="form-control" value={form.marca} onChange={(e) => handleChange('marca', e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-bold">Modelo</label>
            <input type="text" className="form-control" value={form.modelo} onChange={(e) => handleChange('modelo', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Stock actual</label>
            <input type="number" min="0" className="form-control" value={form.stockActual} onChange={(e) => handleChange('stockActual', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Stock mínimo</label>
            <input type="number" min="0" className="form-control" value={form.stockMinimo} onChange={(e) => handleChange('stockMinimo', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Precio unitario</label>
            <input type="number" min="0" step="0.01" className="form-control" value={form.precioUnitario} onChange={(e) => handleChange('precioUnitario', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Peso</label>
            <input type="number" min="0" step="0.01" className="form-control" value={form.peso} onChange={(e) => handleChange('peso', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Unidad de medida</label>
            <input type="text" className="form-control" value={form.unidadMedida} onChange={(e) => handleChange('unidadMedida', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Ubicación</label>
            <input type="text" className="form-control" value={form.ubicacion} onChange={(e) => handleChange('ubicacion', e.target.value)} />
          </div>
          <div className="col-12">
            <label className="form-label fw-bold">Descripción</label>
            <textarea className="form-control" rows="3" value={form.descripcion} onChange={(e) => handleChange('descripcion', e.target.value)} />
          </div>

          {error && (
            <div className="col-12 alert alert-danger py-3">{error}</div>
          )}

          <div className="col-12 d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/almacen')}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear producto'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlmacenNuevoProductoPage;
