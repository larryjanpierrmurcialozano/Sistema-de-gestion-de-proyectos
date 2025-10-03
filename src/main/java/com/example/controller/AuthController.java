package com.example.controller;

import com.example.dto.LoginRequest;
import com.example.model.User;
import com.example.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOpt = userService.getUserByUsername(loginRequest.getUsername());

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // En un sistema real, verificarías la contraseña encriptada
            if (user.getPassword().equals(loginRequest.getPassword())) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("user", user);
                response.put("permissions", getPermissionsByRole(user.getRole()));
                return ResponseEntity.ok(response);
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", "Credenciales inválidas");
        return ResponseEntity.badRequest().body(response);
    }

    private Map<String, Boolean> getPermissionsByRole(String role) {
        Map<String, Boolean> permissions = new HashMap<>();

        switch (role) {
            case "DOCENTE":
                permissions.put("canCreateProjects", true);
                permissions.put("canEditProjects", true);
                permissions.put("canDeleteProjects", true);
                permissions.put("canAssignStudents", true);
                permissions.put("canViewAllProjects", true);
                permissions.put("canManageUsers", false);
                permissions.put("canViewDeliverables", true);
                permissions.put("canUploadDeliverables", false);
                break;

            case "ESTUDIANTE":
                permissions.put("canCreateProjects", false);
                permissions.put("canEditProjects", false);
                permissions.put("canDeleteProjects", false);
                permissions.put("canAssignStudents", false);
                permissions.put("canViewAllProjects", false);
                permissions.put("canManageUsers", false);
                permissions.put("canViewDeliverables", true);
                permissions.put("canUploadDeliverables", true);
                break;

            case "ADMINISTRADOR":
                permissions.put("canCreateProjects", true);
                permissions.put("canEditProjects", true);
                permissions.put("canDeleteProjects", true);
                permissions.put("canAssignStudents", true);
                permissions.put("canViewAllProjects", true);
                permissions.put("canManageUsers", true);
                permissions.put("canViewDeliverables", true);
                permissions.put("canUploadDeliverables", false);
                break;

            default:
                // Sin permisos por defecto
                permissions.put("canCreateProjects", false);
                permissions.put("canEditProjects", false);
                permissions.put("canDeleteProjects", false);
                permissions.put("canAssignStudents", false);
                permissions.put("canViewAllProjects", false);
                permissions.put("canManageUsers", false);
                permissions.put("canViewDeliverables", false);
                permissions.put("canUploadDeliverables", false);
        }

        return permissions;
    }
}
