import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { WELLBEING_DRIVERS, IFT_ECONOMY, LEARNING_DYNAMICS, type WellbeingDriver } from '@/lib/wellbeing-drivers-data';
import { WWP_DRIVERS, WWP_OPEN_PLAYBOOK_URL, type WWPDriver } from '@/lib/wwp/drivers';
import { DriverWorld } from '@/components/wwp/DriverWorld';
import { WWPAnalyticsDashboard } from '@/components/wwp/WWPAnalyticsDashboard';
import { useIFTWallet } from '@/hooks/useIFTWallet';
import { HeroCinematic } from '@/components/wwp/HeroCinematic';
import { PremiumDriverCard } from '@/components/wwp/PremiumDriverCard';
import { PremiumTabCard } from '@/components/wwp/PremiumTabCard';
import { MaestroDialog, MaestroFAB } from '@/components/wwp/MaestroDialog';
import { WelcomeDeck } from '@/components/wwp/WelcomeDeck';
import { useWWPProgress } from '@/hooks/useWWPProgress';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return IconComponent ? <IconComponent className={className} /> : <LucideIcons.Circle className={className} />;
};

// ── Hero Section ──
const HeroSection = () => {
  const quote = useMemo(() => {
    const pool = IFT_ECONOMY.motivationalPool;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-accent/5 p-6 md:p-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.15),transparent_60%)]" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
            Work Wellbeing Playbook 2.0
          </Badge>
          <Badge variant="outline" className="text-xs border-accent/30 text-accent">
            Oxford & Indeed
          </Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Bem-Estar Científico no Trabalho
        </h1>
        <p className="text-muted-foreground max-w-2xl mb-4">
          12 drivers baseados em evidências para transformar o bem…2241 tokens truncated…lassName="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{rule.action}</span>
            <Badge variant="outline" className="text-amber-400 border-amber-500/30 text-[10px]">
              +{rule.ift} IFT
            </Badge>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

