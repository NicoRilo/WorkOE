// src/components/Sidebar.jsx
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Importa hooks de React Router para navegación y ubicación
import { 
  LayoutGrid, CalendarDays, PlusCircle, List, History, 
  Building2, NotebookTabs, Users, LogOut, ChevronDown 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isAdminUser } from '../utils/roles';
import logoImg from '../assets/logWorkOE.png'; 

/**
 * @typedef {object} User
 * @property {string} idUsuario - ID del usuario.
 * @property {string} nombre - Nombre del usuario.
 * @property {string} email - Email del usuario.
 * @property {object} empresa - Información de la empresa del usuario.
 * @property {string} empresa.nombre - Nombre de la empresa.
 */

/**
 * Componente de barra lateral (Sidebar) para la navegación principal de la aplicación.
 * Muestra enlaces a diferentes secciones, información del usuario logueado y opciones de administración.
 *
 * @returns {JSX.Element} El componente Sidebar.
 */
const Sidebar = () => {
  const location = useLocation(); // Hook para obtener la ubicación actual de la URL
  const navigate = useNavigate(); // Hook para la navegación programática
  const { user, logout } = useAuth(); // Hook personalizado para obtener el usuario autenticado y la función de logout
  const [otMenuOpen, setOtMenuOpen] = useState(true); // Estado para controlar la visibilidad del submenú de Órdenes de Trabajo (OT)

  const isAdmin = isAdminUser(user); // Determina si el usuario actual es administrador

  /**
   * Genera las clases CSS para un enlace de navegación, marcándolo como activo si su ruta coincide con la ubicación actual.
   * @param {string} path - La ruta del enlace.
   * @returns {string} Las clases CSS para el enlace.
   */
  const isActive = (path) => location.pathname === path 
    ? 'bg-primary text-white fw-bold shadow' 
    : 'text-white-50';

  /**
   * Maneja el cierre de sesión del usuario.
   * Llama a la función `logout` del contexto de autenticación y redirige al usuario a la página de inicio de sesión.
   */
  const handleLogout = () => {
    logout(); // Cierra la sesión del usuario
    navigate('/login'); // Redirige a la página de login
  };

  return (
    // Contenedor principal de la barra lateral con estilos de Bootstrap y CSS en línea.
    // Ancho aumentado a 280px y tamaño de fuente base a 1rem para mejor legibilidad.
    <div className="d-flex flex-column flex-shrink-0 p-4 text-white bg-dark" 
         style={{ width: '280px', minHeight: '100vh', fontSize: '1rem' }}>
      
      {/* Sección del logo */}
      <div className="px-2 mb-5">
        <div className="d-flex align-items-center mb-1">
          {/* Imagen del logo con tamaño ajustado */}
          <img src={logoImg} alt="WorkOE Logo" style={{ height: '45px', marginRight: '12px' }} />
          {/* Título de la aplicación con estilo diferenciado */}
          <span className="fs-4 fw-bold">Work<span className="text-primary">OE</span></span>
        </div>
      </div>

      {/* Información del usuario logueado, solo se muestra si hay un usuario */}
      {user && (
        <div className="px-3 mb-4 bg-white bg-opacity-10 rounded-4 p-3">
          <div className="fw-bold small text-white-75">Conectado como</div>
          {/* Muestra el nombre o email del usuario */}
          <div className="fw-bold text-white">{user.nombre || user.email}</div>
          {/* Muestra el nombre de la empresa si está disponible */}
          {user.empresa?.nombre && <div className="small text-white-50">{user.empresa.nombre}</div>}
        </div>
      )}

      {/* Lista de enlaces de navegación principal */}
      <ul className="nav nav-pills flex-column mb-auto gap-2">
        <li className="nav-item">
          {/* Encabezado del menú de Órdenes de Trabajo (OT) */}
          {/* Aumentados paddings y tamaños de iconos para una mejor UI */}
          <div className="nav-link text-white d-flex align-items-center justify-content-between py-3 px-3" 
               style={{ cursor: 'pointer' }} onClick={() => setOtMenuOpen(!otMenuOpen)}>
            <div className="d-flex align-items-center gap-2">
              <LayoutGrid size={20} className="text-primary" /> {/* Icono de cuadrícula */}
              <span className="fw-bold fs-5">OT</span> {/* Título del menú */}
            </div>
            {/* Icono de flecha que rota según el estado del menú */}
            <ChevronDown size={18} className={`transition-all ${otMenuOpen ? '' : 'rotate-180-n'}`} />
          </div>
          
          {/* Submenú de Órdenes de Trabajo, visible si otMenuOpen es true */}
          {otMenuOpen && (
            <ul className="list-unstyled ps-4 d-flex flex-column gap-2 mt-2">
              <li>
                {/* Enlace al calendario de OT */}
                <Link to="/calendar" className={`nav-link d-flex align-items-center gap-3 py-2 px-4 rounded-3 ${isActive('/calendar')}`}>
                  <CalendarDays size={18} /> Calendar
                </Link>
              </li>
              <li>
                {/* Enlace para crear una nueva OT */}
                <Link to="/crear-ot" className={`nav-link d-flex align-items-center gap-3 py-2 px-4 rounded-3 ${isActive('/crear-ot')}`}>
                  <PlusCircle size={18} /> Crear OT
                </Link>
              </li>
              <li>
                {/* Enlace para ver todas las órdenes */}
                <Link to="/ordenes" className={`nav-link d-flex align-items-center gap-3 py-2 px-4 rounded-3 ${isActive('/ordenes')}`}>
                  <List size={18} /> Órdenes
                </Link>
              </li>
            </ul>
          )}
        </li>

        {/* Enlaces de navegación de nivel principal */}
        {/* Iconos aumentados a 18-20 para una mejor UI */}
        <li><Link to="/partes-trabajo" className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 ${isActive('/partes-trabajo')}`}><History size={19} /> Partes de Trabajo</Link></li>
        <li><Link to="/almacen" className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 ${isActive('/almacen')}`}><Building2 size={19} /> Almacén</Link></li>
        <li><Link to="/almacen/nuevo" className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 ${isActive('/almacen/nuevo')}`}><PlusCircle size={19} /> Nuevo producto</Link></li>
        
        {/* Enlaces de administración, solo visibles para usuarios administradores */}
        {isAdmin && <li><Link to="/logs" className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 ${isActive('/logs')}`}><NotebookTabs size={19} /> Log</Link></li>}
        {isAdmin && <li><Link to="/roles" className={`nav-link d-flex align-items-center gap-3 py-3 px-3 rounded-3 ${isActive('/roles')}`}><Users size={19} /> Roles</Link></li>}

        {/* Separador visual */}
        <hr className="my-4 border-secondary opacity-25" />
      </ul>
      
      {/* Sección inferior de la barra lateral */}
      <div className="mt-auto pt-3">
        {/* Botón de cierre de sesión */}
        <button type="button" onClick={handleLogout} className="btn btn-link text-white-50 d-flex align-items-center gap-3 px-3 py-2">
          <LogOut size={20} /> <span>Salir</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar; // Exporta el componente Sidebar
