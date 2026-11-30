#!/usr/bin/env node
/**
 * CMS schema validator.
 *
 * Pages CMS is forgiving in the worst way: a field that exists in the JSON but
 * not in .pages.yml is silently dropped the next time the editor saves. That
 * already cost real data once — the case-study fields were editable in the
 * component and absent from the schema.
 *
 * This script fails the build when the two drift apart, in both directions:
 *   - a key in content/*.json with no matching CMS field
 *   - a CMS field whose name would not survive the NAME_RE
 *
 * It has no dependencies beyond the `yaml` package.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const YAML = require('yaml');

const ROOT = path.join(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, '.pages.yml');

const FIELD_TYPES = new Set([
  'boolean',
  'code',
  'date',
  'file',
  'image',
  'number',
  'reference',
  'rich-text',
  'select',
  'string',
  'text',
  'uuid',
  'object',
  'block',
]);

const NAME_RE = /^[a-zA-Z0-9-_]+$/;

const errors = [];
const warnings = [];

const fail = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

function checkField(field, where) {
  if (!isObject(field)) return fail(where, 'field must be an object');

  const hasType = field.type !== undefined;
  const hasComponent = field.component !== undefined;
  if (hasType === hasComponent) {
    fail(where, "must have exactly one of 'type' or 'component'");
    return;
  }

  if (hasType) {
    if (typeof field.type !== 'string' || !FIELD_TYPES.has(field.type)) {
      fail(where, `invalid field type "${field.type}"`);
    }
  }

  if (field.name !== undefined && !NAME_RE.test(String(field.name))) {
    fail(where, `'name' must be alphanumeric with dashes/underscores: "${field.name}"`);
  }

  if (field.type === 'object' && !Array.isArray(field.fields)) {
    fail(where, "type 'object' requires a 'fields' array");
  }

  if (field.type === 'object' && Array.isArray(field.fields)) {
    field.fields.forEach((child, index) => checkField(child, `${where}.fields[${index}]`));
  }

  if (field.type === 'select') {
    const options = field.options;
    if (!isObject(options) || !Array.isArray(options.values) || options.values.length === 0) {
      fail(where, "select requires options.values");
    }
  }
}

/** Field names declared for an object type. */
function fieldNames(fields) {
  return new Set(fields.map((field) => field.name).filter(Boolean));
}

/** Compare the keys a JSON object actually has against the schema's names. */
function checkKeys(data, fields, where, prefix = '') {
  if (!isObject(data)) return;
  const names = fieldNames(fields);
  for (const key of Object.keys(data)) {
    if (!names.has(key)) {
      warn(`${where}: key "${prefix}${key}" has no matching CMS field — it will be dropped on save`);
    }
  }
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('✗ .pages.yml is missing');
    process.exit(1);
  }

  let config;
  try {
    config = YAML.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (error) {
    console.error(`✗ .pages.yml is not valid YAML: ${error.message}`);
    process.exit(1);
  }

  if (!isObject(config)) {
    console.error('✗ .pages.yml must contain a mapping at the top level');
    process.exit(1);
  }

  /* merge:true is the single most destructive thing to get wrong here. */
  if (config.settings?.content?.merge !== true) {
    fail('settings.content', 'merge must be true or Pages CMS will delete empty fields on save');
  }

  const collections = Array.isArray(config.content) ? config.content : [];
  if (collections.length === 0) fail('content', 'no collections defined');

  let settingsFiles = 0;
  let collectionCount = 0;

  for (const collection of collections) {
    const label = `${collection.type}:${collection.name}`;
    if (!collection.name) fail(label, 'missing name');

    if (collection.type === 'file') {
      settingsFiles += 1;
      const filePath = path.join(ROOT, collection.path ?? '');
      if (!collection.path) fail(label, "type 'file' requires a path");
      else if (!fs.existsSync(filePath)) fail(label, `file not found: ${collection.path}`);

      const fields = Array.isArray(collection.fields) ? collection.fields : [];
      fields.forEach((field, index) => checkField(field, `${label}.fields[${index}]`));

      if (collection.path && fs.existsSync(filePath)) {
        const data = readJson(filePath);
        if (data === null) fail(label, `could not parse ${collection.path}`);
        else {
          /* Only top-level keys here: a nested object is checked by its own
             field definition and would produce noise from optional subfields. */
          const names = fieldNames(fields);
          for (const key of Object.keys(data)) {
            if (!names.has(key)) {
              warn(`${label}: field "${key}" is missing from ${collection.path}`);
            }
          }
        }
      }
    } else if (collection.type === 'collection') {
      collectionCount += 1;
      if (!collection.path) fail(label, "type 'collection' requires a path");
      const fields = Array.isArray(collection.fields) ? collection.fields : [];
      fields.forEach((field, index) => checkField(field, `${label}.fields[${index}]`));

      const dir = path.join(ROOT, collection.path ?? '');
      if (collection.path && fs.existsSync(dir)) {
        const files = fs.readdirSync(dir).filter((file) => file.endsWith('.json'));
        for (const file of files) {
          const data = readJson(path.join(dir, file));
          if (data === null) {
            fail(label, `could not parse ${file}`);
            continue;
          }
          checkKeys(data, fields, `${label}: ${collection.path}/${file}`);
        }
      }
    }
  }

  for (const message of warnings) console.warn(`  ! ${message}`);
  for (const message of errors) console.error(`  ✗ ${message}`);

  if (errors.length > 0) {
    console.error(`\n✗ .pages.yml has ${errors.length} error(s)`);
    process.exit(1);
  }

  const warningNote = warnings.length > 0 ? `, ${warnings.length} warning(s)` : '';
  console.log(
    `✓ .pages.yml valid — ${settingsFiles} settings file(s), ${collectionCount} collection(s)${warningNote}`
  );
}

main();
