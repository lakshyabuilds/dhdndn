#!/usr/bin/env node
/**
 * Validates .pages.yml against the rules Pages CMS enforces in
 * lib/config-schema.ts (the Zod schema the hosted app uses to load a config).
 *
 * This is a local guardrail so a typo can never leave the CMS unloadable after
 * a content commit. Run with: npm run check:cms
 */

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

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/* --------------------------------------------------------------- fields */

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

  if (field.type === 'block' && !Array.isArray(field.blocks)) {
    fail(where, "type 'block' requires a 'blocks' array");
  }

  if (field.type === 'select') {
    const values = field.options && field.options.values;
    if (!Array.isArray(values) || values.length === 0) {
      fail(where, "select field requires options.values");
    }
  }

  if (field.type !== 'select' && field.options && field.options.values !== undefined) {
    fail(where, "options.values is only allowed on select fields");
  }

  if (field.list !== undefined) {
    const list = field.list;
    if (typeof list !== 'boolean' && !isObject(list)) {
      fail(where, "'list' must be a boolean or an object");
    } else if (isObject(list)) {
      const allowed = new Set(['min', 'max', 'collapsible']);
      Object.keys(list).forEach((key) => {
        if (!allowed.has(key)) fail(where, `unknown list key "${key}"`);
      });
    }
  }

  if (field.default !== undefined && !['boolean', 'number', 'string'].includes(typeof field.default)) {
    fail(where, "'default' must be a boolean, number or string");
  }

  if (field.fields !== undefined) {
    if (!Array.isArray(field.fields)) {
      fail(where, "'fields' must be an array");
    } else {
      field.fields.forEach((child, index) =>
        checkField(child, `${where} > fields[${index}]${child && child.name ? ` (${child.name})` : ''}`)
      );
    }
  }

  if (field.blocks !== undefined) {
    if (!Array.isArray(field.blocks)) {
      fail(where, "'blocks' must be an array");
    } else {
      field.blocks.forEach((block, index) => {
        if (!isObject(block)) return fail(`${where} > blocks[${index}]`, 'block must be an object');
        if (!Array.isArray(block.fields) && !block.component) {
          fail(`${where} > blocks[${index}]`, "block needs 'fields' or 'component'");
        }
        if (Array.isArray(block.fields)) {
          block.fields.forEach((child, childIndex) =>
            checkField(child, `${where} > blocks[${index}] > fields[${childIndex}]`)
          );
        }
      });
    }
  }
}

/* ------------------------------------------------------------- content */

function checkCollection(entry) {
  const where = `content:${entry.name}`;

  if (!NAME_RE.test(String(entry.name))) {
    fail(where, "'name' must be alphanumeric with dashes/underscores");
  }

  if (typeof entry.path !== 'string' || entry.path === '') {
    fail(where, "'path' is required");
  } else if (/^\//.test(entry.path) || /\/$/.test(entry.path)) {
    fail(where, "'path' must be relative with no leading/trailing slash");
  }

  if (entry.filename !== undefined) {
    if (typeof entry.filename === 'string') {
      // ok
    } else if (isObject(entry.filename)) {
      if (typeof entry.filename.template !== 'string') {
        fail(where, "filename.template is required");
      }
      if (entry.filename.field !== undefined) {
        const field = entry.filename.field;
        if (field !== false && field !== true && field !== 'create') {
          fail(where, "filename.field must be a boolean or 'create'");
        }
      }
      const allowed = new Set(['template', 'field']);
      Object.keys(entry.filename).forEach((key) => {
        if (!allowed.has(key)) fail(where, `unknown filename key "${key}"`);
      });
    } else {
      fail(where, "'filename' must be a string or object");
    }
  }

  if (entry.view !== undefined) {
    if (!isObject(entry.view)) {
      fail(where, "'view' must be an object");
    } else {
      const allowed = new Set(['layout', 'node', 'fields', 'primary', 'sort', 'search', 'default']);
      Object.keys(entry.view).forEach((key) => {
        if (!allowed.has(key)) fail(where, `unknown view key "${key}"`);
      });
      if (entry.view.layout !== undefined && !['tree', 'list'].includes(entry.view.layout)) {
        fail(where, "view.layout must be 'tree' or 'list'");
      }
      // The hosted schema types view.sort / view.fields / view.search as arrays.
      ['fields', 'sort', 'search'].forEach((key) => {
        if (entry.view[key] !== undefined && !Array.isArray(entry.view[key])) {
          fail(where, `view.${key} must be an array`);
        }
      });
      if (entry.view.default !== undefined) {
        if (!isObject(entry.view.default)) {
          fail(where, 'view.default must be an object');
        } else {
          const allowedDefault = new Set(['search', 'sort', 'order']);
          Object.keys(entry.view.default).forEach((key) => {
            if (!allowedDefault.has(key)) fail(where, `unknown view.default key "${key}"`);
          });
          if (entry.view.default.order !== undefined && !['asc', 'desc'].includes(entry.view.default.order)) {
            fail(where, "view.default.order must be 'asc' or 'desc'");
          }
        }
      }
    }
  }

  if (entry.format !== undefined) {
    const formats = new Set([
      'yaml-frontmatter',
      'json-frontmatter',
      'toml-frontmatter',
      'yaml',
      'json',
      'toml',
      'datagrid',
      'code',
      'raw',
    ]);
    if (!formats.has(entry.format)) fail(where, `invalid format "${entry.format}"`);
  }

  if (!Array.isArray(entry.fields) || entry.fields.length === 0) {
    fail(where, "'fields' must be a non-empty array");
  } else {
    entry.fields.forEach((field, index) =>
      checkField(field, `${where} > ${field && field.name ? field.name : `fields[${index}]`}`)
    );
  }
}

