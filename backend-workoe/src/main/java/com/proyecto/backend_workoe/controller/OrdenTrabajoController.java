package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.LogActividad;
import com.proyecto.backend_workoe.model.OrdenTrabajo;
import com.proyecto.backend_workoe.repository.LogActividadRepository;
import com.proyecto.backend_workoe.repository.OrdenTrabajoRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Controlador REST para la gestión de Órdenes de Trabajo (OTs).
 * Permite la creación, actualización, listado y borrado de órdenes, registrando logs de actividad.
 */
@RestController
@RequestMapping("/api/ordenes")
@CrossOrigin(origins = "*")
public class OrdenTrabajoController {
    @Autowired private OrdenTrabajoRepository ordenRepo;
    @Autowired private LogActividadRepository logRepo;
    @Autowired private UsuarioRepository usuarioRepo;

    /**
     * Lista todas las órdenes de trabajo disponibles para el usuario.
     * Admin Global ve todo; otros usuarios solo las de su empresa.
     * 
     * @param userId ID del usuario que consulta.
     * @return Lista de órdenes de trabajo filtradas.
     */
    @GetMapping
    public List<OrdenTrabajo> getAll(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && AuthUtils.isGlobalAdmin(currentUser)) {
            return ordenRepo.findAll();
        }
        if (currentUser != null && currentUser.getEmpresa() != null) {
            return ordenRepo.findByEmpresaIdEmpresa(currentUser.getEmpresa().getIdEmpresa());
        }
        return new ArrayList<>();
    }

    /**
     * Obtiene las órdenes de trabajo de una empresa específica por su ID.
     * 
     * @param id ID de la empresa.
     * @return Lista de órdenes de trabajo.
     */
    @GetMapping("/empresa/{id}")
    public List<OrdenTrabajo> getByEmpresa(@PathVariable Long id) { return ordenRepo.findByEmpresaIdEmpresa(id); }

    /**
     * Crea una nueva orden de trabajo y genera un log de actividad.
     * 
     * @param ot Datos de la nueva orden.
     * @param userId ID del usuario creador.
     * @return La orden de trabajo guardada.
     */
    @PostMapping
    public OrdenTrabajo create(@RequestBody OrdenTrabajo ot,
                               @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && currentUser.getEmpresa() != null) {
            ot.setEmpresa(currentUser.getEmpresa());
        }
        OrdenTrabajo saved = ordenRepo.save(ot);
        
        // Registro automático en el historial de actividades
        try {
            LogActividad log = new LogActividad();
            log.setAccion("Orden creada: " + (saved.getTitulo() == null ? "(sin título)" : saved.getTitulo()));
            log.setAfectado(saved.getUsuarioAsignado() != null ? saved.getUsuarioAsignado().getNombre() : null);
            log.setIdEntidad(saved.getIdOrden());
            log.setEmpresa(saved.getEmpresa());
            log.setUsuario(saved.getUsuarioAsignado());
            logRepo.save(log);
        } catch (Exception e) {
            System.out.println("No se pudo guardar log de creación de orden: " + e.getMessage());
        }
        return saved;
    }

    /**
     * Elimina una orden de trabajo y sus partes asociados (borrado en cascada).
     * 
     * @param id ID de la orden a eliminar.
     * @return ResponseEntity con el resultado de la operación.
     */
    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (ordenRepo.existsById(id)) {
            ordenRepo.deleteById(id);
            return ResponseEntity.ok().body("Orden y partes eliminados correctamente");
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Actualiza parcialmente una orden de trabajo existente.
     * 
     * @param id ID de la orden.
     * @param payload Mapa con los campos a actualizar (titulo, descripcion, estado, prioridad, horasEstimadas, fechaEntrega).
     * @return La orden actualizada.
     */
    @PutMapping("/{id}")
    public OrdenTrabajo update(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        return ordenRepo.findById(id).map(ot -> {
            if (payload.containsKey("titulo")) ot.setTitulo((String) payload.get("titulo"));
            if (payload.containsKey("descripcion")) ot.setDescripcion((String) payload.get("descripcion"));
            if (payload.containsKey("estado")) ot.setEstado((String) payload.get("estado"));
            if (payload.containsKey("prioridad")) ot.setPrioridad((String) payload.get("prioridad"));

            if (payload.containsKey("horasEstimadas") && payload.get("horasEstimadas") != null) {
                ot.setHorasEstimadas(Double.valueOf(payload.get("horasEstimadas").toString()));
            }

            if (payload.get("fechaEntrega") != null) {
                try {
                    String fechaStr = (String) payload.get("fechaEntrega");
                    if (fechaStr.length() == 10) {
                        fechaStr += "T00:00:00";
                    }
                    ot.setFechaEntrega(LocalDateTime.parse(fechaStr));
                } catch (Exception e) {
                    System.out.println("Error parseando fecha: " + e.getMessage());
                }
            }

            return ordenRepo.save(ot);
        }).orElseThrow(() -> new RuntimeException("Orden no encontrada con id: " + id));
    }
}