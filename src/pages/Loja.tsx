import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { useGamification } from '@/contexts/GamificationContext';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import {
  ALL_STORE_ITEMS,
  AVATARS,
  THEMES,
  EXCLUSIVE_BADGES,
  POWERUPS,
  RARITY_CONFIG,
  CATEGORY_CONFIG,
  StoreItem,
  AvatarItem,
  ThemeItem,
  BadgeItem,
  ItemCategory,
  ItemRarity,
} from '@/lib/store-data';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { Role } from '@/lib/types';
import { errorMessage } from '@/lib/errors';

// ============================================
// ICON HELPER
// ============================================
const Icon: React.FC<{ name: string; className?: string }> = ({ name, className }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>>)[name];
  return IconComponent ? <IconComponent className={className} /> : null;
};

// ============================================
// STORE HEADER
// ============================================
const StoreHeader: React.FC = () => {
  const { stats } = useGamification();
  
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-yellow-500/20 border border-amber-500/30 p-6 mb-8">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-orange-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        {/* Floating Coins */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              x: Math.random() * 100 + '%', 
              y: Math.random() * 100 + '%',
              opacity: 0.3
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 10, -10, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          >
            <LucideIcons.Coins className="w-4 h-4 text-amber-400/40" />
          </motion.div>
        ))}
      </div>

      <div className="relative flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">
            Loja de Recompensas
          </h1>
          <p className="text-muted-foreground">
            Troque suas moedas por itens exclusivos
          </p>
        </div>
        
        <motion.div 
          className="flex items-center gap-3 bg-card/80 backdrop-blur-xl rounded-2xl px-6 py-4 border border-amber-500/30"
          whileHover={{ scale: 1.02 }}
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <LucideIcons.Coins className="w-10 h-10 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
            </motion.div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-ping" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Suas Moedas</p>
            <p className="text-2xl font-bold text-amber-400">{stats.coins.toLocaleString()}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ============================================
