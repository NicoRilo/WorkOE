package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.LogActividad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de logs de actividad.
 * Permite almacenar y consultar el historial de acciones realizadas en el sistema.
 */
@Repository
public interface LogActividadRepository extends JpaRepository<LogActividad, Long> {
    
    /**
     * Obtiene todos los logs de actividad pertenecientes a una empresa específica.
     * 
     * @param idEmpresa ID de la empresa.
     * @return Lista de logs de actividad de la empresa.
     */
    List<LogActividad> findByEmpresaIdEmpresa(Long idEmpresa);
}