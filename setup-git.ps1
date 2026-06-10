#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Script para configurar Git para trabalhar com GitHub e Lovable

.DESCRIPTION
    Configura as credenciais Git e verifica a conexão com o repositório remoto
#>

$InfoColor = "Cyan"
$SuccessColor = "Green"
$ErrorColor = "Red"

Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor $InfoColor
Write-Host "║  ⚙️  Configuração Git para Lovable        ║" -ForegroundColor $InfoColor
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor $InfoColor

# Verificar configuração atual
Write-Host "📋 Configuração atual:" -ForegroundColor $InfoColor
$currentName = git config user.name
$currentEmail = git config user.email

if ($currentName) {
    Write-Host "   Nome:  $currentName" -ForegroundColor Gray
} else {
    Write-Host "   Nome:  (não configurado)" -ForegroundColor $ErrorColor
}

if ($currentEmail) {
    Write-Host "   Email: $currentEmail" -ForegroundColor Gray
} else {
    Write-Host "   Email: (não configurado)" -ForegroundColor $ErrorColor
}

# Perguntar se quer reconfigurar
Write-Host "`n"
$reconfigure = Read-Host "Deseja reconfigurar? (s/N)"

if ($reconfigure -eq "s" -or $reconfigure -eq "S") {
    Write-Host "`n📝 Configure suas credenciais Git:" -ForegroundColor $InfoColor
    
    $name = Read-Host "   Nome completo"
    $email = Read-Host "   Email"
    
    if ($name) {
        git config user.name "$name"
        Write-Host "✅ Nome configurado: $name" -ForegroundColor $SuccessColor
    }
    
    if ($email) {
        git config user.email "$email"
        Write-Host "✅ Email configurado: $email" -ForegroundColor $SuccessColor
    }
}

# Verificar conexão com GitHub
Write-Host "`n🔗 Verificando conexão com GitHub..." -ForegroundColor $InfoColor
$remote = git remote get-url origin 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Repositório remoto: $remote" -ForegroundColor $SuccessColor
} else {
    Write-Host "❌ Erro: Repositório remoto não configurado!" -ForegroundColor $ErrorColor
    exit 1
}

# Testar fetch
Write-Host "`n📡 Testando conexão..." -ForegroundColor $InfoColor
git fetch origin --dry-run 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Conexão com GitHub funcionando!" -ForegroundColor $SuccessColor
} else {
    Write-Host "⚠️  Aviso: Não foi possível conectar ao GitHub" -ForegroundColor $ErrorColor
    Write-Host "   Verifique suas credenciais ou conexão de rede" -ForegroundColor Gray
}

# Mostrar branches
Write-Host "`n🌿 Branches disponíveis:" -ForegroundColor $InfoColor
git branch -a

# Mostrar status
Write-Host "`n📊 Status do repositório:" -ForegroundColor $InfoColor
git status

Write-Host "`n✨ Configuração concluída!" -ForegroundColor $SuccessColor
Write-Host "`n💡 Próximos passos:" -ForegroundColor $InfoColor
Write-Host "   1. Faça alterações no código" -ForegroundColor Gray
Write-Host "   2. Execute: .\sync-to-lovable.ps1 ""sua mensagem""" -ForegroundColor Gray
Write-Host "   3. Lovable sincroniza automaticamente`n" -ForegroundColor Gray