// CATEGORY FILTER
// ============================================
const CategoryFilter: React.FC<{
  selected: ItemCategory | 'ALL';
  onSelect: (category: ItemCategory | 'ALL') => void;
}> = ({ selected, onSelect }) => {
  const categories: (ItemCategory | 'ALL')[] = ['ALL', 'AVATAR', 'THEME', 'BADGE', 'POWERUP'];
  
  return (
    <Tabs value={selected} onValueChange={(v) => onSelect(v as ItemCategory | 'ALL')} className="mb-6">
      <TabsList className="bg-card/50 border border-border p-1 h-auto flex-wrap">
        <TabsTrigger 
          value="ALL" 
          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2"
        >
          <LucideIcons.LayoutGrid className="w-4 h-4 mr-2" />
          Todos
        </TabsTrigger>
        {categories.slice(1).map((cat) => {
          const config = CATEGORY_CONFIG[cat as ItemCategory];
          return (
            <TabsTrigger 
              key={cat}
              value={cat}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2"
            >
              <Icon name={config.icon} className="w-4 h-4 mr-2" />
              {config.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
};

// ============================================
// RARITY FILTER
// ============================================
const RarityFilter: React.FC<{
  selected: ItemRarity | 'ALL';
  onSelect: (rarity: ItemRarity | 'ALL') => void;
}> = ({ selected, onSelect }) => {
  const rarities: (ItemRarity | 'ALL')[] = ['ALL', 'COMMON', 'RARE', 'EPIC', 'LEGENDARY'];
  
  return (
    <div className="flex gap-2 mb-6 flex-wrap">
      {rarities.map((rarity) => {
        const isAll = rarity === 'ALL';
        const config = isAll ? null : RARITY_CONFIG[rarity];
        const isSelected = selected === rarity;
        
        return (
          <motion.button
            key={rarity}
            onClick={() => onSelect(rarity)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              px-4 py-2 rounded-xl font-medium text-sm transition-all border
              ${isSelected 
                ? isAll 
                  ? 'bg-primary text-primary-foreground border-primary'
                  : `${config?.bgColor} ${config?.color} ${config?.borderColor} ${config?.glow}`
                : 'bg-card/50 text-muted-foreground border-border hover:border-primary/50'
              }
            `}
          >
            {isAll ? 'Todas' : config?.label}
          </motion.button>
        );
      })}
    </div>
  );
};

// ============================================
// STORE ITEM CARD
// ============================================
const StoreItemCard: React.FC<{
  item: StoreItem;
  owned: boolean;
  canAfford: boolean;
  onPurchase: (item: StoreItem) => void;
}> = ({ item, owned, canAfford, onPurchase }) => {
  const rarityConfig = RARITY_CONFIG[item.rarity];
  const permaConfig = item.permaFactor ? PERMA_CONFIG[item.permaFactor] : null;
  const isAvatar = item.category === 'AVATAR';
  const avatarItem = isAvatar ? (item as AvatarItem) : null;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`
        relative group rounded-2xl overflow-hidden border transition-all duration-300
        ${owned 
          ? 'bg-card/30 border-green-500/30' 
          : `bg-card/60 ${rarityConfig.borderColor} ${rarityConfig.glow}`
        }
      `}
    >
      {/* Rarity Glow Effect */}
      {item.rarity === 'LEGENDARY' && !owned && (
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-transparent to-orange-500/10 animate-pulse" />
      )}
      
      {/* Limited Badge */}
      {item.limited && (
        <div className="absolute top-3 left-3 z-10">
          <Badge className="bg-red-500/90 text-white border-0 text-xs">
            <LucideIcons.Clock className="w-3 h-3 mr-1" />
            Limitado
          </Badge>
        </div>
      )}
      
      {/* Owned Badge */}
      {owned && (
        <div className="absolute top-3 right-3 z-10">
          <Badge className="bg-green-500/90 text-white border-0 text-xs">
            <LucideIcons.Check className="w-3 h-3 mr-1" />
            Adquirido
          </Badge>
        </div>
      )}
      
      {/* Item Preview Area */}
      <div className={`
        relative h-40 flex items-center justify-center overflow-hidden
        ${owned ? 'opacity-60' : ''}
      `}>
        {/* Background Pattern */}
        <div className={`absolute inset-0 ${rarityConfig.bgColor} opacity-50`} />
        
        {/* Avatar Gradient for Avatar Items */}
        {isAvatar && avatarItem && (
          <div className={`absolute inset-0 bg-gradient-to-br ${avatarItem.gradient} opacity-20`} />
        )}
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className={`absolute w-2 h-2 rounded-full ${rarityConfig.color.replace('text-', 'bg-')} opacity-20`}
              style={{
                left: `${20 + i * 15}%`,
                top: `${30 + (i % 2) * 40}%`,
              }}
              animate={{
                y: [0, -10, 0],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
        
        {/* Icon */}
        <motion.div
          className="relative z-10"
          animate={owned ? {} : {
            y: [0, -5, 0],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className={`
            p-4 rounded-2xl 
            ${isAvatar && avatarItem 
              ? `bg-gradient-to-br ${avatarItem.gradient}` 
              : rarityConfig.bgColor
            }
            ${!owned ? rarityConfig.glow : ''}
          `}>
            <Icon 
              name={item.icon} 
              className={`w-12 h-12 ${owned ? 'text-muted-foreground' : 'text-white drop-shadow-lg'}`} 
            />
          </div>
        </motion.div>
      </div>
      
      {/* Item Info */}
      <div className="p-4 space-y-3">
        {/* Category & Rarity */}
        <div className="flex items-center justify-between">
          <Badge variant="outline" className={`text-xs ${rarityConfig.color} ${rarityConfig.borderColor}`}>
            {rarityConfig.label}
          </Badge>
          {permaConfig && (
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ 
                color: permaConfig.color, 
                borderColor: permaConfig.color 
              }}
            >
              {permaConfig.label}
            </Badge>
          )}
        </div>
        
        {/* Name */}
        <h3 className={`font-bold text-lg ${owned ? 'text-muted-foreground' : 'text-foreground'}`}>
          {item.name}
        </h3>
        
        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {item.description}
        </p>
        
        {/* Price & Action */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <LucideIcons.Coins className={`w-5 h-5 ${owned ? 'text-muted-foreground' : 'text-amber-400'}`} />
            <span className={`font-bold text-lg ${owned ? 'text-muted-foreground' : 'text-amber-400'}`}>
              {item.discount ? (
                <>
                  <span className="line-through text-sm text-muted-foreground mr-2">{item.price}</span>
                  {Math.floor(item.price * (1 - item.discount))}
                </>
              ) : (
                item.price.toLocaleString()
              )}
            </span>
          </div>
          
          {owned ? (
            <Button variant="outline" size="sm" disabled className="opacity-50">
              <LucideIcons.Check className="w-4 h-4 mr-1" />
              Adquirido
            </Button>
          ) : (
            <Button 
              size="sm"
              disabled={!canAfford}
              onClick={() => onPurchase(item)}
              className={`
                ${canAfford 
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0' 
                  : 'bg-muted text-muted-foreground'
                }
              `}
            >
              {canAfford ? (
                <>
                  <LucideIcons.ShoppingCart className="w-4 h-4 mr-1" />
                  Comprar
                </>
              ) : (
                <>
                  <LucideIcons.Lock className="w-4 h-4 mr-1" />
                  Moedas Insuf.
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// PURCHASE DIALOG
// ============================================
const PurchaseDialog: React.FC<{
  item: StoreItem | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  coins: number;
}> = ({ item, open, onClose, onConfirm, coins }) => {
  if (!item) return null;
  
  const rarityConfig = RARITY_CONFIG[item.rarity];
  const finalPrice = item.discount ? Math.floor(item.price * (1 - item.discount)) : item.price;
  const remaining = coins - finalPrice;
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-border">
        <DialogHeader>
          <DialogTitle className="text-xl">Confirmar Compra</DialogTitle>
          <DialogDescription>
            Você está prestes a adquirir este item
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Item Preview */}
          <div className={`
            relative p-6 rounded-2xl border flex items-center gap-4
            ${rarityConfig.bgColor} ${rarityConfig.borderColor} ${rarityConfig.glow}
          `}>
            <div className={`
              p-3 rounded-xl
              ${item.category === 'AVATAR' 
                ? `bg-gradient-to-br ${(item as AvatarItem).gradient}` 
                : rarityConfig.bgColor
              }
            `}>
              <Icon name={item.icon} className="w-10 h-10 text-white" />
            </div>
            <div>
              <Badge className={`mb-1 ${rarityConfig.color} ${rarityConfig.bgColor} border-0`}>
                {rarityConfig.label}
              </Badge>
              <h4 className="font-bold text-lg">{item.name}</h4>
            </div>
          </div>
          
          {/* Transaction Summary */}
          <div className="space-y-3 bg-muted/30 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Suas moedas</span>
              <span className="font-medium flex items-center gap-1">
                <LucideIcons.Coins className="w-4 h-4 text-amber-400" />
                {coins.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Custo do item</span>
              <span className="font-medium text-red-400">-{finalPrice.toLocaleString()}</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between items-center">
              <span className="font-medium">Saldo restante</span>
              <span className={`font-bold ${remaining >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {remaining.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button 
            onClick={onConfirm}
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0"
          >
            <LucideIcons.Check className="w-4 h-4 mr-2" />
            Confirmar Compra
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// SUCCESS ANIMATION
// ============================================
const PurchaseSuccess: React.FC<{
  item: StoreItem;
  onClose: () => void;
}> = ({ item, onClose }) => {
  const rarityConfig = RARITY_CONFIG[item.rarity];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", damping: 15 }}
        className="relative p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebration Particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              opacity: 1, 
              scale: 0,
              x: 0,
              y: 0,
            }}
            animate={{ 
              opacity: 0, 
              scale: 1,
              x: (Math.random() - 0.5) * 300,
              y: (Math.random() - 0.5) * 300,
            }}
            transition={{ duration: 1, delay: i * 0.05 }}
            className={`absolute top-1/2 left-1/2 w-4 h-4 rounded-full ${rarityConfig.bgColor}`}
          />
        ))}
        
        {/* Main Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", delay: 0.2 }}
          className={`
            relative mx-auto mb-6 w-32 h-32 rounded-3xl flex items-center justify-center
            ${item.category === 'AVATAR' 
              ? `bg-gradient-to-br ${(item as AvatarItem).gradient}` 
              : rarityConfig.bgColor
            }
            ${rarityConfig.glow}
          `}
        >
          <Icon name={item.icon} className="w-16 h-16 text-white drop-shadow-lg" />
          
          {/* Sparkles */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0"
          >
            {[...Array(6)].map((_, i) => (
              <LucideIcons.Sparkles
                key={i}
                className="absolute w-4 h-4 text-amber-400"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: `rotate(${i * 60}deg) translateY(-60px)`,
                }}
              />
            ))}
          </motion.div>
        </motion.div>
        
        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold mb-2">Item Desbloqueado!</h2>
          <p className="text-lg text-muted-foreground mb-1">{item.name}</p>
          <Badge className={`${rarityConfig.color} ${rarityConfig.bgColor} border-0`}>
            {rarityConfig.label}
          </Badge>
        </motion.div>
        
        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8"
        >
          <Button 
            size="lg" 
            onClick={onClose}
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0"
          >
            Incrível!
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// ============================================
// MY COLLECTION PREVIEW
// ============================================
const MyCollectionPreview: React.FC<{
  ownedItems: string[];
}> = ({ ownedItems }) => {
  const ownedCount = ownedItems.length;
  const totalCount = ALL_STORE_ITEMS.length;
  const progress = (ownedCount / totalCount) * 100;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/60 backdrop-blur-xl rounded-2xl border border-border p-6 mb-8"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/20">
            <LucideIcons.Package className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Minha Coleção</h3>
            <p className="text-sm text-muted-foreground">
              {ownedCount} de {totalCount} itens desbloqueados
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-primary border-primary/30">
          {Math.round(progress)}% Completo
        </Badge>
      </div>
      
      <Progress value={progress} className="h-2" />
      
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mt-4">
        {Object.entries(CATEGORY_CONFIG).map(([category, config]) => {
          const categoryItems = ALL_STORE_ITEMS.filter(i => i.category === category);
          const ownedCategoryItems = categoryItems.filter(i => ownedItems.includes(i.id));
          return (
            <div key={category} className="text-center p-2 rounded-lg bg-muted/30">
              <Icon name={config.icon} className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">{config.label}</p>
              <p className="font-medium text-sm">{ownedCategoryItems.length}/{categoryItems.length}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};


const COMMUNITY_BENEFITS = [
  { title: 'Roda de leitura da comunidade', group: 'Cuidar de nós', text: 'Uma experiência coletiva de leitura e conversa, organizada pela escola com um espaço cultural do território.', time: '45 min', ft: 20, icon: 'BookOpen' },
  { title: 'Oficina criativa em grupo', group: 'Cuidar de mim', text: 'Uma atividade prática de expressão e criação, com participação voluntária e possibilidade de adaptação.', time: '60 min', ft: 30, icon: 'Palette' },
  { title: 'Horta de aprendizagem', group: 'Cuidar da sociedade', text: 'Um pequeno projeto compartilhado para aprender e cuidar de um espaço comum, aproximando diferentes gerações.', time: 'Projeto coletivo', ft: 25, icon: 'Sprout' },
  { title: 'Encontro de saberes do bairro', group: 'Cuidar de alguém', text: 'Uma atividade de troca de conhecimentos com uma pessoa ou organização convidada pela escola.', time: '40 min', ft: 25, icon: 'Users' },
] as const;

const CommunityMarketplace: React.FC<{ balance: number; canManage: boolean; onStudio: () => void }> = ({ balance, canManage, onStudio }) => {
  const [selected, setSelected] = useState<(typeof COMMUNITY_BENEFITS)[number] | null>(null);
  const [scienceOpen, setScienceOpen] = useState(false);
  return (
    <section aria-labelledby="community-marketplace-title" className="space-y-6">
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/10 p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Badge variant="outline" className="mb-3 border-primary/30 text-primary">Catálogo demonstrativo</Badge>
            <h1 id="community-marketplace-title" className="text-2xl font-bold text-foreground md:text-3xl">Benefícios que aproximam a escola do território</h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">A escola pode organizar experiências de cuidado, aprendizagem e participação com famílias e parceiros locais. Os exemplos mostram como o catálogo pode funcionar.</p>
          </div>
          <div className="rounded-2xl border border-border bg-background/80 p-4 md:min-w-52">
            <p className="text-sm text-muted-foreground">Saldo atual no app</p>
            <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-foreground"><LucideIcons.Coins className="h-5 w-5 text-amber-500" />{balance.toLocaleString('pt-BR')} moedas</p>
            <p className="mt-1 text-xs text-muted-foreground">Não utilizado neste catálogo demonstrativo.</p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-semibold text-foreground">Ideias de benefícios</h2><p className="mt-1 text-sm text-muted-foreground">A escola valida disponibilidade, acessibilidade e responsáveis antes de publicar uma oferta.</p></div>
        <Button variant="outline" onClick={() => setScienceOpen(true)} className="min-h-11 gap-2"><LucideIcons.Info className="h-4 w-4" />Entenda a proposta</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {COMMUNITY_BENEFITS.map((benefit) => {
          const BenefitIcon = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[benefit.icon] || LucideIcons.Sparkles;
          return <article key={benefit.title} className="flex h-full flex-col rounded-2xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3"><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{benefit.group}</span><BenefitIcon className="h-5 w-5 text-primary" aria-hidden="true" /></div>
            <h3 className="text-lg font-semibold text-foreground">{benefit.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{benefit.text}</p>
            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <p><strong className="text-foreground">Tempo:</strong> <span className="text-muted-foreground">{benefit.time}</span></p>
              <p><strong className="text-foreground">Custo ilustrativo:</strong> <span className="text-muted-foreground">{benefit.ft} FT</span></p>
              <p className="text-xs text-muted-foreground">Parceiro e disponibilidade não confirmados.</p>
            </div>
            <Button className="mt-4 min-h-11 w-full" variant="outline" onClick={() => setSelected(benefit)}>Ver como funcionaria</Button>
          </article>;
        })}
      </div>
      <div className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><h2 className="text-lg font-semibold text-foreground">Da ideia à parceria local</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">A equipe escolar escolhe a jornada, conversa com um parceiro, valida a oferta e só então publica as regras para a comunidade.</p></div>
          {canManage && <Button onClick={onStudio} className="min-h-11 gap-2"><LucideIcons.Megaphone className="h-4 w-4" />Abrir Estúdio de Campanhas</Button>}
        </div>
      </div>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>{selected?.title}</DialogTitle><DialogDescription>Exemplo de planejamento — não é oferta ativa e não realiza resgate.</DialogDescription></DialogHeader>
          {selected && <div className="space-y-3 text-sm leading-relaxed"><p>{selected.text}</p><p><strong>Etapas:</strong> a escola valida parceiro e condições, apresenta a atividade, registra participação conforme suas regras e comunica o encerramento.</p><p><strong>Custo ilustrativo:</strong> {selected.ft} FT. Não debita moedas nem cria voucher.</p><Button className="min-h-11 w-full" onClick={() => setSelected(null)}>Entendi</Button></div>}
        </DialogContent>
      </Dialog>
      <Dialog open={scienceOpen} onOpenChange={setScienceOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Por que organizar benefícios em uma jornada?</DialogTitle><DialogDescription>Uma explicação breve para apoiar a decisão da escola, sem promessa de efeito garantido.</DialogDescription></DialogHeader>
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p><strong className="text-foreground">A ideia:</strong> benefícios podem tornar visíveis oportunidades de participação e conexão. Devem apoiar a aprendizagem e a escolha, sem substituir o sentido da ação.</p>
            <p><strong className="text-foreground">O limite:</strong> revisões sobre gamificação encontram resultados variados. Autonomia, clareza das regras e adequação ao contexto importam; pontos não comprovam melhora de aprendizagem ou bem-estar.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><a className="underline underline-offset-4 hover:text-foreground" href="https://link.springer.com/article/10.1007/s11423-023-10337-7" target="_blank" rel="noreferrer">Meta-análise sobre gamificação, motivação, autonomia e pertencimento (2024)</a></li>
              <li><a className="underline underline-offset-4 hover:text-foreground" href="https://doi.org/10.1016/j.edurev.2026.100766" target="_blank" rel="noreferrer">Revisão de estratégias de recompensa em aprendizagem gamificada (2026)</a></li>
              <li><a className="underline underline-offset-4 hover:text-foreground" href="https://www.education.gov.au/supporting-family-school-community-partnerships-learning/family-school-partnerships" target="_blank" rel="noreferrer">Orientação sobre parcerias entre famílias, escolas e comunidades</a></li>
            </ul>
            <p>Os exemplos desta tela são demonstrativos. Antes de oferecer um benefício real, a escola valida parceiro, condições, acessibilidade, supervisão e forma de entrega.</p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

const CampaignStudio: React.FC = () => {
  const { toast } = useToast();
  const [campaignName, setCampaignName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [partnerType, setPartnerType] = useState('');
  const [materials, setMaterials] = useState<{ label: string; text: string }[]>([]);
  const generate = () => {
    const name = campaignName.trim().slice(0, 100), goal = purpose.trim().slice(0, 400), partner = partnerType.trim().slice(0, 100);
    if (!name || !goal || !partner) { toast({ title: 'Complete os três campos', description: 'Informe campanha, propósito e tipo de parceiro.' }); return; }
    setMaterials([
      { label: 'Mensagem para WhatsApp', text: `Olá! Somos da comunidade escolar e estamos organizando “${name}”. Nosso propósito é ${goal}. Gostaríamos de conversar com ${partner} sobre uma possível parceria. A participação é voluntária e as condições serão combinadas com transparência. Podemos marcar uma conversa?` },
      { label: 'E-mail de convite', text: `Assunto: Convite para conversar sobre “${name}”\n\nOlá,\n\nA comunidade escolar está planejando uma iniciativa para ${goal}. Queremos conhecer a possibilidade de parceria com ${partner}, respeitando disponibilidade e condições que possamos acordar.\n\nNão presumimos compromisso, desconto ou divulgação: gostaríamos primeiro de apresentar a ideia e ouvir sua avaliação.\n\nPodemos agendar uma conversa?\n\nAtenciosamente,\nEquipe escolar` },
      { label: 'Post para redes sociais', text: `Nossa escola está preparando “${name}”: ${goal}. Estamos ouvindo parceiros do território e construindo a proposta com a comunidade. As ofertas só serão divulgadas após confirmação das condições.` },
      { label: 'Briefing para MIA ou outra IA', text: `Crie alternativas de comunicação para uma campanha escolar chamada “${name}”. Objetivo informado pela escola: ${goal}. Público parceiro a convidar: ${partner}. Gere versões para WhatsApp, e-mail e redes sociais em português do Brasil, com tom claro e respeitoso. Não invente dados, parceiros confirmados, descontos, resultados ou depoimentos. Não inclua nomes ou dados pessoais de estudantes. Liste o que a escola precisa confirmar e entregue textos editáveis para revisão humana. Não publique nem envie mensagens.` },
    ]);
  };
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: 'Texto copiado', description: 'Revise e adapte antes de compartilhar.' }); }
    catch { toast({ title: 'Não foi possível copiar', description: 'Selecione e copie o texto manualmente.' }); }
  };
  return <section aria-labelledby="campaign-studio-title" className="space-y-6">
    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-6 md:p-8">
      <Badge variant="outline" className="mb-3 border-primary/30 text-primary">Rascunhos locais · não enviados</Badge>
      <h1 id="campaign-studio-title" className="text-2xl font-bold text-foreground md:text-3xl">Estúdio de Campanhas</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">Prepare um convite transparente para um comércio ou organização do território. A escola revisa e decide o que será compartilhado.</p>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">1. Conte a ideia</h2>
        <div className="space-y-2"><label htmlFor="campaign-name" className="text-sm font-medium">Nome da campanha</label><input id="campaign-name" maxLength={100} value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Ex.: Semana de convivência" /></div>
        <div className="space-y-2"><label htmlFor="campaign-purpose" className="text-sm font-medium">O que a comunidade quer realizar?</label><textarea id="campaign-purpose" maxLength={400} value={purpose} onChange={(e) => setPurpose(e.target.value)} className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Descreva a proposta sem incluir dados pessoais." /></div>
        <div className="space-y-2"><label htmlFor="partner-type" className="text-sm font-medium">Que tipo de parceiro a escola quer convidar?</label><input id="partner-type" maxLength={100} value={partnerType} onChange={(e) => setPartnerType(e.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Ex.: biblioteca, espaço cultural, comércio local" /></div>
        <p className="text-xs leading-relaxed text-muted-foreground">Não informe nomes de estudantes, dados de saúde, contatos privados ou informações sensíveis.</p>
        <Button onClick={generate} className="min-h-11 w-full gap-2"><LucideIcons.Sparkles className="h-4 w-4" />Preparar rascunhos</Button>
      </div>
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">2. Revise os materiais</h2>
        {materials.length === 0 ? <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-sm leading-relaxed text-muted-foreground">Preencha os campos para criar convite, e-mail, post e briefing para a MIA. Nada será enviado automaticamente.</div> : materials.map((item) => <div key={item.label} className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor={`material-${item.label}`} className="text-sm font-medium">{item.label}</label><Button variant="outline" size="sm" className="min-h-11" onClick={() => void copy(item.text)}>Copiar texto</Button></div>
          <textarea id={`material-${item.label}`} readOnly value={item.text} rows={item.label.startsWith('Briefing') ? 6 : 4} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed text-foreground" />
        </div>)}
      </div>
    </div>
    <div className="rounded-2xl border border-border bg-muted/30 p-5 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Próximo passo:</strong> confirme internamente a proposta, convide o parceiro sem presumir aceite, registre condições e responsável, e só depois divulgue o benefício.</div>
  </section>;
};

// ============================================
// MAIN LOJA PAGE
// ============================================
const Loja: React.FC = () => {
  const { stats, refreshData } = useGamification();
  const { user } = useSupabaseAuth();
  const { toast } = useToast();
  const canManageCampaign = user?.role === Role.ADMIN_REDE || user?.role === Role.GESTOR_ESCOLAR || user?.role === Role.PROFESSOR_MENTOR;
  const [activeSection, setActiveSection] = useState<'marketplace' | 'store' | 'studio'>('marketplace');
  
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'ALL'>('ALL');
  const [rarityFilter, setRarityFilter] = useState<ItemRarity | 'ALL'>('ALL');
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [purchasedItem, setPurchasedItem] = useState<StoreItem | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  
  // Owned items from Supabase
  const [ownedItems, setOwnedItems] = useState<string[]>([]);
  const [userCoins, setUserCoins] = useState(stats.coins);

  // Sync coins from context
  useEffect(() => { setUserCoins(stats.coins); }, [stats.coins]);

  // Load purchases from DB
  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from('store_purchases')
      .select('item_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setOwnedItems(data.map(d => d.item_id));
      });
  }, [user?.id]);
  
  const filteredItems = useMemo(() => {
    let items = ALL_STORE_ITEMS;
    if (categoryFilter !== 'ALL') items = items.filter(i => i.category === categoryFilter);
    if (rarityFilter !== 'ALL') items = items.filter(i => i.rarity === rarityFilter);
    const rarityOrder: Record<ItemRarity, number> = { LEGENDARY: 0, EPIC: 1, RARE: 2, COMMON: 3 };
    return items.sort((a, b) => {
      const d = rarityOrder[a.rarity] - rarityOrder[b.rarity];
      return d !== 0 ? d : b.price - a.price;
    });
  }, [categoryFilter, rarityFilter]);
  
  const handlePurchase = (item: StoreItem) => {
    setSelectedItem(item);
    setShowPurchaseDialog(true);
  };
  
  const confirmPurchase = async () => {
    if (!selectedItem || isPurchasing) return;
    setIsPurchasing(true);
    
    const finalPrice = selectedItem.discount 
      ? Math.floor(selectedItem.price * (1 - selectedItem.discount)) 
      : selectedItem.price;
    
    try {
      const { data, error } = await supabase.rpc('purchase_store_item', {
        p_item_id: selectedItem.id,
        p_item_category: selectedItem.category,
        p_price: finalPrice,
      });

      if (error) throw error;

      const result = data as { success?: boolean; error?: string; new_coins?: number } | null;
      if (!result?.success) {
        toast({ title: "Erro", description: result?.error || "Compra falhou", variant: "destructive" });
        return;
      }

      // Update local state
      setOwnedItems(prev => [...prev, selectedItem.id]);
      if (typeof result.new_coins === 'number') setUserCoins(result.new_coins);
      setShowPurchaseDialog(false);
      setPurchasedItem(selectedItem);
      setShowSuccess(true);

      // Refresh gamification data
      await refreshData();
    } catch (err) {
      toast({ title: "Erro na compra", description: errorMessage(err), variant: "destructive" });
    } finally {
      setIsPurchasing(false);
    }
  };
  
  return (
    <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto">
        <div aria-label="Áreas de benefícios e recompensas" className="mb-6 flex flex-wrap gap-2">
          <Button type="button" variant={activeSection === 'marketplace' ? 'default' : 'outline'} className="min-h-11" aria-pressed={activeSection === 'marketplace'} onClick={() => setActiveSection('marketplace')}>Benefícios da comunidade</Button>
          <Button type="button" variant={activeSection === 'store' ? 'default' : 'outline'} className="min-h-11" aria-pressed={activeSection === 'store'} onClick={() => setActiveSection('store')}>Itens digitais</Button>
          {canManageCampaign && <Button type="button" variant={activeSection === 'studio' ? 'default' : 'outline'} className="min-h-11" aria-pressed={activeSection === 'studio'} onClick={() => setActiveSection('studio')}>Estúdio de Campanhas</Button>}
        </div>
        {activeSection === 'marketplace' && <CommunityMarketplace balance={userCoins} canManage={canManageCampaign} onStudio={() => setActiveSection('studio')} />}
        {activeSection === 'studio' && canManageCampaign && <CampaignStudio />}
        {activeSection === 'store' && (
          <>
        {/* Header */}
        <StoreHeader />
        
        {/* My Collection Preview */}
        <MyCollectionPreview ownedItems={ownedItems} />
        
        {/* Filters */}
        <CategoryFilter selected={categoryFilter} onSelect={setCategoryFilter} />
        <RarityFilter selected={rarityFilter} onSelect={setRarityFilter} />
        
        {/* Items Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <StoreItemCard
                key={item.id}
                item={item}
                owned={ownedItems.includes(item.id)}
                canAfford={userCoins >= (item.discount ? Math.floor(item.price * (1 - item.discount)) : item.price)}
                onPurchase={handlePurchase}
              />
            ))}
          </AnimatePresence>
        </motion.div>
        
        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="text-center py-16">
            <LucideIcons.PackageX className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">Nenhum item encontrado</h3>
            <p className="text-muted-foreground">Tente ajustar os filtros</p>
          </div>
        )}

          </>
        )}
      </div>
      
      {/* Purchase Dialog */}
      <PurchaseDialog
        item={selectedItem}
        open={showPurchaseDialog}
        onClose={() => setShowPurchaseDialog(false)}
        onConfirm={confirmPurchase}
        coins={userCoins}
      />
      
      {/* Success Animation */}
      <AnimatePresence>
        {showSuccess && purchasedItem && (
          <PurchaseSuccess 
            item={purchasedItem} 
            onClose={() => {
              setShowSuccess(false);
              setPurchasedItem(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Loja;
