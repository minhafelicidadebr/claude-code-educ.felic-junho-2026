// ============================================================
// SPRINT 7 UI: API Keys Manager — Enterprise REST API
// ============================================================
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Key, Plus, Copy, AlertTriangle, Activity, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { untypedDb } from '@/integrations/supabase/untyped';

interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  rate_limit_per_minute: number;
  created_at: string;
  expires_at: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
}

const AVAILABLE_SCOPES = [
  { id: "read:users", label: "Ler usuários" },
  { id: "read:diagnostics", label: "Ler diagnósticos" },
  { id: "read:gamification", label: "Ler gamificação" },
  { id: "read:reports", label: "Ler relatórios" },
  { id: "write:checkins", label: "Criar check-ins" },
  { id: "write:webhooks", label: "Receber webhooks" },
  // Bloco F — API Gateway pública v1 (supabase/functions/api-v1)
  { id: "read:wellbeing", label: "Ler índice de florescimento (agregado, k-anonimato)" },
  { id: "read:nr1", label: "Ler inventário e score de compliance NR-1" },
  { id: "verify:credentials", label: "Verificar credenciais públicas" },
];

const AdminApiKeys: React.FC = () => {
  const { user } = useSupabaseAuth();
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [rateLimit, setRateLimit] = useState(60);

  const keysQuery = useQuery<ApiKey[]>({
    queryKey: ["api-keys", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("api_keys")
        .select("id, name, key_prefix, scopes, rate_limit_per_minute, created_at, expires_at, last_used_at, revoked_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as Array<Omit<ApiKey, 'scopes'> & { scopes: string[] | { scopes?: string[] } | null }>).map((k) => ({
        ...k,
        scopes: Array.isArray(k.scopes) ? k.scopes : (k.scopes?.scopes ?? []),
      }));
    },
  });

  const createKey = useMutation({
    mutationFn: async () => {
      // Generate cryptographically random key client-side; only hash stored
      const raw = "rdb_" + Array.from(crypto.getRandomValues(new Uint8Array(24)))
        .map((b) => b.toString(16).padStart(2, "0")).join("");
      const prefix = raw.slice(0, 12);
      const encoder = new TextEncoder();
      const hashBuf = await crypto.subtle.digest("SHA-256", encoder.encode(raw));
      const hash = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");

      const { data: profile } = await untypedDb
        .from("profiles").select("school_id").eq("user_id", user!.id).single();
      if (!profile?.school_id) throw new Error("Sem escola vinculada");

      const { error } = await untypedDb.from("api_keys").insert({
        name, key_prefix: prefix, key_hash: hash, scopes: selectedScopes,
        rate_limit_per_minute: rateLimit, school_id: profile.school_id, created_by: user!.id,
      });
      if (error) throw error;
      return raw;
    },
    onSuccess: (raw) => {
      setNewKeyValue(raw);
      setName(""); setSelectedScopes([]); setRateLimit(60);
      qc.invalidateQueries({ queryKey: ["api-keys"] });
    },
  });

  const revokeKey = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await untypedDb.from("api_keys")
        .update({ revoked_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Key className="h-8 w-8 text-primary" />
            API Keys
          </h1>
          <p className="text-muted-foreground mt-1">
            Chaves para integração com sistemas externos via REST API
          </p>
        </div>
        <Button onClick={() => { setCreateOpen(true); setNewKeyValue(null); }}>
          <Plus className="h-4 w-4 mr-2" /> Nova chave
        </Button>
      </header>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Segurança</AlertTitle>
        <AlertDescription>
          Chaves são exibidas <strong>apenas uma vez</strong> no momento da criação. Armazenamos
          somente o hash SHA-256. Trate como senha — nunca commit em repositórios.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Chaves ativas ({keysQuery.data?.filter((k) => !k.revoked_at).length ?? 0})</CardTitle>
          <CardDescription>Rate-limit baseado em janela deslizante de 1 minuto</CardDescription>
        </CardHeader>
        <CardContent>
          {keysQuery.isLoading ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Carregando…</p>
          ) : !keysQuery.data?.length ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nenhuma chave criada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Prefixo</TableHead>
                  <TableHead>Escopos</TableHead>
                  <TableHead className="text-right">Rate-limit</TableHead>
                  <TableHead>Último uso</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keysQuery.data.map((k) => (
                  <TableRow key={k.id}>
                    <TableCell className="font-medium">{k.name}</TableCell>
                    <TableCell className="font-mono text-xs">{k.key_prefix}…</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {k.scopes?.slice(0, 3).map((s) => (
                          <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                        ))}
                        {k.scopes?.length > 3 && <Badge variant="outline" className="text-[10px]">+{k.scopes.length - 3}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{k.rate_limit_per_minute}/min</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {k.last_used_at ? formatDistanceToNow(new Date(k.last_used_at), { locale: ptBR, addSuffix: true }) : "Nunca"}
                    </TableCell>
                    <TableCell>
                      {k.revoked_at ? (
                        <Badge variant="destructive">Revogada</Badge>
                      ) : (
                        <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700">Ativa</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {!k.revoked_at && (
                        <Button variant="ghost" size="sm" onClick={() => revokeKey.mutate(k.id)} title="Revogar">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{newKeyValue ? "Chave criada" : "Nova API Key"}</DialogTitle>
            <DialogDescription>
              {newKeyValue
                ? "Copie agora — não será mostrada novamente."
                : "Configure escopos mínimos necessários (princípio do menor privilégio)."}
            </DialogDescription>
          </DialogHeader>

          {newKeyValue ? (
            <div className="space-y-3">
              <div className="p-3 rounded-md bg-muted font-mono text-xs break-all border-2 border-amber-500/50">
                {newKeyValue}
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  navigator.clipboard.writeText(newKeyValue);
                  toast({ title: "Copiado!" });
                }}
              >
                <Copy className="h-4 w-4 mr-2" /> Copiar chave
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label>Nome descritivo</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex: Sistema RH integração" />
              </div>
              <div>
                <Label>Rate limit (requisições/minuto)</Label>
                <Input type="number" min={1} max={1000} value={rateLimit} onChange={(e) => setRateLimit(+e.target.value)} />
              </div>
              <div>
                <Label className="mb-2 block">Escopos</Label>
                <div className="space-y-2">
                  {AVAILABLE_SCOPES.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox
                        checked={selectedScopes.includes(s.id)}
                        onCheckedChange={(c) =>
                          setSelectedScopes((prev) =>
                            c ? [...prev, s.id] : prev.filter((x) => x !== s.id)
                          )
                        }
                      />
                      <span className="font-mono text-xs">{s.id}</span>
                      <span className="text-muted-foreground">— {s.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            {newKeyValue ? (
              <Button onClick={() => { setCreateOpen(false); setNewKeyValue(null); }}>Concluir</Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancelar</Button>
                <Button
                  onClick={() => createKey.mutate()}
                  disabled={!name || selectedScopes.length === 0 || createKey.isPending}
                >
                  Criar chave
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminApiKeys;
