import React from 'react';
import { motion } from 'framer-motion';
import { useOrganization } from '@/hooks/useOrganization';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Users, Zap, Heart, Award, Trophy, Plus, Globe } from 'lucide-react';

const CERT_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  bronze: { bg: 'bg-orange-500/10', text: 'text-orange-400', label: 'Bronze' },
  prata: { bg: 'bg-slate-400/10', text: 'text-slate-400', label: 'Prata' },
  ouro: { bg: 'bg-amber-500/10', text: 'text-amber-400', label: 'Ouro' },
  none: { bg: 'bg-muted', text: 'text-muted-foreground', label: 'Sem nível' },
};

const OrgDashboard = () => {
  const { org, hasOrg, dashboard, dashLoading, schools, isOrgAdmin } = useOrganization();
  const navigate = useNavigate();

  if (!hasOrg) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto" />
            <h2 className="text-lg font-bold text-foreground">Sem organização vinculada</h2>
            <p className="text-sm text-muted-foreground">
              Sua escola ainda não faz parte de uma rede educacional. Entre em contato com o administrador da rede para vincular.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const metrics = [
    { label: 'Escolas', value: dashboard?.total_schools || 0, icon: Building2, color: 'text-blue-400' },
    { label: 'Usuários', value: dashboard?.total_users || 0, icon: Users, color: 'text-emerald-400' },
    { label: 'XP Total', value: (dashboard?.total_xp || 0).toLocaleString(), icon: Zap, color: 'text-amber-400' },
    { label: 'Humor (7d)', value: dashboard?.avg_mood_7d || '—', icon: Heart, color: 'text-rose-400' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="overflow-hidden bg-gradient-to-br from-card to-primary/5 border-border">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center gap-4">
              {org?.logo_url ? (
                <img src={org.logo_url} alt="" className="w-14 h-14 rounded-xl object-cover" />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Globe className="h-7 w-7 text-primary" />
                </div>
              )}
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground">{org?.name}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs capitalize">{org?.type}</Badge>
                  {org?.subdomain && <Badge className="bg-primary/10 text-primary border-0 text-xs">{org.subdomain}</Badge>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {metrics.map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4 flex flex-col items-center text-center">
                <m.icon className={`h-5 w-5 ${m.color} mb-2`} />
                <p className="text-lg font-bold text-foreground">{dashLoading ? '—' : m.value}</p>
                <p className="text-xs text-muted-foreground">{m.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Certification Summary */}
      {dashboard?.cert_summary && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" /> Certificações
              </h2>
              <div className="flex flex-wrap gap-3">
                {Object.entries(dashboard.cert_summary).map(([level, count]) => {
                  const cert = CERT_COLORS[level] || CERT_COLORS.none;
                  return (
                    <div key={level} className={`${cert.bg} rounded-xl px-4 py-3 flex items-center gap-2`}>
                      <Trophy className={`h-4 w-4 ${cert.text}`} />
                      <span className={`font-bold ${cert.text}`}>{count as number}</span>
                      <span className="text-xs text-muted-foreground">{cert.label}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Schools Grid */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Escolas da Rede</h2>
          {isOrgAdmin && (
            <Button size="sm" variant="outline" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Adicionar Escola
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(schools as any[]).map((school: any, i: number) => {
            const cert = CERT_COLORS[school.certification_level] || CERT_COLORS.none;
            return (
              <motion.div key={school.school_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.03 }}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer" onClick={() => navigate('/dashboard')}>
                  <CardContent className="p-4">
                    <h3 className="font-bold text-foreground text-sm">{school.node_name}</h3>
                    {school.city && <p className="text-xs text-muted-foreground">{school.city}, {school.state}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <Badge className={`${cert.bg} ${cert.text} border-0 text-[10px]`}>{cert.label}</Badge>
                      <span className="text-xs font-bold text-amber-400">{(school.total_xp || 0).toLocaleString()} XP</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default OrgDashboard;
