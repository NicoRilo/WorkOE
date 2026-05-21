package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Usuario;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controlador REST para la autenticación de usuarios.
 * Permite a los usuarios iniciar sesión en la aplicación.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Permite solicitudes desde cualquier origen. Considerar restringir en producción.
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepo;

    /**
     * Endpoint para el inicio de sesión de usuarios.
     * Valida las credenciales (email, password y nombre de empresa) y devuelve el usuario autenticado.
     *
     * @param loginRequest Un mapa que contiene "email", "password" y "empresa" del usuario.
     * @return ResponseEntity con el usuario si la autenticación es exitosa, o un mensaje de error.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");
        String empresaNombre = loginRequest.get("empresa");

        // Validar que todos los campos necesarios estén presentes
        if (email == null || password == null || empresaNombre == null) {
            return ResponseEntity.badRequest().body("Email, password y nombre de empresa son requeridos.");
        }

        // Buscar el usuario por email, password y nombre de empresa (ignorando mayúsculas/minúsculas para la empresa)
        var optionalUser = usuarioRepo.findByEmailAndPasswordAndEmpresaNombreIgnoreCase(
                email.trim(),
                password,
                empresaNombre.trim()
        );

        // Si no se encuentra el usuario, las credenciales son incorrectas
        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: email, password o empresa incorrectos.");
        }

        Usuario user = optionalUser.get();
        // Verificar que el usuario tenga una empresa asignada en la base de datos
        if (user.getEmpresa() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: El usuario no tiene una empresa asignada en la BD.");
        }

        // Autenticación exitosa, devuelve el objeto usuario
        return ResponseEntity.ok(user);
    }
}
