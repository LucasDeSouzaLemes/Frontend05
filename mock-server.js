import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors());
app.use(express.json());

// Mock users data
const users = [
    { id: 1, nome: 'User1', email: 'user1@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 2, nome: 'User2', email: 'user2@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 3, nome: 'User3', email: 'user3@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 4, nome: 'User4', email: 'user4@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 5, nome: 'User5', email: 'user5@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 6, nome: 'User6', email: 'user6@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 7, nome: 'User7', email: 'user7@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 8, nome: 'User8', email: 'user8@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 9, nome: 'User9', email: 'user9@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 10, nome: 'User10', email: 'user10@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 11, nome: 'User11', email: 'user11@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 12, nome: 'User12', email: 'user12@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 13, nome: 'User13', email: 'user13@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 14, nome: 'User14', email: 'user14@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() },
    { id: 15, nome: 'User15', email: 'user15@example.com', senha: '123456', created_at: new Date(), updated_at: new Date() }
];

// Login route
app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user || user.senha !== senha) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, 'segredo', { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, nome: user.nome, email: user.email } });
});

// Get users route
app.get('/api/users', (req, res) => {
    const { offset = 0, limit = 10 } = req.query;
    const start = parseInt(offset);
    const end = start + parseInt(limit);
    
    const paginatedUsers = users.slice(start, end).map(u => ({
        id: u.id,
        nome: u.nome,
        email: u.email,
        created_at: u.created_at,
        updated_at: u.updated_at
    }));

    res.json({
        data: paginatedUsers,
        total: users.length,
        page: Math.floor(start / limit) + 1,
        limit: parseInt(limit)
    });
});

// Upload image route
app.post('/api/users/image', (req, res) => {
    res.json({ message: 'Imagem enviada com sucesso!', filename: 'mock-image.jpg' });
});

app.listen(8080, () => {
    console.log('🚀 Mock server rodando em http://localhost:8080');
    console.log('📧 Use: user1@example.com / 123456');
});