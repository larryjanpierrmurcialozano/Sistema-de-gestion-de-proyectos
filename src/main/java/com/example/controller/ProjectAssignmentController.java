package com.example.controller;

import com.example.dto.AssignmentRequest;
import com.example.model.ProjectAssignment;
import com.example.service.ProjectAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class ProjectAssignmentController {

    @Autowired
    private ProjectAssignmentService assignmentService;

    @PostMapping
    public ResponseEntity<ProjectAssignment> assignStudentToProject(@RequestBody AssignmentRequest request) {
        try {
            ProjectAssignment assignment = assignmentService.assignStudentToProject(
                request.getProjectId(),
                request.getStudentId(),
                request.getRole()
            );
            if (assignment != null) {
                return ResponseEntity.ok(assignment);
            }
            return ResponseEntity.badRequest().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/project/{projectId}")
    public List<ProjectAssignment> getStudentsByProject(@PathVariable Long projectId) {
        return assignmentService.getAssignmentsByProject(projectId);
    }

    @GetMapping("/student/{studentId}")
    public List<ProjectAssignment> getProjectsByStudent(@PathVariable Long studentId) {
        return assignmentService.getAssignmentsByStudent(studentId);
    }

    @DeleteMapping("/project/{projectId}/student/{studentId}")
    public ResponseEntity<Void> removeStudentFromProject(@PathVariable Long projectId, @PathVariable Long studentId) {
        if (assignmentService.removeStudentFromProject(projectId, studentId)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
