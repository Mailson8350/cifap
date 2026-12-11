// API Base URL
const API_BASE = '/api';

// Estado da aplicação
let currentUser = null;
let currentSection = 'home';

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Verificar se há usuário logado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    // Carregar dados iniciais
    loadPublicData();
    
    // Configurar navegação
    setupNavigation();
}

function setupEventListeners() {
    // Hamburger menu
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    // Formulário de contato
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', handleContactSubmit);
    
    // Formulário de login
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', handleLoginSubmit);
}

function setupNavigation() {
    // Navegação por hash
    window.addEventListener('hashchange', handleHashChange);
    
    // Navegação inicial
    const hash = window.location.hash.substring(1) || 'home';
    showSection(hash);
}

function handleHashChange() {
    const hash = window.location.hash.substring(1) || 'home';
    showSection(hash);
}

function showSection(sectionName) {
    // Esconder todas as seções
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Mostrar seção selecionada
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.style.display = 'block';
        currentSection = sectionName;
        
        // Atualizar URL
        window.location.hash = sectionName;
        
        // Carregar dados específicos da seção
        loadSectionData(sectionName);
    }
    
    // Fechar menu mobile
    const navMenu = document.getElementById('nav-menu');
    navMenu.classList.remove('active');
}

function loadSectionData(sectionName) {
    switch(sectionName) {
        case 'courses':
            loadCourses();
            break;
        case 'news':
            loadNews();
            break;
        case 'events':
            loadEvents();
            break;
        case 'admin':
            if (currentUser) {
                showAdminDashboard();
                loadAdminData();
            }
            break;
    }
}

function loadPublicData() {
    loadCourses();
    loadNews();
    loadEvents();
}

// Funções de carregamento de dados
async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE}/cursos/ativos`);
        const courses = await response.json();
        displayCourses(courses);
    } catch (error) {
        console.error('Erro ao carregar cursos:', error);
    }
}

async function loadNews() {
    try {
        const response = await fetch(`${API_BASE}/noticias/publicadas`);
        const news = await response.json();
        displayNews(news);
    } catch (error) {
        console.error('Erro ao carregar notícias:', error);
    }
}

async function loadEvents() {
    try {
        const response = await fetch(`${API_BASE}/eventos/proximos`);
        const events = await response.json();
        displayEvents(events);
    } catch (error) {
        console.error('Erro ao carregar eventos:', error);
    }
}

// Funções de exibição
function displayCourses(courses) {
    const coursesGrid = document.getElementById('courses-grid');
    coursesGrid.innerHTML = '';
    
    courses.forEach(course => {
        const courseCard = createCourseCard(course);
        coursesGrid.appendChild(courseCard);
    });
}

function displayNews(news) {
    const newsGrid = document.getElementById('news-grid');
    newsGrid.innerHTML = '';
    
    news.forEach(article => {
        const newsCard = createNewsCard(article);
        newsGrid.appendChild(newsCard);
    });
}

function displayEvents(events) {
    const eventsGrid = document.getElementById('events-grid');
    eventsGrid.innerHTML = '';
    
    events.forEach(event => {
        const eventCard = createEventCard(event);
        eventsGrid.appendChild(eventCard);
    });
}

// Funções de criação de cards
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <div class="card-content">
            <h3 class="card-title">${course.nome}</h3>
            <p class="card-description">${course.descricao}</p>
            <div class="card-meta">
                <p><strong>Área:</strong> ${course.area || 'Não especificada'}</p>
                <p><strong>Duração:</strong> ${course.duracao || 'Não especificada'}</p>
            </div>
            <button class="btn btn-primary mt-2" onclick="showCourseDetails(${course.id})">
                Saiba Mais
            </button>
        </div>
    `;
    return card;
}

