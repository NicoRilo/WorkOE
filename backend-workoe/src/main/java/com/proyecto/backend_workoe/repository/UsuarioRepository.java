package com.proyecto.backend_workoe.repository;

import com.proyecto.backend_workoe.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

/**
 * Repositorio para la gestión de la entidad Usuario.
 * Proporciona métodos para realizar operaciones CRUD y búsquedas personalizadas sobre la tabla de usuarios.
 */
@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    
    /**
     * Busca un usuario por su email y contraseña.
     * 
     * @param email El email del usuario.
     * @param password La contraseña del usuario.
     * @return Un Optional que contiene el usuario si se encuentra, o vacío en caso contrario.
     */
    Optional<Usuario> findByEmailAndPassword(String email, String password);
    
    /**
     * Busca un usuario por su email, contraseña y el nombre de la empresa a la que pertenece,
     * ignorando mayúsculas y minúsculas en el nombre de la empresa.
     * 
     * @param email El email del usuario.
     * @param password La contraseña del usuario.
     * @param empresa El nombre de la empresa.
     * @return Un Optional que contiene el usuario si se encuentra, o vacío en caso contrario.
     */
    Optional<Usuario> findByEmailAndPasswordAndEmpresaNombreIgnoreCase(String email, String password, String empresa);
    
    /**
     * Busca un usuario por su email.
     * 
     * @param email El email del usuario.
     * @return Un Optional que contiene el usuario si se encuentra, o vacío en caso contrario.
     */
    Optional<Usuario> findByEmail(String email);
    
    /**
     * Busca una lista de usuarios que pertenecen a una empresa específica.
     * 
     * @param idEmpresa El ID de la empresa.
     * @return Una lista de usuarios asociados a la empresa.
     */
    List<Usuario> findByEmpresaIdEmpresa(Long idEmpresa);
}