// ── Dynamics Overview ──
const DynamicsOverview = () => (
  <Card className="bg-card border-border">
    <CardContent className="p-5">
      <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
        <LucideIcons.Sparkles className="h-4 w-4 text-primary" />
        7 Dinâmicas de Aprendizagem
      </h3>
      <div className="space-y-2">
        {LEARNING_DYNAMICS.map((d) => (
          <div
            key={d.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-colors cursor-pointer group"
          >
            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Icon name={d.icon} className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{d.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{d.description}</p>
            </div>
            <LucideIcons.ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

// ── WWP Driver Card (novo) ──
const WWPDriverCard = ({
  driver, index, onOpen,
}: { driver: WWPDriver; index: number; onOpen: () => void }) => (
  <motion.button
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.04 }}
    whileHover={{ y: -4 }}
    onClick={onOpen}
    className={`group text-left rounded-2xl border ${driver.borderColor} bg-gradient-to-br ${driver.gradient} p-4 hover:shadow-lg hover:shadow-primary/5 transition-all`}
  >
    <div className="flex items-start justify-between mb-2">
      <div className={`p-2 rounded-xl bg-card border ${driver.borderColor}`}>
        <Icon name={driver.iconName} className={`h-4 w-4 ${driver.textAccent}`} />
      </div>
      <Badge variant="outline" className="text-[9px]">D{index + 1}</Badge>
    </div>
    <p className={`text-[10px] font-bold uppercase tracking-wider ${driver.textAccent}`}>
      {driver.name.split('·')[0].trim()}
    </p>
    <h4 className="text-sm font-bold text-foreground mt-0.5 leading-tight">{driver.shortPt}</h4>
    <p className="text-[11px] text-muted-foreground mt-2 line-clamp-2">{driver.taglinePt}</p>
    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
      <span className="text-[10px] text-muted-foreground">9 dinâmicas · AlegrIA</span>
      <LucideIcons.ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition" />
    </div>
  </motion.button>
);

// ── Main Page ──
const BemEstarTrabalho = () => {
  const [selectedDriver, setSelectedDriver] = useState<WellbeingDriver | null>(null);
  const [activeTab, setActiveTab] = useState('learning-os');
  const [wwpDriver, setWwpDriver] = useState<WWPDriver | null>(null);
  const [maestroOpen, setMaestroOpen] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const { masteryFor } = useWWPProgress();

  return (
    <ScrollArea className="h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <HeroCinematic
          onOpenDeck={() => setDeckOpen(true)}
          onOpenMaestro={() => setMaestroOpen(true)}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-secondary/50 border border-border h-auto flex-wrap gap-1 p-1.5">
            <PremiumTabCard value="learning-os" label="Universo do Bem-Estar" iconName="Sparkles" tone="teal" />
            <PremiumTabCard value="drivers" label="12 Caminhos da Felicidade" iconName="LayoutGrid" tone="amber" />
            <PremiumTabCard value="dynamics" label="Jornadas de Aprender" iconName="Atom" tone="violet" />
            <PremiumTabCard value="economy" label="Carteira de Conquistas" iconName="Coins" tone="amber" />
            <PremiumTabCard value="analytics" label="Mapa do Florescer" iconName="LineChart" tone="emerald" />
          </TabsList>

          <TabsContent value="analytics" className="mt-4">
            <WWPAnalyticsDashboard />
          </TabsContent>

          <TabsContent value="learning-os" className="mt-4 space-y-3">
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent px-5 py-4">
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <LucideIcons.GraduationCap className="h-4 w-4 text-primary" />
                12 caminhos de aprendizagem no app
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Toque em um caminho para entrar na <strong>experiência imersiva</strong>: pratique, converse com a AlegrIA e ganhe IFT por ações reais. Use a ✦ <strong>MaestrIA</strong> a qualquer momento.
              </p>
              <details className="mt-2 border-t border-primary/15 text-sm">
                <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-medium focus-visible:outline focus-visible:outline-2">
                  <LucideIcons.Info aria-hidden="true" className="h-4 w-4 shrink-0" /> Como os caminhos se ligam ao Playbook
                </summary>
                <p className="text-muted-foreground">Os 12 caminhos do app trabalham parte dos 18 temas da edição 2.0. As atividades foram elaboradas para a realidade escolar.</p>
                <a className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                  href={WWP_OPEN_PLAYBOOK_URL} target="_blank" rel="noreferrer">
                  Consultar a edição oficial (nova aba)
                </a>
              </details>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {WWP_DRIVERS.map((d, i) => (
                <PremiumDriverCard
                  key={d.slug}
                  driver={d}
                  index={i}
                  mastery={masteryFor(d.slug, 9)}
                  onOpen={() => setWwpDriver(d)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="drivers" className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {WELLBEING_DRIVERS.map((driver, i) => (
                <DriverCard
                  key={driver.slug}
                  driver={driver}
                  index={i}
                  onOpen={() => setSelectedDriver(driver)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="dynamics" className="mt-4">
            <div className="grid md:grid-cols-2 gap-4">
              <DynamicsOverview />
              <Card className="bg-card border-border">
                <CardContent className="p-5">
                  <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                    <LucideIcons.Award className="h-4 w-4 text-primary" />
                    Badges Especiais
                  </h3>
                  <div className="space-y-3">
                    {IFT_ECONOMY.badges.map((b, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          b.rarity === 'COMMON' ? 'bg-slate-500/20' :
                          b.rarity === 'RARE' ? 'bg-sky-500/20' : 'bg-purple-500/20'
                        }`}>
                          <LucideIcons.Medal className={`h-4 w-4 ${
                            b.rarity === 'COMMON' ? 'text-slate-400' :
                            b.rarity === 'RARE' ? 'text-sky-400' : 'text-purple-400'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{b.name}</p>
                          <p className="text-[10px] text-muted-foreground">{b.criteria}</p>
                        </div>
                        <Badge variant="outline" className="text-[9px]">{b.rarity}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="economy" className="mt-4">
            <div className="grid md:grid-cols-2 gap-4">
              <IFTEconomyPanel />
              <Card className="bg-card border-border">
                <CardContent className="p-5">
                  <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                    <LucideIcons.Flame className="h-4 w-4 text-orange-400" />
                    Sequência & Motivação
                  </h3>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Mínimo diário</span>
                      <span className="text-foreground font-medium">1 ação</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Dias de graça/mês</span>
                      <span className="text-foreground font-medium">2 dias</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Opt-in</span>
                      <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-500/30">Ativado</Badge>
                    </div>
                  </div>
                  <div className="space-y-2 pt-3 border-t border-border">
                    {IFT_ECONOMY.motivationalPool.map((m, i) => (
                      <p key={i} className="text-xs text-muted-foreground italic">"{m}"</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <DriverDetailModal
          driver={selectedDriver}
          open={!!selectedDriver}
          onClose={() => setSelectedDriver(null)}
        />

        <DriverWorld
          driver={wwpDriver}
          open={!!wwpDriver}
          onClose={() => setWwpDriver(null)}
        />

        <MaestroDialog open={maestroOpen} onOpenChange={setMaestroOpen} />
        <WelcomeDeck open={deckOpen} onClose={() => setDeckOpen(false)} />
      </div>

      {/* FAB persistente da MaestrIA */}
      <MaestroFAB onOpen={() => setMaestroOpen(true)} />
    </ScrollArea>
  );
};

export default BemEstarTrabalho;
