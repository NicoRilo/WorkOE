package com.proyecto.backend_workoe.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "logs_actividad")
@Data
public class LogActividad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idLog;
    private String accion;
    private LocalDateTime fecha = LocalDateTime.now();
    private String afectado;
    private Long idEntidad;

    @ManyToOne
    @JoinColumn(name = "id_empresa")
    private Empresa empresa;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;
}
