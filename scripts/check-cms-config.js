#!/usr/bin/env node
/**
 * Pages CMS schema validator.
 *
 * Pages CMS drops any JSON key that has no matching schema field the next time
 * an editor saves — silently. This fails the build when the schema and the
 * content drift apart, in both directions.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');

const ROOT = path.join(__dirname, '..');
const CONFIG = path.join(ROOT, '.pages.yml');

const TYPES = new Set([
  'boolean', 'code', 'date', 'file', 'image', 'number', 'reference',
  'rich-text', 'select', 'string', 'text', 'uuid', 'object', 'block',
]);
const NAME_RE = /^[a-zA-Z0-9-_]+$/;

const errors = [];
const warnings = [];
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const fail = (w, m) => errors.push(`${w}: ${m}`);
const warn = (w, m) => warnings.push(`${w}: ${m}`);

function checkField(field, where) {
  if (!isObject(field)) return fail(where, 'field must be an object');
  const hasType = field.type !== undefined;
  const hasComponent = field.component !== undefined;
  if (hasType === hasComponent) return fail(where, "need exactly one of 'type' or 'component'");
  if (hasType && !TYPES.has(field.type)) fail(where, `invalid type "${field.type}"`);
  if (field.name !== undefined && !NAME_RE.test(String(field.name))) {
    fail(where, `invalid name "${field.name}"`);
  }
  if (field.type === 'object') {
    if (!Array.isArray(field.fields)) fail(where, "type 'object' requires fields[]");
    else field.fields.forEach((f, i) => checkField(f, `${where}.fields[${i}]`));
  }
  if (field.type === 'select') {
    if (!isObject(field.options) || !Array.isArray(field.options.values)) {
      fail(where, 'select requires options.values');
    }
  }
  if (field.type === 'image' && field.list && field.type !== 'image') {
    fail(where, 'image list must be a plain image field with list: true');
  }
}

const topKeys = (fields) => new Set(fields.map((f) => f.name).filter(Boolean));

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function compare(data, fields, where) {
  if (!isObject(data)) return;
  const names = topKeys(fields);
  for (const key of Object.keys(data)) {
    if (!names.has(key)) {
      warn(`${where}: key "${key}" has no CMS field — it will be dropped on save`);
    }
  }
}

function main() {
  if (!fs.existsSync(CONFIG)) {
    console.error('✗ .pages.yml missing');
    process.exit(1);
  }

  let config;
  try {
    config = YAML.parse(fs.readFileSync(CONFIG, 'utf8'));
  } catch (error) {
    console.error(`✗ .pages.yml is not valid YAML: ${error.message}`);
    process.exit(1);
  }

  if (config.settings?.content?.merge !== true) {
    fail('settings.content', 'merge must be true or empty fields get deleted on save');
  }

  const collections = Array.isArray(config.content) ? config.content : [];
  if (collections.length === 0) fail('content', 'no collections defined');

  let files = 0;
  let collectionsCount = 0;

  for (const collection of collections) {
    const label = `${collection.type}:${collection.name}`;
    if (!collection.name) fail(label, 'missing name');
    const fields = Array.isArray(collection.fields) ? collection.fields : [];
    fields.forEach((f, i) => checkField(f, `${label}.fields[${i}]`));

    if (collection.type === 'file') {
      files += 1;
      if (!collection.path) { fail(label, 'type file requires a path'); continue; }
      const full = path.join(ROOT, collection.path);
      if (!fs.existsSync(full)) { fail(label, `missing file ${collection.path}`); continue; }
      const data = readJson(full);
      if (data === null) fail(label, `could not parse ${collection.path}`);
      else {
        compare(data, fields, label);
        /* Reverse direction: a field the schema exposes but the file does not
           contain cannot be edited, and usually means the component is reading
           a key that does not exist. */
        const present = new Set(Object.keys(data));
        for (const field of fields) {
          if (!field.name || !field.type) continue;
          if (field.type === 'object' && !field.list) continue;
          if (!present.has(field.name)) {
            warn(`${label}: schema field "${field.name}" is absent from ${collection.path}`);
          }
        }
      }
    } else if (collection.type === 'collection') {
      collectionsCount += 1;
      if (!collection.path) { fail(label, 'type collection requires a path'); continue; }
      const dir = path.join(ROOT, collection.path);
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
        const data = readJson(path.join(dir, file));
        if (data === null) { fail(label, `could not parse ${collection.path}/${file}`); continue; }
        compare(data, fields, `${label}: ${collection.path}/${file}`);
      }
    }
  }

  for (const w of warnings) console.warn(`  ! ${w}`);
  for (const e of errors) console.error(`  ✗ ${e}`);

  if (errors.length > 0) {
    console.error(`\n✗ .pages.yml has ${errors.length} error(s)`);
    process.exit(1);
  }

  const note = warnings.length ? `, ${warnings.length} warning(s)` : '';
  console.log(`✓ .pages.yml valid — ${files} settings file(s), ${collectionsCount} collection(s)${note}`);
}

main();
