# 📚 Comandos Git Úteis - Referência Rápida

## 🚀 Comandos Mais Usados

### **Ver Status**
```bash
git status                    # Ver arquivos modificados
git status --short            # Ver status resumido
git log --oneline -10         # Ver últimos 10 commits
git log --graph --oneline     # Ver histórico visual
```

### **Adicionar e Commitar**
```bash
git add .                                    # Adicionar todos os arquivos
git add src/components/                      # Adicionar pasta específica
git add src/components/MyComponent.tsx       # Adicionar arquivo específico

git commit -m "mensagem"                     # Commitar com mensagem
git commit -am "mensagem"                    # Add + commit (só tracked files)
```

### **Push e Pull**
```bash
git push origin main                         # Enviar para GitHub
git push origin feature/minha-branch         # Enviar branch específica
git push -u origin feature/nova-branch       # Primeira vez de nova branch

git pull origin main                         # Baixar mudanças do GitHub
git fetch origin                             # Buscar sem fazer merge
```

---

## 🌿 Trabalhando com Branches

### **Criar e Mudar Branches**
```bash
git branch                                   # Listar branches locais
git branch -a                                # Listar todas (local + remote)

git checkout -b feature/nova-funcionalidade  # Criar e mudar para nova branch
git checkout main                            # Voltar para main
git checkout -                               # Voltar para branch anterior

git branch -d feature/antiga                 # Deletar branch local
git push origin --delete feature/antiga      # Deletar branch remota
```

### **Merge**
```bash
git checkout main                            # Ir para main
git merge feature/minha-branch               # Fazer merge da feature
git push origin main                         # Enviar merge para GitHub
```

---

## 🔍 Ver Diferenças

```bash
git diff                                     # Ver mudanças não staged
git diff --staged                            # Ver mudanças staged
git diff HEAD                                # Ver todas as mudanças

git diff src/App.tsx                         # Ver diff de arquivo específico
git diff main..feature/branch                # Comparar branches

git show HEAD                                # Ver último commit
git show abc123                              # Ver commit específico
```

---

## ⏪ Desfazer Mudanças

### **Desfazer Mudanças Locais (não commitadas)**
```bash
git checkout -- arquivo.tsx                  # Descartar mudanças em arquivo
git checkout .                               # Descartar todas as mudanças
git restore arquivo.tsx                      # Descartar mudanças (Git 2.23+)
git restore .                                # Descartar todas
```

### **Desfazer Staging (unstage)**
```bash
git reset HEAD arquivo.tsx                   # Remover do stage
git reset HEAD .                             # Remover tudo do stage
git restore --staged arquivo.tsx             # Remover do stage (Git 2.23+)
```

### **Desfazer Commits**
```bash
git reset --soft HEAD~1                      # Desfaz commit, mantém mudanças staged
git reset --mixed HEAD~1                     # Desfaz commit, mantém mudanças unstaged
git reset --hard HEAD~1                      # ⚠️ PERIGOSO: Apaga commit e mudanças

git revert HEAD                              # Criar novo commit que reverte o último
git revert abc123                            # Reverter commit específico
```

---

## 🔄 Sincronizar com Remoto

```bash
# Atualizar branch local com remota
git fetch origin                             # Buscar mudanças
git merge origin/main                        # Fazer merge

# Ou fazer tudo de uma vez
git pull origin main                         # Fetch + merge

# Se houver conflitos
git status                                   # Ver arquivos em conflito
# Editar arquivos e resolver conflitos manualmente
git add .                                    # Marcar como resolvidos
git commit                                   # Finalizar merge

# Forçar pull (⚠️ cuidado, apaga mudanças locais)
git fetch origin
git reset --hard origin/main
```

---

## 🏷️ Tags

```bash
git tag                                      # Listar tags
git tag v1.0.0                               # Criar tag
git tag -a v1.0.0 -m "Versão 1.0.0"         # Tag anotada

git push origin v1.0.0                       # Enviar tag específica
git push origin --tags                       # Enviar todas as tags

git tag -d v1.0.0                            # Deletar tag local
git push origin --delete v1.0.0              # Deletar tag remota
```

---

## 🔍 Buscar e Histórico

