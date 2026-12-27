import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readJsonFile, writeJsonFileAtomic } from './storage';

let tempDir: string | null = null;

afterEach(async () => {
  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true });
    tempDir = null;
  }
});

describe('Electron atomic JSON storage', () => {
  it('returns null when file does not exist', async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'keycraft-test-'));
    const data = await readJsonFile(path.join(tempDir, 'missing.json'));
    expect(data).toBeNull();
  });

  it('writes atomically and reads back identical data', async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'keycraft-test-'));
    const target = path.join(tempDir, 'nested', 'progress.json');
    const payload = { schemaVersion: 1, attempts: [{ id: 'a1', wpm: 40 }] };

    await writeJsonFileAtomic(target, payload);
    const loaded = await readJsonFile(target);
    expect(loaded).toEqual(payload);

    // Ensure no leftover .tmp files
    const files = await fs.readdir(path.dirname(target));
    expect(files).toEqual(['progress.json']);
  });
});
