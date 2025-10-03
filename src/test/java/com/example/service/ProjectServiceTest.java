package com.example.service;

import com.example.model.Project;
import com.example.repository.ProjectRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private ProjectService projectService;

    private Project testProject;

    @BeforeEach
    void setUp() {
        testProject = new Project();
        testProject.setId(1L);
        testProject.setTitle("Proyecto de Prueba");
        testProject.setArea("Ingeniería de Software");
        testProject.setDescription("Descripción de prueba");
        testProject.setTeacherId(1L);
        testProject.setStartDate(LocalDate.of(2024, 1, 1));
        testProject.setEndDate(LocalDate.of(2024, 12, 31));
        testProject.setStatus("EN_CURSO");
    }

    @Test
    void testSaveProject() {
        // Arrange
        when(projectRepository.save(any(Project.class))).thenReturn(testProject);

        // Act
        Project savedProject = projectService.saveProject(testProject);

        // Assert
        assertNotNull(savedProject);
        assertEquals("Proyecto de Prueba", savedProject.getTitle());
        assertEquals("Ingeniería de Software", savedProject.getArea());
        assertEquals("EN_CURSO", savedProject.getStatus());
        assertEquals(Long.valueOf(1L), savedProject.getTeacherId());
        verify(projectRepository, times(1)).save(testProject);
    }

    @Test
    void testGetProjectById() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));

        // Act
        Optional<Project> foundProject = projectService.getProjectById(1L);

        // Assert
        assertTrue(foundProject.isPresent());
        assertEquals("Proyecto de Prueba", foundProject.get().getTitle());
        assertEquals(Long.valueOf(1L), foundProject.get().getTeacherId());
        verify(projectRepository, times(1)).findById(1L);
    }

    @Test
    void testGetProjectByIdNotFound() {
        // Arrange
        when(projectRepository.findById(999L)).thenReturn(Optional.empty());

        // Act
        Optional<Project> foundProject = projectService.getProjectById(999L);

        // Assert
        assertFalse(foundProject.isPresent());
        verify(projectRepository, times(1)).findById(999L);
    }

    @Test
    void testGetAllProjects() {
        // Arrange
        Project project2 = new Project();
        project2.setId(2L);
        project2.setTitle("Segundo Proyecto");
        project2.setArea("Base de Datos");
        project2.setStatus("FINALIZADO");
        project2.setTeacherId(1L);

        List<Project> projects = Arrays.asList(testProject, project2);
        when(projectRepository.findAll()).thenReturn(projects);

        // Act
        List<Project> allProjects = projectService.getAllProjects();

        // Assert
        assertNotNull(allProjects);
        assertEquals(2, allProjects.size());
        assertEquals("Proyecto de Prueba", allProjects.get(0).getTitle());
        assertEquals("Segundo Proyecto", allProjects.get(1).getTitle());
        verify(projectRepository, times(1)).findAll();
    }

    @Test
    void testGetProjectsByTeacher() {
        // Arrange
        List<Project> teacherProjects = Arrays.asList(testProject);
        when(projectRepository.findByTeacherId(1L)).thenReturn(teacherProjects);

        // Act
        List<Project> projects = projectService.getProjectsByTeacher(1L);

        // Assert
        assertNotNull(projects);
        assertEquals(1, projects.size());
        assertEquals("Proyecto de Prueba", projects.get(0).getTitle());
        verify(projectRepository, times(1)).findByTeacherId(1L);
    }

    @Test
    void testGetProjectsByStatus() {
        // Arrange
        List<Project> statusProjects = Arrays.asList(testProject);
        when(projectRepository.findByStatus("EN_CURSO")).thenReturn(statusProjects);

        // Act
        List<Project> projects = projectService.getProjectsByStatus("EN_CURSO");

        // Assert
        assertNotNull(projects);
        assertEquals(1, projects.size());
        assertEquals("EN_CURSO", projects.get(0).getStatus());
        verify(projectRepository, times(1)).findByStatus("EN_CURSO");
    }

    @Test
    void testGetProjectsByArea() {
        // Arrange
        List<Project> areaProjects = Arrays.asList(testProject);
        when(projectRepository.findByArea("Ingeniería de Software")).thenReturn(areaProjects);

        // Act
        List<Project> projects = projectService.getProjectsByArea("Ingeniería de Software");

        // Assert
        assertNotNull(projects);
        assertEquals(1, projects.size());
        assertEquals("Ingeniería de Software", projects.get(0).getArea());
        verify(projectRepository, times(1)).findByArea("Ingeniería de Software");
    }

    @Test
    void testUpdateProjectStatus() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(projectRepository.save(any(Project.class))).thenReturn(testProject);

        // Act
        Project updatedProject = projectService.updateProjectStatus(1L, "FINALIZADO");

        // Assert
        assertNotNull(updatedProject);
        assertEquals("FINALIZADO", updatedProject.getStatus());
        verify(projectRepository, times(1)).findById(1L);
        verify(projectRepository, times(1)).save(testProject);
    }

    @Test
    void testUpdateProjectStatusNotFound() {
        // Arrange
        when(projectRepository.findById(999L)).thenReturn(Optional.empty());

        // Act
        Project updatedProject = projectService.updateProjectStatus(999L, "FINALIZADO");

        // Assert
        assertNull(updatedProject);
        verify(projectRepository, times(1)).findById(999L);
        verify(projectRepository, never()).save(any(Project.class));
    }
}
