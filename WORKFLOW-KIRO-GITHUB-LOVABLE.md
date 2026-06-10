# 🔄 Workflow: Kiro → GitHub → Lovable

Este documento explica como trabalhar localmente no Kiro e sincronizar automaticamente com GitHub e Lovable.

---

## 📋 **Pré-requisitos**

1. ✅ Git configurado localmente
2. ✅ Acesso ao repositório GitHub: `minhafelicidadebr/app-educ.felic-kiro-ia-junho-2026`
3. ✅ Projeto conectado ao Lovable
4. ✅ Credenciais Git (SSH ou HTTPS token)

---

## 🚀 **Fluxo de Trabalho**

### **1. Trabalhar Localmente no Kiro**

Quando você fizer alterações no código através do Kiro:
- Editar arquivos
- Criar novos componentes
- Modificar configurações
- etc.

### **2. Revisar Mudanças**

```bash
# Ver arquivos modificados
git status

# Ver diferenças detalhadas
git diff

# Ver diferenças de um arquivo específico
git diff src/components/MyComponent.tsx
```

### **3. Commitar e Push para GitHub**

```bash
# Adicionar arquivos modificados
git add .

# Ou adicionar arquivos específicos
git add src/components/MyComponent.tsx src/pages/NewPage.tsx

# Criar commit com mensagem descritiva
git commit -m "feat: adiciona novo componente de dashboard"

# Enviar para GitHub
git push origin main
```

### **4. Lovable Sincroniza Automaticamente**

O Lovable monitora o repositório GitHub e:
- ✅ Detecta novos commits
- ✅ Sincroniza automaticamente
- ✅ Atualiza o preview/deploy
- ⏱️ Geralmente leva 1-2 minutos

---

## 🤖 **Script Automatizado**

Criamos um script helper para facilitar o processo. Use assim:

### **Windows (PowerShell)**
```powershell
.\sync-to-lovable.ps1 "mensagem do commit"
```

### **Exemplo**
```powershell
.\sync-to-lovable.ps1 "adiciona filtros na página de relatórios"
```

O script faz automaticamente:
1. ✅ Adiciona todas as mudanças
2. ✅ Cria commit com sua mensagem
3. ✅ Faz push para GitHub
4. ✅ Mostra status
5. ✅ Lovable sincroniza automaticamente após o push

---

## 📝 **Convenção de Commits (Recomendado)**

Use prefixos semânticos para organizar o histórico:

```bash
feat:     Nova funcionalidade
fix:      Correção de bug
docs:     Documentação
style:    Formatação (sem mudança de lógica)
refactor: Refatoração de código
test:     Adiciona ou corrige testes
chore:    Tarefas de manutenção
perf:     Melhorias de performance
```

### **Exemplos**
```bash
git commit -m "feat: adiciona autenticação com Google"
git commit -m "fix: corrige cálculo de streak no check-in"
git commit -m "docs: atualiza README com instruções de deploy"
git commit -m "refactor: melhora performance do GamificationContext"
git commit -m "chore: atualiza dependências do projeto"
```

---

## 🔀 **Trabalhando com Branches**

### **Criar Feature Branch**
```bash
# Criar e mudar para nova branch
git checkout -b feature/novo-dashboard

# Fazer alterações e commitar
git add .
git commit -m "feat: cria novo dashboard de analytics"

# Push da branch para GitHub
git push origin feature/novo-dashboard
```

### **Voltar para Main**
```bash
git checkout main
```

### **Merge via Pull Request (Recomendado)**
1. Push da branch para GitHub
2. Criar Pull Request no GitHub
3. Revisar código
4. Merge para main
5. Lovable sincroniza automaticamente após merge

---

## 🔄 **Sincronizar com Mudanças Remotas**

Se alguém fez alterações no Lovable ou outro dev fez push:

```bash
# Buscar e baixar mudanças
git pull origin main

# Ou se houver conflitos
git fetch origin
git merge origin/main
```

---

## ⚠️ **Importante**

### **Conflitos com .env**
- ⚠️ `.env` é auto-gerenciado pelo Lovable
- ✅ Nunca commite `.env` (já está no `.gitignore`)
- ✅ Use `.env.example` para documentar variáveis

### **Evitar Perda de Trabalho**
```bash
# Sempre pull antes de push
git pull origin main
git push origin main
```

### **Verificar Estado do Repositório**
```bash
# Ver histórico
git log --oneline -10

# Ver branch atual
git branch

# Ver status completo
git status
```

---

## 🆘 **Solução de Problemas**

### **Erro: "failed to push"**
```bash
# Alguém fez push antes de você
git pull origin main
git push origin main
```

### **Desfazer Último Commit (sem perder mudanças)**
```bash
git reset --soft HEAD~1
```

### **Desfazer Mudanças em Arquivo**
```bash
git checkout -- src/components/MyComponent.tsx
```

### **Ver Diferenças Antes de Commitar**
```bash
git diff
```

---

## 🎯 **Workflow Recomendado Diário**

```bash
# 1. Começar o dia - atualizar código
git pull origin main

# 2. Trabalhar no Kiro (fazer alterações)

# 3. Revisar mudanças
git status
git diff

# 4. Commitar e push
git add .
git commit -m "feat: descrição das mudanças"
git push origin main

# 5. Verificar Lovable (1-2 minutos depois)
# ✅ Deploy automático aconteceu
```

---

## 🔗 **Links Úteis**

- **GitHub Repo**: https://github.com/minhafelicidadebr/app-educ.felic-kiro-ia-junho-2026
- **Lovable Dashboard**: https://lovable.dev/projects/[SEU_PROJECT_ID]
- **Git Docs**: https://git-scm.com/doc

---

## 📞 **Suporte**

Se tiver problemas:
1. Verifique `git status`
2. Verifique `git log --oneline -5`
3. Consulte este guia
4. Use o script automatizado `sync-to-lovable.ps1`

---

**Última atualização**: Junho 2026
