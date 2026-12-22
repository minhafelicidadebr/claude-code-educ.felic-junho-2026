import { csvCell } from '@/lib/security/csv-cell';
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Download, Eye, ChevronLeft, ChevronRight, Filter, ScrollText, Copy, Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { untypedDb } from '@/integrations/supabase/untyped';

const PAGE_SIZE = 50;

const ACTION_COLORS: Record<string, string> = {
  create_school: 'bg-emerald-500/20 text-emerald-400',
  export_report: 'bg-sky-500/20 text-sky-400',
  access_denied: 'bg-rose-500/20 text-rose-400',
  award_certification: 'bg-amber-500/20 text-amber-400',
  export_report_pdf: 'bg-violet-500/20 text-violet-400',
  school_created: 'bg-emerald-500/20 text-emerald-400',
};

const ACTION_OPTIONS = [
  { value: 'all', label: 'Todas as ações' },
  { value: 'create_school', label: 'Criar escola' },
  { value: 'school_created', label: 'Escola criada' },
  { value: 'export_report', label: 'Exportar relatório' },
  { value: 'access_denied', label: 'Acesso negado' },
  { value: 'award_certification', label: 'Certificação' },
  { value: 'export_report_pdf', label: 'Exportar PDF' },
];

/** Linha de `get_audit_log_filtered` (RPC fora do types.ts gerado). */
interface AuditRow {
  id: string;
  created_at: string;
  user_name: string | null;
  action: string;
  resource: string | null;
  metadata: unknown;
  total_count: number;
}

const buildCSV = (rows: AuditRow[]) => {
  const headers = ['Data/Hora', 'Usuário', 'Ação', 'Recurso', 'Metadata'];
  const lines = rows.map(r => [
    new Date(r.created_at).toLocaleString('pt-BR'),
    r.user_name, r.action, r.resource || '',
    JSON.stringify(r.metadata ?? {}),
  ].map(csvCell).join(','));
  return [headers.join(','), ...lines].join('\n');
};

const AdminAuditLog: React.FC = () => {
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0]);
  const [detailRow, setDetailRow] = useState<AuditRow | null>(null);

  const { data: rows = [], isLoading, refetch } = useQuery({
    queryKey: ['audit-log', actionFilter, dateFrom, dateTo, page],
    queryFn: async () => {
      const { data } = await untypedDb.rpc('get_audit_log_filtered', {
        p_action: actionFilter === 'all' ? null : actionFilter,
        p_from: dateFrom,
        p_to: dateTo,
        p_limit: PAGE_SIZE,
        p_offset: page * PAGE_SIZE,
      });
      return (data || []) as AuditRow[];
    },
  });

  const totalCount = rows.length > 0 ? rows[0].total_count : 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const handleExportCSV = () => {
    if (!rows.length) return;
    const csv = buildCSV(rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${dateFrom}-${dateTo}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado com sucesso!');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <ScrollText className="h-6 w-6 text-primary" /> Trilha de Auditoria
          </h1>
          <p className="text-sm text-muted-foreground">Rastreabilidade institucional NR-1/LGPD</p>
        </div>
        <Button onClick={handleExportCSV} disabled={!rows.length} variant="outline">
          <Download className="h-4 w-4 mr-2" /> Exportar CSV
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="auditoria-de" className="text-xs text-muted-foreground block mb-1">De</label>
              <Input id="auditoria-de" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-36" />
            </div>
            <div>
              <label htmlFor="auditoria-ate" className="text-xs text-muted-foreground block mb-1">Até</label>
              <Input id="auditoria-ate" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-36" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Ação</label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ACTION_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => { setPage(0); refetch(); }}>
              <Filter className="h-4 w-4 mr-1" /> Filtrar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10" />)}
            </div>
          ) : rows.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">Nenhum evento encontrado para o período</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                    <th className="text-left py-3 px-4">Data/Hora</th>
                    <th className="text-left py-3 px-4">Usuário</th>
                    <th className="text-left py-3 px-4">Ação</th>
                    <th className="text-left py-3 px-4">Recurso</th>
                    <th className="text-center py-3 px-4">Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2.5 px-4 text-muted-foreground text-xs whitespace-nowrap">
                        {format(new Date(row.created_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                      </td>
                      <td className="py-2.5 px-4 text-foreground">{row.user_name}</td>
                      <td className="py-2.5 px-4">
                        <Badge className={`${ACTION_COLORS[row.action] || 'bg-muted text-muted-foreground'} border-0 text-[10px]`}>
                          {row.action}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 text-muted-foreground text-xs">{row.resource || '--'}</td>
                      <td className="py-2.5 px-4 text-center">
                        <Button size="icon" aria-label="Ver detalhes do registro" variant="ghost" onClick={() => setDetailRow(row)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-border">
              <span className="text-xs text-muted-foreground">{totalCount} registros</span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground">{page + 1} / {totalPages}</span>
                <Button size="sm" variant="outline" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={!!detailRow} onOpenChange={() => setDetailRow(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes do Evento</DialogTitle>
          </DialogHeader>
          {detailRow && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">Ação:</span> <strong className="text-foreground">{detailRow.action}</strong></div>
                <div><span className="text-muted-foreground">Usuário:</span> <strong className="text-foreground">{detailRow.user_name}</strong></div>
                <div><span className="text-muted-foreground">Recurso:</span> <strong className="text-foreground">{detailRow.resource || '--'}</strong></div>
                <div><span className="text-muted-foreground">Data:</span> <strong className="text-foreground">{format(new Date(detailRow.created_at), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}</strong></div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground font-bold uppercase">Metadata JSON</span>
                  <Button size="sm" variant="ghost" onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(detailRow.metadata, null, 2));
                    toast.success('JSON copiado!');
                  }}>
                    <Copy className="h-3 w-3 mr-1" /> Copiar
                  </Button>
                </div>
                <pre className="bg-muted/50 p-3 rounded-lg text-xs overflow-auto max-h-64 text-muted-foreground">
                  {JSON.stringify(detailRow.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAuditLog;
