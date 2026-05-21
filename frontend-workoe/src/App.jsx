import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { isAdminUser } from './utils/roles';
import Sidebar from './components/Sidebar';
import CrearOTPage from './pages/CrearOTPage';
import OrdenesPage from './pages/OrdenesPage';
import CalendarPage from './pages/CalendarPage';
import PartesTrabajoPage from './pages/PartesTrabajoPage';
import LoginPage from './pages/LoginPage';
import AlmacenPage from './pages/AlmacenPage';
import RolesPage from './pages/RolesPage';
import LogsPage from './pages/LogsPage';
import AlmacenNuevoProductoPage from './pages/AlmacenNuevoProductoPage';

/**
 * Layout que envuelve las rutas que requieren autenticación.
 * Controla el acceso basado en la sesión del usuario y gestiona la estructura con Sidebar.
 */
const ProtectedLayout = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const isAdmin = isAdminUser(user);

  return (
    <div className="d-flex" style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main className="flex-grow-1" style={{ overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/crear-ot" replace />} />
          <Route path="/crear-ot" element={<CrearOTPage />} />
          <Route path="/ordenes" element={<OrdenesPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/partes-trabajo" element={<PartesTrabajoPage />} />

          <Route path="/almacen" element={<AlmacenPage />} /> {/* Accesible por todos */}
          <Route path="/almacen/nuevo" element={<AlmacenNuevoProductoPage />} /> {/* Accesible por todos */}
          {isAdmin && <Route path="/roles" element={<RolesPage />} />}
          {isAdmin && <Route path="/log" element={<LogsPage />} />}
          {isAdmin && <Route path="/logs" element={<LogsPage />} />}

          {!isAdmin && <Route path="/roles" element={<Navigate to="/crear-ot" replace />} />}
          {!isAdmin && <Route path="/log" element={<Navigate to="/crear-ot" replace />} />}
          {!isAdmin && <Route path="/logs" element={<Navigate to="/crear-ot" replace />} />}

          <Route path="*" element={<Navigate to="/crear-ot" replace />} />
        </Routes>
      </main>
    </div>
  );
};

/**
 * Componente raíz de la aplicación.
 * Define las rutas de alto nivel: Login y la zona protegida.
 */
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </Router>
  );
}

export default App;
