# WorkOE - Sistema de Gestión de Operaciones 🛠️

WorkOE es una plataforma integral para la gestión de órdenes de trabajo (OT), control de inventario y seguimiento de partes de trabajo. Este repositorio contiene el **Frontend** de la aplicación, construido con React y diseñado para ofrecer una experiencia fluida tanto a operarios como a administradores.

## ✨ Características Principales

*   **Gestión de Órdenes de Trabajo (OT):** Creación y edición de órdenes con asignación de recursos, departamentos y prioridades.
*   **Calendario Interactivo:** Visualización dinámica de fechas de entrega con funcionalidad *Drag & Drop* para duplicar órdenes de trabajo.
*   **Partes de Trabajo:** Registro detallado de horas realizadas y comentarios técnicos por cada operario.
*   **Control de Almacén:** Gestión de stock, categorías de productos y registro automático de materiales usados en cada intervención.
*   **Panel de Administración:** Gestión de usuarios, asignación de roles y estadísticas de desempeño en tiempo real.
*   **Sistema de Logs:** Auditoría de eventos del sistema para monitorear la actividad y errores.
*   **Arquitectura Multi-empresa:** Autenticación triple (Empresa, Email, Password) con filtrado de datos mediante cabeceras personalizadas.

## 🚀 Tecnologías Utilizadas

*   **Core:** [React 18](https://reactjs.org/) (Vite)
*   **Estilos:** [Bootstrap 5](https://getbootstrap.com/)
*   **Iconos:** [Lucide React](https://lucide.dev/)
*   **Navegación:** [React Router Dom v6](https://reactrouter.com/)
*   **Estado y Auth:** Context API con persistencia en LocalStorage.
*   **Cliente HTTP:** [Axios](https://axios-http.com/) con interceptores para inyección de cabeceras de seguridad.
*   **Componentes de terceros:** [React Calendar](https://www.npmjs.com/package/react-calendar)

## 📦 Instalación y Configuración

### Requisitos previos
*   Node.js (v16 o superior)
*   npm o yarn

### Pasos para el despliegue local

1.  **Clonar el repositorio:**
    ```bash
    git clone <https://github.com/tu-usuario/workoe-frontend.git>
    cd workoe-frontend
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Configuración de la API:**
    Asegúrate de que el backend esté corriendo. Puedes ajustar la URL base en `src/services/api.js`:
    ```javascript
    baseURL: 'http://localhost:8080/api'
    ```

4.  **Iniciar la aplicación:**
    ```bash
    npm run dev
    ```

## 📂 Estructura del Proyecto

```text
src/
├── assets/         # Recursos estáticos (Logos, imágenes)
├── components/     # Componentes reutilizables (Sidebar, Layouts)
├── context/        # Contextos globales (Autenticación)
├── hooks/          # Hooks personalizados (useAuth)
├── pages/          # Vistas principales de la aplicación
│   ├── CrearOTPage.jsx
│   ├── CalendarPage.jsx
│   ├── AlmacenPage.jsx
│   └── ...
├── services/       # Configuración de API y servicios externos
└── utils/          # Formateadores, validadores y constantes
```

## 🔐 Seguridad y Comunicación

El sistema implementa un **Interceptor de Axios** que adjunta automáticamente la identidad del usuario y la empresa en cada petición saliente para garantizar el aislamiento de datos entre clientes:

*   `X-User-Id`: Identificador único del operario.
*   `X-Company-Id`: ID de la organización para filtrado multi-tenant.
*   `X-Company-Name`: Nombre de la empresa asociada.

## 🛠️ Scripts Disponibles

*   `npm run dev`: Inicia el servidor de desarrollo con Vite.
*   `npm run build`: Genera los archivos de producción en la carpeta `dist/`.
*   `npm run preview`: Visualiza localmente la compilación de producción.


---
Desarrollado por [Nico] - 2026
```
