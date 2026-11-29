
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const ts = require("typescript");

const ROOT = process.cwd();
const APPLY = process.argv.includes("--apply");

const FOOTER =
  "src/app/components/Footer.tsx";

const LEGAL_PAGE =
  "src/app/components/LegalPage.tsx";

const changes = new Map();

/* ==========================================
   HELPERS
========================================== */

function fail(message) {
  throw new Error(message);
}

function read(file) {
  return fs.readFileSync(
    path.join(ROOT, file),
    "utf8"
  );
}

function exists(file) {
  return fs.existsSync(
    path.join(ROOT, file)
  );
}

function parse(file, source) {
  const ast = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  if (ast.parseDiagnostics.length > 0) {
    fail(`Syntax validation failed: ${file}`);
  }

  return ast;
}

function walk(node, visit) {
  visit(node);

  ts.forEachChild(
    node,
    (child) => walk(child, visit)
  );
}

function stage(file, original, replacement) {
  if (original === replacement) return;

  parse(file, replacement);

  changes.set(file, {
    original,
    replacement,
  });
}

/* ==========================================
   VALIDATE PROJECT
========================================== */

if (!exists("package.json")) {
  fail("Run this script from the ELEVIT project root.");
}

if (!exists(FOOTER)) {
  fail("Footer.tsx is missing.");
}

if (!exists(LEGAL_PAGE)) {
  fail("LegalPage.tsx is missing.");
}

const legalSource = read(LEGAL_PAGE);

if (
  !legalSource.includes(
    "export default function LegalPage"
  )
) {
  fail("LegalPage.tsx does not contain its default export.");
}

/* ==========================================
   RESTORE MISSING FOOTER LINKS
========================================== */

function updateUniversalFooter() {
  const original = read(FOOTER);

  const links = [
    {
      label: "Disclaimer",
      href: "/disclaimer",
      file: "src/app/disclaimer/page.tsx",
    },
    {
      label: "Admin Login",
      href: "/admin/login",
      file: "src/app/admin/login/page.tsx",
    },
  ];

  const match = original.match(
    /const communityLinks\s*=\s*\[[\s\S]*?\];/
  );

  if (!match) {
    fail("Could not find the communityLinks array.");
  }

  let navigation = match[0];

  for (const link of links) {
    if (!exists(link.file)) {
      fail(`Required route not found: ${link.href}`);
    }

    if (
      navigation.includes(`"${link.href}"`) ||
      navigation.includes(`'${link.href}'`)
    ) {
      console.log(
        `Footer link already exists: ${link.label}`
      );

      continue;
    }

    const end = navigation.lastIndexOf("]");

    let before = navigation
      .slice(0, end)
      .trimEnd();

    if (!before.endsWith(",")) {
      before += ",";
    }

    navigation =
      before +
      `
  {
    label: "${link.label}",
    href: "${link.href}",
  },
` +
      navigation.slice(end);

    console.log(
      `ADD FOOTER LINK: ${link.label}`
    );
  }

  const replacement = original.replace(
    match[0],
    navigation
  );

  stage(
    FOOTER,
    original,
    replacement
  );
}

/* ==========================================
   PRIVACY POLICY MIGRATION
========================================== */

