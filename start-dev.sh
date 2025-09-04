#!/bin/bash

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Iniciando ambiente de desenvolvimento...${NC}\n"

# Verificar se o Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker não encontrado. Por favor, instale o Docker e o Docker Compose.${NC}"
    exit 1
fi

# Verificar se o Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose não encontrado. Por favor, instale o Docker Compose.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Verificações concluídas${NC}"

# Parar containers existentes
echo -e "\n${YELLOW}Parando containers existentes...${NC}"
docker-compose down

# Construir e iniciar os containers
echo -e "\n${YELLOW}Construindo e iniciando os containers...${NC}"
docker-compose up --build -d

# Aguardar serviços iniciarem
echo -e "\n${YELLOW}Aguardando serviços iniciarem...${NC}"
sleep 10

# Verificar status dos serviços
echo -e "\n${YELLOW}Verificando status dos serviços:${NC}"

services=("backend" "frontend" "db" "redis" "adminer")

for service in "${services[@]}"; do
    if docker-compose ps | grep -q "$service.*running"; then
        echo -e "${GREEN}✓ $service está rodando${NC}"
    else
        echo -e "${RED}❌ $service não está rodando${NC}"
    fi
done

echo -e "\n${GREEN}Ambiente de desenvolvimento iniciado!${NC}"
echo -e "\nAcesse:"
echo -e "- Frontend: ${GREEN}http://localhost:5173${NC}"
echo -e "- Backend API: ${GREEN}http://localhost:8080${NC}"
echo -e "- Adminer (Gerenciamento do BD): ${GREEN}http://localhost:8081${NC}"
echo -e "\nPara parar o ambiente, execute: ${YELLOW}docker-compose down${NC}" 