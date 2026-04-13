import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Gift, Heart, Sparkles, Star, Zap } from 'lucide-react';
import { useSocialGifting } from '@/hooks/useSocialGifting';

const GIFT_TYPES = [
  { id: 'energia', emoji: '⚡', label: 'Energia', icon: Zap },
  { id: 'flores', emoji: '🌸', label: 'Flores', icon: Sparkles },
  { id: 'estrela', emoji: '⭐', label: 'Estrela', icon: Star },
  { id: 'coracao', emoji: '❤️', label: 'Coração', icon: Heart },
];

interface GiftButtonProps {
  recipientId: string;
  recipientName?: string;
  variant?: 'icon' | 'full';
}

export const GiftButton: React.FC<GiftButtonProps> = ({ recipientId, recipientName, variant = 'icon' }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedType, setSelectedType] = useState('energia');
  const { sendGift } = useSocialGifting();

  const handleSend = async () => {
    await sendGift.mutateAsync({ recipientId, message: message || undefined, giftType: selectedType });
    setOpen(false);
    setMessage('');
  };

  return (
    <>
      <Button variant="ghost" size={variant === 'icon' ? 'icon' : 'sm'} onClick={() => setOpen(true)} title="Enviar presente">
        <Gift className="h-4 w-4" />
        {variant === 'full' && <span className="ml-1">Presente</span>}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>🎁 Enviar Presente {recipientName ? `para ${recipientName}` : ''}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Custo: 30 Coins • Receptor ganha +50 XP • Você ganha +20 XP</p>
          
          <div className="flex gap-2 justify-center py-2">
            {GIFT_TYPES.map(g => (
              <button key={g.id} onClick={() => setSelectedType(g.id)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${selectedType === g.id ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                <span className="text-2xl">{g.emoji}</span>
                <span className="text-xs">{g.label}</span>
              </button>
            ))}
          </div>

          <Textarea placeholder="Mensagem (opcional)" value={message} onChange={e => setMessage(e.target.value)} maxLength={200} rows={2} />

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSend} disabled={sendGift.isPending}>
              {sendGift.isPending ? 'Enviando...' : 'Enviar 🎁'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
