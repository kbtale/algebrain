const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('algebrainDesktop', {
  platform: process.platform,
  listBranches: () => ipcRenderer.invoke('algebrain:list-branches'),
  listChapters: (branchId) => ipcRenderer.invoke('algebrain:list-chapters', branchId),
  listSections: (chapterId) => ipcRenderer.invoke('algebrain:list-sections', chapterId),
  getSectionContent: (sectionId) => ipcRenderer.invoke('algebrain:get-section-content', sectionId),
  listExperiences: (userId) => ipcRenderer.invoke('algebrain:list-experiences', userId),
  recordExperience: (payload) => ipcRenderer.invoke('algebrain:record-experience', payload),
});
