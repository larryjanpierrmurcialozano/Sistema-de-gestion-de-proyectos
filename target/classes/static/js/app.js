// Variables globales
const API_BASE_URL = 'http://localhost:8081/api';
let currentUser = null;
let currentRole = null;
let userPermissions = {};
let selectedRole = null;

// SISTEMA DE AUTENTICACIÓN
function selectRole(role) {
    selectedRole = role;

    // Actualizar botones de rol
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.querySelector(`[data-role="${role}"]`).classList.add('selected');

    // Auto-completar usuarios de prueba
    const testUsers = {
        'DOCENTE': 'prof_garcia',
        'ESTUDIANTE': 'estudiante_juan',
        'ADMINISTRADOR': 'admin' // Si no tienes admin, usa cualquier docente
    };

    document.getElementById('loginUsername').value = testUsers[role] || '';
    document.getElementById('loginPassword').value = 'password123';
}

function performLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!username || !password) {
        showMessage('Por favor complete usuario y contraseña', 'error');
        return;
    }

    if (!selectedRole) {
        showMessage('Por favor seleccione un tipo de usuario', 'error');
        return;
    }

    const loginData = {
        username: username,
        password: password
    };

    fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            currentUser = data.user;
            currentRole = data.user.role;
            userPermissions = data.permissions;

            showMessage(`Bienvenido ${currentUser.username}`, 'success');
            showMainApp();
        } else {
            showMessage(data.message || 'Credenciales incorrectas', 'error');
        }
    })
    .catch(error => {
        showMessage('Error de conexión: ' + error.message, 'error');
    });
}

function showMainApp() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';

    // Mostrar información del usuario
    document.getElementById('userWelcome').textContent =
        `Bienvenido ${currentUser.username} (${currentRole})`;

    // Cargar panel según el rol
    loadRolePanel();

    // Cargar datos iniciales
    loadInitialData();
}

function loadRolePanel() {
    // Ocultar todos los paneles
    document.querySelectorAll('.role-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    // Mostrar panel según el rol
    const panelId = currentRole.toLowerCase() + 'Panel';
    const panel = document.getElementById(panelId);
    if (panel) {
        panel.classList.add('active');
        createNavigation();
    }
}

function createNavigation() {
    const nav = document.getElementById('mainNav');
    let navButtons = '';

    switch (currentRole) {
        case 'DOCENTE':
            navButtons = `
                <div class="nav-menu">
                    <button onclick="showRoleSection('docenteProjects')" class="active">
                        📚 Mis Proyectos
                    </button>
                    <button onclick="showRoleSection('docenteStudents')">
                        👥 Gestionar Estudiantes
                    </button>
                    <button onclick="showRoleSection('docenteDeliverables')">
                        📋 Ver Entregables
                    </button>
                </div>
            `;
            break;

        case 'ESTUDIANTE':
            navButtons = `
                <div class="nav-menu">
                    <button onclick="showRoleSection('estudianteProjects')" class="active">
                        📖 Mis Proyectos
                    </button>
                    <button onclick="showRoleSection('estudianteDeliverables')">
                        📤 Mis Entregables
                    </button>
                </div>
            `;
            break;

        case 'ADMINISTRADOR':
            navButtons = `
                <div class="nav-menu">
                    <button onclick="showRoleSection('adminUsers')" class="active">
                        👥 Gestión de Usuarios
                    </button>
                    <button onclick="showRoleSection('adminProjects')">
                        📊 Todos los Proyectos
                    </button>
                </div>
            `;
            break;
    }

    nav.innerHTML = navButtons;
}

function showRoleSection(sectionId) {
    // Ocultar todas las secciones del rol actual
    const currentPanel = document.querySelector('.role-panel.active');
    currentPanel.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Mostrar la sección seleccionada
    document.getElementById(sectionId).classList.add('active');

    // Actualizar navegación
    document.querySelectorAll('.nav-menu button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Cargar datos de la sección
    loadSectionData(sectionId);
}

function loadInitialData() {
    switch (currentRole) {
        case 'DOCENTE':
            loadDocenteProjects();
            loadStudentsForAssignment();
            break;
        case 'ESTUDIANTE':
            loadEstudianteProjects();
            loadEstudianteProjectsForDeliverables();
            break;
        case 'ADMINISTRADOR':
            loadAdminUsers();
            break;
    }
}

function loadSectionData(sectionId) {
    switch (sectionId) {
        case 'docenteProjects':
            loadDocenteProjects();
            break;
        case 'docenteStudents':
            loadDocenteAssignments();
            loadProjectsForAssignment();
            loadStudentsForAssignment();
            break;
        case 'docenteDeliverables':
            loadDocenteDeliverables();
            loadDocenteProjectsForFilter();
            break;
        case 'estudianteProjects':
            loadEstudianteProjects();
            break;
        case 'estudianteDeliverables':
            loadEstudianteDeliverables();
            loadEstudianteProjectsForDeliverables();
            break;
        case 'adminUsers':
            loadAdminUsers();
            break;
        case 'adminProjects':
            loadAdminProjects();
            break;
    }
}

// FUNCIONES PARA DOCENTES
function createProjectAsDocente() {
    if (!userPermissions.canCreateProjects) {
        showMessage('No tiene permisos para crear proyectos', 'error');
        return;
    }

    const project = {
        title: document.getElementById('docenteProjectTitle').value,
        area: document.getElementById('docenteProjectArea').value,
        description: document.getElementById('docenteProjectDescription').value,
        teacherId: currentUser.id,
        startDate: document.getElementById('docenteProjectStartDate').value,
        endDate: document.getElementById('docenteProjectEndDate').value,
        status: 'EN_CURSO'
    };

    if (!project.title || !project.area || !project.description) {
        showMessage('Por favor complete todos los campos obligatorios', 'error');
        return;
    }

    fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(project)
    })
    .then(response => response.json())
    .then(data => {
        showMessage('Proyecto creado exitosamente', 'success');
        clearDocenteProjectForm();
        loadDocenteProjects();
    })
    .catch(error => {
        showMessage('Error al crear el proyecto: ' + error.message, 'error');
    });
}

