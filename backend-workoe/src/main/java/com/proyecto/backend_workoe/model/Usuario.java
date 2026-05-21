package com.proyecto.backend_workoe.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios")
@Data
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Long idUsuario;

    private String nombre;

    @Column(nullable = false)
    private String email;

    private String password;
    private String rol;
    private boolean activo = true;

    @Column(name = "fecha_alta")
    private LocalDateTime alta = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "id_empresa")
    private Empresa empresa;

    // NUEVO CAMPO: Relación con Departamento
    @ManyToOne
    @JoinColumn(name = "id_departamento")
    private Departamento departamento;
}
