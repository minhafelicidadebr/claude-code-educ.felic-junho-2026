import React from 'react';
import { Trophy, TrendingUp, TrendingDown, Minus, Medal, Crown, Flame, Zap, Users } from 'lucide-react';

interface RankingItem {
  id: string;
  name: string;
  xp: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  avatar?: string;
}

const MOCK_CLASS_RANKING: RankingItem[] = [
  { id: '1', name: '9º Ano A', xp: 12500, trend: 'UP' },
  { id: '2', name: '3º Médio', xp: 11800, trend: 'UP' },
  { id: '3', name: '9º Ano B', xp: 11200, trend: 'DOWN' },
  { id: '4', name: '8º Ano A', xp: 9800, trend: 'STABLE' },
  { id: '5', name: '7º Ano B', xp: 8900, trend: 'UP' },
  { id: '6', name: '1º Médio', xp: 8500, trend: 'DOWN' },
];

const MOCK_STUDENT_RANKING: RankingItem[] = [
  { id: '1', name: 'Ana Clara', xp: 2450, trend: 'UP', avatar: '👩‍🎓' },
  { id: '2', name: 'Pedro Henrique', xp: 2380, trend: 'UP', avatar: '👨‍🎓' },
  { id: '3', name: 'Joãozinho Silva', xp: 2100, trend: 'STABLE', avatar: '🧑‍🎓' },
  { id: '4', name: 'Maria Eduarda', xp: 1950, trend: 'DOWN', avatar: '👩‍🎓' },
  { id: '5', name: 'Lucas Mendes', xp: 1820, trend: 'UP', avatar: '👨‍🎓' },
];

const TrendIcon = ({ trend }: { trend: 'UP' | 'DOWN' | 'STABLE' }) => {
  if (trend === 'UP') return <TrendingUp className="h-4 w-4 text-perma-m" />;
  if (trend === 'DOWN') return <TrendingDown className="h-4 w-4 text-destructive" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
};

const RankBadge = ({ position }: { position: number }) => {
  if (position === 1) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
      <Crown className="h-5 w-5 text-white" />
    </div>
  );
  if (position === 2) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center">
      <Medal className="h-5 w-5 text-white" />
    </div>
  );
  if (position === 3) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
      <Medal className="h-5 w-5 text-white" />
    </div>
  );
  return (
    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-bold">
      {position}
    </div>
  );
};

const RankingCard = ({ item, position }: { item: RankingItem; position: number }) => (
  <div className={`flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-secondary group
    ${position <= 3 ? 'bg-card border border-border' : 'hover:bg-card'}`}
  >
    <RankBadge position={position} />
    
    <div className="flex-1">
      <div className="flex items-center gap-2">
        {item.avatar && <span className="text-xl">{item.avatar}</span>}
        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</h3>
      </div>
    </div>

    <TrendIcon trend={item.trend} />

    <div className="text-right">
      <p className="text-lg font-bold text-xp">{item.xp.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">XP</p>
    </div>
  </div>
);

export const Scoreboard = () => {
  const [activeTab, setActiveTab] = React.useState<'TURMAS' | 'ALUNOS'>('TURMAS');
  const data = activeTab === 'TURMAS' ? MOCK_CLASS_RANKING : MOCK_STUDENT_RANKING;

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-xp/20 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-5 w-5 text-xp" />
            <span className="text-xs font-bold text-xp uppercase tracking-widest">Ranking</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
            Scoreboard
          </h1>
          <p className="text-muted-foreground">
            Acompanhe o progresso de turmas e estudantes na rede.
          </p>

          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-perma-m/10 rounded-full border border-perma-m/30">
              <Users className="h-5 w-5 text-perma-m" />
              <span className="font-bold text-perma-m">400 Ativos</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-xp/10 rounded-full border border-xp/30">
              <Zap className="h-5 w-5 text-xp" />
              <span className="font-bold text-xp">150K XP Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Filter */}
      <div className="flex gap-2 p-1 bg-secondary rounded-xl border border-border">
        {[
          { id: 'TURMAS' as const, label: 'Turmas', icon: Users },
          { id: 'ALUNOS' as const, label: 'Estudantes', icon: Trophy },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
              ${activeTab === tab.id 
                ? 'bg-card text-foreground shadow-sm border border-border' 
                : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4">
        {data.slice(0, 3).map((item, idx) => {
          const positions = [1, 0, 2]; // 2nd, 1st, 3rd
          const order = positions[idx];
          const heights = ['h-28', 'h-36', 'h-24'];
          
          return (
            <div key={item.id} className={`flex flex-col items-center ${idx === 1 ? 'order-first md:order-none' : ''}`}>
              <div className={`w-full ${heights[order]} bg-gradient-to-t from-card to-secondary rounded-t-2xl border border-b-0 border-border flex flex-col items-center justify-end p-4`}>
                <div className="text-2xl mb-2">{item.avatar || (order === 0 ? '🥇' : order === 1 ? '🥈' : '🥉')}</div>
                <h3 className="font-bold text-foreground text-center text-sm">{item.name}</h3>
                <p className="text-xs text-xp font-bold">{item.xp.toLocaleString()} XP</p>
              </div>
              <div className={`w-full h-8 flex items-center justify-center font-bold text-lg ${
                order === 0 ? 'bg-xp text-background' : order === 1 ? 'bg-gray-400 text-white' : 'bg-orange-500 text-white'
              }`}>
                {order + 1}º
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Ranking */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-foreground flex items-center gap-2">
            <Flame className="h-4 w-4 text-streak" />
            Ranking Completo
          </h2>
        </div>
        <div className="divide-y divide-border">
          {data.map((item, idx) => (
            <RankingCard key={item.id} item={item} position={idx + 1} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Scoreboard;
