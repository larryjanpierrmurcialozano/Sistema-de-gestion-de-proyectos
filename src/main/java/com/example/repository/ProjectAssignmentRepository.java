package com.example.repository;

import com.example.model.ProjectAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectAssignmentRepository extends JpaRepository<ProjectAssignment, Long> {
    List<ProjectAssignment> findByProjectId(Long projectId);
    List<ProjectAssignment> findByStudentId(Long studentId);
    List<ProjectAssignment> findByProjectIdAndStudentId(Long projectId, Long studentId);
}