function migratePrivacyPolicy() {
  const file =
    "src/app/privacy-policy/page.tsx";

  const original = read(file);

  if (
    original.includes("import LegalPage") &&
    original.includes("<LegalPage")
  ) {
    console.log(
      "SKIP: Privacy Policy already migrated."
    );

    return;
  }

  const sectionsStart = original.indexOf(
    "const sections = ["
  );

  const pageStart = original.indexOf(
    "export default function PrivacyPolicyPage()"
  );

  if (
    sectionsStart < 0 ||
    pageStart <= sectionsStart
  ) {
    fail("Unexpected Privacy Policy structure.");
  }

  const originalSections = original.slice(
    sectionsStart,
    pageStart
  );

  const titles = [
    ...originalSections.matchAll(
      /title:\s*"([^"]+)"/g
    ),
  ];

  if (titles.length !== 14) {
    fail(
      `Expected 14 privacy sections, found ${titles.length}.`
    );
  }

  let header = original.slice(
    0,
    sectionsStart
  );

  const navbarImport =
    /import\s+Navbar\s+from\s+["']\.\.\/components\/Navbar["'];?/;

  if (!navbarImport.test(header)) {
    fail("Privacy Policy Navbar import not found.");
  }

  header = header.replace(
    navbarImport,
    'import LegalPage from "../components/LegalPage";'
  );

  const colors = {
    "text-white": "text-ink",
    "text-[#38DDF2]": "text-terracotta",
    "border-[#38DDF2]/15": "border-pencil",
    "bg-[#38DDF2]/[0.05]": "bg-paper",
    "hover:text-white": "hover:text-ink",
    "rounded-xl": "",
  };

  const sections = originalSections.replace(
    /className="([^"]*)"/g,
    (_, classes) => {
      const updated = classes
        .split(/\s+/)
        .map((item) =>
          Object.prototype.hasOwnProperty.call(
            colors,
            item
          )
            ? colors[item]
            : item
        )
        .filter(Boolean)
        .join(" ");

      return `className="${updated}"`;
    }
  );

  const stripStyles = (source) =>
    source.replace(
      /className="[^"]*"/g,
      ""
    );

  if (
    stripStyles(originalSections) !==
    stripStyles(sections)
  ) {
    fail("Privacy Policy wording changed unexpectedly.");
  }

  const newPage = `
export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      documentNumber="01"
      description="Your privacy matters to us. Learn how ELEVIT collects, uses and protects information when you use our engineering learning platform."
      lastUpdated="5 November 2026"
      sections={sections}
      notice={
        <>
          <strong className="text-ink">
            Your privacy is important.
          </strong>{" "}
          This policy explains the information practices associated
          with ELEVIT. Where applicable law requires consent,
          additional consent mechanisms will be provided.
        </>
      }
      closing={
        <>
          <p className="text-sm leading-7 text-graphite">
            Thank you for being part of ELEVIT.
          </p>

          <p className="mt-2 font-editorial text-xl font-bold italic text-terracotta">
            Learn. Build. Grow.
          </p>
        </>
      }
    />
  );
}
`;

  const replacement =
    header +
    sections.trimEnd() +
    "\n\n" +
    newPage.trimStart();

  stage(
    file,
    original,
    replacement
  );

  console.log(
    "MIGRATE: Privacy Policy"
  );

  console.log(
    "All 14 legal sections and original metadata preserved."
  );
}

/* ==========================================
   PUBLIC PAGE FOOTER TARGETS
========================================== */

const targets = [
  "src/app/home/page.tsx",
  "src/app/notes/page.tsx",
  "src/app/blog/page.tsx",
  "src/app/blog/[slug]/page.tsx",
  "src/app/components/SubjectPage.tsx",
  "src/app/components/CombinedNotesPage.tsx",
];

/* ==========================================
   REMOVE UNUSED OLD FOOTER CONFIGURATION
========================================== */

function removeUnusedFooterGroups(file, source) {
  const ast = parse(file, source);

  let references = 0;
  let declaration = null;

  walk(ast, (node) => {
    if (
      ts.isIdentifier(node) &&
      node.text === "footerGroups"
    ) {
      references++;
    }

    if (
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.length === 1
    ) {
      const variable =
        node.declarationList.declarations[0];

      if (
        ts.isIdentifier(variable.name) &&
        variable.name.text === "footerGroups"
      ) {
        declaration = node;
      }
    }
  });

  if (
    references === 1 &&
    declaration
  ) {
    source =
      source.slice(
        0,
        declaration.getStart(ast)
      ) +
      source.slice(
        declaration.getEnd()
      );
  }

  return source;
}

/* ==========================================
   SAFE SITE FOOTER REPLACEMENT
========================================== */

