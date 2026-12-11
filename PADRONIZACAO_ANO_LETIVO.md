# Padronização do Formato de Ano Letivo

## 📋 Resumo

O sistema foi padronizado para utilizar o formato **"2025/2026"** para anos letivos em todo o sistema.

---

## ✅ Mudanças Implementadas

### Backend

1. **Novo Helper de Ano Letivo** (`src/services/ano_letivo_helper.py`):
   - `formatar_ano_letivo()` - Formata ano no padrão "2025/2026"
   - `obter_anos_letivos()` - Retorna lista de anos letivos formatados
   - `normalizar_ano_letivo_para_armazenamento()` - Normaliza para formato completo

2. **Modelo Boletim Atualizado**:
   - `ano_letivo`: VARCHAR(10) → VARCHAR(11) (suporta "2025/2026")
   - `ano_letivo_extraido`: VARCHAR(10) → VARCHAR(11)

3. **Modelo Aluno Atualizado**:
   - `ano_letivo_atual`: VARCHAR(10) → VARCHAR(11)

4. **Extração de PDFs**:
   - `normalizar_ano_letivo()` agora retorna formato "2025/2026"
   - Extração automática formata para "2025/2026"

5. **Rotas Atualizadas**:
   - Upload manual: normaliza para "2025/2026"
   - Upload em lote: normaliza para "2025/2026"
   - Busca: aceita "2025" ou "2025/2026" (comparação flexível)

### Frontend

1. **Página Admin (BoletinsPage.tsx)**:
   - Dropdown de anos letivos mostra "2025/2026"
   - Formulário de criação usa formato "2025/2026"
   - Upload em lote usa formato "2025/2026"
   - Filtros usam formato "2025/2026"

2. **Página Pública (BoletimPage.tsx)**:
   - Dropdown de anos letivos mostra "2025/2026"
   - Busca aceita formato "2025/2026"

---

## 🔄 Migrações Necessárias

### 1. Migração de Estrutura (já executada)
```bash
python migrate_boletim_extracao.py
```
- Adiciona campos de extração
- Atualiza tamanho das colunas para VARCHAR(11)

### 2. Migração de Dados (já executada)
```bash
python migrate_ano_letivo_formato.py
```
- Atualiza anos letivos existentes para formato "2025/2026"
- Exemplo: "2025" → "2025/2026"

---

## 📝 Formato Padrão

### Entrada (Aceita):
- ✅ "2025" → Normalizado para "2025/2026"
- ✅ "2025/2026" → Mantido como "2025/2026"
- ✅ "2024/2025" → Mantido como "2024/2025"

### Armazenamento:
- ✅ Sempre no formato "2025/2026"
- ✅ Campo VARCHAR(11) no banco

### Busca (Flexível):
- ✅ Busca "2025" encontra "2025/2026"
- ✅ Busca "2025/2026" encontra "2025/2026"
- ✅ Busca "2025/2026" encontra "2025"

---

## 🎯 Exemplos de Uso

### Admin - Criar Boletim:
```typescript
// Interface mostra: "2025/2026"
// Sistema armazena: "2025/2026"
```

### Admin - Upload em Lote:
```typescript
// Admin seleciona: "2025/2026"
// Sistema extrai e formata para: "2025/2026"
```

### Usuário Público - Busca:
```typescript
// Usuário pode buscar com:
// - "2025" → encontra boletins "2025/2026"
// - "2025/2026" → encontra boletins "2025/2026"
```

---

## 🔍 Funções de Normalização

### `normalizar_ano_letivo_para_armazenamento(ano)`
- **Entrada**: "2025" ou "2025/2026"
- **Saída**: "2025/2026" (sempre formato completo)

### `comparar_anos_letivos(ano1, ano2)`
- **Entrada**: "2025" e "2025/2026"
- **Saída**: `True` (match flexível)

### `normalizar_ano_letivo(ano)` (extração)
- **Entrada**: "2025" ou "Ano Letivo 2025"
- **Saída**: "2025/2026" (formato completo)

---

## ⚠️ Notas Importantes

1. **Compatibilidade**: A busca continua funcionando com anos antigos no formato "2025"
2. **Migração Automática**: Novos boletins são automaticamente formatados
3. **Nomes de Arquivo**: Usa "2025-2026" (substitui / por -) para compatibilidade com sistemas de arquivo

---

## ✅ Status

- ✅ Backend atualizado
- ✅ Frontend atualizado
- ✅ Migração de estrutura executada
- ✅ Migração de dados executada
- ✅ Busca flexível implementada
- ✅ Extração automática formatada

**Sistema totalmente padronizado para formato "2025/2026"!**

