package com.example.repository;

import com.example.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByTeacherId(Long teacherId);
    List<Project> findByStatus(String status);
    List<Project> findByArea(String area);
}

