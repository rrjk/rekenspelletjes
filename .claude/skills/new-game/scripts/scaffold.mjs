#!/usr/bin/env node
// Scaffold for new timed question-and-answer games. Run from the repository root.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const templates = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../assets/templates',
);
const GAME_CODES = 'src/GameCodes.ts';
const ICON_FUNCTIONS = 'src/IconFunctionsPerGameCode.ts';
const SHORTENER = 'src/URLshortener2.ts';
const MENU = 'Rekenspelletjes/index.html';

const read = file => fs.readFileSync(file, 'utf8');
const fail = message => {
  console.error(`Error: ${message}`);
  process.exit(1);
};
const quote = text => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const escapeHtml = text =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const kebab = name =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const existingCodes = () =>
  [...read(GAME_CODES).matchAll(/gameCode: '([A-Z]+)'/g)].map(m => m[1]);

function nextCode() {
  const value = code =>
    [...code].reduce((sum, c) => sum * 26 + c.charCodeAt(0) - 64, 0);
  let number = Math.max(...existingCodes().map(value)) + 1;
  let code = '';
  while (number > 0) {
    code = String.fromCharCode(65 + ((number - 1) % 26)) + code;
    number = Math.floor((number - 1) / 26);
  }
  if (code.length > 2) fail('Short URLs allow at most two-letter game codes');
  return code;
}

/** Insert text before the first `end` that follows `start` */
function insertBefore(content, start, end, text, file) {
  const from = content.indexOf(start);
  const at = from < 0 ? -1 : content.indexOf(end, from);
  if (at < 0) fail(`Cannot find insertion point '${start}' in ${file}`);
  return content.slice(0, at) + text + content.slice(at);
}

function validate(config) {
  for (const key of ['name', 'gameCode', 'pageName', 'title', 'instruction'])
    if (!config[key]) fail(`Missing '${key}' in configuration`);
  if (!/^[A-Z][A-Za-z0-9]*Game$/.test(config.name))
    fail('name must be PascalCase and end with Game');
  if (!/^[A-Z][A-Za-z0-9]*$/.test(config.pageName))
    fail('pageName must be PascalCase, without .html');
  if (!/^[A-Z]{1,2}$/.test(config.gameCode))
    fail('gameCode must be one or two capitals');
  if (existingCodes().includes(config.gameCode))
    fail(`gameCode ${config.gameCode} is already in use`);
  const times = config.timeCodes ?? [];
  if (
    times.length < 1 ||
    times.length > 2 ||
    new Set(times).size !== times.length ||
    !times.every(t => ['a', 'b', 'c'].includes(t))
  )
    fail('timeCodes needs one or two different values out of a, b, c');
  const variants = (config.sections ?? []).flatMap(s => s.variants);
  const codes = variants.map(v => v.code);
  if (codes[0] !== 'aa') fail("The first variant must be 'aa' (the default)");
  if (new Set(codes).size !== codes.length) fail('Duplicate variant code');
  for (const v of variants) {
    if (!/^[a-z]{2}$/.test(v.code)) fail(`Bad variant code ${v.code}`);
    if (!v.iconColor) fail(`Variant ${v.code} has no iconColor`);
    if (!Number.isInteger(v.maxAnswer) || v.maxAnswer < 2)
      fail(`Variant ${v.code} needs an integer maxAnswer of at least 2`);
  }
  return variants;
}

