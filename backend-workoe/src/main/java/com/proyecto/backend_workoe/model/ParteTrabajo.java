package com.proyecto.backend_workoe.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "partes_trabajo")
@Data
public class ParteTrabajo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_parte")
    private Long idParte;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @Column(name = "horas_realizadas")
    private Double horasRealizadas;

    @Column(name = "horas_ot")
    private Double horasOT;

    private String comentario;

    private String estado;

    @ManyToOne
    @JoinColumn(name = "id_orden")
    private OrdenTrabajo orden;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;

    // Ahora los materiales usados son registros de la tabla Almacen vinculados a este parte
    @OneToMany(mappedBy = "parte", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("materialesUsados")
    private List<Almacen> materialesUsados;
}