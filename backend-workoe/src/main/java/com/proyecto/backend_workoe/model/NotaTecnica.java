package com.proyecto.backend_workoe.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "notas_tecnicas")
@Data
public class NotaTecnica {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idNota;

    private String contenido;
    private LocalDateTime fecha = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "id_orden")
    private OrdenTrabajo orden;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    private Usuario usuario; // El creador de la nota
}