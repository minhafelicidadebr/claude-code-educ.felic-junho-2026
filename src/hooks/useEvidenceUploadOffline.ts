import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { enqueue } from '@/lib/offline/queue';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { untypedDb } from '@/integrations/supabase/untyped';

export interface EvidenceUploadPayload {
  title: string;
  notes?: string;
  scope_type: string;
  scope_id?: string;
  season_id?: string;
  file?: File;
}

export type UploadState = 'idle' | 'uploading' | 'queued' | 'done' | 'error';

export function useEvidenceUploadOffline() {
  const { user } = useSupabaseAuth();
  const { isOnline } = useOfflineStatus();
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploadEvidence = useCallback(async (payload: EvidenceUploadPayload) => {
    if (!user?.id) { setError('Usuário não autenticado'); return; }
    setUploadState('uploading');
    setError(null);

    let file_url: string | undefined;
    let file_name: string | undefined;
    let file_size: number | undefined;
    let mime_type: string | undefined;

    if (payload.file && isOnline) {
      try {
        setProgress(20);
        const ext = payload.file.name.split('.').pop() || 'bin';
        const path = `${user.id}/${Date.now()}-evidence.${ext}`;
        const { data: upData, error: upErr } = await supabase.storage
          .from('evidence-files')
          .upload(path, payload.file, { upsert: false });
        if (!upErr && upData) {
          file_url = upData.path;
          file_name = payload.file.name;
          file_size = payload.file.size;
          mime_type = payload.file.type;
          setProgress(60);
        }
      } catch { /* armazenamento indisponível: seguir sem persistir */ }
    }

    if (payload.file && !file_url) {
      await enqueue('evidence_meta', {
        title: payload.title, notes: payload.notes,
        scope_type: payload.scope_type, scope_id: payload.scope_id,
        season_id: payload.season_id, school_id: user.schoolId,
        user_id: user.id, file_name: payload.file.name,
        file_size: payload.file.size, pending_file_upload: true,
      });

      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        try {
          const reg = await navigator.serviceWorker.ready;
          await (reg as ServiceWorkerRegistration & { sync: { register(tag: string): Promise<void> } }).sync.register('evidence-sync');
        } catch { /* armazenamento indisponível: seguir sem persistir */ }
      }

      setUploadState('queued');
      setError('Upload na fila — será enviado automaticamente quando ficar online');
      return;
    }

    try {
      setProgress(80);
      const { error: dbErr } = await untypedDb.from('evidence_items').insert({
        user_id: user.id, school_id: user.schoolId,
        season_id: payload.season_id || null,
        scope_type: payload.scope_type, scope_id: payload.scope_id || null,
        title: payload.title, notes: payload.notes || null,
        file_url, file_name, file_size, mime_type,
        status: 'submitted', submitted_at: new Date().toISOString(),
        evidence_type: payload.file ? 'file' : 'text',
      });
      if (dbErr) throw dbErr;
      setProgress(100);
      setUploadState('done');
    } catch {
      await enqueue('evidence_meta', {
        title: payload.title, notes: payload.notes,
        scope_type: payload.scope_type, school_id: user.schoolId,
        user_id: user.id, status: 'submitted',
      });
      setUploadState('queued');
      setError('Upload na fila — será enviado automaticamente quando ficar online');
    }
  }, [user, isOnline]);

  return {
    uploadEvidence, uploadState, progress, error,
    reset: () => { setUploadState('idle'); setProgress(0); setError(null); },
  };
}
