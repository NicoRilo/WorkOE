import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AtSign, Lock, Building2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import logoImg from '../assets/logWorkOE.png';
import { useAuth } from '../hooks/useAuth';

/**
 * Página de inicio de sesión.
 * Maneja la autenticación triple: Empresa, Email y Password.
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [empresa, setEmpresa] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirige automáticamente si el usuario ya está autenticado
  useEffect(() => {
    if (user) {
      navigate('/crear-ot', { replace: true });
    }
  }, [user, navigate]);

  /**
   * Envía las credenciales al backend para validar el acceso.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!empresa.trim() || !email.trim() || !password.trim()) {
      setError('Completa todos los campos para iniciar sesión.');
      return;
    }

    setLoading(true);
    try {
      // El backend valida las tres piezas para separar usuarios por empresa.
      const res = await api.post('/auth/login', {
        email: email.trim(),
        password,
        empresa: empresa.trim()
      });
      const usuarioAutenticado = res.data;

      if (!usuarioAutenticado) {
        setError('Email, empresa o contraseña incorrectos.');
        return;
      }

      login(usuarioAutenticado);
      navigate('/crear-ot');
    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      setError(err.response?.data || 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 bg-light d-flex align-items-center justify-content-center">
      <div className="card rounded-4 shadow-lg border-0" style={{ maxWidth: '480px', width: '100%' }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <img src={logoImg} alt="WorkOE" style={{ height: '72px' }} className="mb-3" />
            <h3 className="fw-bold">Iniciar sesión</h3>
            <p className="text-muted mb-0">Accede con tu empresa, email y contraseña.</p>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-bold small">Empresa</label>
              <div className="input-group bg-white rounded-3 border shadow-sm">
                <span className="input-group-text bg-white border-0">
                  <Building2 size={18} />
                </span>
                <input
                  type="text"
                  className="form-control border-0"
                  placeholder="Nombre de la empresa"
                  value={empresa}
                  onChange={(event) => setEmpresa(event.target.value)}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold small">Email</label>
              <div className="input-group bg-white rounded-3 border shadow-sm">
                <span className="input-group-text bg-white border-0">
                  <AtSign size={18} />
                </span>
                <input
                  type="email"
                  className="form-control border-0"
                  placeholder="usuario@empresa.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-bold small">Contraseña</label>
              <div className="input-group bg-white rounded-3 border shadow-sm">
                <span className="input-group-text bg-white border-0">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  className="form-control border-0"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 py-2 fw-bold" disabled={loading}>
              {loading ? 'Validando...' : 'Entrar'} <ArrowRight size={16} className="ms-2" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
