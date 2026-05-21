package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositorio para la gestión de la entidad Rol.
 * Proporciona métodos CRUD para manejar los roles del sistema.
 */
@Repository
public interface RolRepository extends JpaRepository<Rol, Long> {
}