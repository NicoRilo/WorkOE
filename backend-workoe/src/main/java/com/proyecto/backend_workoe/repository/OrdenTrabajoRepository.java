package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.OrdenTrabajo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de Ordenes de Trabajo.
 * Proporciona métodos de búsqueda para filtrar órdenes por empresa o usuario asignado.
 */
@Repository
public interface OrdenTrabajoRepository extends JpaRepository<OrdenTrabajo, Long> {
    
    /**
     * Obtiene todas las órdenes de trabajo asociadas a una empresa.
     * 
     * @param idEmpresa ID de la empresa.
     * @return Lista de órdenes de trabajo de la empresa.
     */
    List<OrdenTrabajo> findByEmpresaIdEmpresa(Long idEmpresa);
    
    /**
     * Obtiene las órdenes de trabajo asignadas a un técnico o usuario específico.
     * 
     * @param idUsuario ID del usuario asignado.
     * @return Lista de órdenes asignadas al usuario.
     */
    List<OrdenTrabajo> findByUsuarioAsignadoIdUsuario(Long idUsuario);
}