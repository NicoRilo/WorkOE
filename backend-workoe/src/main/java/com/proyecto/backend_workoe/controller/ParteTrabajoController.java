package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.ParteTrabajo;
import com.proyecto.backend_workoe.repository.OrdenTrabajoRepository;
import com.proyecto.backend_workoe.repository.ParteTrabajoRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

/**
 * Controlador REST para la gestión de Partes de Trabajo.
 * Gestiona el registro de actividades, tiempos y validaciones vinculadas a una Orden de Trabajo.
 */
@RestController
@RequestMapping("/api/partes-trabajo")
@CrossOrigin(origins = "*")
public class ParteTrabajoController {

    @Autowired
    private ParteTrabajoRepository parteRepo;

    @Autowired
    private OrdenTrabajoRepository ordenRepo;

    @Autowired
    private UsuarioRepository usuarioRepo;

    /**
     * Obtiene partes de trabajo con filtros opcionales.
     * Filtra por orden, estado y restricciones de empresa del usuario.
     * 
     * @param idOrden (Opcional) Filtrar por una orden específica.
     * @param estado (Opcional) Filtrar por el estado del parte.
     * @param userId ID del usuario que realiza la consulta.
     * @return Lista de partes de trabajo que cumplen los criterios.
     */
    @GetMapping
    public List<ParteTrabajo> getPartes(
            @RequestParam(required = false) Long idOrden,
            @RequestParam(required = false) String estado,
            @RequestHeader(value = "X-User-Id", required = false) String userId) {

        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        Long empresaId = currentUser != null && currentUser.getEmpresa() != null
                ? currentUser.getEmpresa().getIdEmpresa()
                : null;
        boolean globalAdmin = AuthUtils.isGlobalAdmin(currentUser);

        if (idOrden != null && estado != null) {
            return parteRepo.findByOrdenIdOrden(idOrden).stream()
                    .filter(p -> globalAdmin || belongsToEmpresa(p, empresaId))
                    .filter(p -> p.getEstado() != null && p.getEstado().equalsIgnoreCase(estado))
                    .toList();
        }

        if (idOrden != null) {
            return parteRepo.findByOrdenIdOrden(idOrden).stream()
                    .filter(p -> globalAdmin || belongsToEmpresa(p, empresaId))
                    .toList();
        }

        if (estado != null) {
            if (!globalAdmin && empresaId != null) {
                return parteRepo.findByEstadoAndOrdenEmpresaIdEmpresa(estado, empresaId);
            }
            return parteRepo.findByEstado(estado);
        }

        if (globalAdmin) {
            return parteRepo.findAll();
        }
        if (empresaId != null) {
            return parteRepo.findByOrdenEmpresaIdEmpresa(empresaId);
        }
        return new ArrayList<>();
    }

    /**
     * Crea un nuevo parte de trabajo.
     * Al guardar, recalcula automáticamente las horas totales de la Orden de Trabajo asociada.
     * 
     * @param parte Datos del parte de trabajo.
     * @return El parte de trabajo guardado.
     */
    @PostMapping
    public ParteTrabajo create(@RequestBody ParteTrabajo parte) {
        if (parte.getEstado() == null) {
            parte.setEstado("Pendiente");
        }
        ParteTrabajo nuevoParte = parteRepo.save(parte);

        if (nuevoParte.getOrden() != null) {
            actualizarHorasTotalesOT(nuevoParte.getOrden().getIdOrden());
        }

        return nuevoParte;
    }

    /**
     * Actualiza únicamente el estado de un parte de trabajo (ej. de 'Pendiente' a 'Validado').
     * 
     * @param id ID del parte de trabajo.
     * @param nuevoEstado Texto con el nuevo estado.
     * @return El parte actualizado.
     */
    @PatchMapping("/{id}/estado")
    public ParteTrabajo updateEstado(@PathVariable Long id, @RequestBody String nuevoEstado) {
        return parteRepo.findById(id).map(parte -> {
            parte.setEstado(nuevoEstado);
            return parteRepo.save(parte);
        }).orElseThrow(() -> new RuntimeException("Parte no encontrado"));
    }

    /**
     * Método interno para sincronizar las horas reales de la OT con la suma de sus partes.
     * 
     * @param idOrden ID de la orden de trabajo.
     */
    private void actualizarHorasTotalesOT(Long idOrden) {
        ordenRepo.findById(idOrden).ifPresent(ot -> {
            Double totalHoras = parteRepo.sumHorasByOrdenId(idOrden);
            ot.setHorasRealizadas(totalHoras != null ? totalHoras : 0.0);
            ordenRepo.save(ot);
        });
    }

    /**
     * Verifica si un parte de trabajo pertenece a la empresa especificada.
     */
    private boolean belongsToEmpresa(ParteTrabajo parte, Long empresaId) {
        if (empresaId == null || parte == null || parte.getOrden() == null || parte.getOrden().getEmpresa() == null) {
            return false;
        }
        return empresaId.equals(parte.getOrden().getEmpresa().getIdEmpresa());
    }
}
