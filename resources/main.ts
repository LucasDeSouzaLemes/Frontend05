interface User {
    id: number;
    nome: string;
    email: string;
    created_at: string;
    updated_at: string;
}

interface ApiResponse {
    data: User[];
    total: number;
    page: number;
    limit: number;
}

class App {
    private token: string | null = null;
    private currentPage: number = 1;
    private limit: number = 10;

    constructor() {
        this.init();
    }

    private init(): void {
        this.setupEventListeners();
        this.checkAuth();
    }

    private setupEventListeners(): void {
        const loginForm = document.getElementById('login-form') as HTMLFormElement;
        const logoutBtn = document.getElementById('logout-btn') as HTMLButtonElement;
        const uploadBtn = document.getElementById('upload-btn') as HTMLButtonElement;
        const prevBtn = document.getElementById('prev-btn') as HTMLButtonElement;
        const nextBtn = document.getElementById('next-btn') as HTMLButtonElement;

        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        logoutBtn.addEventListener('click', () => this.handleLogout());
        uploadBtn.addEventListener('click', () => this.handleImageUpload());
        prevBtn.addEventListener('click', () => this.previousPage());
        nextBtn.addEventListener('click', () => this.nextPage());
    }

    private checkAuth(): void {
        this.token = localStorage.getItem('token');
        if (this.token) {
            this.showMainApp();
            this.loadUsers();
        } else {
            this.showLogin();
        }
    }

    private showLogin(): void {
        document.getElementById('login-container')?.classList.remove('hidden');
        document.getElementById('main-container')?.classList.add('hidden');
    }

    private showMainApp(): void {
        document.getElementById('login-container')?.classList.add('hidden');
        document.getElementById('main-container')?.classList.remove('hidden');
    }

    private async handleLogin(e: Event): Promise<void> {
        e.preventDefault();
        
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;

        try {
            const response = await fetch('http://localhost:8080/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, senha: password })
            });

            const data = await response.json();

            if (response.ok && data.token) {
                this.token = data.token;
                localStorage.setItem('token', this.token);
                this.showMainApp();
                this.loadUsers();
            } else {
                this.showError('Credenciais inválidas');
            }
        } catch (error) {
            this.showError('Erro ao fazer login');
        }
    }

    private handleLogout(): void {
        this.token = null;
        localStorage.removeItem('token');
        this.showLogin();
    }

    private async loadUsers(): Promise<void> {
        if (!this.token) return;

        try {
            const offset = (this.currentPage - 1) * this.limit;
            const response = await fetch(`http://localhost:8080/api/users?offset=${offset}&limit=${this.limit}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const data: ApiResponse = await response.json();
                this.renderUsers(data.data);
                this.updatePagination(data);
            } else {
                this.showError('Erro ao carregar usuários');
            }
        } catch (error) {
            this.showError('Erro de conexão');
        }
    }

    private renderUsers(users: User[]): void {
        const usersList = document.getElementById('users-list');
        if (!usersList) return;

        if (users.length === 0) {
            usersList.innerHTML = '<p class="loading">Nenhum usuário encontrado</p>';
            return;
        }

        usersList.innerHTML = users.map(user => `
            <div class="user-card">
                <h4>${user.nome}</h4>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>ID:</strong> ${user.id}</p>
                <p><strong>Criado em:</strong> ${new Date(user.created_at).toLocaleDateString('pt-BR')}</p>
            </div>
        `).join('');
    }

    private updatePagination(data: ApiResponse): void {
        const pageInfo = document.getElementById('page-info');
        const prevBtn = document.getElementById('prev-btn') as HTMLButtonElement;
        const nextBtn = document.getElementById('next-btn') as HTMLButtonElement;

        if (pageInfo) {
            pageInfo.textContent = `Página ${this.currentPage}`;
        }

        prevBtn.disabled = this.currentPage <= 1;
        nextBtn.disabled = data.data.length < this.limit;
    }

    private previousPage(): void {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.loadUsers();
        }
    }

    private nextPage(): void {
        this.currentPage++;
        this.loadUsers();
    }

    private async handleImageUpload(): Promise<void> {
        const fileInput = document.getElementById('image-upload') as HTMLInputElement;
        const file = fileInput.files?.[0];

        if (!file) {
            this.showError('Selecione uma imagem');
            return;
        }

        if (!this.token) {
            this.showError('Usuário não autenticado');
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('http://localhost:8080/api/users/image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                body: formData
            });

            if (response.ok) {
                this.showSuccess('Imagem enviada com sucesso!');
                fileInput.value = '';
            } else {
                this.showError('Erro ao enviar imagem');
            }
        } catch (error) {
            this.showError('Erro de conexão ao enviar imagem');
        }
    }

    private showError(message: string): void {
        this.showMessage(message, 'error');
    }

    private showSuccess(message: string): void {
        this.showMessage(message, 'success');
    }

    private showMessage(message: string, type: 'error' | 'success'): void {
        const existingMessage = document.querySelector('.error, .success');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = type;
        messageDiv.textContent = message;

        const container = document.querySelector('.container:not(.hidden)');
        if (container) {
            container.insertBefore(messageDiv, container.firstChild);
            setTimeout(() => messageDiv.remove(), 5000);
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new App();
});