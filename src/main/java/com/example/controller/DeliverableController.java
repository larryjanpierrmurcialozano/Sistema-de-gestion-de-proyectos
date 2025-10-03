package com.example.controller;

import com.example.dto.DeliverableRequest;
import com.example.model.Deliverable;
import com.example.service.DeliverableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/deliverables")
@CrossOrigin(origins = "*")
public class DeliverableController {

    @Autowired
    private DeliverableService deliverableService;

    @PostMapping("/upload")
    public ResponseEntity<Deliverable> uploadDeliverableWithFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("projectId") Long projectId,
            @RequestParam("studentId") Long studentId,
            @RequestParam("title") String title,
            @RequestParam("description") String description) {

        try {
            // Primero subir el archivo
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Crear directorio si no existe
            java.nio.file.Path uploadPath = java.nio.file.Paths.get("uploads");
            if (!java.nio.file.Files.exists(uploadPath)) {
                java.nio.file.Files.createDirectories(uploadPath);
            }

            // Generar nombre único
            String originalFilename = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String uniqueFilename = java.util.UUID.randomUUID().toString() + fileExtension;

            // Guardar archivo
            java.nio.file.Path filePath = uploadPath.resolve(uniqueFilename);
            java.nio.file.Files.copy(file.getInputStream(), filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // Guardar información en la base de datos
            Deliverable deliverable = deliverableService.saveDeliverable(
                projectId,
                studentId,
                title,
                description,
                originalFilename,
                "uploads/" + uniqueFilename,
                uniqueFilename,
                file.getContentType(),
                file.getSize()
            );

            if (deliverable != null) {
                return ResponseEntity.ok(deliverable);
            }
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping
    public ResponseEntity<Deliverable> uploadDeliverable(@RequestBody DeliverableRequest request) {
        try {
            Deliverable deliverable = deliverableService.saveDeliverable(
                request.getProjectId(),
                request.getStudentId(),
                request.getTitle(),
                request.getDescription(),
                request.getFileName(),
                request.getFilePath()
            );
            if (deliverable != null) {
                return ResponseEntity.ok(deliverable);
            }
            return ResponseEntity.badRequest().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public List<Deliverable> getAllDeliverables() {
        return deliverableService.getAllDeliverables();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Deliverable> getDeliverableById(@PathVariable Long id) {
        return deliverableService.getDeliverableById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/project/{projectId}")
    public List<Deliverable> getDeliverablesByProject(@PathVariable Long projectId) {
        return deliverableService.getDeliverablesByProject(projectId);
    }

    @GetMapping("/student/{studentId}")
    public List<Deliverable> getDeliverablesByStudent(@PathVariable Long studentId) {
        return deliverableService.getDeliverablesByStudent(studentId);
    }

    @GetMapping("/project/{projectId}/student/{studentId}")
    public List<Deliverable> getDeliverablesByProjectAndStudent(@PathVariable Long projectId, @PathVariable Long studentId) {
        return deliverableService.getDeliverablesByProjectAndStudent(projectId, studentId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDeliverable(@PathVariable Long id) {
        if (deliverableService.deleteDeliverable(id)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