function migratePageFooter(file) {
  if (!exists(file)) {
    console.log(`REVIEW: Missing file ${file}`);
    return;
  }

  const original = read(file);
  const ast = parse(file, original);

  const oldFooters = [];
  const sharedFooters = [];

  walk(ast, (node) => {
    if (ts.isJsxElement(node)) {
      const tag =
        node.openingElement.tagName.getText(ast);

      if (tag === "footer") {
        oldFooters.push(node);
      }

      if (tag === "Footer") {
        sharedFooters.push(node);
      }
    }

    if (ts.isJsxSelfClosingElement(node)) {
      if (
        node.tagName.getText(ast) === "Footer"
      ) {
        sharedFooters.push(node);
      }
    }
  });

  if (
    sharedFooters.length === 1 &&
    oldFooters.length === 0
  ) {
    console.log(
      `SKIP: Shared footer already installed — ${file}`
    );

    return;
  }

  if (
    sharedFooters.length > 0 ||
    oldFooters.length !== 1
  ) {
    console.log(
      `REVIEW: Unexpected footer structure — ${file}`
    );

    return;
  }

  const footer = oldFooters[0];

  /*
   * Do not remove semantic footers belonging
   * to individual articles.
   */

  let parent = footer.parent;

  while (parent) {
    if (
      ts.isJsxElement(parent) &&
      parent.openingElement.tagName.getText(ast) === "article"
    ) {
      console.log(
        `SKIP: Article-specific footer — ${file}`
      );

      return;
    }

    parent = parent.parent;
  }

  const oldMarkup = footer.getText(ast);

  /*
   * Only automatically replace recognised
   * ELEVIT site footers.
   */

  const siteFooterPattern =
    /ELEVIT|Elevate Orbit|footerGroups|privacy-policy|Learn\. Build\. Grow\.|copyright|©/i;

  if (!siteFooterPattern.test(oldMarkup)) {
    console.log(
      `REVIEW: Footer may contain page-specific content — ${file}`
    );

    return;
  }

  /*
   * Preserve the original location in the JSX.
   * This avoids disturbing the intro animation,
   * main page containers and reader structure.
   */

  let replacement =
    original.slice(
      0,
      footer.getStart(ast)
    ) +
    "<Footer />" +
    original.slice(
      footer.getEnd()
    );

  let relativeImport = path.relative(
    path.dirname(path.join(ROOT, file)),
    path.join(
      ROOT,
      "src/app/components/Footer"
    )
  );

  relativeImport =
    relativeImport.split(path.sep).join("/");

  if (!relativeImport.startsWith(".")) {
    relativeImport = "./" + relativeImport;
  }

  const imports = ast.statements.filter(
    ts.isImportDeclaration
  );

  const existingImport = imports.find(
    (item) =>
      item.importClause?.name?.text === "Footer"
  );

  if (existingImport) {
    const moduleName =
      existingImport.moduleSpecifier;

    if (
      !ts.isStringLiteral(moduleName) ||
      moduleName.text !== relativeImport
    ) {
      console.log(
        `REVIEW: Existing Footer import differs — ${file}`
      );

      return;
    }

  } else {
    const lastImport =
      imports[imports.length - 1];

    if (!lastImport) {
      console.log(
        `REVIEW: No import insertion point — ${file}`
      );

      return;
    }

    const position = lastImport.getEnd();

    replacement =
      replacement.slice(0, position) +
      `\nimport Footer from "${relativeImport}";` +
      replacement.slice(position);
  }

  replacement = removeUnusedFooterGroups(
    file,
    replacement
  );

  stage(
    file,
    original,
    replacement
  );

  console.log(
    `REPLACE SITE FOOTER: ${file}`
  );

  /*
   * Display the old markup during dry run
   * so page-specific links can be reviewed.
   */

  if (!APPLY) {
    console.log("\n--- Previous footer ---");
    console.log(oldMarkup);
    console.log("--- End previous footer ---\n");
  }
}

/* ==========================================
   MAIN MIGRATION
========================================== */

try {
  console.log(
    "\n===================================="
  );

  console.log(
    "ELEVIT UNIVERSAL FOOTER INTEGRATION"
  );

  console.log(
    "====================================\n"
  );

  updateUniversalFooter();

  migratePrivacyPolicy();

  for (const file of targets) {
    migratePageFooter(file);
  }

  console.log(
    "\nPRESERVED: Admin pages and their footers."
  );

  console.log(
    "PRESERVED: VerticalNotesReader and legacy CMOS Unit 5."
  );

  console.log(
    `\nTotal files to update: ${changes.size}`
  );

  for (const file of changes.keys()) {
    console.log(`  - ${file}`);
  }

  if (changes.size === 0) {
    console.log(
      "\nNo automatic changes required."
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

    console.log(
      "Review the old footer markup and any REVIEW messages before applying."
    );

    process.exit(0);
  }

  /* ========================================
     BACKUP
  ======================================== */

  const backupDirectory = fs.mkdtempSync(
    path.join(
      os.tmpdir(),
      "elevit-footer-backup-"
    )
  );

  for (const file of changes.keys()) {
    const backup = path.join(
      backupDirectory,
      file
    );

    fs.mkdirSync(
      path.dirname(backup),
      { recursive: true }
    );

    fs.copyFileSync(
      path.join(ROOT, file),
      backup
    );
  }

  console.log(
    "\nBackup created:",
    backupDirectory
  );

  /* ========================================
     WRITE VALIDATED CHANGES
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

      console.log(`UPDATED: ${file}`);
    }

  } catch (error) {
    console.error(
      "Write failed. Restoring original files."
    );

    for (const file of attempted) {
      try {
        fs.writeFileSync(
          path.join(ROOT, file),
          changes.get(file).original,
          "utf8"
        );

      } catch (restoreError) {
        console.error(
          `Could not restore ${file}:`,
          restoreError
        );
      }
    }

    throw error;
  }

  console.log(
    "\n===================================="
  );

  console.log(
    "MIGRATION COMPLETE"
  );

  console.log(
    "===================================="
  );

  console.log(
    "\nOriginal source backup:",
    backupDirectory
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
