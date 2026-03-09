import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  MapPin, Globe, Building2, Users, Zap, Trophy, Star,
  TrendingUp, Shield, Plus, Search, ChevronRight, Award,
  Handshake, BookOpen, Heart, Phone, Mail, ExternalLink
} from 'lucide-react';

// ─── School Node Visual ───
interface SchoolNodeData {
  id: string;
  school_id: string;
  node_name: string;
  node_motto: string | null;
  total_xp: number;
  certification_level: string | null;
}

const CERT_LEVELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  none: { label: 'Sem Certificação', color: 'text-muted-foreground', icon: <Shield className="h-4 w-4" /> },
  bronze: { label: 'Bronze', color: 'text-amber-600', icon: <Award className="h-4 w-4" /> },
  silver: { label: 'Prata', color: 'text-gray-400', icon: <Award className="h-4 w-4" /> },
  gold: { label: 'Ouro', color: 'text-yellow-400', icon: <Trophy className="h-4 w-4" /> },
  platinum: { label: 'Platina', color: 'text-cyan-400', icon: <Star className="h-4 w-4" /> },
};

const SchoolNodeCard: React.FC<{ node: SchoolNodeData; rank: number }> = ({ node, rank }) => {
  const cert = CERT_LEVELS[node.certification_level || 'none'];
  const glowIntensity = Math.min(node.total_xp / 5000, 1);

  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card className="border-border/60 hover:border-primary/40 transition-all overflow-hidden relative">
        {/* XP glow */}
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            boxShadow: `inset 0 0 ${20 + glowIntensity * 40}px hsl(var(--primary) / ${0.05 + glowIntensity * 0.15})`,
          }}
        />
        <CardContent className="p-5 relative z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-xl font-bold text-primary">
                  #{rank}
                </div>
              </div>
              <div>
                <h3 className="font-bold text-foreground">{node.node_name}</h3>
                {node.node_motto && (
                  <p className="text-xs text-muted-foreground italic">"{node.node_motto}"</p>
                )}
              </div>
            </div>
            <div className={`flex items-center gap-1 ${cert.color}`}>
              {cert.icon}
              <span className="text-xs font-medium">{cert.label}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-secondary/40 rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold text-foreground">{node.total_xp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP Total</p>
            </div>
            <div className="bg-secondary/40 rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold text-foreground">{node.school_id.slice(0, 6)}</p>
              <p className="text-xs text-muted-foreground">ID Escola</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ─── Partner Card ───
interface PartnerData {
  id: string;
  name: string;
  partner_type: string | null;
  description: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  expertise_areas: string[] | null;
  collaboration_types: string[] | null;
  status: string | null;
  events_participated: number | null;
}

