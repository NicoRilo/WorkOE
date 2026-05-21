package com.proyecto.backend_workoe.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "departamentos")
@Data
public class Departamento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDepartamento;
    private String nombre;
    private String descripcion;

    @ManyToOne
    @JoinColumn(name = "id_empresa")
    private Empresa empresa;
}
