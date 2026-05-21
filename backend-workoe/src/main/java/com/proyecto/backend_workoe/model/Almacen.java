package com.proyecto.backend_workoe.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.proyecto.backend_workoe.model.Empresa;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "almacen")
@Data
public class Almacen {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_almacen")
    private Long idAlmacen;

    private String nombre;
    private String descripcion;
    
    // Categorías: HERRAMIENTA, SOFTWARE, HARDWARE, UTILIDAD, CONSUMIBLE
    private String categoria; 
    
    private String marca;
    private String modelo;
    
    @Column(name = "stock_actual")
    private Integer stockActual;
    
    @Column(name = "stock_minimo")
    private Integer stockMinimo;
    
    @Column(name = "precio_unitario")
    private Double precioUnitario;
    
    private Double peso;
    
    @Column(name = "unidad_medida")
    private String unidadMedida; // Unidades, Kg, etc.

    @Column(name = "ubicacion")
    private String ubicacion; // Ejemplo: Estantería A-12, Almacén Central

    @ManyToOne
    @JoinColumn(name = "id_parte")
    @JsonIgnore
    private ParteTrabajo parte;

    @ManyToOne
    @JoinColumn(name = "id_empresa")
    private Empresa empresa;

    // Método de ayuda para calcular el valor total de este ítem en el inventario
    public Double getValorTotalStock() {
        if (this.precioUnitario == null || this.stockActual == null) return 0.0;
        return this.precioUnitario * this.stockActual;
    }
}