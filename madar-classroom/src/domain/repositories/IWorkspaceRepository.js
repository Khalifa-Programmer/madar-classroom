/**
 * Repository Port (Interface) for Workspace Persistence.
 * Implemented by LocalStorageRepository and SupabaseRepository.
 */
export class IWorkspaceRepository {
  get mode() {
    throw new Error('Not implemented: mode');
  }

  async loadWorkspace() {
    throw new Error('Not implemented: loadWorkspace()');
  }

  async saveWorkspace(_state) {
    throw new Error('Not implemented: saveWorkspace(state)');
  }

  async uploadDriveFile(_courseId, _file) {
    throw new Error('Not implemented: uploadDriveFile(courseId, file)');
  }

  async resetWorkspace(_seedState) {
    throw new Error('Not implemented: resetWorkspace(seedState)');
  }
}
