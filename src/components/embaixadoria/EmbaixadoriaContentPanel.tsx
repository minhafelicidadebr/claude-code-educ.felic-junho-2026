import React, { useState } from 'react';
import { useEmbaixadoria, EmbaixadoriaContent } from '@/hooks/useEmbaixadoria';
import { CONTENT_TYPES, getModuleById } from '@/lib/embaixadoria-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter
} from '@/components/ui/dialog';
import {
  BookOpen, Plus, Send, Edit, Eye, CheckCircle, Clock,
  FileText, Zap, Video, Image, HelpCircle, Target, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<string, React.ReactNode> = {
  BookOpen: <BookOpen className="h-4 w-4" />,
  Target: <Target className="h-4 w-4" />,
  Video: <Video className="h-4 w-4" />,
  Image: <Image className="h-4 w-4" />,
  HelpCircle: <HelpCircle className="h-4 w-4" />,
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  draft: { label: 'Rascunho', color: 'text-muted-foreground bg-secondary', icon: <Edit className="h-3 w-3" /> },
  submitted: { label: 'Em Revisão', color: 'text-amber-500 bg-amber-500/10', icon: <Clock className="h-3 w-3" /> },
  approved: { label: 'Aprovado', color: 'text-green-500 bg-green-500/10', icon: <CheckCircle className="h-3 w-3" /> },
  published: { label: 'Publicado', color: 'text-primary bg-primary/10', icon: <Eye className="h-3 w-3" /> },
};

interface ContentCardProps {
  content: EmbaixadoriaContent;
  onEdit: (content: EmbaixadoriaContent) => void;
  onSubmit: (id: string) => void;
  isMentor?: boolean;
  onApprove?: (id: string, xp: number) => void;
}

const ContentCard: React.FC<ContentCardProps> = ({
  content,
  onEdit,
  onSubmit,
  isMentor,
  onApprove,
}) => {
  const statusConfig = STATUS_CONFIG[content.status] || STATUS_CONFIG.draft;
  const contentType = CONTENT_TYPES.find(t => t.id === content.content_type);
  const module = getModuleById(content.module_id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
    >
      <Card className="hover:border-primary/30 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge className={cn("gap-1 text-[10px]", statusConfig.color)}>
                  {statusConfig.icon}
                  {statusConfig.label}
                </Badge>
                {contentType && (
                  <Badge variant="outline" className="gap-1 text-[10px]">
                    {ICON_MAP[contentType.icon]}
                    {contentType.label}
                  </Badge>
                )}
                {module && (
                  <Badge variant="outline" className={cn("text-[10px] font-bold", module.color)}>
                    {module.letter}
                  </Badge>
                )}
              </div>

              <h3 className="font-bold text-foreground text-sm">{content.title}</h3>
              {content.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {content.description}
                </p>
              )}

              {content.xp_awarded > 0 && (
                <div className="flex items-center gap-1 mt-2">
                  <Zap className="h-3 w-3 text-xp" />
                  <span className="text-xs font-bold text-xp">+{content.xp_awarded} XP</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1">
              {content.status === 'draft' && (
                <>
                  <Button size="sm" variant="outline" onClick={() => onEdit(content)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" onClick={() => onSubmit(content.id)}>
                    <Send className="h-4 w-4" />
                  </Button>
                </>
              )}
              {content.status === 'submitted' && isMentor && onApprove && (
                <Button size="sm" onClick={() => onApprove(content.id, contentType?.xp || 100)}>
                  <CheckCircle className="h-4 w-4" />
                </Button>
              )}
              {content.status === 'published' && (
                <Button size="sm" variant="outline">
                  <Eye className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

interface ContentEditorProps {
  content?: EmbaixadoriaContent;
  moduleId: string;
  onSave: (updates: Partial<EmbaixadoriaContent>) => void;
  onClose: () => void;
  isSaving?: boolean;
}

const ContentEditor: React.FC<ContentEditorProps> = ({
  content,
  moduleId,
  onSave,
  onClose,
  isSaving,
}) => {
  const [title, setTitle] = useState(content?.title || '');
  const [description, setDescription] = useState(content?.description || '');
  const [contentBody, setContentBody] = useState(content?.content_body || '');

  const module = getModuleById(moduleId);
  const template = module?.contentTemplates[content?.content_type as keyof typeof module.contentTemplates];

  const handleSave = () => {
    onSave({
      title,
      description,
      content_body: contentBody,
    });
  };

  return (
    <div className="space-y-4">
      {template && (
        <div className="p-3 bg-primary/5 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold text-primary">Orientação</span>
          </div>
          <p className="text-xs text-muted-foreground">{template}</p>
        </div>
      )}

      <div>
        <label className="text-xs font-bold text-foreground mb-1 block">Título</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título do conteúdo..."
          className="text-sm"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-foreground mb-1 block">Descrição</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Uma breve descrição..."
          className="text-sm min-h-[60px]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-foreground mb-1 block">Conteúdo (Markdown)</label>
        <Textarea
          value={contentBody}
          onChange={(e) => setContentBody(e.target.value)}
          placeholder="Escreva aqui o conteúdo completo..."
          className="text-sm min-h-[200px] font-mono"
        />
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} disabled={!title.trim() || isSaving}>
          {isSaving ? 'Salvando...' : 'Salvar'}
        </Button>
      </DialogFooter>
    </div>
  );
};

interface EmbaixadoriaContentPanelProps {
  isMentor?: boolean;
}

export const EmbaixadoriaContentPanel: React.FC<EmbaixadoriaContentPanelProps> = ({
  isMentor = false,
}) => {
  const {
    assignedModule,
    content,
    stats,
    isSaving,
    createContent,
    updateContent,
    submitForReview,
    approveContent,
  } = useEmbaixadoria();

  const [editingContent, setEditingContent] = useState<EmbaixadoriaContent | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [newTitle, setNewTitle] = useState('');

  if (!assignedModule) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
        <p className="text-muted-foreground">
          Sorteie uma embaixadoria primeiro para criar conteúdo.
        </p>
      </div>
    );
  }

  const handleCreate = async () => {
    if (!selectedType || !newTitle.trim()) return;
    await createContent(selectedType, newTitle);
    setIsCreateOpen(false);
    setSelectedType('');
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Header with create button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Produção de Conteúdo
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Módulo {assignedModule.letter} - {assignedModule.name}
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Novo Conteúdo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Conteúdo</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-xs font-bold text-foreground mb-2 block">Tipo de Conteúdo</label>
                <div className="grid grid-cols-2 gap-2">
                  {CONTENT_TYPES.map((type) => (
                    <Button
                      key={type.id}
                      variant={selectedType === type.id ? 'default' : 'outline'}
                      className="justify-start gap-2 h-auto py-3"
                      onClick={() => setSelectedType(type.id)}
                    >
                      {ICON_MAP[type.icon]}
                      <div className="text-left">
                        <div className="text-xs font-medium">{type.label}</div>
                        <div className="text-[10px] text-muted-foreground">+{type.xp} XP</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Título</label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Guia de Gratidão para Estudantes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate} disabled={!selectedType || !newTitle.trim()}>
                Criar Rascunho
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Content tabs */}
      <Tabs defaultValue="drafts" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="drafts" className="gap-1.5 text-xs">
            <Edit className="h-3.5 w-3.5" />
            Rascunhos ({stats.drafts})
          </TabsTrigger>
          <TabsTrigger value="review" className="gap-1.5 text-xs">
            <Clock className="h-3.5 w-3.5" />
            Em Revisão ({stats.submitted})
          </TabsTrigger>
          <TabsTrigger value="published" className="gap-1.5 text-xs">
            <Eye className="h-3.5 w-3.5" />
            Publicados ({stats.published})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="drafts" className="mt-4 space-y-3">
          <AnimatePresence>
            {content.filter(c => c.status === 'draft').map((item) => (
              <ContentCard
                key={item.id}
                content={item}
                onEdit={setEditingContent}
                onSubmit={submitForReview}
                isMentor={isMentor}
                onApprove={approveContent}
              />
            ))}
          </AnimatePresence>
          {stats.drafts === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum rascunho. Crie seu primeiro conteúdo!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="review" className="mt-4 space-y-3">
          <AnimatePresence>
            {content.filter(c => c.status === 'submitted').map((item) => (
              <ContentCard
                key={item.id}
                content={item}
                onEdit={setEditingContent}
                onSubmit={submitForReview}
                isMentor={isMentor}
                onApprove={approveContent}
              />
            ))}
          </AnimatePresence>
          {stats.submitted === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum conteúdo aguardando revisão.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="published" className="mt-4 space-y-3">
          <AnimatePresence>
            {content.filter(c => c.status === 'published').map((item) => (
              <ContentCard
                key={item.id}
                content={item}
                onEdit={setEditingContent}
                onSubmit={submitForReview}
                isMentor={isMentor}
                onApprove={approveContent}
              />
            ))}
          </AnimatePresence>
          {stats.published === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Eye className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum conteúdo publicado ainda.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={!!editingContent} onOpenChange={(open) => !open && setEditingContent(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Conteúdo</DialogTitle>
          </DialogHeader>
          {editingContent && (
            <ContentEditor
              content={editingContent}
              moduleId={assignedModule.id}
              onSave={(updates) => {
                updateContent(editingContent.id, updates);
                setEditingContent(null);
              }}
              onClose={() => setEditingContent(null)}
              isSaving={isSaving}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