function checkFile(entry) {
  const where = `content:${entry.name}`;
  if (typeof entry.path !== 'string' || !entry.path.endsWith('.json')) {
    warn(where, 'file entries in this project should point at a .json file');
  }
  if (entry.format !== undefined && entry.format !== 'json') {
    fail(where, 'format must be "json" for this project');
  }
  if (!Array.isArray(entry.fields) || entry.fields.length === 0) {
    fail(where, "'fields' must be a non-empty array");
  } else {
    entry.fields.forEach((field, index) =>
      checkField(field, `${where} > ${field && field.name ? field.name : `fields[${index}]`}`)
    );
  }
}

/* ------------------------------------------------------- cross checks */

/** Every top-level JSON icon/default value must survive a save in the CMS. */
function checkJsonKeysMatchSchema(contentEntries) {
  for (const entry of contentEntries) {
    if (entry.type === 'file') {
      const filePath = path.join(ROOT, entry.path);
      if (!fs.existsSync(filePath)) {
        warn(`content:${entry.name}`, `file ${entry.path} does not exist yet`);
        continue;
      }
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const declared = new Set((entry.fields || []).map((field) => field.name));
      if (isObject(data)) {
        Object.keys(data).forEach((key) => {
          if (!declared.has(key)) {
            warn(
              `content:${entry.name}`,
              `key "${key}" exists in ${entry.path} but has no field — Pages CMS will drop it on save`
            );
          }
        });
        declared.forEach((key) => {
          if (!(key in data)) {
            warn(`content:${entry.name}`, `field "${key}" is missing from ${entry.path}`);
          }
        });
      }
    }

    if (entry.type === 'collection') {
      const dir = path.join(ROOT, entry.path);
      if (!fs.existsSync(dir)) continue;
      const declared = new Set((entry.fields || []).map((field) => field.name));
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
        if (!isObject(data)) continue;
        Object.keys(data).forEach((key) => {
          if (!declared.has(key)) {
            warn(
              `content:${entry.name}`,
              `${entry.path}/${file} has key "${key}" with no matching field`
            );
          }
        });
      }
    }
  }
}

/* ------------------------------------------------------------------ run */

if (!fs.existsSync(CONFIG_PATH)) {
  console.error('✗ .pages.yml not found at repository root');
  process.exit(1);
}

let config;
try {
  config = YAML.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
} catch (error) {
  console.error('✗ .pages.yml is not valid YAML:', error.message);
  process.exit(1);
}

if (!isObject(config)) {
  console.error('✗ .pages.yml must parse to an object');
  process.exit(1);
}

const allowedTopLevel = new Set(['media', 'content', 'components', 'settings', 'actions', 'cache', 'hide']);
Object.keys(config).forEach((key) => {
  if (!allowedTopLevel.has(key)) fail('root', `unknown top-level key "${key}"`);
});

