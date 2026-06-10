# 🏥 SRE Health Check - Edge Function

Edge function que monitora a saúde de todas as 17 edge functions da plataforma.

---

## 🎯 **O que faz**

1. ✅ Faz ping em todas as 17 edge functions em paralelo
2. ✅ Mede tempo de resposta (P50, timeout)
3. ✅ Classifica status: `ok`, `degraded`, `down`
4. ✅ Insere resultados em `sre_function_health`
5. ✅ Calcula e atualiza SLA por organização
6. ✅ Limpa snapshots antigos (>90 dias)

---

## ⚙️ **Configuração**

### **1. Deploy da Function**

```bash
# Via Supabase CLI
supabase functions deploy sre-health-check

# Ou via Lovable (auto-deploy no push)
git push origin main
```

### **2. Configurar Variáveis de Ambiente**

No Supabase Dashboard:
- `SUPABASE_URL` - Auto-configurado
- `SUPABASE_SERVICE_ROLE_KEY` - Auto-configurado

### **3. Configurar Cron Job**

A migration `20260609234327_sre_cron_scheduler.sql` configura automaticamente o pg_cron.

**Se precisar configurar manualmente:**

1. Vá em Supabase Dashboard → Database → Custom Postgres Configuration
2. Adicione:
   ```
   app.supabase_url = https://[SEU_PROJECT_REF].supabase.co
   app.service_role_key = [SUA_SERVICE_ROLE_KEY]
   ```

3. Execute a migration ou manualmente:
   ```sql
   SELECT cron.schedule(
     'sre-health-check',
     '*/5 * * * *',  -- A cada 5 minutos
     $$
     SELECT net.http_post(
       url := current_setting('app.supabase_url') || '/functions/v1/sre-health-check',
       headers := jsonb_build_object(
         'Authorization', 'Bearer ' || current_setting('app.service_role_key'),
         'Content-Type', 'application/json'
       ),
       body := '{}'::jsonb
     )
     $$
   );
   ```

---

## 🧪 **Testar**

### **Teste Manual via SQL**
```sql
-- Trigger único
SELECT trigger_health_check_manual();

-- Ver status do cron
SELECT * FROM sre_cron_status;

-- Ver últimas execuções
SELECT * FROM cron.job_run_details 
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'sre-health-check')
ORDER BY start_time DESC LIMIT 10;
```

### **Teste via cURL**
```bash
curl -X POST \
  https://[PROJECT_REF].supabase.co/functions/v1/sre-health-check \
  -H "Authorization: Bearer [SERVICE_ROLE_KEY]" \
  -H "Content-Type: application/json" \
  -d '{}'
```

### **Resposta Esperada**
```json
{
  "success": true,
  "summary": {
    "ok": 15,
    "degraded": 2,
    "down": 0,
    "checked_at": "2026-06-09T23:45:00.000Z"
  }
}
```

---

## 📊 **Classificação de Status**

| Status | Condição | Dashboard |
|--------|----------|-----------|
| `ok` | HTTP 2xx + resposta < 3s | 🟢 Verde |
| `degraded` | HTTP 4xx OU resposta > 3s | 🟡 Amarelo |
| `down` | HTTP 5xx OU timeout (>5s) OU erro de rede | 🔴 Vermelho |

---

## 🗄️ **Dados Gerados**

### **Tabela: `sre_function_health`**
```sql
SELECT * FROM sre_function_health
WHERE function_name = 'ai-mentor'
ORDER BY checked_at DESC
LIMIT 10;
```

### **Tabela: `sre_sla_records`**
```sql
SELECT * FROM sre_sla_records
WHERE period_start >= DATE_TRUNC('month', CURRENT_DATE)
ORDER BY actual_uptime ASC;
```

---

## 🔧 **Troubleshooting**

### **Cron não está rodando**
```sql
-- Verificar se está ativo
SELECT * FROM cron.job WHERE jobname = 'sre-health-check';

-- Ver erros
SELECT * FROM cron.job_run_details 
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'sre-health-check')
  AND status = 'failed'
ORDER BY start_time DESC;
```

### **Functions sempre aparecem como 'degraded'**
- Verifique se as functions aceitam POST com `health_check: true`
- Adicione handler para health checks nas functions:
  ```typescript
  if (req.headers.get('x-health-check') === 'true') {
    return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
  }
  ```

### **Timeout frequente**
- Aumentar `FUNCTION_TIMEOUT_MS` (padrão: 5000ms)
- Verificar performance das functions
- Ver logs das functions no Supabase Dashboard

### **SLA não atualiza**
- Verificar se existem organizações: `SELECT * FROM organizations LIMIT 5;`
- Verificar incidentes resolvidos: `SELECT * FROM sre_incidents WHERE resolved_at IS NOT NULL;`

---

## 📅 **Agendamento**

| Frequência | Cron Expression | Descrição |
|------------|-----------------|-----------|
| ✅ A cada 5min | `*/5 * * * *` | Produção (padrão) |
| A cada 1min | `*/1 * * * *` | Debug (aumenta custos) |
| A cada 15min | `*/15 * * * *` | Economia de recursos |
| Apenas dias úteis | `*/5 9-18 * * 1-5` | 9h-18h, seg-sex |

**Alterar frequência:**
```sql
SELECT cron.unschedule('sre-health-check');
SELECT cron.schedule('sre-health-check', '*/15 * * * *', $$...$$);
```

---

## 📈 **Métricas**

### **Por Function**
```sql
SELECT 
  function_name,
  COUNT(*) as checks,
  AVG(response_ms) as avg_ms,
  MAX(response_ms) as max_ms,
  COUNT(CASE WHEN status = 'ok' THEN 1 END) as ok_count,
  COUNT(CASE WHEN status = 'degraded' THEN 1 END) as degraded_count,
  COUNT(CASE WHEN status = 'down' THEN 1 END) as down_count
FROM sre_function_health
WHERE checked_at >= NOW() - INTERVAL '24 hours'
GROUP BY function_name
ORDER BY avg_ms DESC;
```

### **Uptime por Function**
```sql
SELECT 
  function_name,
  ROUND(
    COUNT(CASE WHEN status = 'ok' THEN 1 END)::numeric / COUNT(*)::numeric * 100,
    2
  ) as uptime_pct
FROM sre_function_health
WHERE checked_at >= NOW() - INTERVAL '7 days'
GROUP BY function_name
ORDER BY uptime_pct ASC;
```

---

## 🚀 **Otimizações**

### **Performance**
- Checks em paralelo (Promise.all)
- Timeout agressivo (5s)
- Upsert de SLA (não insert)
- Cleanup automático

### **Custos**
- Executa em ~2-3s total
- A cada 5min = 288 execuções/dia
- ~8,640 execuções/mês
- Dentro do free tier Supabase (500K invocações/mês)

### **Escalabilidade**
- Adicionar nova function: apenas incluir em `FUNCTIONS_TO_CHECK`
- Sem locks de banco (INSERT-only em health, UPSERT em SLA)
- Idempotente (pode rodar múltiplas vezes sem efeito colateral)

---

## 📚 **Referências**

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [pg_cron Extension](https://github.com/citusdata/pg_cron)
- [SRE Observability Contract](../../../docs/engineering/observability-contract.md)

---

**Última atualização**: Junho 2026  
**Versão**: 1.0.0  
**Status**: ✅ Production Ready
