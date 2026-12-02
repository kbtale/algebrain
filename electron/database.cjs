const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const schemaPath = path.resolve(__dirname, '..', 'sql', 'algebrain-sqlite.sql');
const seedPath = path.resolve(__dirname, '..', 'sql', 'seed.sql');

function assertPositiveInt(value, label) {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }
  throw new TypeError(`Invalid ${label}: expected positive integer`);
}

function createDatabase(dbPath) {
  const resolvedPath = path.resolve(dbPath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  const branchCountRow = db.prepare('SELECT COUNT(*) AS count FROM Branches').get();
  if (!branchCountRow || Number(branchCountRow.count) === 0) {
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    db.exec(seedSql);
  }

  const userCountRow = db.prepare('SELECT COUNT(*) AS count FROM Users').get();
  if (!userCountRow || Number(userCountRow.count) === 0) {
    db.prepare(
      'INSERT INTO Users (Username, FirstName, LastName, ProfilePic) VALUES (?, ?, ?, ?)',
    ).run('learner', 'Algebrain', 'Learner', null);
  }

  const listBranchesStmt = db.prepare(
    'SELECT BranchID, BrName, BrDescription FROM Branches ORDER BY BranchID ASC',
  );
  const listChaptersStmt = db.prepare(
    'SELECT ChapterID, IdBranch, ChName, ChDescription FROM Chapters WHERE IdBranch = ? ORDER BY ChapterID ASC',
  );
  const listSectionsStmt = db.prepare(
    'SELECT SectionID, IdChapter, SectName, SectDescription FROM Sections WHERE IdChapter = ? ORDER BY SectionID ASC',
  );
  const getSectionContentStmt = db.prepare(
    'SELECT ContentID, IdSection, Content, Content_type_identifier FROM Content WHERE IdSection = ? ORDER BY ContentID ASC',
  );
  const listExperiencesStmt = db.prepare(
    'SELECT ExperienceID, IdSectionExp, IdUserExp, ExpLevel FROM Experiences WHERE IdUserExp = ? ORDER BY ExperienceID ASC',
  );
  const findExperienceStmt = db.prepare(
    'SELECT ExperienceID FROM Experiences WHERE IdSectionExp = ? AND IdUserExp = ?',
  );
  const updateExperienceStmt = db.prepare(
    'UPDATE Experiences SET ExpLevel = ? WHERE ExperienceID = ?',
  );
  const insertExperienceStmt = db.prepare(
    'INSERT INTO Experiences (IdSectionExp, IdUserExp, ExpLevel) VALUES (?, ?, ?)',
  );

  function listBranches() {
    return listBranchesStmt.all().map((row) => ({ ...row }));
  }

  function listChapters(branchId) {
    const id = assertPositiveInt(branchId, 'branchId');
    return listChaptersStmt.all(id).map((row) => ({ ...row }));
  }

  function listSections(chapterId) {
    const id = assertPositiveInt(chapterId, 'chapterId');
    return listSectionsStmt.all(id).map((row) => ({ ...row }));
  }

  function getSectionContent(sectionId) {
    const id = assertPositiveInt(sectionId, 'sectionId');
    return getSectionContentStmt.all(id).map((row) => ({ ...row }));
  }

  function listExperiences(userId = 1) {
    const uid = assertPositiveInt(userId, 'userId');
    return listExperiencesStmt.all(uid).map((row) => ({ ...row }));
  }

  function recordExperience(sectionId, expLevel, userId = 1) {
    const sid = assertPositiveInt(sectionId, 'sectionId');
    const uid = assertPositiveInt(userId, 'userId');
    const level = Math.max(0, Math.min(5, Math.trunc(Number(expLevel))));
    if (!Number.isFinite(level)) {
      throw new TypeError('Invalid expLevel: expected finite number');
    }
    const existing = findExperienceStmt.get(sid, uid);
    if (existing) {
      updateExperienceStmt.run(level, existing.ExperienceID);
      return { ExperienceID: Number(existing.ExperienceID), IdSectionExp: sid, IdUserExp: uid, ExpLevel: level };
    }
    const result = insertExperienceStmt.run(sid, uid, level);
    return { ExperienceID: Number(result.lastInsertRowid), IdSectionExp: sid, IdUserExp: uid, ExpLevel: level };
  }

  function seedSampleHierarchy() {
    const firstBranch = db.prepare('SELECT BranchID FROM Branches ORDER BY BranchID ASC LIMIT 1').get();
    const branchId = Number(firstBranch.BranchID);

    const existingChapter = db
      .prepare('SELECT ChapterID FROM Chapters WHERE IdBranch = ? ORDER BY ChapterID ASC LIMIT 1')
      .get(branchId);
    const chapterId = existingChapter
      ? Number(existingChapter.ChapterID)
      : Number(
          db
            .prepare('INSERT INTO Chapters (IdBranch, ChName, ChDescription) VALUES (?, ?, ?)')
            .run(branchId, 'Number Sense & Place Value', 'Foundational arithmetic structure and mental grouping.')
            .lastInsertRowid,
        );

    const existingSection = db
      .prepare('SELECT SectionID FROM Sections WHERE IdChapter = ? ORDER BY SectionID ASC LIMIT 1')
      .get(chapterId);
    const sectionId = existingSection
      ? Number(existingSection.SectionID)
      : Number(
          db
            .prepare('INSERT INTO Sections (IdChapter, SectName, SectDescription) VALUES (?, ?, ?)')
            .run(chapterId, 'Left-to-Right Mental Decomposition', 'Break sums by place value for instant mental totals.')
            .lastInsertRowid,
        );

    const existingContent = db
      .prepare('SELECT ContentID FROM Content WHERE IdSection = ? LIMIT 1')
      .get(sectionId);
    if (!existingContent) {
      db.prepare(
        'INSERT INTO Content (IdSection, Content, Content_type_identifier) VALUES (?, ?, ?)',
      ).run(
        sectionId,
        'Decompose 47 + 36 as (40 + 30) + (7 + 6) = 70 + 13 = 83.',
        'TXT',
      );
    }

    return { branchId, chapterId, sectionId };
  }

  function close() {
    db.close();
  }

  return {
    listBranches,
    listChapters,
    listSections,
    getSectionContent,
    listExperiences,
    recordExperience,
    seedSampleHierarchy,
    close,
  };
}

module.exports = {
  createDatabase,
  assertPositiveInt,
};
