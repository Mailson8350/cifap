FROM python:3.9-slim

WORKDIR /app

# Copiar requirements primeiro para aproveitar cache do Docker
COPY requirements.txt .

# Instalar dependências
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código da aplicação
COPY src/ ./src/

# Expor porta
EXPOSE 5000

# Comando para rodar a aplicação
CMD ["python", "src/main.py"] 