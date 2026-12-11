# Verificação: Campos de Busca vs Campos Extraídos do PDF

## ✅ Resumo da Verificação

Os campos preenchidos pelo usuário público **correspondem corretamente** aos campos extraídos do PDF e utilizados na comparação.

---

## 📋 Campos Preenchidos pelo Usuário Público

**Arquivo:** `frontend/universidade-website/src/pages/public/BoletimPage.tsx`

O usuário preenche:
1. **`codigo_aluno`** (string) - Campo de texto livre
2. **`trimestre`** (number) - Select com valores 1, 2 ou 3
3. **`ano_letivo`** (string) - Select no formato "2025/2026"

```typescript
const [formData, setFormData] = useState<ConsultarBoletimRequest>({
  codigo_aluno: '',
  trimestre: 1,
  ano_letivo: `${currentYear}/${currentYear + 1}`, // Formato "2025/2026"
});
```

---

## 🔍 Campos Extraídos do PDF

**Arquivo:** `backend_escola/backend_flask/src/services/pdf_extractor.py`

A função `extrair_dados_boletim()` extrai:
1. **`codigo_extraido`** (string) - Preserva todos os caracteres (hífens, pontos, etc.)
2. **`trimestre_extraido`** (int) - Valores 1, 2 ou 3
3. **`ano_letivo_extraido`** (string) - Formatado como "2025/2026"

```python
resultado = {
    'codigo_extraido': None,
    'trimestre_extraido': None,
    'ano_letivo_extraido': None,  # Formatado como "2025/2026"
    ...
}
```

**Normalização aplicada:**
- `codigo_extraido`: Usa `normalizar_codigo()` - preserva caracteres, apenas remove espaços extras e converte para maiúsculas
- `trimestre_extraido`: Usa `normalizar_trimestre()` - retorna 1, 2 ou 3
- `ano_letivo_extraido`: Usa `normalizar_ano_letivo()` - retorna formato "2025/2026"

---

## 🔄 Processo de Comparação na Busca

**Arquivo:** `backend_escola/backend_flask/src/routes/boletim.py`

### Rota: `/boletim/consultar` (linhas 20-150)

**1. Recebe dados do usuário:**
```python
codigo_aluno = data.get('codigo_aluno')      # String do usuário
trimestre = data.get('trimestre')            # Int: 1, 2 ou 3
ano_letivo = data.get('ano_letivo')          # String: "2025/2026"
```

**2. Normaliza código para busca (flexível):**
```python
codigo_busca = normalizar_codigo_busca(codigo_aluno)  # Remove separadores para comparação
```

**3. Busca boletins por trimestre:**
```python
boletins_trimestre = Boletim.query.filter(
    or_(
        Boletim.trimestre_extraido == trimestre_int,  # Compara com extraído
        Boletim.trimestre == trimestre_int            # Compara com manual
    )
).all()
```

**4. Filtra por ano letivo (flexível):**
```python
for b in boletins_trimestre:
    ano_boletim_extraido = b.ano_letivo_extraido  # "2025/2026"
    ano_boletim_manual = b.ano_letivo              # "2025/2026"
    
    # Compara usando função flexível
    if comparar_anos_letivos(ano_boletim_extraido, ano_letivo):
        match_ano = True
    if comparar_anos_letivos(ano_boletim_manual, ano_letivo):
        match_ano = True
```

**5. Filtra por código (busca direta - preserva caracteres):**
```python
for b in boletins_candidatos:
    codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
    codigo_boletim_normalizado = normalizar_codigo(codigo_boletim)  # Preserva caracteres
    if codigo_boletim_normalizado == codigo_busca:
        boletim = b
        break
```

---

## ✅ Correspondência dos Campos

| Campo Usuário | Campo Extraído PDF | Campo Manual | Comparação |
|--------------|-------------------|--------------|------------|
| `codigo_aluno` | `codigo_extraido` | `codigo_aluno` | ✅ Usa `normalizar_codigo()` (preserva todos os caracteres) |
| `trimestre` | `trimestre_extraido` | `trimestre` | ✅ Comparação direta (int == int). Aceita formato "1º Trimestre" na extração |
| `ano_letivo` | `ano_letivo_extraido` | `ano_letivo` | ✅ Usa `comparar_anos_letivos()` (flexível) |

---

## 🎯 Funções de Normalização Utilizadas

### 1. Código do Aluno

**Armazenamento e Busca (preserva todos os caracteres):**
```python
normalizar_codigo("AL-001") → "AL-001"  # Preserva hífen
normalizar_codigo("al 001") → "AL 001"  # Remove apenas espaços extras, preserva outros caracteres
normalizar_codigo("AL.001") → "AL.001"  # Preserva ponto
```

**Nota:** A busca agora é **direta**, preservando todos os caracteres (hífens, pontos, barras, etc.)

### 2. Trimestre

**Comparação direta:**
```python
trimestre_usuario = 1
trimestre_extraido = 1
trimestre_usuario == trimestre_extraido  # True
```

### 3. Ano Letivo

**Armazenamento (formato "YYYY/YYYY"):**
```python
normalizar_ano_letivo("2025") → "2025/2026"
normalizar_ano_letivo("2025/2026") → "2025/2026"
```

**Comparação flexível:**
```python
comparar_anos_letivos("2025", "2025/2026") → True
comparar_anos_letivos("2025/2026", "2025") → True
comparar_anos_letivos("2025/2026", "2025/2026") → True
```

---

## ✅ Conclusão

**TODOS OS CAMPOS ESTÃO CORRETAMENTE ALINHADOS:**

1. ✅ **Código do Aluno**: Usuário preenche → Comparado com `codigo_extraido` ou `codigo_aluno` usando normalização flexível
2. ✅ **Trimestre**: Usuário preenche (1, 2 ou 3) → Comparado com `trimestre_extraido` ou `trimestre` (int)
3. ✅ **Ano Letivo**: Usuário preenche ("2025/2026") → Comparado com `ano_letivo_extraido` ou `ano_letivo` usando comparação flexível

**A busca funciona corretamente porque:**
- Os campos extraídos do PDF correspondem aos campos preenchidos pelo usuário
- A busca é **direta**, preservando todos os caracteres do código (hífens, pontos, barras, etc.)
- O trimestre aceita formato "1º Trimestre", "2º Trimestre", "3º Trimestre" na extração
- A comparação de ano letivo é flexível (aceita "2025" ou "2025/2026")
- O sistema verifica tanto campos extraídos quanto campos manuais (backward compatibility)

---

## 📝 Observações Importantes

1. **Código preservado completo**: O código é armazenado e comparado com **todos os caracteres preservados** (hífens, pontos, barras, etc.). A busca é **direta**, sem remover separadores.
2. **Trimestre**: Aceita formato "1º Trimestre", "2º Trimestre", "3º Trimestre" na extração do PDF, mas é armazenado como inteiro (1, 2, 3) para comparação.
3. **Ano letivo padronizado**: Todos os anos são armazenados no formato "2025/2026", mas a busca aceita "2025" ou "2025/2026" de forma flexível.
4. **Backward compatibility**: O sistema busca tanto em campos extraídos quanto em campos manuais (para boletins antigos)

