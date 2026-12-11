# Script PowerShell para testar informações institucionais
# Execute: .\test_institutional_info.ps1

$baseUrl = "http://localhost:5000/api"

Write-Host "🧪 Testando Informações Institucionais" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Green

# 1. Ver informações atuais
Write-Host "`n1️⃣ Informações atuais:" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/institutional-info/public" -Method GET
    Write-Host "   Instituição: $($response.institution_name)" -ForegroundColor White
    Write-Host "   Email: $($response.contact.email)" -ForegroundColor White
    Write-Host "   Alunos: $($response.statistics.total_students)" -ForegroundColor White
} catch {
    Write-Host "❌ Erro ao obter informações: $($_.Exception.Message)" -ForegroundColor Red
}

# 2. Atualizar para "Escola Técnica Nova"
Write-Host "`n2️⃣ Atualizando para 'Escola Técnica Nova':" -ForegroundColor Yellow

$updateData = @{
    institution_name = "Escola Tecnica Nova"
    institution_acronym = "ETN"
    institution_subtitle = "Formacao Tecnica de Excelencia"
    contact = @{
        email = "info@escolanova.edu.gw"
        phone = "+245 987 654 321"
        address = "Avenida da Liberdade, 456, Bissau, Guine-Bissau"
    }
    statistics = @{
        total_students = "1200+"
        total_teachers = "60+"
        total_courses = "6+"
        approval_rate = "95%"
    }
    values = @("Qualidade", "Inovacao", "Responsabilidade", "Excelencia", "Compromisso")
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/institutional-info" -Method PUT -Body $updateData -ContentType "application/json"
    Write-Host "✅ Atualização realizada com sucesso!" -ForegroundColor Green
    Write-Host "   Nova instituição: $($response.data.institution_name)" -ForegroundColor White
    Write-Host "   Novo email: $($response.data.contact.email)" -ForegroundColor White
    Write-Host "   Novos alunos: $($response.data.statistics.total_students)" -ForegroundColor White
} catch {
    Write-Host "❌ Erro na atualização: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Verificar informações atualizadas
Write-Host "`n3️⃣ Verificando informações atualizadas:" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/institutional-info/public" -Method GET
    Write-Host "   Instituição: $($response.institution_name)" -ForegroundColor White
    Write-Host "   Email: $($response.contact.email)" -ForegroundColor White
    Write-Host "   Alunos: $($response.statistics.total_students)" -ForegroundColor White
    Write-Host "   Valores: $($response.values -join ', ')" -ForegroundColor White
} catch {
    Write-Host "❌ Erro ao verificar: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + "=" * 60 -ForegroundColor Green
Write-Host "✅ Teste concluído!" -ForegroundColor Green

# 4. Perguntar se quer resetar
Write-Host "`n" + "=" * 60 -ForegroundColor Green
$choice = Read-Host "Deseja resetar para valores padrão? (s/n)"
if ($choice -eq "s" -or $choice -eq "sim" -or $choice -eq "y" -or $choice -eq "yes") {
    Write-Host "`n🔄 Resetando para valores padrão..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/institutional-info/reset" -Method POST
        Write-Host "✅ Reset realizado com sucesso!" -ForegroundColor Green
        Write-Host "   Instituição: $($response.data.institution_name)" -ForegroundColor White
    } catch {
        Write-Host "❌ Erro no reset: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 Testes concluídos!" -ForegroundColor Green 