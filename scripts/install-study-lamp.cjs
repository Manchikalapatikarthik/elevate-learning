
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const ts = require("typescript");

const ROOT = process.cwd();

const APPLY = process.argv.includes("--apply");

const changes = new Map();

const APP = "src/app";

const CSS = `${APP}/globals.css`;
const LAYOUT = `${APP}/layout.tsx`;
const NAVBAR = `${APP}/components/Navbar.tsx`;
const HOME = `${APP}/home/page.tsx`;

const LAMP = `${APP}/components/StudyLamp.tsx`;
const LAMP_CSS =
  `${APP}/components/StudyLamp.module.css`;

/* ==========================================
   HELPERS
========================================== */

function read(file) {
  return changes.has(file)
    ? changes.get(file).replacement
    : fs.readFileSync(
        path.join(ROOT, file),
        "utf8"
      );
}

function exists(file) {
  return fs.existsSync(
    path.join(ROOT, file)
  );
}

function fail(message) {
  throw new Error(message);
}

function parse(file, source) {
  const ast = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  if (ast.parseDiagnostics.length) {
    fail(`Syntax validation failed: ${file}`);
  }

  return ast;
}

function walk(node, callback) {
  callback(node);

  ts.forEachChild(
    node,
    (child) => walk(child, callback)
  );
}

function stage(file, replacement) {
  const original = fs.readFileSync(
    path.join(ROOT, file),
    "utf8"
  );

  if (original === replacement) return;

  if (file.endsWith(".tsx")) {
    parse(file, replacement);
  }

  changes.set(file, {
    original,
    replacement,
  });
}

function addImport(file, source, statement) {
  if (source.includes(statement)) {
    return source;
  }

  const ast = parse(file, source);

  const imports = ast.statements.filter(
    ts.isImportDeclaration
  );

  const last = imports[imports.length - 1];

  if (!last) {
    fail(`No import insertion point: ${file}`);
  }

  const position = last.getEnd();

  return (
    source.slice(0, position) +
    "\n" +
    statement +
    source.slice(position)
  );
}

/* ==========================================
   PROJECT VALIDATION
========================================== */

for (const file of [
  CSS,
  LAYOUT,
  NAVBAR,
  HOME,
  LAMP,
  LAMP_CSS,
]) {
  if (!exists(file)) {
    fail(`Required file is missing: ${file}`);
  }

  if (!read(file).trim()) {
    fail(`Required file is empty: ${file}`);
  }
}

const lampSource = read(LAMP);

if (
  !lampSource.includes("export default function StudyLamp") ||
  !lampSource.includes("export function ThemeSync")
) {
  fail("StudyLamp.tsx is incomplete.");
}

parse(LAMP, lampSource);

/* ==========================================
   GLOBAL THEME VARIABLES
========================================== */

