package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Departamento;
import com.proyecto.backend_workoe.repository.DepartamentoRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Controlador REST para la gestión de Departamentos.
 * Permite listar y crear departamentos dentro del contexto de una empresa.
 */
@RestController
@RequestMapping("/api/departamentos")
@CrossOrigin(origins = "*")
public class DepartamentoController {
    
    @Autowired
    private DepartamentoRepository departamentoRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;

    /**
     * Recupera todos los departamentos pertenecientes a la empresa del usuario que realiza la petición.
     * 
     * @param userId ID del usuario (cabecera X-User-Id).
     * @return Lista de departamentos de la empresa.
     */
    @GetMapping
    public List<Departamento> getAll(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepository, userId).orElse(null);
        if (currentUser != null && currentUser.getEmpresa() != null) {
            return departamentoRepository.findByEmpresaIdEmpresa(currentUser.getEmpresa().getIdEmpresa());
        }
        return new ArrayList<>();
    }

    /**
     * Registra un nuevo departamento. 
     * El departamento se vincula automáticamente a la empresa del usuario creador.
     * 
     * @param depto Datos del departamento.
     * @param userId ID del usuario creador.
     * @return El departamento guardado.
     */
    @PostMapping
    public Departamento create(@RequestBody Departamento depto,
                               @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepository, userId).orElse(null);
        if (currentUser != null && currentUser.getEmpresa() != null) {
            depto.setEmpresa(currentUser.getEmpresa());
        }
        return departamentoRepository.save(depto);
    }
}