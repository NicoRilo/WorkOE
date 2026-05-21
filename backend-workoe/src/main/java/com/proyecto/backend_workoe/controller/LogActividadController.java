package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.LogActividad;
import com.proyecto.backend_workoe.repository.EmpresaRepository;
import com.proyecto.backend_workoe.repository.LogActividadRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.ArrayList;
import java.util.List;

/**
 * Controlador REST para la gestión de logs de actividad.
 * Permite auditar las acciones realizadas en el sistema, restringido a administradores.
 */
@RestController
@RequestMapping("/api/logs")
@CrossOrigin(origins = "*")
public class LogActividadController {
    @Autowired private LogActividadRepository logRepo;
    @Autowired private UsuarioRepository usuarioRepo;
    @Autowired private EmpresaRepository empresaRepo;

    /**
     * Obtiene el historial de actividades.
     * Los administradores globales ven todos los logs, los de empresa solo los de su propia empresa.
     * 
     * @param userId ID del usuario que consulta (debe ser administrador).
     * @return Lista de logs de actividad.
     * @throws ResponseStatusException 403 si el usuario no tiene rol administrativo.
     */
    @GetMapping
    public List<LogActividad> getAll(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (!AuthUtils.isCompanyAdmin(currentUser)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo administradores");
        }
        if (currentUser != null && AuthUtils.isGlobalAdmin(currentUser)) {
            return logRepo.findAll();
        }
        if (currentUser != null && currentUser.getEmpresa() != null) {
            return logRepo.findByEmpresaIdEmpresa(currentUser.getEmpresa().getIdEmpresa());
        }
        return new ArrayList<>();
    }

    /**
     * Crea un nuevo registro de log de actividad.
     * Asigna automáticamente el usuario y empresa del creador si no se proporcionan.
     * 
     * @param log Datos de la actividad a registrar.
     * @param userId ID del usuario que registra la acción.
     * @return El log guardado.
     */
    @PostMapping
    public LogActividad create(@RequestBody LogActividad log,
                               @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null) {
            if (currentUser.getEmpresa() != null && log.getEmpresa() == null) {
                log.setEmpresa(currentUser.getEmpresa());
            }
            if (log.getUsuario() == null) {
                log.setUsuario(currentUser);
            }
        }

        // Intento de resolución de entidades completas para asegurar consistencia
        try {
            if (log.getUsuario() != null && log.getUsuario().getIdUsuario() != null) {
                usuarioRepo.findById(log.getUsuario().getIdUsuario()).ifPresent(log::setUsuario);
            }
            if (log.getEmpresa() != null && log.getEmpresa().getIdEmpresa() != null) {
                empresaRepo.findById(log.getEmpresa().getIdEmpresa()).ifPresent(log::setEmpresa);
            }
        } catch (Exception e) {
            // Ignorar errores de resolución si las entidades no existen
        }
        return logRepo.save(log);
    }
}
