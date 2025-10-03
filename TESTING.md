# Guía de Pruebas de la API

Esta guía contiene ejemplos de cómo probar los endpoints de la API del Sistema de Gestión de Proyectos Estudiantiles utilizando `curl`.

**Nota:** Asegúrate de que la aplicación Spring Boot esté corriendo en `http://localhost:9090`.

---
inicio spreen
cd "/home/larry/Documentos/proyecto metodologia/proyecto-metodologia" && mvn spring-boot:run

cerrar spreen
pkill -f "spring-boot:run"


## PROYECTOS

### 1. Registrar un nuevo proyecto

Este endpoint permite crear un nuevo proyecto.

**Comando:**
```bash
curl -X POST http://localhost:9090/api/projects \
-H "Content-Type: application/json" \
-d '{
    "title": "Desarrollo de un Sistema de Gestión de Biblioteca",
    "area": "Ingeniería de Software",
    "description": "Prototipo para la gestión de préstamos y devoluciones de libros.",
    "teacherId": 1,
    "startDate": "2024-09-01",
    "endDate": "2024-12-15",
    "status": "EN_CURSO"
}'
```

### 2. Obtener todos los proyectos

Este endpoint devuelve una lista de todos los proyectos registrados.

**Comando:**
```bash
curl -X GET http://localhost:9090/api/projects
```

### 3. Obtener un proyecto por su ID

Reemplaza `{id}` con el ID del proyecto que deseas consultar.

**Comando:**
```bash
curl -X GET http://localhost:9090/api/projects/1
```

### 4. Actualizar el estado de un proyecto

Reemplaza `{id}` con el ID del proyecto y `{status}` con el nuevo estado (`EN_CURSO`, `FINALIZADO`, `ARCHIVADO`).

**Comando:**
```bash
curl -X PUT http://localhost:9090/api/projects/1/status \
-H "Content-Type: application/json" \
-d '{"status": "FINALIZADO"}'
```

### 5. Obtener proyectos por docente

Reemplaza `{teacherId}` con el ID del docente para ver todos sus proyectos asignados.

**Comando:**
```bash
curl -X GET http://localhost:9090/api/projects/teacher/1
```

### 6. Obtener proyectos por estado

Reemplaza `{status}` con el estado por el que deseas filtrar (`EN_CURSO`, `FINALIZADO`, `ARCHIVADO`).

**Comando:**
```bash
curl -X GET http://localhost:9090/api/projects/status/EN_CURSO
```

### 7. Obtener proyectos por área

Reemplaza `{area}` con el área de investigación por la que deseas filtrar.

**Comando:**
```bash
curl -X GET http://localhost:9090/api/projects/area/Ingenieria%20de%20Software
```
**Nota:** El `%20` se utiliza para representar el espacio en la URL.

---

## USUARIOS

### 8. Crear un nuevo usuario

Este endpoint permite crear usuarios (docentes, estudiantes, administradores).

**Comando para crear un docente:**
```bash
curl -X POST http://localhost:9090/api/users \
-H "Content-Type: application/json" \
-d '{
    "username": "prof_garcia",
    "password": "password123",
    "role": "DOCENTE"
}'
```

**Comando para crear un estudiante:**
```bash
curl -X POST http://localhost:9090/api/users \
-H "Content-Type: application/json" \
-d '{
    "username": "estudiante_juan",
    "password": "password123",
    "role": "ESTUDIANTE"
}'
```

### 9. Obtener todos los usuarios

```bash
curl -X GET http://localhost:9090/api/users
```

### 10. Obtener usuario por ID

```bash
curl -X GET http://localhost:9090/api/users/1
```

### 11. Obtener usuarios por rol

```bash
curl -X GET http://localhost:9090/api/users/role/ESTUDIANTE
```

### 12. Obtener usuario por nombre de usuario

```bash
curl -X GET http://localhost:9090/api/users/username/prof_garcia
```

### 13. Actualizar un usuario

```bash
curl -X PUT http://localhost:9090/api/users/1 \
-H "Content-Type: application/json" \
-d '{
    "username": "prof_garcia_updated",
    "password": "newpassword123",
    "role": "DOCENTE"
}'
```

### 14. Eliminar un usuario

```bash
curl -X DELETE http://localhost:9090/api/users/1
```

---

## ASIGNACIONES DE ESTUDIANTES A PROYECTOS

### 15. Asignar un estudiante a un proyecto

```bash
curl -X POST http://localhost:9090/api/assignments \
-H "Content-Type: application/json" \
-d '{
    "projectId": 1,
    "studentId": 2,
    "role": "INTEGRANTE"
}'
```

### 16. Obtener estudiantes asignados a un proyecto

```bash
curl -X GET http://localhost:9090/api/assignments/project/1
```

### 17. Obtener proyectos asignados a un estudiante

```bash
curl -X GET http://localhost:9090/api/assignments/student/2
```

### 18. Remover estudiante de un proyecto

```bash
curl -X DELETE http://localhost:9090/api/assignments/project/1/student/2
```

---

## ENTREGABLES

### 19. Subir un entregable

```bash
curl -X POST http://localhost:9090/api/deliverables \
-H "Content-Type: application/json" \
-d '{
    "projectId": 1,
    "studentId": 2,
    "title": "Documentación de Análisis",
    "description": "Documento con el análisis de requerimientos del proyecto",
    "fileName": "analisis_requerimientos.pdf",
    "filePath": "/uploads/analisis_requerimientos.pdf"
}'
```

### 20. Obtener todos los entregables

```bash
curl -X GET http://localhost:9090/api/deliverables
```

### 21. Obtener entregable por ID

```bash
curl -X GET http://localhost:9090/api/deliverables/1
```

### 22. Obtener entregables de un proyecto

```bash
curl -X GET http://localhost:9090/api/deliverables/project/1
```

### 23. Obtener entregables de un estudiante

```bash
curl -X GET http://localhost:9090/api/deliverables/student/2
```

### 24. Obtener entregables de un estudiante en un proyecto específico

```bash
curl -X GET http://localhost:9090/api/deliverables/project/1/student/2
```

### 25. Eliminar un entregable

```bash
curl -X DELETE http://localhost:9090/api/deliverables/1
```

---

## FLUJO DE PRUEBA COMPLETO

Para probar todo el sistema de manera ordenada:

1. **Crear usuarios:**
   - Crear un docente (comando 8)
   - Crear varios estudiantes (comando 8)

2. **Crear proyecto:**
   - Usar el comando 1 con el ID del docente creado

3. **Asignar estudiantes:**
   - Usar el comando 15 para asignar estudiantes al proyecto

4. **Subir entregables:**
   - Usar el comando 19 para que los estudiantes suban entregables

5. **Consultar información:**
   - Usar los comandos de consulta para verificar que todo funciona

6. **Actualizar estado:**
   - Usar el comando 4 para cambiar el estado del proyecto
