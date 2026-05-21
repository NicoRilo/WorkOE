package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Departamento;
import com.proyecto.backend_workoe.model.Usuario;
import com.proyecto.backend_workoe.repository.DepartamentoRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import java.util.ArrayList;
import org.springframework.web.bind.annotation.*;

/**
 * Controlador REST para la gestión de usuarios.
 * Proporciona endpoints para CRUD de usuarios y un método de login.
 */
@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {
    
    @Autowired private UsuarioRepository usuarioRepo;
    @Autowired private DepartamentoRepository departamentoRepo;

    /**
     * Obtiene una lista de usuarios.
     * Si el solicitante es Admin Global, ve todos los usuarios.
     * Si es Admin de Empresa, ve solo los de su empresa.
     * 
     * @param userId ID del usuario que realiza la petición.
     * @return Lista de usuarios filtrada.
     */
    @GetMapping
    public List<Usuario> getAll(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && AuthUtils.isGlobalAdmin(currentUser)) {
            return usuarioRepo.findAll();
        }
        if (currentUser != null && currentUser.getEmpresa() != null) {
            return usuarioRepo.findByEmpresaIdEmpresa(currentUser.getEmpresa().getIdEmpresa());
        }
        return new ArrayList<>();
    }

    /**
     * Crea un nuevo usuario.
     * Asigna automáticamente la empresa del creador si no se especifica una.
     * 
     * @param user Datos del nuevo usuario.
     * @param userId ID del usuario que crea.
     * @return El usuario creado.
     */
    @PostMapping
    public Usuario create(@RequestBody Usuario user,
                          @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && currentUser.getEmpresa() != null && user.getEmpresa() == null) {
            user.setEmpresa(currentUser.getEmpresa());
        }
        return usuarioRepo.save(user);
    }

    /**
     * Actualiza los datos de un usuario existente.
     * Soporta actualización parcial de campos incluyendo el departamento.
     * 
     * @param id ID del usuario a modificar.
     * @param payload Mapa con los campos a actualizar.
     * @return ResponseEntity con el usuario actualizado o error.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody java.util.Map<String, Object> payload) {
        var opt = usuarioRepo.findById(id);
        if (opt.isPresent()) {
            Usuario u = opt.get();
            if (payload.containsKey("nombre")) u.setNombre((String) payload.get("nombre"));
            if (payload.containsKey("email")) u.setEmail((String) payload.get("email"));
            if (payload.containsKey("password") && payload.get("password") != null) u.setPassword((String) payload.get("password"));
            if (payload.containsKey("rol")) u.setRol((String) payload.get("rol"));
            if (payload.containsKey("activo")) u.setActivo(Boolean.parseBoolean(String.valueOf(payload.get("activo"))));

            // Manejo seguro del departamento si se envia { departamento: { idDepartamento: X } }
            if (payload.containsKey("departamento") && payload.get("departamento") instanceof java.util.Map) {
                Object idObj = ((java.util.Map) payload.get("departamento")).get("idDepartamento");
                if (idObj == null) idObj = ((java.util.Map) payload.get("departamento")).get("id");
                if (idObj != null) {
                    try {
                        Long depId = Long.valueOf(String.valueOf(idObj));
                        Optional<Departamento> dOpt = departamentoRepo.findById(depId);
                        dOpt.ifPresent(u::setDepartamento);
                    } catch (Exception ex) {
                        // ignore invalid id
                    }
                }
            }

            usuarioRepo.save(u);
            return ResponseEntity.ok(u);
        }
        return ResponseEntity.status(404).body("Usuario no encontrado");
    }

    /**
     * Endpoint alternativo de login (duplicado de AuthController por compatibilidad).
     * 
     * @param credentials Mapa con email, password y empresa.
     * @return ResponseEntity con el usuario autenticado o error.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        String nombreEmpresa = credentials.get("empresa");

        if (email == null || password == null || nombreEmpresa == null) {
            return ResponseEntity.badRequest().body("Email, password y empresa son obligatorios");
        }

        var opt = usuarioRepo.findByEmailAndPasswordAndEmpresaNombreIgnoreCase(email.trim(), password, nombreEmpresa.trim());
        if (opt.isPresent()) {
            return ResponseEntity.ok(opt.get());
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciales o empresa incorrectas");
    }
}
