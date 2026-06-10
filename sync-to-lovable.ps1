#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Script para sincronizar mudanças locais com GitHub e Lovable

.DESCRIPTION
    Este script automatiza o processo de:
    1. Adicionar mudanças ao Git
    2. Criar commit com mensagem
    3. Push para GitHub
    4. Lovable sincroniza automaticamente

.PARAMETER Message
    Mensagem do commit (obrigatório)

.PARAMETER Branch
    Branch para push (padrão: main)

.EXAMPLE
    .\sync-to-lovable.ps1 "feat: adiciona novo dashboard"
    
.EXAMPLE
    .\sync-to-lovable.ps1 "fix: corrige bug no login" -Branch feature/auth
#>

param(
    [Parameter(Mandatory=$true, Position=0)]
    [string]$Message,
    
    [Parameter(Mandatory=$false)]
    [string]$Branch = "main"
)

# Cores para output
$ErrorColor = "Red"
$SuccessColor = "Green"
$InfoColor = "Cyan"
$WarningColor = "Yellow"

function Write-Step {
    param([string]$Text)
    Write-Host "`n🔹 $Text" -ForegroundColor $InfoColor
}

function Write-Success {
    param([string]$Text)
    Write-Host "✅ $Text" -ForegroundColor $SuccessColor
}

function Write-Error-Custom {
    param([string]$Text)
    Write-Host "❌ $Text" -ForegroundColor $ErrorColor
}

function Write-Warning-Custom {
    param([string]$Text)
    Write-Host "⚠️  $Text" -ForegroundColor $WarningColor
}

# Banner
Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor $InfoColor
Write-Host "║  🚀 Sync: Kiro → GitHub → Lovable        ║" -ForegroundColor $InfoColor
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor $InfoColor

# 1. Verificar se está em um repositório Git
Write-Step "Verificando repositório Git..."
$gitCheck = git rev-parse --is-inside-work-tree 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "Este diretório não é um repositório Git!"
    exit 1
}
Write-Success "Repositório Git encontrado"

# 2. Verificar branch atual
Write-Step "Verificando branch atual..."
$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "   Branch atual: $currentBranch" -ForegroundColor Gray

if ($currentBranch -ne $Branch) {
    Write-Warning-Custom "Você está na branch '$currentBranch', mas vai fazer push para '$Branch'"
    $confirm = Read-Host "Deseja continuar? (s/N)"
    if ($confirm -ne "s" -and $confirm -ne "S") {
        Write-Host "Operação cancelada." -ForegroundColor $WarningColor
        exit 0
    }
}

# 3. Verificar status
Write-Step "Verificando mudanças..."
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Warning-Custom "Nenhuma mudança para commitar!"
    Write-Host "   Working tree limpo." -ForegroundColor Gray
    exit 0
}

# Mostrar arquivos modificados
Write-Host "`n   Arquivos modificados:" -ForegroundColor Gray
git status --short | ForEach-Object {
    Write-Host "   $_" -ForegroundColor Gray
}

# 4. Buscar mudanças remotas
Write-Step "Buscando mudanças remotas..."
try {
    git fetch origin 2>&1 | Out-Null
    Write-Success "Fetch concluído"
} catch {
    Write-Warning-Custom "Não foi possível fazer fetch (sem conexão?)"
}

# 5. Verificar se há mudanças remotas
$localCommit = git rev-parse $Branch 2>&1
$remoteCommit = git rev-parse origin/$Branch 2>&1
if ($localCommit -ne $remoteCommit -and $LASTEXITCODE -eq 0) {
    Write-Warning-Custom "Existem mudanças remotas! Recomendado fazer pull primeiro."
    $confirm = Read-Host "Deseja fazer pull antes? (S/n)"
    if ($confirm -ne "n" -and $confirm -ne "N") {
        Write-Step "Fazendo pull..."
        git pull origin $Branch
        if ($LASTEXITCODE -ne 0) {
            Write-Error-Custom "Erro ao fazer pull! Resolva conflitos manualmente."
            exit 1
        }
        Write-Success "Pull concluído"
    }
}

# 6. Adicionar mudanças
Write-Step "Adicionando mudanças ao stage..."
git add .
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "Erro ao adicionar arquivos!"
    exit 1
}
Write-Success "Mudanças adicionadas"

# 7. Criar commit
Write-Step "Criando commit..."
Write-Host "   Mensagem: ""$Message""" -ForegroundColor Gray
git commit -m "$Message"
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "Erro ao criar commit!"
    exit 1
}
Write-Success "Commit criado"

# 8. Push para GitHub
Write-Step "Enviando para GitHub (origin/$Branch)..."
git push origin $Branch
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "Erro ao fazer push!"
    Write-Host "`n   Possíveis soluções:" -ForegroundColor $WarningColor
    Write-Host "   1. Verifique suas credenciais Git" -ForegroundColor Gray
    Write-Host "   2. Execute: git pull origin $Branch" -ForegroundColor Gray
    Write-Host "   3. Tente novamente: git push origin $Branch" -ForegroundColor Gray
    exit 1
}
Write-Success "Push concluído!"

# 9. Mensagem final
Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor $SuccessColor
Write-Host "║  ✨ Sincronização Concluída!              ║" -ForegroundColor $SuccessColor
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor $SuccessColor

Write-Host "📦 Commit enviado para GitHub" -ForegroundColor $SuccessColor
Write-Host "🔄 Lovable irá sincronizar automaticamente em 1-2 minutos" -ForegroundColor $InfoColor
Write-Host "`n🔗 Repositório: https://github.com/minhafelicidadebr/app-educ.felic-kiro-ia-junho-2026" -ForegroundColor Gray
Write-Host "🔗 Lovable: https://lovable.dev/projects/[SEU_PROJECT_ID]`n" -ForegroundColor Gray

# Mostrar últimos commits
Write-Host "📜 Últimos commits:" -ForegroundColor $InfoColor
git log --oneline -5 --color=always

Write-Host "`n"