function upgradeGlobalCSS() {
  let source = read(CSS);

  if (
    source.includes(
      "ELEVIT STUDY LAMP THEME — START"
    )
  ) {
    console.log(
      "SKIP: Global Study Lamp theme already installed."
    );

    return;
  }

  const expectedVariables = [
    "--elevit-paper",
    "--elevit-ink",
    "--elevit-accent",
    "--elevit-graphite",
    "--elevit-pencil",
    "--elevit-ivory",
    "--elevit-sage",
  ];

  for (const variable of expectedVariables) {
    if (!source.includes(variable)) {
      fail(`Missing theme variable: ${variable}`);
    }
  }

  source += `

/* ==========================================
   ELEVIT STUDY LAMP THEME — START
========================================== */

/* LIGHT MODE */

:root {
  color-scheme: light;

  --desk-hover: #EDE7DB;
  --desk-muted: #EEEAE0;
  --desk-warm: #E8E2D5;
  --desk-green: #E9EEE5;
  --desk-alert: #F3E4DD;
  --desk-note: #FFE9A3;
  --desk-rule: #B9B2A4;
  --desk-decoration: #E3DED2;

  --desk-ink-fill: #22241F;
  --desk-accent-fill: #AD493A;
  --desk-accent-hover: #87382C;
}

/* DARK MODE */

html[data-elevit-theme="dark"] {
  color-scheme: dark;

  --elevit-paper: #1E211F;
  --elevit-ivory: #292D28;
  --elevit-ink: #EDE8DB;
  --elevit-graphite: #B8B5A8;
  --elevit-accent: #E69980;
  --elevit-pencil: #45483F;
  --elevit-sage: #9DB79C;

  /* CATEGORY ACCENTS */

  --elevit-notes: #8BAEDD;
  --elevit-journal: #B5A0CD;
  --elevit-projects: #9DB79C;
  --elevit-media: #E69980;
  --elevit-careers: #D8B47B;
  --elevit-resources: #83C2C2;

  /* SUPPORTING SURFACES */

  --desk-hover: #343A32;
  --desk-muted: #30352F;
  --desk-warm: #383B32;
  --desk-green: #29392F;
  --desk-alert: #422E29;
  --desk-note: #3D3929;
  --desk-rule: #6D7367;
  --desk-decoration: #30352F;

  /* SOLID BUTTONS KEEP WHITE TEXT READABLE */

  --desk-ink-fill: #383D35;
  --desk-accent-fill: #AD493A;
  --desk-accent-hover: #913C30;
}

/* TAILWIND SUPPORTING TOKENS */

@theme inline {
  --color-desk-hover: var(--desk-hover);
  --color-desk-muted: var(--desk-muted);
  --color-desk-warm: var(--desk-warm);
  --color-desk-green: var(--desk-green);
  --color-desk-alert: var(--desk-alert);
  --color-desk-note: var(--desk-note);
  --color-desk-rule: var(--desk-rule);
  --color-desk-decoration: var(--desk-decoration);

  --color-desk-ink-fill: var(--desk-ink-fill);
  --color-desk-accent-fill: var(--desk-accent-fill);
  --color-desk-accent-hover: var(--desk-accent-hover);
}

/* PRIMARY BUTTON CONTRAST */

.elevit-primary {
  background-color: var(--desk-accent-fill);
  border-color: var(--desk-accent-fill);
  color: #FFFFFF;
}

.elevit-primary:hover {
  background-color: var(--desk-accent-hover);
  border-color: var(--desk-accent-hover);
}

/* DARK MODE SELECTION */

html[data-elevit-theme="dark"]
.elevit-paper ::selection {
  background: #E69980;
  color: #1E211F;
}

/* DARK MODE SCROLLBAR */

html[data-elevit-theme="dark"]::-webkit-scrollbar-thumb,
html[data-elevit-theme="dark"] ::-webkit-scrollbar-thumb {
  background: #5D655A;
}

html[data-elevit-theme="dark"]::-webkit-scrollbar-thumb:hover,
html[data-elevit-theme="dark"] ::-webkit-scrollbar-thumb:hover {
  background: var(--elevit-accent);
}

/* SMOOTH TRANSITIONS ONLY WHILE SWITCHING */

@media (prefers-reduced-motion: no-preference) {

  html[data-elevit-theme-changing],
  html[data-elevit-theme-changing] body,
  html[data-elevit-theme-changing] .elevit-paper,
  html[data-elevit-theme-changing] .elevit-paper-card,
  html[data-elevit-theme-changing] nav,
  html[data-elevit-theme-changing] footer,
  html[data-elevit-theme-changing]
    .elevit-paper :where(
      [class*="bg-paper"],
      [class*="bg-ivory"],
      [class*="bg-desk-"],
      [class*="border-pencil"],
      [class*="text-ink"],
      [class*="text-graphite"],
      [class*="text-terracotta"]
    ) {
    transition-property:
      background-color,
      color,
      border-color;

    transition-duration: 550ms;
    transition-timing-function: ease;
  }

}

/* ELEVIT STUDY LAMP THEME — END */

`;

  stage(CSS, source);

  console.log("UPDATE: Global theme variables");
}

/* ==========================================
   ROOT LAYOUT
========================================== */

function upgradeRootLayout() {
  let source = read(LAYOUT);

  if (source.includes("<ThemeSync")) {
    console.log(
      "SKIP: Theme synchronisation already installed."
    );

    return;
  }

  source = addImport(
    LAYOUT,
    source,
    'import { ThemeSync } from "./components/StudyLamp";'
  );

  if (
    !source.includes("suppressHydrationWarning")
  ) {
    const htmlPattern = /<html\s+lang="en"/;

    if (!htmlPattern.test(source)) {
      fail("Could not identify the root HTML element.");
    }

    source = source.replace(
      htmlPattern,
      '<html suppressHydrationWarning lang="en"'
    );
  }

  const bodyAnchor =
    '<body className="min-h-full flex flex-col">';

  if (!source.includes(bodyAnchor)) {
    fail("Root layout body structure has changed.");
  }

  /*
   * Apply the saved theme before the page renders.
   * No user data is inserted into this script.
   */

  const bootstrap = `
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){try{document.documentElement.dataset.elevitTheme=localStorage.getItem('elevit-theme')==='dark'?'dark':'light';}catch(e){}})();",
          }}
        />
      </head>
`;

  if (/<head\b/.test(source)) {
    fail("Root layout already contains a head element. Review manually.");
  }

  source = source.replace(
    bodyAnchor,
    bootstrap + "\n      " +
    bodyAnchor + "\n        <ThemeSync />"
  );

  stage(LAYOUT, source);

  console.log(
    "UPDATE: Root layout and saved theme initialisation"
  );
}