// media
if (config.media !== undefined) {
  const media = config.media;
  const checkMediaObject = (item, where, requireName) => {
    if (typeof item === 'string') {
      if (/^\//.test(item)) fail(where, 'media path must not start with a slash');
      return;
    }
    if (!isObject(item)) return fail(where, 'media must be a string, object or array');
    if (requireName && typeof item.name !== 'string') fail(where, "'name' is required");
    if (typeof item.input !== 'string' || /^\//.test(item.input) || /\/$/.test(item.input)) {
      fail(where, "'input' must be a relative path without leading/trailing slash");
    }
    if (typeof item.output !== 'string' || /\/$/.test(item.output)) {
      fail(where, "'output' must be a path without a trailing slash");
    }
    if (item.rename !== undefined && ![true, false, 'safe', 'random'].includes(item.rename)) {
      fail(where, "'rename' must be a boolean, 'safe' or 'random'");
    }
    if (item.categories !== undefined) {
      const allowed = new Set([
        'image',
        'document',
        'video',
        'audio',
        'compressed',
        'code',
        'font',
        'spreadsheet',
      ]);
      item.categories.forEach((category) => {
        if (!allowed.has(category)) fail(where, `invalid media category "${category}"`);
      });
    }
  };

  if (Array.isArray(media)) {
    media.forEach((item, index) => checkMediaObject(item, `media[${index}]`, true));
  } else {
    checkMediaObject(media, 'media', false);
  }
}

// content
if (!Array.isArray(config.content) || config.content.length === 0) {
  fail('root', "'content' must be a non-empty array");
} else {
  const names = new Set();
  config.content.forEach((entry) => {
    if (!isObject(entry)) return fail('content', 'entries must be objects');
    if (names.has(entry.name)) fail(`content:${entry.name}`, 'duplicate content name');
    names.add(entry.name);

    if (entry.type === 'collection') checkCollection(entry);
    else if (entry.type === 'file') checkFile(entry);
    else if (entry.type === 'group') {
      if (!Array.isArray(entry.items)) fail(`content:${entry.name}`, 'group requires items[]');
    } else {
      fail(`content:${entry.name}`, "'type' must be collection, file or group");
    }
  });

  checkJsonKeysMatchSchema(config.content.filter((entry) => entry.type !== 'group'));
}

// settings
// `settings.content.merge` must stay true: Pages CMS rewrites structured files
// from the schema only when merge is off, which silently deletes any field the
// editor left empty. This already removed 12 keys from content/site.json once.
if (!isObject(config.settings) || !isObject(config.settings.content) || config.settings.content.merge !== true) {
  fail(
    'settings.content',
    'merge: true is required — without it Pages CMS deletes empty fields on save'
  );
}

if (config.settings !== undefined && isObject(config.settings)) {
  const allowed = new Set(['commit', 'content', 'hide', 'config', 'cache']);
  Object.keys(config.settings).forEach((key) => {
    if (!allowed.has(key)) fail('settings', `unknown settings key "${key}"`);
  });
  if (isObject(config.settings.commit)) {
    const allowedCommit = new Set(['templates', 'identity']);
    Object.keys(config.settings.commit).forEach((key) => {
      if (!allowedCommit.has(key)) fail('settings.commit', `unknown key "${key}"`);
    });
    if (
      config.settings.commit.identity !== undefined &&
      !['app', 'user'].includes(config.settings.commit.identity)
    ) {
      fail('settings.commit', "identity must be 'app' or 'user'");
    }
  }
}

// report
warnings.forEach((message) => console.log(`  ! ${message}`));

if (errors.length > 0) {
  console.error(`\n✗ .pages.yml is invalid — ${errors.length} error(s):`);
  errors.forEach((message) => console.error(`  - ${message}`));
  process.exit(1);
}

const counts = { collection: 0, file: 0, group: 0 };
config.content.forEach((entry) => {
  counts[entry.type] = (counts[entry.type] || 0) + 1;
});

console.log(
  `✓ .pages.yml valid — ${counts.file} settings file(s), ${counts.collection} collection(s)` +
    (warnings.length ? `, ${warnings.length} warning(s)` : '')
);
