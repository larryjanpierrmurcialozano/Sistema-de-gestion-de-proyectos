package com.example.service;

import com.example.model.Deliverable;
import com.example.model.Project;
import com.example.model.User;
import com.example.repository.DeliverableRepository;
import com.example.repository.ProjectRepository;
import com.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DeliverableService {

    @Autowired
    private DeliverableRepository deliverableRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    public Deliverable saveDeliverable(Long projectId, Long studentId, String title, String description, String fileName, String filePath, String uniqueFileName, String fileType, Long fileSize) {
        Optional<Project> projectOpt = projectRepository.findById(projectId);
        Optional<User> studentOpt = userRepository.findById(studentId);

        if (projectOpt.isPresent() && studentOpt.isPresent()) {
            Project project = projectOpt.get();
            User student = studentOpt.get();

            // Verificar que el usuario sea estudiante
            if (!"ESTUDIANTE".equals(student.getRole())) {
                throw new IllegalArgumentException("Solo los estudiantes pueden subir entregables");
            }

            Deliverable deliverable = new Deliverable(project, student, title, description, fileName, filePath, uniqueFileName, fileType, fileSize);
            return deliverableRepository.save(deliverable);
        }
        return null;
    }

    // Método simplificado para compatibilidad
    public Deliverable saveDeliverable(Long projectId, Long studentId, String title, String description, String fileName, String filePath) {
        return saveDeliverable(projectId, studentId, title, description, fileName, filePath, null, null, null);
    }

    public Optional<Deliverable> getDeliverableById(Long id) {
        return deliverableRepository.findById(id);
    }

    public List<Deliverable> getAllDeliverables() {
        return deliverableRepository.findAll();
    }

    public List<Deliverable> getDeliverablesByProject(Long projectId) {
        return deliverableRepository.findByProjectId(projectId);
    }

    public List<Deliverable> getDeliverablesByStudent(Long studentId) {
        return deliverableRepository.findByStudentId(studentId);
    }

    public List<Deliverable> getDeliverablesByProjectAndStudent(Long projectId, Long studentId) {
        return deliverableRepository.findByProjectIdAndStudentId(projectId, studentId);
    }

    public boolean deleteDeliverable(Long id) {
        if (deliverableRepository.existsById(id)) {
            deliverableRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
