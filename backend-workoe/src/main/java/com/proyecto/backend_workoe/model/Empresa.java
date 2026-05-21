package com.proyecto.backend_workoe.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "empresas")
@Data
public class Empresa {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_empresa")
    private Long idEmpresa;

    @Column(nullable = false, unique = true)
    private String nombre; // Fundamental para el Login

    private String direccion;
    private String telefono;
    private String emailContacto;

    // Para identificar la empresa legalmente (CIF/NIF)
    private String cif;

    // Este campo puede servir para guardar JSON de colores o logos
    @Column(columnDefinition = "TEXT")
    private String config;

    @Column(name = "fecha_registro")
    private LocalDateTime fechaRegistro = LocalDateTime.now();
}