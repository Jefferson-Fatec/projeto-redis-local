// 1. Importar as bibliotecas necessárias
const express = require('express');
const redis = require('redis');

// 2. Configurações iniciais
const app = express();
const port = 3000;

// Chave que usaremos para armazenar as categorias no cache do Redis
const CACHE_KEY_CATEGORIES = 'categories:featured';

// 3. Conectar ao Redis
// Criamos um cliente Redis e já iniciamos a conexão.
// Por padrão, ele tenta se conectar a 'redis://localhost:6379', que é exatamente onde nosso Docker está.
const redisClient = redis.createClient();
redisClient.on('error', (err) => console.log('Redis Client Error', err));
(async () => {
    await redisClient.connect();
})();


// 4. Simulação do Banco de Dados
// Em um projeto real, esta função faria uma consulta SQL.
// Aqui, vamos apenas retornar dados fixos após um atraso de 4 segundos para simular a lentidão.
const getFeaturedCategoriesFromDB = () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const featuredCategories = [
                { id: 1, name: 'Eletrônicos', image_url: 'url1.jpg' },
                { id: 2, name: 'Moda', image_url: 'url2.jpg' },
                { id: 3, name: 'Casa e Cozinha', image_url: 'url3.jpg' },
                { id: 4, name: 'Esportes', image_url: 'url4.jpg' },
            ];
            resolve(featuredCategories);
        }, 4000); // Atraso de 4 segundos (4000 ms)
    });
};


// 5. Definição da Rota (Endpoint)
app.get('/categories/featured', async (req, res) => {
    try {
        console.log('Recebida requisição para /categories/featured');

        // --- LÓGICA DO CACHE-ASIDE ---

        // 1. Tenta buscar os dados no cache primeiro
        const cachedCategories = await redisClient.get(CACHE_KEY_CATEGORIES);

        // 2. CACHE HIT (dados encontrados no cache)
        if (cachedCategories) {
            console.log(' DADOS VINDOS DO CACHE!');
            // Os dados do Redis vêm como string, então precisamos converter de volta para JSON
            return res.json(JSON.parse(cachedCategories));
        }

        // 3. CACHE MISS (dados não encontrados no cache)
        console.log(' DADOS NÃO ENCONTRADOS NO CACHE. BUSCANDO DO "BANCO DE DADOS"...');
        
        // Busca os dados da nossa fonte de dados (a função que simula o DB)
        const featuredCategories = await getFeaturedCategoriesFromDB();

        // Salva os dados no Redis COM EXPIRAÇÃO (TTL) de 15 segundos
        // Usamos 'setEx' (Set with Expiration)
        await redisClient.setEx(
            CACHE_KEY_CATEGORIES, 
            15, // Tempo de vida em segundos
            JSON.stringify(featuredCategories) // Convertemos para string para salvar
        );
        
        console.log('Dados salvos no cache por 15 segundos.');

        // Retorna os dados para o cliente
        return res.json(featuredCategories);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Ocorreu um erro no servidor.' });
    }
});


// 6. Iniciar o servidor
app.listen(port, () => {
    console.log(` Servidor rodando em http://localhost:${port}`);
    console.log('Conectado ao Redis!');
});