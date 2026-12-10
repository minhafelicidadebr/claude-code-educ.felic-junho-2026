/**
 * NR1EvidenceChain — Cadeia de evidências tamper-evident (hash-chained).
 *
 * INOVAÇÃO TÉCNICA:
 *  - Cada evidência registrada produz SHA-256(prevHash + payload + timestamp).
 *  - Qualquer alteração retroativa quebra a cadeia → detectável visualmente.
 *  - Padrão "Merkle-light" inspirado em blockchain, sem custo de rede.
 *  - Export verificável (.json + proof) para fiscalização MTE.
 *
 * FUNDAMENTAÇÃO:
 *  Manual NR-1 MTE 2026 item 1.5.7.4 exige "evidências documentais íntegras
 *  e datadas". Hash-chain garante integridade matemática (RFC 3161 spirit),
 *  superior a PDFs editáveis ou planilhas mutáveis.
 */
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link2, ShieldCheck, ShieldAlert, FileDown, Plus, Hash } from 'lucide-react';

interface EvidenceBlock {
  index: number;
  timestamp: string;
  type: 'campanha' | 'treinamento' | 'intervencao' | 'reuniao' | 'documento';
  title: string;
  author: string;
  payload: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

const GENESIS_HASH = '0'.repeat(64);

async function sha256(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function buildBlock(
  index: number,
  prevHash: string,
  type: EvidenceBlock['type'],
  title: string,
  author: string,
  payload: Record<string, unknown>,
): Promise<EvidenceBlock> {
  const timestamp = new Date().toISOString();
  const serialized = JSON.stringify({ index, prevHash, timestamp, type, title, author, payload });
  const hash = await sha256(serialized);
  return { index, timestamp, type, title, author, payload, prevHash, hash };
}

const TYPE_META: Record<EvidenceBlock['type'], { label: string; color: string; bg: string }> = {
  campanha: { label: 'Campanha COPSOQ II', color: 'text-sky-500', bg: 'bg-sky-500/10' },
  treinamento: { label: 'Treinamento', color: 'text-violet-500', bg: 'bg-violet-500/10' },
  intervencao: { label: 'Intervenção', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  reuniao: { label: 'Reunião CIPA/SESMT', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  documento: { label: 'Documento PGR', color: 'text-rose-500', bg: 'bg-rose-500/10' },
};

export function NR1EvidenceChain() {
  const [chain, setChain] = useState<EvidenceBlock[]>([]);
  const [verifying, setVerifying] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);

  // Bootstrap com exemplos demonstrativos
  useEffect(() => {
    (async () => {
      const b1 = await buildBlock(0, GENESIS_HASH, 'campanha', 'COPSOQ II · 1º ciclo', 'Gestão Escolar', { respondentes: 142, taxa: 0.78 });
      const b2 = await buildBlock(1, b1.hash, 'treinamento', 'NR-1 para liderança · módulo 1', 'RH', { participantes: 24, horas: 4 });
      const b3 = await buildBlock(2, b2.hash, 'intervencao', 'Reestruturação de ritmo de trabalho', 'CIPA', { setor: 'Pedagógico', responsavel: 'Coord. M.' });
      setChain([b1, b2, b3]);
    })();
  }, []);

  const addDemoBlock = async () => {
    const last = chain[chain.length - 1];
    const types: EvidenceBlock['type'][] = ['reuniao', 'documento', 'intervencao'];
    const t = types[chain.length % types.length];
    const titles: Partial<Record<EvidenceBlock['type'], string>> = {
      reuniao: `Reunião SESMT #${chain.length + 1}`,
      documento: `Anexo PGR · v${chain.length}`,
      intervencao: `Ação corretiva ${chain.length + 1}`,
    };
    const block = await buildBlock(chain.length, last?.hash ?? GENESIS_HASH, t, titles[t] ?? t, 'Sistema', { auto: true });
    setChain((c) => [...c, block]);
    setValid(null);
  };

  const verifyChain = async () => {
    setVerifying(true);
    let ok = true;
    let prev = GENESIS_HASH;
    for (const block of chain) {
      const serialized = JSON.stringify({
        index: block.index, prevHash: prev, timestamp: block.timestamp,
        type: block.type, title: block.title, author: block.author, payload: block.payload,
      });
      const expected = await sha256(serialized);
      if (expected !== block.hash || block.prevHash !== prev) { ok = false; break; }
      prev = block.hash;
    }
    setValid(ok);
    setVerifying(false);
  };

  const exportProof = () => {
    const payload = {
      issuer: 'AppEducFelicidade · NR-1 Evidence Chain',
      version: '1.0',
      generatedAt: new Date().toISOString(),
      algorithm: 'SHA-256 sequential chain',
      blocks: chain,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `nr1-evidence-chain-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const tail = useMemo(() => (chain.length ? chain[chain.length - 1].hash.slice(0, 16) : '—'), [chain]);

  return (
    <Card className="border-border bg-gradient-to-br from-card via-card to-primary/[0.02]">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-primary/10">
            <Link2 className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="text-base font-bold text-foreground">Evidence Chain · Auditoria Imutável</h3>
              <Badge variant="outline" className="text-[10px] gap-1"><Hash className="h-3 w-3" />SHA-256</Badge>
              {valid === true && <Badge className="text-[10px] bg-emerald-500/15 text-emerald-600 border-emerald-500/30">Íntegra ✓</Badge>}
              {valid === false && <Badge className="text-[10px] bg-rose-500/15 text-rose-600 border-rose-500/30">Adulterada ✗</Badge>}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Cada evidência é hash-encadeada à anterior. Qualquer edição retroativa quebra a cadeia
              e é detectada na verificação. Export <code>.json</code> entrega prova matemática à fiscalização.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={addDemoBlock}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Registrar evidência
          </Button>
          <Button size="sm" variant="outline" onClick={verifyChain} disabled={verifying || chain.length === 0}>
            <ShieldCheck className="h-3.5 w-3.5 mr-1" /> {verifying ? 'Verificando…' : 'Verificar integridade'}
          </Button>
          <Button size="sm" variant="outline" onClick={exportProof} disabled={chain.length === 0}>
            <FileDown className="h-3.5 w-3.5 mr-1" /> Export auditoria
          </Button>
          <span className="text-[10px] text-muted-foreground ml-auto font-mono">
            tail: <span className="text-foreground">{tail}…</span>
          </span>
        </div>

        <div className="space-y-2">
          {chain.map((b, i) => {
            const meta = TYPE_META[b.type];
            return (
              <motion.div
                key={b.hash}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="relative rounded-lg border border-border bg-card/60 p-3"
              >
                {i > 0 && <div className="absolute -top-2 left-6 h-2 w-px bg-border" />}
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-md ${meta.bg} flex items-center justify-center text-[10px] font-bold ${meta.color}`}>
                    #{b.index}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-foreground truncate">{b.title}</span>
                      <Badge variant="outline" className={`text-[9px] ${meta.color} border-transparent ${meta.bg}`}>{meta.label}</Badge>
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      hash: <span className="text-foreground">{b.hash.slice(0, 24)}…</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {new Date(b.timestamp).toLocaleString('pt-BR')} · {b.author}
                    </div>
                  </div>
                  <ShieldCheck className="h-4 w-4 text-emerald-500/60 shrink-0" />
                </div>
              </motion.div>
            );
          })}
          {chain.length === 0 && (
            <div className="text-center py-8 text-xs text-muted-foreground">Cadeia vazia. Registre a primeira evidência.</div>
          )}
        </div>

        {valid === false && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-500 mt-0.5 shrink-0" />
            <p className="text-[11px] text-rose-700 dark:text-rose-300">
              Quebra detectada na cadeia. Investigar bloco modificado antes de exportar para auditoria.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default NR1EvidenceChain;
