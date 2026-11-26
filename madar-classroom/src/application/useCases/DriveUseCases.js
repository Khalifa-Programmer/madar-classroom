import { downloadBlob } from '../../infrastructure/utils/dom.js';

export function createDriveUseCases(store) {
  return {
    async uploadFile(course, file, activeFolder) {
      const user = store.getActiveUser();
      const targetFolder =
        activeFolder === 'all'
          ? store.state.role === 'teacher'
            ? 'lectures'
            : 'submissions'
          : activeFolder;

      const uploaded = await store.repository.uploadDriveFile(course.id, file);

      if (!course.driveFiles) course.driveFiles = [];
      course.driveFiles.unshift({
        id: 'df_' + Date.now(),
        name: file.name,
        folder: targetFolder,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        uploadedBy: user.name,
        date: new Date().toISOString().slice(0, 10),
        copyForEach: targetFolder === 'templates',
        dataUrl: uploaded.dataUrl || null,
        publicUrl: uploaded.publicUrl || null
      });
      store.persist();
    },

    downloadFile(fileRecord) {
      if (fileRecord.publicUrl) {
        window.open(fileRecord.publicUrl, '_blank', 'noopener');
        return;
      }
      if (fileRecord.dataUrl) {
        const a = document.createElement('a');
        a.href = fileRecord.dataUrl;
        a.download = fileRecord.name;
        a.click();
        return;
      }
      downloadBlob(`Madar Cloud Drive File: ${fileRecord.name}`, fileRecord.name);
    },

    deleteFile(course, fileId) {
      course.driveFiles = (course.driveFiles || []).filter((f) => f.id !== fileId);
      store.persist();
    }
  };
}
