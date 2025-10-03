package com.example.service;

import com.example.model.Project;
import com.example.model.ProjectAssignment;
import com.example.model.User;
import com.example.repository.ProjectAssignmentRepository;
import com.example.repository.ProjectRepository;
import com.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProjectAssignmentService {

    @Autowired
    private ProjectAssignmentRepository assignmentRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    public ProjectAssignment assignStudentToProject(Long projectId, Long studentId, String role) {
        Optional<Project> projectOpt = projectRepository.findById(projectId);
        Optional<User> studentOpt = userRepository.findById(studentId);

        if (projectOpt.isPresent() && studentOpt.isPresent()) {
            Project project = projectOpt.get();
            User student = studentOpt.get();

            // Verificar que el usuario sea estudiante
            if (!"ESTUDIANTE".equals(student.getRole())) {
                throw new IllegalArgumentException("El usuario debe tener rol de ESTUDIANTE");
            }

            // Verificar si ya existe la asignación
            List<ProjectAssignment> existing = assignmentRepository.findByProjectIdAndStudentId(projectId, studentId);
            if (!existing.isEmpty()) {
                throw new IllegalArgumentException("El estudiante ya está asignado a este proyecto");
            }

            ProjectAssignment assignment = new ProjectAssignment(project, student, role);
            return assignmentRepository.save(assignment);
        }
        return null;
    }

    public List<ProjectAssignment> getAssignmentsByProject(Long projectId) {
        return assignmentRepository.findByProjectId(projectId);
    }

    public List<ProjectAssignment> getAssignmentsByStudent(Long studentId) {
        return assignmentRepository.findByStudentId(studentId);
    }

    public boolean removeStudentFromProject(Long projectId, Long studentId) {
        List<ProjectAssignment> assignments = assignmentRepository.findByProjectIdAndStudentId(projectId, studentId);
        if (!assignments.isEmpty()) {
            assignmentRepository.deleteAll(assignments);
            return true;
        }
        return false;
    }
}