/* ==========================================
   NAVBAR LAMP
========================================== */

function upgradeNavbar() {
  let source = read(NAVBAR);

  if (source.includes("<StudyLamp")) {
    console.log(
      "SKIP: Navbar lamp already installed."
    );

    return;
  }

  const anchor =
    '<Link href="/study-timer"';

  if (!source.includes(anchor)) {
    fail("Study Timer link not found in Navbar.");
  }

  source = source.replace(
    anchor,
    '<StudyLamp variant="compact" />\n          ' +
      anchor
  );

  source = addImport(
    NAVBAR,
    source,
    'import StudyLamp from "./StudyLamp";'
  );

  stage(NAVBAR, source);

  console.log(
    "UPDATE: Compact lamp in Navbar"
  );
}

/* ==========================================
   HOMEPAGE LAMP
========================================== */

function upgradeHomepage() {
  let source = read(HOME);

  if (source.includes("<StudyLamp")) {
    console.log(
      "SKIP: Homepage lamp already installed."
    );

    return;
  }

  const ast = parse(HOME, source);

  const candidates = [];

  /*
   * Find the existing hero's description and
   * Journal links. Do not replace the hero.
   */

  walk(ast, (node) => {
    if (!ts.isJsxElement(node)) return;

    if (
      node.openingElement.tagName.getText(ast)
      !== "div"
    ) {
      return;
    }

    const classAttribute =
      node.openingElement.attributes.properties.find(
        (attribute) =>
          ts.isJsxAttribute(attribute) &&
          attribute.name.getText(ast) === "className"
      );

    if (
      !classAttribute ||
      !classAttribute.initializer ||
      !ts.isStringLiteral(
        classAttribute.initializer
      )
    ) {
      return;
    }

    if (
      classAttribute.initializer.text !== "max-w-lg"
    ) {
      return;
    }

    const markup = node.getText(ast);

    if (
      markup.includes("Read the Journal") &&
      markup.includes("Explore notes")
    ) {
      candidates.push(node);
    }
  });

  if (candidates.length !== 1) {
    console.log(
      "REVIEW: Homepage hero insertion point not uniquely identified."
    );

    console.log(
      "Compact Navbar lamp can still be installed safely."
    );

    return;
  }

  const position =
    candidates[0].closingElement.getStart(ast);

  source =
    source.slice(0, position) +
    `
      <div className="mt-5 flex justify-center md:justify-end">
        <StudyLamp variant="large" />
      </div>
    ` +
    source.slice(position);

  source = addImport(
    HOME,
    source,
    'import StudyLamp from "../components/StudyLamp";'
  );

  stage(HOME, source);

  console.log(
    "UPDATE: Large lamp in homepage hero"
  );
}

/* ==========================================
   CONVERT EXISTING COLOUR UTILITIES
========================================== */

const palette = {
  f6f3ea: "paper",
  fffdf7: "ivory",
  "22241f": "ink",
  "6b6a61": "graphite",
  dcd8ce: "pencil",
  ad493a: "terracotta",
  "52745b": "sage",

  ede7db: "desk-hover",
  eeeae0: "desk-muted",
  e8e2d5: "desk-warm",
  e9eee5: "desk-green",
  f3e4dd: "desk-alert",
  ffe9a3: "desk-note",
  b9b2a4: "desk-rule",
  e3ded2: "desk-decoration",

  "87382c": "desk-accent-hover",
  "913c30": "desk-accent-hover",
};

const categoryColors = {
  "3566a2": "--elevit-notes",
  "795f91": "--elevit-journal",
  "936b38": "--elevit-careers",
  "397b7c": "--elevit-resources",
};

/*
 * Explicit public-page allowlist.
 * Do not modify admin code, Firebase, API routes,
 * authored HTML, or handwritten note images.
 */

const targets = [
  "src/app/home/page.tsx",
  "src/app/notes/page.tsx",
  "src/app/blog/page.tsx",
  "src/app/blog/[slug]/page.tsx",

  "src/app/projects/page.tsx",
  "src/app/about/page.tsx",
  "src/app/contact/page.tsx",

  "src/app/study-timer/page.tsx",
  "src/app/login/page.tsx",
  "src/app/dashboard/page.tsx",

  "src/app/privacy-policy/page.tsx",
  "src/app/terms/page.tsx",
  "src/app/disclaimer/page.tsx",

  "src/app/components/Navbar.tsx",
  "src/app/components/Footer.tsx",
  "src/app/components/LegalPage.tsx",

  "src/app/components/SubjectPage.tsx",
  "src/app/components/CombinedNotesPage.tsx",
  "src/app/components/JournalFeed.tsx",
  "src/app/components/ArticleReading.tsx",
  "src/app/components/ContributeWidget.tsx",
];

