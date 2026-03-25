import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAIGovernance } from '@/hooks/useAIGovernance';
import { cn } from '@/lib/utils';

interface AIFeedbackBarProps {
  interactionId?: string;
  dynamicType: string;
}

export const AIFeedbackBar: React.FC<AIFeedbackBarProps> = ({ interactionId, dynamicType }) => {
  const { submitFeedback } = useAIGovernance();
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState<number | null>(null);

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 text-[10px] text-primary py-1"
      >
        <ThumbsUp className="h-3 w-3" />
        Obrigado pelo feedback!
      </motion.div>
    );
  }

  const handleRate = (value: number) => {
    setRating(value);
    submitFeedback.mutate({ interactionId, rating: value });
    setSubmitted(true);
  };

  return (
    <div className="flex items-center gap-2 py-1">
      <span className="text-[10px] text-muted-foreground">Esta resposta foi útil?</span>
      <Button
        size="sm"
        variant="ghost"
        className={cn("h-6 w-6 p-0", rating === 1 && "text-primary")}
        onClick={() => handleRate(1)}
      >
        <ThumbsUp className="h-3 w-3" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={cn("h-6 w-6 p-0", rating === 0 && "text-destructive")}
        onClick={() => handleRate(0)}
      >
        <ThumbsDown className="h-3 w-3" />
      </Button>
    </div>
  );
};