function clearDocenteProjectForm() {
    document.getElementById('docenteProjectTitle').value = '';
    document.getElementById('docenteProjectArea').value = '';
    document.getElementById('docenteProjectDescription').value = '';
    document.getElementById('docenteProjectStartDate').value = '';
    document.getElementById('docenteProjectEndDate').value = '';
}

function loadDocenteProjects() {
    fetch(`${API_BASE_URL}/projects/teacher/${currentUser.id}`)
    .then(response => response.json())
    .then(projects => {
        displayDocenteProjects(projects);
    })
    .catch(error => {
        showMessage('Error al cargar proyectos: ' + error.message, 'error');
    });
}

function displayDocenteProjects(projects) {
    const container = document.getElementById('docenteProjectsList');
    container.innerHTML = '';

    if (projects.length === 0) {
        container.innerHTML = '<p>No tienes proyectos registrados aún.</p>';
        return;
    }

    projects.forEach(project => {
        const statusClass = `status-${project.status.toLowerCase().replace('_', '-')}`;
        const projectDiv = document.createElement('div');
        projectDiv.className = 'item';

        projectDiv.innerHTML = `
            <h4>${project.title}</h4>
            <p><strong>Área:</strong> ${project.area}</p>
            <p><strong>Descripción:</strong> ${project.description}</p>
            <p><strong>Fecha Inicio:</strong> ${project.startDate || 'No especificada'}</p>
            <p><strong>Fecha Fin:</strong> ${project.endDate || 'No especificada'}</p>
            <p><strong>Estado:</strong> <span class="status-badge ${statusClass}">${project.status}</span></p>
            <div class="item-actions">
                <button onclick="changeProjectStatus(${project.id}, '${project.status}')" class="btn-edit">
                    Cambiar Estado
                </button>
                <button onclick="viewProjectDetails(${project.id})" class="btn-view">
                    Ver Detalles
                </button>
            </div>
        `;

        container.appendChild(projectDiv);
    });
}

