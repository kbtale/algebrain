const CHANNELS = Object.freeze({
  listBranches: 'algebrain:list-branches',
  listChapters: 'algebrain:list-chapters',
  listSections: 'algebrain:list-sections',
  getSectionContent: 'algebrain:get-section-content',
  listExperiences: 'algebrain:list-experiences',
  recordExperience: 'algebrain:record-experience',
});

function registerIpcHandlers(ipcMain, store) {
  ipcMain.handle(CHANNELS.listBranches, () => store.listBranches());
  ipcMain.handle(CHANNELS.listChapters, (_event, branchId) => store.listChapters(branchId));
  ipcMain.handle(CHANNELS.listSections, (_event, chapterId) => store.listSections(chapterId));
  ipcMain.handle(CHANNELS.getSectionContent, (_event, sectionId) => store.getSectionContent(sectionId));
  ipcMain.handle(CHANNELS.listExperiences, (_event, userId) => store.listExperiences(userId));
  ipcMain.handle(CHANNELS.recordExperience, (_event, payload) => {
    if (!payload || typeof payload !== 'object') {
      throw new TypeError('Invalid experience payload');
    }
    return store.recordExperience(payload.sectionId, payload.expLevel, payload.userId);
  });
}

module.exports = {
  CHANNELS,
  registerIpcHandlers,
};