function createNewsCard(article) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        ${article.imagem_url ? `<img src="${article.imagem_url}" alt="${article.titulo}" class="card-image">` : ''}
        <div class="card-content">
            <h3 class="card-title">${article.titulo}</h3>
            <p class="card-description">${truncateText(article.conteudo, 150)}</p>
            <div class="card-meta">
                <p>Por: ${article.autor_nome || 'Autor desconhecido'}</p>
                <p>${formatDate(article.data_publicacao)}</p>
            </div>
            <button class="btn btn-primary mt-2" onclick="showNewsDetails(${article.id})">
                Ler Mais
            </button>
        </div>
    `;
    return card;
}

function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        ${event.imagem_url ? `<img src="${event.imagem_url}" alt="${event.titulo}" class="card-image">` : ''}
        <div class="card-content">
            <h3 class="card-title">${event.titulo}</h3>
            <p class="card-description">${truncateText(event.descricao, 150)}</p>
            <div class="card-meta">
                <p><strong>Data:</strong> ${formatDate(event.data_inicio)}</p>
                <p><strong>Local:</strong> ${event.local || 'A definir'}</p>
            </div>
            <button class="btn btn-primary mt-2" onclick="showEventDetails(${event.id})">
                Ver Detalhes
            </button>
        </div>
    `;
    return card;
}

// Funções de detalhes
async function showCourseDetails(courseId) {
    try {
        const response = await fetch(`${API_BASE}/cursos/${courseId}`);
        const course = await response.json();
        
        const modalContent = `
            <h2>${course.nome}</h2>
            <p><strong>Área:</strong> ${course.area || 'Não especificada'}</p>
            <p><strong>Duração:</strong> ${course.duracao || 'Não especificada'}</p>
            <p><strong>Coordenador:</strong> ${course.coordenador_nome || 'Não especificado'}</p>
            <div class="mt-3">
                <h3>Descrição</h3>
                <p>${course.descricao}</p>
            </div>
            <div class="mt-3">
                <button class="btn btn-primary" onclick="showApplicationForm(${course.id})">
                    Candidatar-se
                </button>
            </div>
        `;
        
        showModal(modalContent);
    } catch (error) {
        console.error('Erro ao carregar detalhes do curso:', error);
    }
}

async function showNewsDetails(newsId) {
    try {
        const response = await fetch(`${API_BASE}/noticias/${newsId}`);
        const article = await response.json();
        
        const modalContent = `
            <h2>${article.titulo}</h2>
            <div class="card-meta mb-3">
                <p>Por: ${article.autor_nome || 'Autor desconhecido'}</p>
                <p>${formatDate(article.data_publicacao)}</p>
            </div>
            ${article.imagem_url ? `<img src="${article.imagem_url}" alt="${article.titulo}" style="width: 100%; margin-bottom: 1rem;">` : ''}
            <div>${article.conteudo}</div>
        `;
        
        showModal(modalContent);
    } catch (error) {
        console.error('Erro ao carregar detalhes da notícia:', error);
    }
}

async function showEventDetails(eventId) {
    try {
        const response = await fetch(`${API_BASE}/eventos/${eventId}`);
        const event = await response.json();
        
        const modalContent = `
            <h2>${event.titulo}</h2>
            <div class="card-meta mb-3">
                <p><strong>Data de Início:</strong> ${formatDateTime(event.data_inicio)}</p>
                ${event.data_fim ? `<p><strong>Data de Fim:</strong> ${formatDateTime(event.data_fim)}</p>` : ''}
                <p><strong>Local:</strong> ${event.local || 'A definir'}</p>
                <p><strong>Organizador:</strong> ${event.organizador_nome || 'Não especificado'}</p>
            </div>
            ${event.imagem_url ? `<img src="${event.imagem_url}" alt="${event.titulo}" style="width: 100%; margin-bottom: 1rem;">` : ''}
            <div>${event.descricao}</div>
        `;
        
        showModal(modalContent);
    } catch (error) {
        console.error('Erro ao carregar detalhes do evento:', error);
    }
}

