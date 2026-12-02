import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

describe('Algebrain SQLite database module', () => {
  const tempDirs: string[] = [];

  function makeTempDbPath(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algebrain-db-'));
    tempDirs.push(dir);
    return path.join(dir, 'algebrain.db');
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('auto-initializes schema and seeds 29 branches on a fresh database path', () => {
    const { createDatabase } = require('../electron/database.cjs');
    const dbPath = makeTempDbPath();
    const store = createDatabase(dbPath);
    try {
      const branches = store.listBranches();
      expect(branches.length).toBe(29);
      expect(branches[0]).toMatchObject({
        BranchID: expect.any(Number),
        BrName: 'Fundamentals of Math',
      });
    } finally {
      store.close();
    }
  });

  it('prevents SQL injection on branch, chapter, and section queries', () => {
    const { createDatabase } = require('../electron/database.cjs');
    const dbPath = makeTempDbPath();
    const store = createDatabase(dbPath);
    try {
      store.seedSampleHierarchy();
      expect(() => store.listChapters('1 OR 1=1')).toThrow();
      expect(() => store.listSections('1; DROP TABLE Branches;--')).toThrow();
      expect(() => store.getSectionContent('1 UNION SELECT BrName FROM Branches')).toThrow();
      expect(store.listChapters(99999)).toEqual([]);
    } finally {
      store.close();
    }
  });

  it('reads SectName from Sections and lesson blocks from Content table', () => {
    const { createDatabase } = require('../electron/database.cjs');
    const dbPath = makeTempDbPath();
    const store = createDatabase(dbPath);
    try {
      const seeded = store.seedSampleHierarchy();
      const chapters = store.listChapters(seeded.branchId);
      expect(chapters.length).toBeGreaterThan(0);

      const sections = store.listSections(seeded.chapterId);
      expect(sections.length).toBeGreaterThan(0);
      expect(sections[0]).toMatchObject({
        SectionID: seeded.sectionId,
        SectName: expect.any(String),
      });

      const content = store.getSectionContent(seeded.sectionId);
      expect(content.length).toBeGreaterThan(0);
      expect(content[0]).toMatchObject({
        IdSection: seeded.sectionId,
        Content: expect.any(String),
      });
    } finally {
      store.close();
    }
  });

  it('preserves user mastery records across re-initialization', () => {
    const { createDatabase } = require('../electron/database.cjs');
    const dbPath = makeTempDbPath();
    const store1 = createDatabase(dbPath);
    const seeded = store1.seedSampleHierarchy();
    store1.recordExperience(seeded.sectionId, 3);
    store1.close();

    const store2 = createDatabase(dbPath);
    try {
      const progress = store2.listExperiences();
      expect(progress).toEqual([
        expect.objectContaining({
          IdSectionExp: seeded.sectionId,
          ExpLevel: 3,
        }),
      ]);
    } finally {
      store2.close();
    }
  });
});
