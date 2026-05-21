package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.NotaTecnica;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de Notas Técnicas.
 */
@Repository
public interface NotaTecnicaRepository extends JpaRepository<NotaTecnica, Long> {
    
    /**
     * Recupera todas las notas técnicas asociadas a una orden de trabajo específica.
     * 
     * @param idOrden ID de la orden de trabajo.
     * @return Lista de notas técnicas de la orden.
     */
    List<NotaTecnica> findByOrdenIdOrden(Long idOrden);
}