// Formulário de candidatura
function showApplicationForm(courseId) {
    const modalContent = `
        <h2>Candidatura ao Curso</h2>
        <form id="application-form">
            <input type="hidden" name="curso_id" value="${courseId}">
            <div class="form-group">
                <label for="nome_candidato">Nome Completo</label>
                <input type="text" id="nome_candidato" name="nome_candidato" required>
            </div>
            <div class="form-group">
                <label for="email_candidato">Email</label>
                <input type="email" id="email_candidato" name="email" required>
            </div>
            <div class="form-group">
                <label for="telefone_candidato">Telefone</label>
                <input type="tel" id="telefone_candidato" name="telefone">
            </div>
            <div class="form-group">
                <label for="documento_cpf">CPF</label>
                <input type="text" id="documento_cpf" name="documento_cpf" required>
            </div>
            <div class="form-group">
                <label for="observacoes_candidato">Observações</label>
                <textarea id="observacoes_candidato" name="observacoes" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Enviar Candidatura</button>
        </form>
    `;
    
    showModal(modalContent);
    
    // Adicionar event listener ao formulário
    document.getElementById('application-form').addEventListener('submit', handleApplicationSubmit);
}

// Handlers de formulários
async function handleContactSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = Object.fromEntries(formData);
    
    try {
        const response = await fetch(`${API_BASE}/contatos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData)
        });
        
        if (response.ok) {
            alert('Mensagem enviada com sucesso!');
            e.target.reset();
        } else {
            alert('Erro ao enviar mensagem. Tente novamente.');
        }
    } catch (error) {
        console.error('Erro ao enviar contato:', error);
        alert('Erro ao enviar mensagem. Tente novamente.');
    }
}

async function handleApplicationSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const applicationData = Object.fromEntries(formData);
    
    try {
        const response = await fetch(`${API_BASE}/candidaturas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(applicationData)
        });
        
        if (response.ok) {
            alert('Candidatura enviada com sucesso!');
            closeModal();
        } else {
            const error = await response.json();
            alert(error.error || 'Erro ao enviar candidatura. Tente novamente.');
        }
    } catch (error) {
        console.error('Erro ao enviar candidatura:', error);
        alert('Erro ao enviar candidatura. Tente novamente.');
    }
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = Object.fromEntries(formData);
    
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });
        
        if (response.ok) {
            const result = await response.json();
            currentUser = result.usuario;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showAdminDashboard();
            loadAdminData();
        } else {
            const error = await response.json();
            alert(error.error || 'Credenciais inválidas');
        }
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        alert('Erro ao fazer login. Tente novamente.');
    }
}

// Funções de administração
function showAdminDashboard() {
    document.getElementById('admin-login').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
}

function showAdminSection(sectionName) {
    // Esconder todas as seções admin
    const adminSections = document.querySelectorAll('.admin-section-content');
    adminSections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Remover classe active de todos os botões
    const adminButtons = document.querySelectorAll('.admin-nav-btn');
    adminButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar seção selecionada
    const targetSection = document.getElementById(`admin-${sectionName}`);
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Adicionar classe active ao botão clicado
    event.target.classList.add('active');
    
    // Carregar dados da seção
    loadAdminSectionData(sectionName);
}

function loadAdminData() {
    loadDashboardStats();
    loadAdminSectionData('dashboard');
}

async function loadDashboardStats() {
    try {
        // Carregar estatísticas
        const [newsResponse, eventsResponse, coursesResponse, applicationsResponse, contactsResponse] = await Promise.all([
            fetch(`${API_BASE}/noticias`),
            fetch(`${API_BASE}/eventos`),
            fetch(`${API_BASE}/cursos`),
            fetch(`${API_BASE}/candidaturas/estatisticas`),
            fetch(`${API_BASE}/contatos/estatisticas`)
        ]);
        
        const news = await newsResponse.json();
        const events = await eventsResponse.json();
        const courses = await coursesResponse.json();
        const applicationStats = await applicationsResponse.json();
        const contactStats = await contactsResponse.json();
        
        displayDashboardStats({
            news: news.length,
            events: events.length,
            courses: courses.length,
            applications: applicationStats.total,
            contacts: contactStats.total
        });
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
    }
}

