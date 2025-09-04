#!/bin/bash

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Iniciando o projeto Universidade Website...${NC}\n"

# Verificar pré-requisitos
echo -e "${YELLOW}Verificando pré-requisitos...${NC}"

# Verificar Java
if ! command -v java &> /dev/null; then
    echo -e "${RED}❌ Java não encontrado. Por favor, instale o Java 17 ou superior.${NC}"
    exit 1
fi
java_version=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}')
echo -e "${GREEN}✓ Java encontrado (versão $java_version)${NC}"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado. Por favor, instale o Node.js 18 ou superior.${NC}"
    exit 1
fi
node_version=$(node --version)
echo -e "${GREEN}✓ Node.js encontrado (versão $node_version)${NC}"

# Verificar Maven
if ! command -v mvn &> /dev/null; then
    echo -e "${RED}❌ Maven não encontrado. Por favor, instale o Maven 3.8 ou superior.${NC}"
    exit 1
fi
mvn_version=$(mvn --version | awk 'NR==1{print $3}')
echo -e "${GREEN}✓ Maven encontrado (versão $mvn_version)${NC}"

echo -e "\n${YELLOW}Iniciando o backend...${NC}"

# Verificar se application.yml existe
if [ ! -f "backend/src/main/resources/application.yml" ]; then
    echo -e "${YELLOW}⚠️  Arquivo application.yml não encontrado. Copiando do exemplo...${NC}"
    cp backend/src/main/resources/application.example.yml backend/src/main/resources/application.yml
    echo -e "${GREEN}✓ application.yml criado${NC}"
    echo -e "${YELLOW}⚠️  Por favor, configure o arquivo backend/src/main/resources/application.yml com suas credenciais${NC}"
fi

# Iniciar o backend
cd backend
echo "Instalando dependências do backend..."
mvn clean install -DskipTests

# Iniciar o backend em segundo plano
echo "Iniciando o servidor backend..."
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

echo -e "\n${YELLOW}Iniciando o frontend...${NC}"

# Verificar se .env existe no frontend
if [ ! -f "frontend/universidade-website/.env" ]; then
    echo -e "${YELLOW}⚠️  Arquivo .env não encontrado. Copiando do exemplo...${NC}"
    cp frontend/.env.example frontend/universidade-website/.env
    echo -e "${GREEN}✓ .env criado${NC}"
    echo -e "${YELLOW}⚠️  Por favor, configure o arquivo frontend/universidade-website/.env com suas credenciais${NC}"
fi

# Iniciar o frontend
cd frontend/universidade-website
echo "Instalando dependências do frontend..."
npm install

# Iniciar o frontend em segundo plano
echo "Iniciando o servidor frontend..."
npm run dev &
FRONTEND_PID=$!
cd ../..

# Função para encerrar os processos ao fechar o script
cleanup() {
    echo -e "\n${YELLOW}Encerrando os serviços...${NC}"
    kill $BACKEND_PID
    kill $FRONTEND_PID
    exit 0
}

# Registrar a função de cleanup para ser chamada ao encerrar o script
trap cleanup SIGINT SIGTERM

echo -e "\n${GREEN}✓ Serviços iniciados com sucesso!${NC}"
echo -e "${GREEN}✓ Backend rodando em: http://localhost:8080/api${NC}"
echo -e "${GREEN}✓ Frontend rodando em: http://localhost:5173${NC}"
echo -e "${GREEN}✓ Documentação API: http://localhost:8080/api/swagger-ui.html${NC}"
echo -e "\n${YELLOW}Pressione Ctrl+C para encerrar todos os serviços${NC}"

# Manter o script rodando
wait 