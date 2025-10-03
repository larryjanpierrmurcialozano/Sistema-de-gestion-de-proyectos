package com.example.repository;

import com.example.model.Deliverable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DeliverableRepository extends JpaRepository<Deliverable, Long> {
    List<Deliverable> findByProjectId(Long projectId);
    List<Deliverable> findByStudentId(Long studentId);
    List<Deliverable> findByProjectIdAndStudentId(Long projectId, Long studentId);
}