```bash
git log --oneline                            # Histórico resumido
git log --graph --all --oneline              # Histórico visual de todas branches
git log --author="Nome"                      # Commits de autor específico
git log --since="2 weeks ago"                # Commits recentes
git log --until="2024-01-01"                 # Commits até data

git log -p                                   # Mostrar diffs em cada commit
git log --stat                               # Mostrar estatísticas

git blame arquivo.tsx                        # Ver quem modificou cada linha
git log -- arquivo.tsx                       # Histórico de arquivo específico
```

---

## 🧹 Limpeza

```bash
git clean -n                                 # Ver arquivos untracked (dry-run)
git clean -f                                 # Remover arquivos untracked
git clean -fd                                # Remover arquivos e diretórios untracked

git gc                                       # Garbage collection (limpar repo)
git prune                                    # Remover objetos inacessíveis
```

---

## ⚙️ Configuração

```bash
# Configuração local (apenas este projeto)
git config user.name "Seu Nome"
git config user.email "seu@email.com"

# Configuração global (todos os projetos)
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"

# Ver configurações
git config --list                            # Todas as configs
git config user.name                         # Config específica
git config --global --list                   # Configs globais

# Alias úteis
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.lg "log --graph --oneline --all"
```

---

## 🆘 Emergências

### **Commit Acidental**
```bash
git reset --soft HEAD~1                      # Desfaz commit, mantém mudanças
```

### **Push Acidental**
```bash
git revert HEAD                              # Cria commit que desfaz
git push origin main                         # Push do revert
```

### **Perdi Tudo!**
```bash
git reflog                                   # Ver histórico completo de ações
git reset --hard abc123                      # Voltar para commit específico
```

### **Conflitos de Merge**
```bash
git merge --abort                            # Cancelar merge
git rebase --abort                           # Cancelar rebase
```

### **Branch Desatualizada**
```bash
git fetch origin
git rebase origin/main                       # Rebase na main atualizada
# Ou
git merge origin/main                        # Merge da main atualizada
```

---

## 📝 Mensagens de Commit Convencionais

```
feat: nova funcionalidade
fix: correção de bug
docs: documentação
style: formatação (sem mudança de lógica)
refactor: refatoração
test: testes
chore: manutenção
perf: performance
ci: CI/CD
build: build system
revert: reverter commit anterior
```

### **Exemplos**
```bash
git commit -m "feat: adiciona autenticação OAuth"
git commit -m "fix: corrige cálculo de pontos no quiz"
git commit -m "docs: atualiza README com instruções de deploy"
git commit -m "refactor: melhora performance do dashboard"
git commit -m "test: adiciona testes unitários para AuthContext"
git commit -m "chore: atualiza dependências"
```

---

## 🔗 Remotes

```bash
git remote -v                                # Ver remotes configurados
git remote add origin URL                    # Adicionar remote
git remote remove origin                     # Remover remote
git remote rename origin upstream            # Renomear remote

git fetch origin                             # Buscar de remote específico
git push origin main                         # Push para remote específico
```

---

## 💡 Dicas Avançadas

### **Stash (Guardar mudanças temporariamente)**
```bash
git stash                                    # Guardar mudanças
git stash save "descrição"                   # Guardar com descrição
git stash list                               # Listar stashes
git stash pop                                # Aplicar e remover último stash
git stash apply                              # Aplicar sem remover
git stash drop                               # Remover último stash
git stash clear                              # Limpar todos os stashes
```

### **Cherry-pick (Aplicar commit específico)**
```bash
git cherry-pick abc123                       # Aplicar commit específico
git cherry-pick abc123..def456               # Aplicar range de commits
```

### **Rebase Interativo**
```bash
git rebase -i HEAD~3                         # Editar últimos 3 commits
# Opções: pick, reword, edit, squash, fixup, drop
```

### **Buscar em Conteúdo**
```bash
git grep "texto"                             # Buscar em working tree
git log -S "texto"                           # Buscar em histórico
```

---

## 🎯 Workflow Kiro → GitHub → Lovable

### **Método Rápido (Script)**
```powershell
.\sync-to-lovable.ps1 "feat: sua mensagem"
```

### **Método Manual**
```bash
git status                                   # 1. Ver mudanças
git add .                                    # 2. Adicionar tudo
git commit -m "feat: sua mensagem"           # 3. Commitar
git pull origin main                         # 4. Sincronizar (opcional)
git push origin main                         # 5. Enviar para GitHub
# 6. Lovable sincroniza automaticamente em 1-2 minutos ✨
```

---

**💡 Dica**: Use `git status` frequentemente para saber onde você está!
