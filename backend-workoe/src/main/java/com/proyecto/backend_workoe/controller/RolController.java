package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Rol;
import com.proyecto.backend_workoe.repository.RolRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Controlador REST para la gestión de roles.
 * Permite listar y crear roles, restringido a usuarios con privilegios de administrador.
 */
@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RolController {
    
    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    /**
     * Obtiene la lista de todos los roles registrados.
     * 
     * @param userId ID del usuario que realiza la petición (cabecera X-User-Id).
     * @return Lista de roles.
     * @throws ResponseStatusException 403 si el usuario no es administrador.
     */
    @GetMapping
    public List<Rol> getAll(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        assertAdmin(userId);
        return rolRepository.findAll();
    }

    /**
     * Crea un nuevo rol en el sistema.
     * 
     * @param rol Datos del nuevo rol.
     * @param userId ID del usuario que realiza la petición.
     * @return El rol creado.
     * @throws ResponseStatusException 403 si el usuario no es administrador.
     */
    @PostMapping
    public Rol create(@RequestBody Rol rol,
                      @RequestHeader(value = "X-User-Id", required = false) String userId) {
        assertAdmin(userId);
        return rolRepository.save(rol);
    }

    /**
     * Valida que el usuario solicitante tenga permisos de administrador.
     * 
     * @param userId ID del usuario a validar.
     */
    private void assertAdmin(String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepository, userId).orElse(null);
        if (!AuthUtils.isCompanyAdmin(currentUser)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo administradores");
        }
    }
}