function migrateColors(file) {
  if (!exists(file)) return;

  const source = read(file);

  let count = 0;

  let updated = source.replace(
    /\b(ring-offset|bg|text|border|ring|outline|decoration|divide|from|via|to|fill|stroke)-\[#([0-9a-f]{6})\]/gi,

    (match, utility, hex) => {
      const color = hex.toLowerCase();

      let token = palette[color];

      /*
       * Keep white text readable on solid
       * dark or terracotta buttons.
       */

      if (
        utility === "bg" &&
        token === "terracotta"
      ) {
        token = "desk-accent-fill";
      }

      if (
        utility === "bg" &&
        token === "ink"
      ) {
        token = "desk-ink-fill";
      }

      /*
       * Preserve intentionally inverse text.
       */

      if (
        utility === "text" &&
        (
          token === "paper" ||
          token === "ivory"
        )
      ) {
        return match;
      }

      if (token) {
        count++;

        return `${utility}-${token}`;
      }

      /*
       * Category text should become lighter
       * in dark mode for better readability.
       */

      if (
        utility === "text" &&
        categoryColors[color]
      ) {
        count++;

        return (
          `text-[var(${categoryColors[color]})]`
        );
      }

      return match;
    }
  );

  /*
   * Preserve existing solid button contrast.
   */

  updated = updated.replace(
    /\bbg-terracotta\b/g,
    "bg-desk-accent-fill"
  );

  updated = updated.replace(
    /\bbg-ink\b/g,
    "bg-desk-ink-fill"
  );

  /*
   * The Google sign-in surface should follow
   * the active theme instead of staying white.
   */

  if (
    file === "src/app/login/page.tsx"
  ) {
    updated = updated.replace(
      /\bbg-white\b/g,
      "bg-ivory"
    );
  }

  if (updated !== source) {
    stage(file, updated);

    console.log(
      `THEME COLOURS: ${file} (${count} palette replacements)`
    );
  }
}

/* ==========================================
   RUN MIGRATION
========================================== */

try {
  console.log(
    "\n===================================="
  );

  console.log(
    "ELEVIT STUDY LAMP INSTALLATION"
  );

  console.log(
    "====================================\n"
  );

  upgradeGlobalCSS();
  upgradeRootLayout();
  upgradeNavbar();
  upgradeHomepage();

  for (const file of targets) {
    migrateColors(file);
  }

  console.log(
    "\nPRESERVED: Authentication and Firebase."
  );

  console.log(
    "PRESERVED: Existing notes images and files."
  );

  console.log(
    "PRESERVED: Website routes and content."
  );

  console.log(
    "PRESERVED: Existing homepage animation."
  );

  console.log(
    "\nFiles to update:",
    changes.size
  );

  for (const file of changes.keys()) {
    console.log("  -", file);
  }

  if (!changes.size) {
    console.log(
      "\nNo changes required."
    );

    process.exit(0);
  }

  if (!APPLY) {
    console.log(
      "\nDRY RUN COMPLETE."
    );

    console.log(
      "No files were modified."
    );

    process.exit(0);
  }

  /* ========================================
     CREATE SOURCE BACKUPS
  ======================================== */

  const backup = fs.mkdtempSync(
    path.join(
      os.tmpdir(),
      "elevit-lamp-backup-"
    )
  );

  for (const file of changes.keys()) {
    const target = path.join(
      backup,
      file
    );

    fs.mkdirSync(
      path.dirname(target),
      { recursive: true }
    );

    fs.copyFileSync(
      path.join(ROOT, file),
      target
    );
  }

  console.log(
    "\nBackup created:",
    backup
  );

  /* ========================================
     APPLY CHANGES
  ======================================== */

  const attempted = [];

  try {
    for (const [file, change] of changes) {
      attempted.push(file);

      fs.writeFileSync(
        path.join(ROOT, file),
        change.replacement,
        "utf8"
      );

      console.log("UPDATED:", file);
    }

  } catch (error) {
    console.error(
      "Migration failed. Restoring original files."
    );

    for (const file of attempted) {
      try {
        fs.writeFileSync(
          path.join(ROOT, file),
          changes.get(file).original,
          "utf8"
        );

      } catch {
        console.error(
          "Could not restore:",
          file
        );
      }
    }

    throw error;
  }

  console.log(
    "\nSTUDY LAMP INSTALLATION COMPLETE"
  );

  console.log(
    "Backup:",
    backup
  );

  console.log(
    "\nRun npx tsc --noEmit next."
  );

} catch (error) {
  console.error(
    "\nERROR:",
    error.message
  );

  process.exit(1);
}