function displayDashboardStats(stats) {
    const statsContainer = document.getElementById('dashboard-stats');
    statsContainer.innerHTML = `
        <div class="dashboard-stat">
            <h4>${stats.news}</h4>
            <p>Notícias</p>
        </div>
        <div class="dashboard-stat">
            <h4>${stats.events}</h4>
            <p>Eventos</p>
        </div>
        <div class="dashboard-stat">
            <h4>${stats.courses}</h4>
            <p>Cursos</p>
        </div>
        <div class="dashboard-stat">
            <h4>${stats.applications}</h4>
            <p>Candidaturas</p>
        </div>
        <div class="dashboard-stat">
            <h4>${stats.contacts}</h4>
            <p>Contatos</p>
        </div>
    `;
}

function loadAdminSectionData(sectionName) {
    switch(sectionName) {
        case 'manage-news':
            loadAdminNews();
            break;
        case 'manage-events':
            loadAdminEvents();
            break;
        case 'manage-courses':
            loadAdminCourses();
            break;
        case 'manage-applications':
            loadAdminApplications();
            break;
        case 'manage-contacts':
            loadAdminContacts();
            break;
    }
}

async function loadAdminNews() {
    try {
        const response = await fetch(`${API_BASE}/noticias`);
        const news = await response.json();
        displayAdminNews(news);
    } catch (error) {
        console.error('Erro ao carregar notícias admin:', error);
    }
}

async function loadAdminEvents() {
    try {
        const response = await fetch(`${API_BASE}/eventos`);
        const events = await response.json();
        displayAdminEvents(events);
    } catch (error) {
        console.error('Erro ao carregar eventos admin:', error);
    }
}

async function loadAdminCourses() {
    try {
        const response = await fetch(`${API_BASE}/cursos`);
        const courses = await response.json();
        displayAdminCourses(courses);
    } catch (error) {
        console.error('Erro ao carregar cursos admin:', error);
    }
}

async function loadAdminApplications() {
    try {
        const response = await fetch(`${API_BASE}/candidaturas`);
        const applications = await response.json();
        displayAdminApplications(applications);
    } catch (error) {
        console.error('Erro ao carregar candidaturas admin:', error);
    }
}

async function loadAdminContacts() {
    try {
        const response = await fetch(`${API_BASE}/contatos`);
        const contacts = await response.json();
        displayAdminContacts(contacts);
    } catch (error) {
        console.error('Erro ao carregar contatos admin:', error);
    }
}