const PartnerCard: React.FC<{ partner: PartnerData }> = ({ partner }) => (
  <Card className="border-border/60 hover:border-primary/30 transition-all">
    <CardContent className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent/10 text-accent">
            <Handshake className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{partner.name}</h4>
            <p className="text-xs text-muted-foreground capitalize">{partner.partner_type || 'Parceiro'}</p>
          </div>
        </div>
        <Badge variant={partner.status === 'active' ? 'default' : 'secondary'} className="text-xs">
          {partner.status === 'active' ? 'Ativo' : 'Inativo'}
        </Badge>
      </div>

      {partner.description && (
        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{partner.description}</p>
      )}

      {partner.expertise_areas && partner.expertise_areas.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {partner.expertise_areas.slice(0, 3).map(area => (
            <Badge key={area} variant="outline" className="text-xs">{area}</Badge>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        {partner.contact_email && (
          <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {partner.contact_email}</span>
        )}
        {partner.events_participated && partner.events_participated > 0 && (
          <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> {partner.events_participated} eventos</span>
        )}
      </div>
    </CardContent>
  </Card>
);

// ─── Network Visualization (SVG Map) ───
const NetworkMap: React.FC<{ nodes: SchoolNodeData[] }> = ({ nodes }) => {
  const maxXp = Math.max(...nodes.map(n => n.total_xp), 1);

  return (
    <Card className="border-border/60">
      <CardContent className="p-6">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" /> Mapa da Rede – Brasília
        </h3>
        <div className="relative bg-secondary/30 rounded-2xl p-8 min-h-[300px] flex items-center justify-center">
          <svg viewBox="0 0 400 300" className="w-full max-w-lg">
            {/* Hub center */}
            <circle cx="200" cy="150" r="20" fill="hsl(var(--primary) / 0.3)" stroke="hsl(var(--primary))" strokeWidth="2" />
            <text x="200" y="154" textAnchor="middle" className="fill-foreground text-[8px] font-bold">REDE</text>

            {/* School nodes in radial layout */}
            {nodes.slice(0, 8).map((node, i) => {
              const angle = (i / Math.min(nodes.length, 8)) * Math.PI * 2 - Math.PI / 2;
              const radius = 100;
              const cx = 200 + Math.cos(angle) * radius;
              const cy = 150 + Math.sin(angle) * radius;
              const nodeRadius = 8 + (node.total_xp / maxXp) * 14;
              const opacity = 0.3 + (node.total_xp / maxXp) * 0.7;

              return (
                <g key={node.id}>
                  {/* Connection line */}
                  <line
                    x1="200" y1="150" x2={cx} y2={cy}
                    stroke="hsl(var(--primary))" strokeWidth="1" opacity={0.2}
                    strokeDasharray="4 4"
                  />
                  {/* Node glow */}
                  <circle cx={cx} cy={cy} r={nodeRadius + 4} fill={`hsl(var(--primary) / ${opacity * 0.2})`} />
                  {/* Node */}
                  <circle cx={cx} cy={cy} r={nodeRadius} fill={`hsl(var(--primary) / ${opacity})`} stroke="hsl(var(--primary))" strokeWidth="1.5" />
                  <text x={cx} y={cy + 3} textAnchor="middle" className="fill-foreground text-[6px] font-medium">
                    {node.node_name.slice(0, 8)}
                  </text>
                </g>
              );
            })}
          </svg>

          {nodes.length === 0 && (
            <p className="absolute text-sm text-muted-foreground">Nenhuma escola registrada ainda</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// ─── Main Page ───
const MapaTerritorial: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: schoolNodes = [] } = useQuery({
    queryKey: ['school-nodes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('school_nodes')
        .select('*')
        .order('total_xp', { ascending: false });
      if (error) throw error;
      return data as SchoolNodeData[];
    },
  });

  const { data: partners = [] } = useQuery({
    queryKey: ['territory-partners'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('territory_partners')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PartnerData[];
    },
  });

  const filteredNodes = schoolNodes.filter(n =>
    n.node_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalXp = schoolNodes.reduce((sum, n) => sum + n.total_xp, 0);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <Badge className="bg-accent/20 text-accent border-0 mb-3">
            <Globe className="h-3 w-3 mr-1" /> Mapa Territorial
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Rede de Escolas 🌐
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Visualize os nós da rede, parceiros territoriais e o impacto coletivo do ecossistema.
          </p>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3 mt-4 max-w-md">
            <div className="bg-background/60 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-foreground">{schoolNodes.length}</p>
              <p className="text-xs text-muted-foreground">Escolas</p>
            </div>
            <div className="bg-background/60 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-foreground">{partners.length}</p>
              <p className="text-xs text-muted-foreground">Parceiros</p>
            </div>
            <div className="bg-background/60 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-foreground">{totalXp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP Rede</p>
            </div>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="map" className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full max-w-lg">
          <TabsTrigger value="map"><Globe className="h-4 w-4 mr-1" /> Mapa</TabsTrigger>
          <TabsTrigger value="schools"><Building2 className="h-4 w-4 mr-1" /> Escolas</TabsTrigger>
          <TabsTrigger value="partners"><Handshake className="h-4 w-4 mr-1" /> Parceiros</TabsTrigger>
        </TabsList>

        <TabsContent value="map">
          <NetworkMap nodes={schoolNodes} />
        </TabsContent>

        <TabsContent value="schools">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar escola..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredNodes.map((node, i) => (
              <SchoolNodeCard key={node.id} node={node} rank={i + 1} />
            ))}
          </div>
          {filteredNodes.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Nenhuma escola encontrada</p>
          )}
        </TabsContent>

        <TabsContent value="partners">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partners.map(p => <PartnerCard key={p.id} partner={p} />)}
          </div>
          {partners.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Nenhum parceiro cadastrado</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MapaTerritorial;
