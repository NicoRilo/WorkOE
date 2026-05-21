# Workoe Backend 🚀

Backend desarrollado con **Spring Boot** para la plataforma **Workoe**, una solución integral para la gestión de órdenes de trabajo, inventarios y personal técnico para empresas.

## 📋 Características principales

- **Multitenancy por Empresa**: Separación lógica de datos permitiendo que múltiples empresas usen la plataforma de forma independiente.
- **Gestión de Órdenes de Trabajo (OT)**: Ciclo de vida completo desde la creación hasta el cierre, con asignación de técnicos y prioridades.
- **Partes de Trabajo**: Registro detallado de intervenciones, imputación de horas reales y consumo de materiales.
- **Control de Inventario**: Gestión de stock, almacenes, categorías de productos (herramientas, consumibles, etc.) y trazabilidad de materiales usados.
- **Auditoría y Logs**: Registro automático de actividades críticas para un seguimiento detallado.
- **Notas Técnicas**: Comunicación fluida mediante comentarios y notas en las órdenes de trabajo.
- **Seguridad y Roles**: Control de acceso basado en roles (Admin Global, Admin de Empresa, Técnico).

## 🛠️ Tecnologías utilizadas

- **Java 17**
- **Spring Boot 4.0.6**
- **Spring Data JPA**: Para la persistencia de datos.
- **MySQL**: Motor de base de datos relacional.
- **Lombok**: Para la reducción de código boilerplate.
- **Maven**: Gestión de dependencias y construcción del proyecto.

## 📂 Estructura del Proyecto

```text
src/main/java/com/proyecto/backend_workoe
├── controller/    # Endpoints REST expuestos por la API
├── model/         # Entidades de JPA representativas de la base de datos
├── repository/    # Interfaces para el acceso a datos (Spring Data JPA)
├── util/          # Clases de utilidad y lógica de seguridad/auth
└── BackendWorkoeApplication.java # Clase principal
```

## 🚀 Instalación y Configuración

### Pre-requisitos
- JDK 17 o superior.
- Maven 3.8+.
- MySQL Server en ejecución.

### Pasos para ejecutar
1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/tu-usuario/backend-workoe.git
   ```

2. **Configurar la base de datos:**
   Modifica el archivo `src/main/resources/application.properties` con tus credenciales de MySQL:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/workoe_db
   spring.datasource.username=tu_usuario
   spring.datasource.password=tu_contraseña
   spring.jpa.hibernate.ddl-auto=update
   ```

3. **Compilar y ejecutar:**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

## 🛣️ API Endpoints Principales

- `POST /api/auth/login`: Autenticación de usuarios.
- `GET /api/ordenes`: Listado de órdenes (filtrado por empresa).
- `POST /api/partes-trabajo`: Registro de un nuevo parte de intervención.
- `GET /api/almacen/productos`: Consulta de stock e inventario.
- `GET /api/logs`: Historial de actividades (Solo Admin).

