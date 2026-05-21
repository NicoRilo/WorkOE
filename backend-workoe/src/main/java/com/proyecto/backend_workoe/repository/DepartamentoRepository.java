package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.Departamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repositorio para la gestión de la entidad Departamento.
 * Proporciona métodos para realizar operaciones CRUD sobre la tabla de departamentos.
 */
@Repository
public interface DepartamentoRepository extends JpaRepository<Departamento, Long> {
    
    /**
     * Busca una lista de departamentos asociados a una empresa específica.
     * 
     * @param idEmpresa Identificador de la empresa.
     * @return Lista de departamentos pertenecientes a la empresa.
     */
    List<Departamento> findByEmpresaIdEmpresa(Long idEmpresa); // Filtrar departamentos por empresa
}