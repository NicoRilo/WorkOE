package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.Almacen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de la entidad Almacen.
 * Permite gestionar el inventario de materiales y herramientas.
 */
@Repository
public interface AlmacenRepository extends JpaRepository<Almacen, Long> {
    
    /**
     * Obtiene solo los artículos del catálogo principal (que no están vinculados a un parte de trabajo).
     * 
     * @return Lista de artículos que representan el stock base.
     */
    @Query("SELECT a FROM Almacen a WHERE a.parte IS NULL")
    List<Almacen> findCatalog();

    /**
     * Busca artículos del catálogo que pertenecen a una empresa específica.
     * 
     * @param idEmpresa ID de la empresa.
     * @return Lista de artículos no asignados a partes para esa empresa.
     */
    List<Almacen> findByParteIsNullAndEmpresaIdEmpresa(Long idEmpresa);
}