// Funções de exibição admin
function displayAdminNews(news) {
    const newsList = document.getElementById('news-list');
    newsList.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Título</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${news.map(article => `
                    <tr>
                        <td>${article.titulo}</td>
                        <td><span class="status-badge status-${article.status}">${article.status}</span></td>
                        <td>${formatDate(article.data_publicacao)}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-small btn-edit" onclick="editNews(${article.id})">Editar</button>
                                <button class="btn btn-small btn-delete" onclick="deleteNews(${article.id})">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminEvents(events) {
    const eventsList = document.getElementById('events-list');
    eventsList.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Título</th>
                    <th>Data</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${events.map(event => `
                    <tr>
                        <td>${event.titulo}</td>
                        <td>${formatDate(event.data_inicio)}</td>
                        <td><span class="status-badge status-${event.status}">${event.status}</span></td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-small btn-edit" onclick="editEvent(${event.id})">Editar</button>
                                <button class="btn btn-small btn-delete" onclick="deleteEvent(${event.id})">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminCourses(courses) {
    const coursesList = document.getElementById('courses-list');
    coursesList.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>Área</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${courses.map(course => `
                    <tr>
                        <td>${course.nome}</td>
                        <td>${course.area || 'N/A'}</td>
                        <td><span class="status-badge status-${course.status}">${course.status}</span></td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-small btn-edit" onclick="editCourse(${course.id})">Editar</button>
                                <button class="btn btn-small btn-delete" onclick="deleteCourse(${course.id})">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminApplications(applications) {
    const applicationsList = document.getElementById('applications-list');
    applicationsList.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>Curso</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${applications.map(app => `
                    <tr>
                        <td>${app.nome_candidato}</td>
                        <td>${app.curso_nome || 'N/A'}</td>
                        <td><span class="status-badge status-${app.status}">${app.status}</span></td>
                        <td>${formatDate(app.data_candidatura)}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-small btn-edit" onclick="viewApplication(${app.id})">Ver</button>
                                <button class="btn btn-small btn-delete" onclick="deleteApplication(${app.id})">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminContacts(contacts) {
    const contactsList = document.getElementById('contacts-list');
    contactsList.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Assunto</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${contacts.map(contact => `
                    <tr>
                        <td>${contact.nome}</td>
                        <td>${contact.email}</td>
                        <td>${contact.assunto || 'N/A'}</td>
                        <td><span class="status-badge status-${contact.status}">${contact.status}</span></td>
                        <td>${formatDate(contact.data_envio)}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-small btn-edit" onclick="viewContact(${contact.id})">Ver</button>
                                <button class="btn btn-small btn-delete" onclick="deleteContact(${contact.id})">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Funções de modal
function showModal(content) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = content;
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        closeModal();
    }
}

// Função de logout
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('admin-login').style.display = 'block';
    document.getElementById('admin-dashboard').style.display = 'none';
    showSection('home');
}

// Funções utilitárias
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT');
}

function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('pt-PT');
}

function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Funções placeholder para formulários admin
function showNewsForm() {
    alert('Funcionalidade de criação de notícias será implementada em breve.');
}

function showEventForm() {
    alert('Funcionalidade de criação de eventos será implementada em breve.');
}

function showCourseForm() {
    alert('Funcionalidade de criação de cursos será implementada em breve.');
}

function editNews(id) {
    alert(`Editar notícia ${id} - Funcionalidade será implementada em breve.`);
}

function deleteNews(id) {
    if (confirm('Tem certeza que deseja excluir esta notícia?')) {
        alert(`Excluir notícia ${id} - Funcionalidade será implementada em breve.`);
    }
}

function editEvent(id) {
    alert(`Editar evento ${id} - Funcionalidade será implementada em breve.`);
}

function deleteEvent(id) {
    if (confirm('Tem certeza que deseja excluir este evento?')) {
        alert(`Excluir evento ${id} - Funcionalidade será implementada em breve.`);
    }
}

function editCourse(id) {
    alert(`Editar curso ${id} - Funcionalidade será implementada em breve.`);
}

function deleteCourse(id) {
    if (confirm('Tem certeza que deseja excluir este curso?')) {
        alert(`Excluir curso ${id} - Funcionalidade será implementada em breve.`);
    }
}

function viewApplication(id) {
    alert(`Ver candidatura ${id} - Funcionalidade será implementada em breve.`);
}

function deleteApplication(id) {
    if (confirm('Tem certeza que deseja excluir esta candidatura?')) {
        alert(`Excluir candidatura ${id} - Funcionalidade será implementada em breve.`);
    }
}

function viewContact(id) {
    alert(`Ver contato ${id} - Funcionalidade será implementada em breve.`);
}

function deleteContact(id) {
    if (confirm('Tem certeza que deseja excluir este contato?')) {
        alert(`Excluir contato ${id} - Funcionalidade será implementada em breve.`);
    }
}