function changeProjectStatus(projectId, currentStatus) {
    const statusOptions = ['EN_CURSO', 'FINALIZADO', 'ARCHIVADO'];
    const statusNames = {
        'EN_CURSO': 'En Curso',
        'FINALIZADO': 'Finalizado',
        'ARCHIVADO': 'Archivado'
    };

    let optionsHtml = '';
    statusOptions.forEach(status => {
        const selected = status === currentStatus ? 'selected' : '';
        optionsHtml += `<option value="${status}" ${selected}>${statusNames[status]}</option>`;
    });

    const newStatus = prompt(`Selecciona el nuevo estado:\n\n1 = En Curso\n2 = Finalizado\n3 = Archivado\n\nIngresa el número:`);

    const statusMap = {
        '1': 'EN_CURSO',
        '2': 'FINALIZADO',
        '3': 'ARCHIVADO'
    };

    const selectedStatus = statusMap[newStatus];

    if (!selectedStatus) {
        showMessage('Opción inválida', 'error');
        return;
    }

    fetch(`${API_BASE_URL}/projects/${projectId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: selectedStatus })
    })
    .then(response => response.json())
    .then(data => {
        showMessage('Estado actualizado exitosamente', 'success');
        loadDocenteProjects();
    })
    .catch(error => {
        showMessage('Error al actualizar estado: ' + error.message, 'error');
    });
}

// FUNCIONES PARA ESTUDIANTES
function loadEstudianteProjects() {
    fetch(`${API_BASE_URL}/assignments/student/${currentUser.id}`)
    .then(response => response.json())
    .then(assignments => {
        displayEstudianteProjects(assignments);
    })
    .catch(error => {
        showMessage('Error al cargar proyectos: ' + error.message, 'error');
    });
}

function displayEstudianteProjects(assignments) {
    const container = document.getElementById('estudianteProjectsList');
    container.innerHTML = '';

    if (assignments.length === 0) {
        container.innerHTML = '<p>No estás asignado a ningún proyecto aún.</p>';
        return;
    }

    assignments.forEach(assignment => {
        const project = assignment.project;
        const statusClass = `status-${project.status.toLowerCase().replace('_', '-')}`;
        const projectDiv = document.createElement('div');
        projectDiv.className = 'item';

        projectDiv.innerHTML = `
            <h4>${project.title}</h4>
            <p><strong>Área:</strong> ${project.area}</p>
            <p><strong>Descripción:</strong> ${project.description}</p>
            <p><strong>Tu Rol:</strong> ${assignment.role}</p>
            <p><strong>Estado:</strong> <span class="status-badge ${statusClass}">${project.status}</span></p>
            <p><strong>Fecha Inicio:</strong> ${project.startDate || 'No especificada'}</p>
            <p><strong>Fecha Fin:</strong> ${project.endDate || 'No especificada'}</p>
        `;

        container.appendChild(projectDiv);
    });
}

function loadEstudianteProjectsForDeliverables() {
    fetch(`${API_BASE_URL}/assignments/student/${currentUser.id}`)
    .then(response => response.json())
    .then(assignments => {
        const select = document.getElementById('estudianteDeliverableProject');
        select.innerHTML = '<option value="">Seleccionar proyecto</option>';

        assignments.forEach(assignment => {
            const option = document.createElement('option');
            option.value = assignment.project.id;
            option.textContent = assignment.project.title;
            select.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error al cargar proyectos para entregables:', error);
    });
}

function uploadDeliverableAsEstudiante() {
    if (!userPermissions.canUploadDeliverables) {
        showMessage('No tiene permisos para subir entregables', 'error');
        return;
    }

    const deliverable = {
        projectId: parseInt(document.getElementById('estudianteDeliverableProject').value),
        studentId: currentUser.id,
        title: document.getElementById('estudianteDeliverableTitle').value,
        description: document.getElementById('estudianteDeliverableDescription').value,
        fileName: document.getElementById('estudianteDeliverableFileName').value,
        filePath: document.getElementById('estudianteDeliverableFilePath').value
    };

    if (!deliverable.projectId || !deliverable.title || !deliverable.fileName) {
        showMessage('Por favor complete todos los campos obligatorios', 'error');
        return;
    }

    fetch(`${API_BASE_URL}/deliverables`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(deliverable)
    })
    .then(response => response.json())
    .then(data => {
        showMessage('Entregable subido exitosamente', 'success');
        clearEstudianteDeliverableForm();
        loadEstudianteDeliverables();
    })
    .catch(error => {
        showMessage('Error al subir entregable: ' + error.message, 'error');
    });
}

function clearEstudianteDeliverableForm() {
    document.getElementById('estudianteDeliverableProject').value = '';
    document.getElementById('estudianteDeliverableTitle').value = '';
    document.getElementById('estudianteDeliverableDescription').value = '';
    document.getElementById('estudianteDeliverableFileName').value = '';
    document.getElementById('estudianteDeliverableFilePath').value = '';

    // Limpiar también el campo de archivo
    const fileInput = document.getElementById('estudianteDeliverableFile');
    if (fileInput) {
        fileInput.value = '';
    }
}

// Nueva función para subir entregables con archivo real
function uploadDeliverableWithFile() {
    // Log inicial para confirmar que la función se ejecuta
    console.log('🚀 INICIO: uploadDeliverableWithFile() ejecutándose...');
    alert('Función uploadDeliverableWithFile ejecutándose - verifica la consola');

    // Verificar usuario actual
    console.log('👤 Usuario actual:', currentUser);

    if (!currentUser) {
        console.error('❌ Error: No hay usuario logueado');
        showMessage('Debe iniciar sesión primero', 'error');
        return;
    }

    if (currentUser.role !== 'ESTUDIANTE') {
        console.error('❌ Error: Usuario no es estudiante. Rol actual:', currentUser.role);
        showMessage('Solo los estudiantes pueden subir entregables', 'error');
        return;
    }

    console.log('✅ Usuario válido - es estudiante');

    // Obtener valores del formulario
    const projectId = document.getElementById('estudianteDeliverableProject').value;
    const title = document.getElementById('estudianteDeliverableTitle').value;
    const description = document.getElementById('estudianteDeliverableDescription').value;
    const fileInput = document.getElementById('estudianteDeliverableFile');

    console.log('📝 Datos del formulario:');
    console.log('- Proyecto ID:', projectId);
    console.log('- Título:', title);
    console.log('- Descripción:', description);
    console.log('- Archivo seleccionado:', fileInput.files[0] ? 'SÍ' : 'NO');

    // Validaciones
    if (!projectId) {
        console.error('❌ Error: No se seleccionó proyecto');
        showMessage('Por favor seleccione un proyecto', 'error');
        return;
    }

    if (!title) {
        console.error('❌ Error: No se ingresó título');
        showMessage('Por favor ingrese el título del entregable', 'error');
        return;
    }

    if (!fileInput.files[0]) {
        console.error('❌ Error: No se seleccionó archivo');
        showMessage('Por favor seleccione un archivo', 'error');
        return;
    }

    const file = fileInput.files[0];
    console.log('📁 Archivo seleccionado:');
    console.log('- Nombre:', file.name);
    console.log('- Tamaño:', file.size, 'bytes');
    console.log('- Tipo:', file.type);

    // Verificar tamaño del archivo (máx 10MB)
    if (file.size > 10 * 1024 * 1024) {
        console.error('❌ Error: Archivo muy grande');
        showMessage('El archivo es demasiado grande. Máximo 10MB permitido.', 'error');
        return;
    }

    console.log('✅ Todas las validaciones pasaron');

    // Crear FormData para enviar el archivo
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', projectId);
    formData.append('studentId', currentUser.id);
    formData.append('title', title);
    formData.append('description', description);

    console.log('📦 FormData creado con:');
    console.log('- file:', file.name);
    console.log('- projectId:', projectId);
    console.log('- studentId:', currentUser.id);
    console.log('- title:', title);
    console.log('- description:', description);

    // URL del endpoint
    const uploadUrl = `${API_BASE_URL}/deliverables/upload`;
    console.log('🌐 URL de subida:', uploadUrl);

    // Mostrar indicador de carga
    showMessage('Subiendo archivo... Por favor espere', 'info');
    console.log('⏳ Iniciando petición HTTP...');

    // Realizar la petición
    fetch(uploadUrl, {
        method: 'POST',
        body: formData
    })
    .then(response => {
        console.log('📨 Respuesta recibida del servidor:');
        console.log('- Status:', response.status);
        console.log('- Status Text:', response.statusText);
        console.log('- OK:', response.ok);

        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status} ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('🎉 Entregable subido exitosamente:', data);
        showMessage('¡Entregable subido exitosamente!', 'success');
        clearEstudianteDeliverableForm();
        loadEstudianteDeliverables();
    })
    .catch(error => {
        console.error('💥 Error completo:', error);
        console.error('💥 Stack trace:', error.stack);
        showMessage('Error al subir entregable: ' + error.message, 'error');
    });

    console.log('🏁 FIN: Función uploadDeliverableWithFile completada');
}

function loadEstudianteDeliverables() {
    fetch(`${API_BASE_URL}/deliverables/student/${currentUser.id}`)
    .then(response => response.json())
    .then(deliverables => {
        displayEstudianteDeliverables(deliverables);
    })
    .catch(error => {
        showMessage('Error al cargar entregables: ' + error.message, 'error');
    });
}

function displayEstudianteDeliverables(deliverables) {
    const container = document.getElementById('estudianteDeliverablesList');
    container.innerHTML = '';

    if (deliverables.length === 0) {
        container.innerHTML = '<p>No has subido entregables aún.</p>';
        return;
    }

    deliverables.forEach(deliverable => {
        const uploadDate = new Date(deliverable.uploadDate).toLocaleString();
        const deliverableDiv = document.createElement('div');
        deliverableDiv.className = 'item';

        deliverableDiv.innerHTML = `
            <h4>${deliverable.title}</h4>
            <p><strong>Proyecto:</strong> ${deliverable.project.title}</p>
            <p><strong>Descripción:</strong> ${deliverable.description}</p>
            <p><strong>Archivo:</strong> ${deliverable.fileName}</p>
            <p><strong>Fecha de Subida:</strong> ${uploadDate}</p>
        `;

        container.appendChild(deliverableDiv);
    });
}

// FUNCIONES PARA ADMINISTRADORES
function loadAdminUsers() {
    fetch(`${API_BASE_URL}/users`)
    .then(response => response.json())
    .then(users => {
        displayAdminUsers(users);
    })
    .catch(error => {
        showMessage('Error al cargar usuarios: ' + error.message, 'error');
    });
}

function displayAdminUsers(users) {
    const container = document.getElementById('adminUsersList');
    container.innerHTML = '';

    if (users.length === 0) {
        container.innerHTML = '<p>No hay usuarios en el sistema.</p>';
        return;
    }

    users.forEach(user => {
        const userDiv = document.createElement('div');
        userDiv.className = 'item';

        userDiv.innerHTML = `
            <h4>${user.username}</h4>
            <p><strong>ID:</strong> ${user.id}</p>
            <p><strong>Rol:</strong> ${user.role}</p>
            <div class="item-actions">
                <button onclick="deleteUser(${user.id})" class="btn-delete">
                    Eliminar Usuario
                </button>
            </div>
        `;

        container.appendChild(userDiv);
    });
}

function createUserAsAdmin() {
    if (!userPermissions.canManageUsers) {
        showMessage('No tiene permisos para gestionar usuarios', 'error');
        return;
    }

    const user = {
        username: document.getElementById('adminUserUsername').value,
        password: document.getElementById('adminUserPassword').value,
        role: document.getElementById('adminUserRole').value
    };

    if (!user.username || !user.password) {
        showMessage('Por favor complete todos los campos', 'error');
        return;
    }

    fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(user)
    })
    .then(response => response.json())
    .then(data => {
        showMessage('Usuario creado exitosamente', 'success');
        clearAdminUserForm();
        loadAdminUsers();
    })
    .catch(error => {
        showMessage('Error al crear usuario: ' + error.message, 'error');
    });
}

function clearAdminUserForm() {
    document.getElementById('adminUserUsername').value = '';
    document.getElementById('adminUserPassword').value = '';
    document.getElementById('adminUserRole').value = 'ESTUDIANTE';
}

// FUNCIONES GENERALES
function showMessage(message, type = 'info') {
    const messagesContainer = document.getElementById('messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;

    messagesContainer.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function logout() {
    currentUser = null;
    currentRole = null;
    userPermissions = {};
    selectedRole = null;

    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'block';

    // Limpiar formularios
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    showMessage('Sesión cerrada exitosamente', 'info');
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    showMessage('Sistema cargado. Por favor inicie sesión.', 'info');

    // Agregar event listeners para Enter en los campos de login
    document.getElementById('loginUsername').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performLogin();
    });

    document.getElementById('loginPassword').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performLogin();
    });
});

// Funciones auxiliares que faltan
function loadStudentsForAssignment() {
    fetch(`${API_BASE_URL}/users/role/ESTUDIANTE`)
    .then(response => response.json())
    .then(students => {
        const select = document.getElementById('docenteAssignStudent');
        select.innerHTML = '<option value="">Seleccionar estudiante</option>';

        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = student.username;
            select.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error al cargar estudiantes:', error);
    });
}

function loadProjectsForAssignment() {
    fetch(`${API_BASE_URL}/projects/teacher/${currentUser.id}`)
    .then(response => response.json())
    .then(projects => {
        const select = document.getElementById('docenteAssignProject');
        select.innerHTML = '<option value="">Seleccionar proyecto</option>';

        projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.title;
            select.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error al cargar proyectos:', error);
    });
}

function assignStudentAsDocente() {
    if (!userPermissions.canAssignStudents) {
        showMessage('No tiene permisos para asignar estudiantes', 'error');
        return;
    }

    const assignment = {
        projectId: parseInt(document.getElementById('docenteAssignProject').value),
        studentId: parseInt(document.getElementById('docenteAssignStudent').value),
        role: document.getElementById('docenteAssignRole').value
    };

    if (!assignment.projectId || !assignment.studentId) {
        showMessage('Por favor seleccione proyecto y estudiante', 'error');
        return;
    }

    fetch(`${API_BASE_URL}/assignments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(assignment)
    })
    .then(response => response.json())
    .then(data => {
        showMessage('Estudiante asignado exitosamente', 'success');
        document.getElementById('docenteAssignProject').value = '';
        document.getElementById('docenteAssignStudent').value = '';
        loadDocenteAssignments();
    })
    .catch(error => {
        showMessage('Error al asignar estudiante: ' + error.message, 'error');
    });
}

