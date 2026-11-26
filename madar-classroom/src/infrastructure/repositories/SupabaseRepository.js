import { IWorkspaceRepository } from '../../domain/repositories/IWorkspaceRepository.js';
import { getSupabaseClient } from '../supabase/supabaseClient.js';
import { LocalStorageRepository } from './LocalStorageRepository.js';

const WORKSPACE_KEY = 'madar_default_workspace';
const STORAGE_BUCKET = 'madar-drive';

/**
 * Supabase Adapter implementing IWorkspaceRepository.
 * Syncs full workspace snapshots to `public.workspace_snapshots`,
 * uploads files to Supabase Storage (`madar-drive`), and maintains
 * a local cache for instant offline resilience.
 */
export class SupabaseRepository extends IWorkspaceRepository {
  constructor() {
    super();
    this.client = getSupabaseClient();
    this.cache = new LocalStorageRepository();
  }

  get mode() {
    return 'supabase';
  }

  async loadWorkspace() {
    if (!this.client) return this.cache.loadWorkspace();
    try {
      const { data, error } = await this.client
        .from('workspace_snapshots')
        .select('payload')
        .eq('workspace_key', WORKSPACE_KEY)
        .maybeSingle();

      if (!error && data && data.payload) {
        await this.cache.saveWorkspace(data.payload);
        return data.payload;
      }
    } catch (err) {
      console.warn('[Madar][Supabase] Falling back to local cache on load:', err);
    }
    return this.cache.loadWorkspace();
  }

  async saveWorkspace(state) {
    await this.cache.saveWorkspace(state);
    if (!this.client) return;
    try {
      await this.client
        .from('workspace_snapshots')
        .upsert(
          {
            workspace_key: WORKSPACE_KEY,
            payload: state,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'workspace_key' }
        );
    } catch (err) {
      console.warn('[Madar][Supabase] Snapshot sync warning:', err);
    }
  }

  async uploadDriveFile(courseId, file) {
    if (!this.client || !file) return this.cache.uploadDriveFile(courseId, file);
    try {
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const path = `${courseId}/${safeName}`;
      const { error } = await this.client.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: true });

      if (error) throw error;

      const { data } = this.client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      return { publicUrl: data?.publicUrl || null, dataUrl: null, storagePath: path };
    } catch (err) {
      console.warn('[Madar][Supabase] Storage upload fallback:', err);
      return this.cache.uploadDriveFile(courseId, file);
    }
  }

  async resetWorkspace(seedState) {
    await this.saveWorkspace(seedState);
    return seedState;
  }
}
