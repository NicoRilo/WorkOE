package com.proyecto.backend_workoe.controller;

import com.proyecto.backend_workoe.model.Almacen;
import com.proyecto.backend_workoe.model.ParteTrabajo;
import com.proyecto.backend_workoe.repository.AlmacenRepository;
import com.proyecto.backend_workoe.repository.UsuarioRepository;
import com.proyecto.backend_workoe.util.AuthUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Controlador REST para gestionar el almacén e inventario.
 * Permite realizar operaciones CRUD sobre productos y registrar el consumo de materiales en partes de trabajo.
 */
@RestController
@RequestMapping("/api/almacen")
@CrossOrigin(origins = "*")
public class AlmacenController {

    @Autowired private AlmacenRepository almacenRepo;
    @Autowired private UsuarioRepository usuarioRepo;

    /**
     * Obtiene todos los productos del catálogo (stock base) accesibles para el usuario.
     * Si es Admin Global ve todo; si es de empresa, ve solo lo de su empresa.
     * 
     * @param userId ID del usuario solicitante.
     * @return Lista de productos del almacén.
     */
    @GetMapping("/productos")
    public List<Almacen> getAllProductos(@RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && AuthUtils.isGlobalAdmin(currentUser)) {
            return almacenRepo.findCatalog();
        }
        if (currentUser != null && currentUser.getEmpresa() != null) {
            return almacenRepo.findByParteIsNullAndEmpresaIdEmpresa(currentUser.getEmpresa().getIdEmpresa());
        }
        return new ArrayList<>();
    }

    /**
     * Crea un nuevo producto en el almacén.
     * 
     * @param producto Datos del producto.
     * @param userId ID del usuario creador.
     * @return El producto guardado.
     */
    @PostMapping("/productos")
    public Almacen createProducto(@RequestBody Almacen producto,
                                  @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        if (currentUser != null && currentUser.getEmpresa() != null) {
            producto.setEmpresa(currentUser.getEmpresa());
        }
        return almacenRepo.save(producto);
    }

    /**
     * Actualiza los detalles de un producto existente.
     * 
     * @param id ID del producto a actualizar.
     * @param detalles Nuevos datos del producto.
     * @param userId ID del usuario que edita.
     * @return El producto actualizado.
     */
    @PutMapping("/productos/{id}")
    public Almacen updateProducto(@PathVariable Long id,
                                  @RequestBody Almacen detalles,
                                  @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        return almacenRepo.findById(id).map(p -> {
            // Verificar permisos: Admin global o misma empresa
            if (currentUser != null && !AuthUtils.isGlobalAdmin(currentUser)
                    && p.getEmpresa() != null
                    && currentUser.getEmpresa() != null
                    && !p.getEmpresa().getIdEmpresa().equals(currentUser.getEmpresa().getIdEmpresa())) {
                throw new RuntimeException("No tiene permisos para editar este producto");
            }
            p.setNombre(detalles.getNombre());
            p.setDescripcion(detalles.getDescripcion());
            p.setCategoria(detalles.getCategoria());
            p.setMarca(detalles.getMarca());
            p.setModelo(detalles.getModelo());
            p.setStockActual(detalles.getStockActual());
            p.setStockMinimo(detalles.getStockMinimo());
            p.setPrecioUnitario(detalles.getPrecioUnitario());
            p.setPeso(detalles.getPeso());
            p.setUnidadMedida(detalles.getUnidadMedida());
            p.setUbicacion(detalles.getUbicacion());
            return almacenRepo.save(p);
        }).orElseThrow(() -> new RuntimeException("Producto no encontrado"));
    }

    /**
     * Elimina un producto del almacén.
     * 
     * @param id ID del producto a borrar.
     * @param userId ID del usuario que borra.
     * @return Mensaje de confirmación.
     */
    @DeleteMapping("/productos/{id}")
    public ResponseEntity<?> deleteProducto(@PathVariable Long id,
                                            @RequestHeader(value = "X-User-Id", required = false) String userId) {
        var currentUser = AuthUtils.getRequestingUser(usuarioRepo, userId).orElse(null);
        var producto = almacenRepo.findById(id);
        if (producto.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        if (currentUser == null || currentUser.getEmpresa() == null) {
            return ResponseEntity.status(403).body("Usuario no valido");
        }

        Almacen p = producto.get();
        if (!AuthUtils.isGlobalAdmin(currentUser)
                && p.getEmpresa() != null
                && !p.getEmpresa().getIdEmpresa().equals(currentUser.getEmpresa().getIdEmpresa())) {
            return ResponseEntity.status(403).body("No tiene permisos para eliminar este producto");
        }

        almacenRepo.delete(p);
        return ResponseEntity.ok("Producto eliminado correctamente");
    }

    /**
     * Registra el uso de un material del almacén en un parte de trabajo.
     * Resta el stock del producto maestro y crea un registro de consumo vinculado al parte.
     * 
     * @param payload Mapa con idAlmacen, idParte y cantidad.
     * @return El registro del consumo creado.
     */
    @Transactional
    @PostMapping("/usar-material")
    public ResponseEntity<?> registrarUsoMaterial(@RequestBody Map<String, Object> payload) {
        Long idAlmacen = Long.valueOf(payload.get("idAlmacen").toString());
        Long idParte = Long.valueOf(payload.get("idParte").toString());
        Integer cantidad = Integer.valueOf(payload.get("cantidad").toString());

        Almacen master = almacenRepo.findById(idAlmacen)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (master.getStockActual() < cantidad) {
            return ResponseEntity.badRequest().body("Stock insuficiente para " + master.getNombre());
        }

        // Descontar del stock principal
        master.setStockActual(master.getStockActual() - cantidad);
        almacenRepo.save(master);

        // Crear registro de uso vinculado al parte de trabajo
        Almacen registroConsumo = new Almacen();
        registroConsumo.setNombre(master.getNombre());
        registroConsumo.setCategoria(master.getCategoria());
        registroConsumo.setPrecioUnitario(master.getPrecioUnitario());
        registroConsumo.setStockActual(cantidad);
        registroConsumo.setUnidadMedida(master.getUnidadMedida());
        registroConsumo.setEmpresa(master.getEmpresa());

        ParteTrabajo parte = new ParteTrabajo();
        parte.setIdParte(idParte);
        registroConsumo.setParte(parte);

        return ResponseEntity.ok(almacenRepo.save(registroConsumo));
    }
}