function loadDocenteAssignments() {
    // Esta función cargaría las asignaciones del docente
    const container = document.getElementById('docenteAssignmentsList');
    container.innerHTML = '<p>Cargando asignaciones...</p>';
}

function loadDocenteDeliverables() {
    fetch(`${API_BASE_URL}/deliverables`)
    .then(response => response.json())
    .then(deliverables => {
        // Filtrar solo entregables de proyectos del docente actual
        const container = document.getElementById('docenteDeliverablesList');
        container.innerHTML = '';

        if (deliverables.length === 0) {
            container.innerHTML = '<p>No hay entregables aún.</p>';
            return;
        }

        deliverables.forEach(deliverable => {
            const uploadDate = new Date(deliverable.uploadDate).toLocaleString();
            const deliverableDiv = document.createElement('div');
            deliverableDiv.className = 'item';

            deliverableDiv.innerHTML = `
                <h4>${deliverable.title}</h4>
                <p><strong>Proyecto:</strong> ${deliverable.project.title}</p>
                <p><strong>Estudiante:</strong> ${deliverable.student.username}</p>
                <p><strong>Descripción:</strong> ${deliverable.description}</p>
                <p><strong>Archivo:</strong> ${deliverable.fileName}</p>
                <p><strong>Fecha:</strong> ${uploadDate}</p>
            `;

            container.appendChild(deliverableDiv);
        });
    })
    .catch(error => {
        showMessage('Error al cargar entregables: ' + error.message, 'error');
    });
}

