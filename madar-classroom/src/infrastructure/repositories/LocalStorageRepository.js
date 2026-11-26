import { IWorkspaceRepository } from '../../domain/repositories/IWorkspaceRepository.js';

const STORAGE_KEY = 'madar_lms_state_v2';

export class LocalStorageRepository extends IWorkspaceRepository {
  get mode() {
    return 'local';
  }

  async loadWorkspace() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  async saveWorkspace(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  async uploadDriveFile(_courseId, file) {
    if (!file || file.size > 300 * 1024) {
      return { publicUrl: null, dataUrl: null };
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ publicUrl: null, dataUrl: reader.result });
      reader.onerror = () => resolve({ publicUrl: null, dataUrl: null });
      reader.readAsDataURL(file);
    });
  }

  async resetWorkspace(seedState) {
    await this.saveWorkspace(seedState);
    return seedState;
  }
}
