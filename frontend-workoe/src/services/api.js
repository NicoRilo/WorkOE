import axios from 'axios';

/**
 * Configuración base de Axios para la comunicación con el backend.
 */
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

/**
 * Interceptor de solicitudes: adjunta automáticamente IDs de usuario y empresa 
 * extraídos del localStorage en las cabeceras para el filtrado en el servidor.
 */
api.interceptors.request.use((config) => {
    const userStr = localStorage.getItem('workoe_user');
    if (userStr) {
        const user = JSON.parse(userStr);
        const id = user.idUsuario || user.id;
        if (id) config.headers['X-User-Id'] = String(id);
        const empresaId = user.empresa?.idEmpresa || user.empresa?.id_empresa || user.empresa?.id;
        if (empresaId) config.headers['X-Company-Id'] = String(empresaId);
        if (user.empresa?.nombre) config.headers['X-Company-Name'] = user.empresa.nombre;
    }
    return config;
});

export default api;