function loadDocenteProjectsForFilter() {
    fetch(`${API_BASE_URL}/projects/teacher/${currentUser.id}`)
    .then(response => response.json())
    .then(projects => {
        const select = document.getElementById('docenteDeliverableProjectFilter');
        select.innerHTML = '<option value="">Todos los proyectos</option>';

        projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.title;
            select.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error al cargar proyectos para filtro:', error);
    });
}

function loadAdminProjects() {
    fetch(`${API_BASE_URL}/projects`)
    .then(response => response.json())
    .then(projects => {
        displayAdminProjects(projects);
    })
    .catch(error => {
        showMessage('Error al cargar proyectos: ' + error.message, 'error');
    });
}

function displayAdminProjects(projects) {
    const container = document.getElementById('adminProjectsList');
    container.innerHTML = '';

    if (projects.length === 0) {
        container.innerHTML = '<p>No hay proyectos en el sistema.</p>';
        return;
    }

    projects.forEach(project => {
        const statusClass = `status-${project.status.toLowerCase().replace('_', '-')}`;
        const projectDiv = document.createElement('div');
        projectDiv.className = 'item';

        projectDiv.innerHTML = `
            <h4>${project.title}</h4>
            <p><strong>ID:</strong> ${project.id}</p>
            <p><strong>Área:</strong> ${project.area}</p>
            <p><strong>Docente ID:</strong> ${project.teacherId}</p>
            <p><strong>Estado:</strong> <span class="status-badge ${statusClass}">${project.status}</span></p>
            <p><strong>Fechas:</strong> ${project.startDate || 'N/A'} - ${project.endDate || 'N/A'}</p>
        `;

        container.appendChild(projectDiv);
    });
}

function deleteUser(userId) {
    if (!userPermissions.canManageUsers) {
        showMessage('No tiene permisos para eliminar usuarios', 'error');
        return;
    }

    if (!confirm('¿Está seguro de que desea eliminar este usuario?')) {
        return;
    }

    fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (response.ok) {
            showMessage('Usuario eliminado exitosamente', 'success');
            loadAdminUsers();
        } else {
            showMessage('Error al eliminar usuario', 'error');
        }
    })
    .catch(error => {
        showMessage('Error al eliminar usuario: ' + error.message, 'error');
    });
}

function viewProjectDetails(projectId) {
    showMessage(`Viendo detalles del proyecto ${projectId}`, 'info');
}
