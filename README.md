# API com Cache em Redis - Demonstração do Padrão Cache-Aside

## 1. Resumo do Projeto

Este projeto consiste em uma API simples desenvolvida em **Node.js** com o framework **Express**. O objetivo principal é demonstrar a implementação do padrão de arquitetura **Cache-Aside** utilizando **Redis** para otimizar o tempo de resposta de um endpoint que consulta dados de uma fonte lenta (simulada neste projeto).

O endpoint `GET /categories/featured` irá:
- Na primeira chamada, simular uma busca demorada de 4 segundos.
- Nas chamadas subsequentes, responder instantaneamente com os dados salvos em cache no Redis.
- O cache expira automaticamente após 15 segundos, forçando uma nova busca na fonte de dados.

## 2. Configuração do Ambiente

Siga os passos abaixo para clonar e executar o projeto em sua máquina local.

### Pré-requisitos

Antes de começar, garanta que você tenha os seguintes softwares instalados:
- **Git:** Para clonar o repositório.
- **Node.js:** (Versão 18 ou superior recomendada).
- **Docker Desktop:** Para executar o Redis de forma isolada em um contêiner.

### Passo a Passo da Instalação

1.  **Clonar o Repositório:**
    Abra seu terminal e clone o projeto do GitHub.
    ```bash
    git clone https://github.com/Jefferson-Fatec/projeto-redis-local.git
    ```

2.  **Acessar a Pasta do Projeto:**
    ```bash
    cd projeto-redis-local
    ```

3.  **Instalar as Dependências do Node.js:**
    Este comando irá baixar as bibliotecas `express` e `redis` definidas no `package.json`.
    ```bash
    npm install
    ```

4.  **Iniciar o Contêiner do Redis:**
    Com o Docker Desktop em execução, rode o comando abaixo no seu terminal para iniciar o servidor Redis.
    ```bash
    docker run -d -p 6379:6379 --name redis-cache redis
    ```
    *Se você já executou este comando antes, o contêiner `redis-cache` pode existir. Use `docker start redis-cache` para iniciá-lo ou `docker rm -f redis-cache` para removê-lo antes de criar um novo.*

5.  **Executar a Aplicação:**
    Finalmente, inicie o servidor Node.js.
    ```bash
    node app.js
    ```
    Se tudo deu certo, você verá as seguintes mensagens no seu terminal:
    ```
    🚀 Servidor rodando em http://localhost:3000
    Conectado ao Redis!
    ```
    **O ambiente está pronto!** Mantenha este terminal aberto.

## 3. Testando a Aplicação com o Postman

O Postman é uma ferramenta excelente para testar APIs. Vamos usá-lo para visualizar o funcionamento do nosso cache.

### Teste 1: Primeira Requisição (Cache Miss)

- **Ação:** Envie uma requisição `GET` para `http://localhost:3000/categories/featured`.
- **Resultado Esperado:**
    - No **Postman**, o tempo de resposta será **superior a 4000ms**.
    - No **terminal da aplicação**, você verá a mensagem: `❌ DADOS NÃO ENCONTRADOS NO CACHE...`.

### Teste 2: Segunda Requisição (Cache Hit)

- **Ação:** Envie a mesma requisição novamente, antes de 15 segundos.
- **Resultado Esperado:**
    - No **Postman**, o tempo de resposta será **muito baixo** (ex: < 50ms).
    - No **terminal da aplicação**, você verá a mensagem: `✅ DADOS VINDOS DO CACHE!`.

### Teste 3: Verificando a Expiração do Cache (TTL)

- **Ação:** Aguarde mais de 15 segundos e envie a requisição outra vez.
- **Resultado Esperado:**
    - No **Postman**, o tempo de resposta voltará a ser **superior a 4000ms**.
    - No **terminal da aplicação**, o ciclo se repetirá, mostrando a mensagem de "Cache Miss" novamente.
