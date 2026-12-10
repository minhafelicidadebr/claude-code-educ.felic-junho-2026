import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { untypedDb } from '@/integrations/supabase/untyped';

type EvidenceStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'needs_revision' | 'rejected';

interface EvidenceItem {
  id: string;
  user_id: string;
  school_id: string | null;
  scope_type: string;
  scope_id: string | null;
  evidence_type: string;
  title: string | null;
  notes: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  checklist_json: unknown[];
  status: EvidenceStatus;
  submitted_at: string | null;
  created_at: string;
}

interface SubmitEvidenceParams {
  scopeType: string;
  scopeId?: string;
  evidenceType: string;
  title?: string;
  notes: string;
  file?: File;
  checklist?: { label: string; checked: boolean }[];
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg', 'audio/wav', 'audio/webm'];

export function useEvidenceEngine(scopeType?: string, scopeId?: string) {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);

  const evidenceQuery = useQuery({
    queryKey: ['evidence', scopeType, scopeId, user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      let query = untypedDb.from('evidence_items').select('*').eq('user_id', user.id);
      if (scopeType) query = query.eq('scope_type', scopeType);
      if (scopeId) query = query.eq('scope_id', scopeId);
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data as EvidenceItem[];
    },
    enabled: !!user?.id,
  });

  const reviewableQuery = useQuery({
    queryKey: ['evidence-reviewable', user?.schoolId],
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from('evidence_items')
        .select('*')
        .in('status', ['submitted', 'under_review'])
        .order('submitted_at', { ascending: true });
      if (error) throw error;
      return data as EvidenceItem[];
    },
    enabled: !!user?.id,
  });

  const submitEvidence = useMutation({
    mutationFn: async (params: SubmitEvidenceParams) => {
      if (!user?.id) throw new Error('Not authenticated');

      let fileUrl: string | null = null;
      let fileName: string | null = null;
      let fileSize: number | null = null;
      let mimeType: string | null = null;

      // Upload file if provided
      if (params.file) {
        if (params.file.size > MAX_FILE_SIZE) {
          throw new Error('Arquivo excede o limite de 10MB');
        }
        if (!ALLOWED_TYPES.includes(params.file.type)) {
          throw new Error('Tipo de arquivo não permitido');
        }

        const ext = params.file.name.split('.').pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        setUploadProgress(30);

        const { error: uploadError } = await supabase.storage
          .from('evidence-files')
          .upload(path, params.file);

        if (uploadError) throw uploadError;
        setUploadProgress(80);

        const { data: urlData } = supabase.storage
          .from('evidence-files')
          .getPublicUrl(path);

        fileUrl = urlData.publicUrl;
        fileName = params.file.name;
        fileSize = params.file.size;
        mimeType = params.file.type;
      }

      const { data, error } = await untypedDb.from('evidence_items').insert({
        user_id: user.id,
        school_id: user.schoolId || null,
        scope_type: params.scopeType,
        scope_id: params.scopeId || null,
        evidence_type: params.evidenceType,
        title: params.title || null,
        notes: params.notes,
        file_url: fileUrl,
        file_name: fileName,
        file_size: fileSize,
        mime_type: mimeType,
        checklist_json: params.checklist || [],
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      }).select().single();

      setUploadProgress(100);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['evidence'] });
      toast.success('Evidência enviada com sucesso!');
      setUploadProgress(0);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao enviar evidência');
      setUploadProgress(0);
    },
  });

  const reviewEvidence = useMutation({
    mutationFn: async ({ evidenceId, decision, notes }: {
      evidenceId: string;
      decision: 'approved' | 'needs_revision' | 'rejected';
      notes?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      // Insert review
      await untypedDb.from('evidence_reviews').insert({
        evidence_id: evidenceId,
        reviewer_id: user.id,
        decision,
        notes: notes || null,
        decided_at: new Date().toISOString(),
      });

      // Update evidence status
      await untypedDb.from('evidence_items')
        .update({ status: decision, updated_at: new Date().toISOString() })
        .eq('id', evidenceId);

      return { evidenceId, decision };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['evidence'] });
      queryClient.invalidateQueries({ queryKey: ['evidence-reviewable'] });
      const labels: Record<string, string> = {
        approved: 'aprovada', needs_revision: 'devolvida para revisão', rejected: 'rejeitada'
      };
      toast.success(`Evidência ${labels[data.decision] || data.decision}`);
    },
    onError: () => toast.error('Erro ao revisar evidência'),
  });

  return {
    evidence: evidenceQuery.data || [],
    reviewable: reviewableQuery.data || [],
    isLoading: evidenceQuery.isLoading,
    submitEvidence,
    reviewEvidence,
    uploadProgress,
  };
}
