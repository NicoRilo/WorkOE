package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Empresa;
import com.proyecto.backend_workoe.repository.EmpresaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST para la gestión de empresas.
 * Proporciona endpoints para listar y registrar empresas en el sistema.
 */
@RestController
@RequestMapping("/api/empresas")
@CrossOrigin(origins = "*")
public class EmpresaController {

    @Autowired
    private EmpresaRepository empresaRepository;

    /**
     * Recupera la lista de todas las empresas registradas.
     * 
     * @return Lista de objetos Empresa.
     */
    @GetMapping
    public List<Empresa> getAllEmpresas() {
        return empresaRepository.findAll();
    }

    /**
     * Registra una nueva empresa en la plataforma.
     * 
     * @param empresa Datos de la empresa a crear.
     * @return La empresa guardada con su ID asignado.
     */
    @PostMapping
    public Empresa createEmpresa(@RequestBody Empresa empresa) {
        return empresaRepository.save(empresa);
    }
}