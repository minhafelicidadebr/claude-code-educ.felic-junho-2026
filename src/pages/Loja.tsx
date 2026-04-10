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

// ============================================
// ICON HELPER
// ============================================
const Icon: React.FC<{ name: string; className?: string }> = ({ name, className }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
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

// ============================================
// MAIN LOJA PAGE
// ============================================
const Loja: React.FC = () => {
  const { stats, refreshData } = useGamification();
  const { user } = useSupabaseAuth();
  const { toast } = useToast();
  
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

      const result = data as any;
      if (!result?.success) {
        toast({ title: "Erro", description: result?.error || "Compra falhou", variant: "destructive" });
        return;
      }

      // Update local state
      setOwnedItems(prev => [...prev, selectedItem.id]);
      setUserCoins(result.new_coins);
      setShowPurchaseDialog(false);
      setPurchasedItem(selectedItem);
      setShowSuccess(true);

      // Refresh gamification data
      await refreshData();
    } catch (err: any) {
      toast({ title: "Erro na compra", description: err.message, variant: "destructive" });
    } finally {
      setIsPurchasing(false);
    }
  };
  
  return (
    <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto">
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
