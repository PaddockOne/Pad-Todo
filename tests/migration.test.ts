import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import 'dotenv/config';
test('la migration conserve les dates historiques et ne fabrique pas les anciens auteurs', async () => {
  const client = new Client({ connectionString: process.env['DATABASE_URL'] });
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query('CREATE SCHEMA audit_migration_fixture');
    await client.query('SET LOCAL search_path TO audit_migration_fixture');
    for (const name of ['202611040001_initial', '202611040002_heading_levels'])
      await client.query(
        await readFile(
          new URL('../prisma/migrations/' + name + '/migration.sql', import.meta.url),
          'utf8',
        ),
      );
    const list = '00000000-0000-4000-8000-000000000001';
    await client.query(
      'INSERT INTO "TaskList" (id,name,"createdAt","updatedAt") VALUES ($1,$2,$3,$4)',
      [list, 'Ancienne liste', '2026-01-01T10:00:00Z', '2026-02-01T11:00:00Z'],
    );
    await client.query('INSERT INTO "Category" (id,name,"listId") VALUES ($1,$2,$3)', [
      '00000000-0000-4000-8000-000000000002',
      'Ancienne catégorie',
      list,
    ]);
    const before = (await client.query('SELECT * FROM "TaskList"')).rows[0];
    await client.query(
      await readFile(
        new URL('../prisma/migrations/20261207000000_github_audit/migration.sql', import.meta.url),
        'utf8',
      ),
    );
    const after = (await client.query('SELECT * FROM "TaskList"')).rows[0];
    assert.deepEqual(after.createdAt, before.createdAt);
    assert.deepEqual(after.updatedAt, before.updatedAt);
    assert.equal(after.createdBy, null);
    assert.equal(after.updatedBy, null);
    const category = (await client.query('SELECT * FROM "Category"')).rows[0];
    assert.equal(category.createdAt, null);
    assert.equal(category.updatedAt, null);
  } finally {
    await client.query('ROLLBACK');
    await client.end();
  }
});
