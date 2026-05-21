package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.ParteTrabajo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de Partes de Trabajo.
 * Incluye consultas para filtrar por orden, empresa, estado y cálculo de sumatoria de horas.
 */
@Repository
public interface ParteTrabajoRepository extends JpaRepository<ParteTrabajo, Long> {
    
    /**
     * Obtiene los partes de trabajo vinculados a una orden específica.
     * 
     * @param idOrden ID de la orden.
     * @return Lista de partes de trabajo.
     */
    List<ParteTrabajo> findByOrdenIdOrden(Long idOrden);

    /**
     * Obtiene todos los partes de trabajo de una empresa.
     * 
     * @param idEmpresa ID de la empresa.
     * @return Lista de partes.
     */
    List<ParteTrabajo> findByOrdenEmpresaIdEmpresa(Long idEmpresa);

    /**
     * Obtiene los partes de trabajo de una empresa filtrados por su estado.
     * 
     * @param estado Estado del parte (ej. "VALIDADO").
     * @param idEmpresa ID de la empresa.
     * @return Lista de partes filtrados.
     */
    List<ParteTrabajo> findByEstadoAndOrdenEmpresaIdEmpresa(String estado, Long idEmpresa);

    /**
     * Obtiene partes de trabajo por su estado globalmente.
     * 
     * @param estado Estado del parte.
     * @return Lista de partes.
     */
    List<ParteTrabajo> findByEstado(String estado);

    /**
     * Calcula la suma total de horas realizadas registradas en todos los partes de una orden.
     * 
     * @param idOrden ID de la orden de trabajo.
     * @return Suma total de horas (Double).
     */
    @Query("SELECT SUM(p.horasRealizadas) FROM ParteTrabajo p WHERE p.orden.idOrden = :idOrden")
    Double sumHorasByOrdenId(@Param("idOrden") Long idOrden);
}
