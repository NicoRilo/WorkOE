package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.NotaTecnica;
import com.proyecto.backend_workoe.repository.NotaTecnicaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST para la gestión de Notas Técnicas.
 * Permite registrar y consultar apuntes específicos de una Orden de Trabajo.
 */
@RestController
@RequestMapping("/api/notas-tecnicas")
@CrossOrigin(origins = "*")
public class NotaTecnicaController {
    
    @Autowired
    private NotaTecnicaRepository notaRepo;

    /**
     * Recupera todas las notas técnicas asociadas a una orden de trabajo.
     * 
     * @param idOrden ID de la orden de trabajo.
     * @return Lista de notas técnicas vinculadas.
     */
    @GetMapping
    public List<NotaTecnica> getByOrden(@RequestParam Long idOrden) {
        return notaRepo.findByOrdenIdOrden(idOrden);
    }

    /**
     * Guarda una nueva nota técnica en el sistema.
     * 
     * @param nota Datos de la nota técnica a guardar.
     * @return La nota técnica guardada.
     */
    @PostMapping
    public NotaTecnica save(@RequestBody NotaTecnica nota) {
        return notaRepo.save(nota);
    }
}