function create(configFile) {
  const config = JSON.parse(read(configFile));
  const variants = validate(config);
  const { name, gameCode, pageName, title, instruction } = config;
  const variantObject = v =>
    `{ iconColor: ${quote(v.iconColor)}, maxAnswer: ${v.maxAnswer} }`;
  const values = {
    Name: name,
    camel: name[0].toLowerCase() + name.slice(1),
    kebab: kebab(name),
    CODE: gameCode,
    TITLE: quote(title),
    INSTRUCTION: quote(instruction),
    HTML_TITLE: escapeHtml(title),
    HTML_INSTRUCTION: escapeHtml(instruction),
    DEFAULT_VARIANT: variantObject(variants[0]),
    VARIANT_ENTRIES: variants
      .map((v, i) => `  ${v.code}: ${i ? variantObject(v) : 'defaultVariant'},`)
      .join('\n'),
    VARIANT_CODES: JSON.stringify(variants.map(v => v.code)),
    AA_COLOR: variants[0].iconColor,
    SECTIONS: `[${config.sections
      .map(
        s =>
          `{ title: ${quote(s.title ?? '')}, rows: [${s.variants.map(v => quote(v.code)).join(', ')}] }`,
      )
      .join(', ')}]`,
    TIME_CODES: `[${config.timeCodes.map(quote).join(', ')}]`,
  };
  const fill = template =>
    read(path.join(templates, template)).replace(
      /__([A-Z_]+|Name|camel|kebab)__/g,
      (match, key) => values[key] ?? fail(`Unknown placeholder ${match}`),
    );

  const dir = `src/${name}`;
  const pages = {
    [`Rekenspelletjes/${pageName}.html`]: fill('game.html.tpl'),
    [`Rekenspelletjes/index${pageName}.html`]: fill('index.html.tpl'),
  };
  if (fs.existsSync(dir)) fail(`${dir} already exists`);
  for (const page of Object.keys(pages))
    if (fs.existsSync(page)) fail(`${page} already exists`);

  const files = { ...pages };
  for (const [template, suffix] of [
    ['Variants.ts.tpl', 'Variants.ts'],
    ['Variants.test.ts.tpl', 'Variants.test.ts'],
    ['Question.ts.tpl', 'Question.ts'],
    ['Question.test.ts.tpl', 'Question.test.ts'],
    ['Icon.ts.tpl', 'Icon.ts'],
    ['HourglassGameIcon.ts.tpl', 'HourglassGameIcon.ts'],
    ['IndexAppV2.ts.tpl', 'IndexAppV2.ts'],
    ['App.ts.tpl', 'App.ts'],
  ])
    files[`${dir}/${name}${suffix}`] = fill(template);

  // Compute all registry edits before writing anything
  files[GAME_CODES] = insertBefore(
    read(GAME_CODES),
    'export const gameCodes',
    '] as const;',
    `  { gameCode: '${gameCode}', name: ${quote(title)} },\n`,
    GAME_CODES,
  );
  const renderer = `render${name}HourglassGameIcon`;
  let icons = insertBefore(
    read(ICON_FUNCTIONS),
    "import { GameCode }",
    "import { GameCode }",
    `import { ${renderer} } from './${name}/${name}HourglassGameIcon';\n`,
    ICON_FUNCTIONS,
  );
  for (const [start, value] of [
    ['export const timeBasedGame', 'true'],
    ['const iconFunctions', renderer],
  ])
    icons = insertBefore(
      icons,
      start,
      '\n};',
      `\n  ${gameCode}: ${value},`,
      ICON_FUNCTIONS,
    );
  files[ICON_FUNCTIONS] = icons;
  files[SHORTENER] = insertBefore(
    read(SHORTENER),
    'const baseURLs',
    '\n};',
    `\n  ${gameCode}: new URL('./${pageName}.html', baseUrl),`,
    SHORTENER,
  );

  fs.mkdirSync(dir);
  for (const [file, content] of Object.entries(files))
    fs.writeFileSync(file, content);
  execFileSync('npx', ['prettier', '--write', ...Object.keys(files)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  console.log(`Created ${name} (code ${gameCode}). Now run: check ${name}`);
}

/** Verify that a scaffolded game is registered everywhere */
function check(name) {
  const dir = `src/${name}`;
  if (!fs.existsSync(dir)) fail(`${dir} does not exist`);
  const code = read(`${dir}/${name}Variants.ts`).match(
    /function determineMainCode[^}]*?return '([A-Z]{1,2})'/,
  )?.[1];
  if (!code) fail('Cannot determine the main code');
  const pageWith = script =>
    fs
      .readdirSync('Rekenspelletjes')
      .find(
        f =>
          f.endsWith('.html') &&
          read(`Rekenspelletjes/${f}`).includes(`/${name}/${script}`),
      );
  const gamePage = pageWith(`${name}App.ts`);
  const icons = read(ICON_FUNCTIONS);
  const block = start =>
    icons.slice(icons.indexOf(start)).split('\n};')[0] ?? '';
  const has = (text, pattern) => new RegExp(pattern).test(text);
  const results = {
    [`${GAME_CODES} has ${code}`]: existingCodes().includes(code),
    'timeBasedGame is true': has(
      block('export const timeBasedGame'),
      `\\b${code}: true`,
    ),
    'iconFunctions has renderer': has(
      block('const iconFunctions'),
      `\\b${code}: render${name}HourglassGameIcon`,
    ),
    'game page exists': Boolean(gamePage),
    'index page exists': Boolean(pageWith(`${name}IndexAppV2.ts`)),
    [`${SHORTENER} links ${code} to the game page`]:
      Boolean(gamePage) &&
      has(read(SHORTENER), `\\b${code}: new URL\\('\\./${gamePage}'`),
  };
  for (const [label, ok] of Object.entries(results))
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}`);
  console.log(
    `In main menu: ${read(MENU).includes(`/${name}/`) ? 'yes' : 'no'}`,
  );
  for (const file of fs.readdirSync(dir))
    read(`${dir}/${file}`)
      .split('\n')
      .forEach((line, i) => {
        if (line.includes('TODO(game)'))
          console.log(`TODO ${dir}/${file}:${i + 1}`);
      });
  if (Object.values(results).includes(false)) process.exit(1);
}

/** Add the game to the main menu */
function menu(name) {
  const dir = `src/${name}`;
  if (!fs.existsSync(dir)) fail(`${dir} does not exist`);
  let content = read(MENU);
  if (content.includes(`/${name}/`)) fail(`${name} is already in the menu`);
  const indexPage = fs
    .readdirSync('Rekenspelletjes')
    .find(f =>
      read(`Rekenspelletjes/${f}`).includes(`/${name}/${name}IndexAppV2.ts`),
    );
  if (!indexPage) fail('No index page found');
  const title = read(`Rekenspelletjes/${indexPage}`).match(
    /<title>([\s\S]*?)<\/title>/,
  )[1];
  content = insertBefore(
    content,
    '<script type="module" src="../src/IconLabelButton.ts">',
    '<script',
    `<script type="module" src="../src/${name}/${name}Icon.ts"></script>\n    `,
    MENU,
  );
  const anchor = content.search(/<icon-label-button[^>]*title="Doelenkaarten"/);
  if (anchor < 0) fail(`Cannot find the Doelenkaarten button in ${MENU}`);
  const button = `<icon-label-button title="${title}" href="${indexPage}">
        <${kebab(name)}-icon variant="aa" style="height: 95px; width: 125px"></${kebab(name)}-icon>
      </icon-label-button>
      `;
  fs.writeFileSync(
    MENU,
    content.slice(0, anchor) + button + content.slice(anchor),
  );
  console.log(`Added ${name} to ${MENU}`);
}

if (!fs.existsSync(GAME_CODES)) fail('Run from the repository root');
const [command, argument] = process.argv.slice(2);
if (command === 'next-code') console.log(nextCode());
else if (command === 'create' && argument) create(argument);
else if (command === 'check' && argument) check(argument);
else if (command === 'menu' && argument) menu(argument);
else fail('Usage: scaffold.mjs next-code | create <config.json> | check <Name> | menu <Name>');
