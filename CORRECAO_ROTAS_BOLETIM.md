# Correção das Rotas de Boletim

## Problema
A rota `/api/boletim/consultar` está retornando 404 (NOT FOUND).

## Solução

### 1. Reiniciar o Servidor Flask

O servidor Flask precisa ser reiniciado para carregar as novas rotas do boletim.

**Passos:**
1. Pare o servidor Flask atual (Ctrl+C no terminal onde está rodando)
2. Inicie novamente:
   ```bash
   cd backend_escola/backend_flask
   python src/main.py
   ```

### 2. Verificar Rotas Registradas

As rotas estão corretamente definidas:
- ✅ `/api/boletim/consultar` (POST) - Consulta boletim
- ✅ `/api/boletim/download` (POST) - Download PDF
- ✅ `/api/boletim/validar-aluno` (POST) - Valida código do aluno
- ✅ `/api/admin/boletins` (GET, POST) - Lista e cria boletins
- ✅ `/api/admin/alunos` (GET) - Lista alunos

### 3. Verificar CORS

O CORS está configurado corretamente no `main.py` para aceitar requisições do frontend.

### 4. Testar Rotas

Após reiniciar o servidor, teste acessando:
- Frontend: `http://localhost:5173/boletim`
- Backend: `http://localhost:5000/api/boletim/consultar` (via POST)

## Nota Importante

Se o erro persistir após reiniciar:
1. Verifique se o servidor Flask está rodando na porta 5000
2. Verifique se não há erros no console do servidor Flask
3. Verifique se o banco de dados tem as tabelas `alunos`, `encarregados` e `boletins` criadas

