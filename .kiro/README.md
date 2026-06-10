# 🎯 Configuração Kiro → GitHub → Lovable

Este diretório contém configurações do Kiro para o projeto.

## 📂 Estrutura

```
.kiro/
├── README.md          # Este arquivo
└── settings/          # Configurações (MCP, etc.)
```

## 🔄 Workflow Configurado

O projeto está configurado para sincronização automática:

```
Kiro (local) → Git commit → GitHub → Lovable (auto-deploy)
```

## 🚀 Como Usar

Veja os guias na raiz do projeto:
- [QUICK-START.md](../QUICK-START.md) - Início rápido
- [WORKFLOW-KIRO-GITHUB-LOVABLE.md](../WORKFLOW-KIRO-GITHUB-LOVABLE.md) - Guia completo

## 🤖 Scripts Disponíveis

Execute na raiz do projeto:
```powershell
.\sync-to-lovable.ps1 "sua mensagem de commit"
```
