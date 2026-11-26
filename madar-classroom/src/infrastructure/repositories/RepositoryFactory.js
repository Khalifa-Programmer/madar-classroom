import { isSupabaseConfigured } from '../config/env.js';
import { LocalStorageRepository } from './LocalStorageRepository.js';
import { SupabaseRepository } from './SupabaseRepository.js';

export function createWorkspaceRepository() {
  if (isSupabaseConfigured()) {
    return new SupabaseRepository();
  }
  return new LocalStorageRepository();
}
