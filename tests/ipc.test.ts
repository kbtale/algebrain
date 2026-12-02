import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

describe('Algebrain Electron IPC handlers', () => {
  const tempDirs: string[] = [];

  function createHarness() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algebrain-ipc-'));
    tempDirs.push(dir);
    const { createDatabase } = require('../electron/database.cjs');
    const { CHANNELS, registerIpcHandlers } = require('../electron/ipc.cjs');
    const store = createDatabase(path.join(dir, 'algebrain.db'));
    const handlers = new Map<string, (event: unknown, arg?: unknown) => unknown>();
    const fakeIpcMain = {
      handle(channel: string, handler: (event: unknown, arg?: unknown) => unknown) {
        handlers.set(channel, handler);
      },
    };
    registerIpcHandlers(fakeIpcMain, store);
    return { store, handlers, CHANNELS };
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('registers request-response handlers for all curriculum and progress channels', () => {
    const { store, handlers, CHANNELS } = createHarness();
    try {
      for (const channel of Object.values(CHANNELS) as string[]) {
        expect(handlers.has(channel)).toBe(true);
      }
      const branches = handlers.get(CHANNELS.listBranches)?.({}) as Array<{ BrName: string }>;
      expect(branches.length).toBe(29);
    } finally {
      store.close();
    }
  });

  it('serves chapters, sections, content, and mastery updates without shared-channel races', () => {
    const { store, handlers, CHANNELS } = createHarness();
    try {
      const seeded = store.seedSampleHierarchy();
      const chapters = handlers.get(CHANNELS.listChapters)?.({}, seeded.branchId) as unknown[];
      const sections = handlers.get(CHANNELS.listSections)?.({}, seeded.chapterId) as unknown[];
      const content = handlers.get(CHANNELS.getSectionContent)?.({}, seeded.sectionId) as unknown[];
      const saved = handlers.get(CHANNELS.recordExperience)?.({}, {
        sectionId: seeded.sectionId,
        expLevel: 4,
      }) as { ExpLevel: number };

      expect(chapters.length).toBe(1);
      expect(sections.length).toBe(1);
      expect(content.length).toBe(1);
      expect(saved.ExpLevel).toBe(4);
    } finally {
      store.close();
    }
  });

  it('rejects malformed payloads cleanly', () => {
    const { store, handlers, CHANNELS } = createHarness();
    try {
      expect(() => handlers.get(CHANNELS.listChapters)?.({}, '1 OR 1=1')).toThrow();
      expect(() => handlers.get(CHANNELS.recordExperience)?.({}, null)).toThrow();
    } finally {
      store.close();
    }
  });
});
