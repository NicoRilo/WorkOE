package com.proyecto.backend_workoe.util;

import com.proyecto.backend_workoe.model.Usuario;
import com.proyecto.backend_workoe.repository.UsuarioRepository;

import java.util.Optional;

/**
 * Clase de utilidad para gestionar la lógica de autenticación y autorizaciones.
 * Proporciona métodos estáticos para validar usuarios y sus roles.
 */
public class AuthUtils {
    
    /**
     * Obtiene el usuario que realiza la petición a partir del ID recibido en las cabeceras.
     * 
     * @param usuarioRepo Repositorio de usuarios para realizar la búsqueda.
     * @param userIdHeader El ID del usuario en formato String.
     * @return Un Optional que contiene el usuario si se encuentra, o vacío en caso contrario.
     */
    public static Optional<Usuario> getRequestingUser(UsuarioRepository usuarioRepo, String userIdHeader) {
        if (userIdHeader == null || userIdHeader.isBlank()) {
            return Optional.empty();
        }
        try {
            Long id = Long.valueOf(userIdHeader);
            return usuarioRepo.findById(id);
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    /**
     * Verifica si un usuario tiene privilegios de Administrador Global.
     * 
     * @param usuario El usuario a validar.
     * @return true si tiene rol de administrador global, false en caso contrario.
     */
    public static boolean isGlobalAdmin(Usuario usuario) {
        if (usuario == null || usuario.getRol() == null) return false;
        return usuario.getRol().trim().equalsIgnoreCase("ADMIN_ADMIN")
                || usuario.getRol().trim().equalsIgnoreCase("SUPER_ADMIN")
                || usuario.getRol().trim().equalsIgnoreCase("ADMINISTRADOR_GLOBAL");
    }

    /**
     * Verifica si un usuario tiene privilegios de Administrador de Empresa.
     * 
     * @param usuario El usuario a validar.
     * @return true si su rol contiene "admin", false en caso contrario.
     */
    public static boolean isCompanyAdmin(Usuario usuario) {
        if (usuario == null || usuario.getRol() == null) return false;
        String rol = usuario.getRol().trim().toLowerCase();
        return rol.contains("admin") || rol.contains("administrador");
    }
}
