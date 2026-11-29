
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

/* ==========================================
   CONFIGURATION
========================================== */

const ROOT = process.cwd();

const APPLY = process.argv.includes("--apply");

const LEGAL_COMPONENT = path.join(
  ROOT,
  "src/app/components/LegalPage.tsx"
);

const FOOTER_COMPONENT = path.join(
  ROOT,
  "src/app/components/Footer.tsx"
);

/* ==========================================
   LEGAL DOCUMENT CONFIGURATIONS
========================================== */

const documents = [
  {
    route: "terms",

    functionName: "TermsPage",

    title: "Terms & Conditions",

    documentNumber: "02",

    expectedSections: 17,

    lastUpdated: "5 November 2026",

    description:
      "Please read these terms carefully before using ELEVIT. They explain the rules and responsibilities associated with our educational platform and services.",

    notice: `
        <>
          <strong className="text-ink">
            Please use ELEVIT responsibly.
          </strong>{" "}
          These terms help maintain a useful, safe and respectful
          learning environment for everyone.
        </>
    `,

    closing: `
        <>
          <p className="text-sm leading-7 text-graphite">
            Thank you for being part of ELEVIT.
          </p>

          <p className="mt-2 font-editorial text-xl font-bold italic text-terracotta">
            Learn. Build. Grow.
          </p>
        </>
    `,

    removeLinkImport: false,
  },

  {
    route: "disclaimer",

    functionName: "DisclaimerPage",

    title: "Website Disclaimer",

    documentNumber: "03",

    expectedSections: 12,

    lastUpdated: "5 November 2026",

    description:
      "Important information about the educational resources, technical content and services available on ELEVIT – Elevate Orbit.",

    notice: `
        <>
          By accessing or using ELEVIT, you acknowledge that you have
          read and understood this Disclaimer. Please also review our
          Privacy Policy and Terms &amp; Conditions to understand the
          applicable website policies.
        </>
    `,

    closing: null,

    removeLinkImport: true,
  },
];

/* ==========================================
   HELPERS
========================================== */

function fail(message) {
  console.error("\nERROR:", message);

  console.error(
    "Migration stopped."
  );

  process.exit(1);
}

function stripStyleAttributes(source) {
  return source.replace(
    /className="[^"]*"/g,
    ""
  );
}

function extractSectionTitles(source) {
  return [
    ...source.matchAll(
      /title:\s*"([^"]+)"/g
    ),
  ].map((match) => match[1]);
}

/* ==========================================
   VALIDATE SHARED COMPONENTS
========================================== */

if (!fs.existsSync(LEGAL_COMPONENT)) {
  fail(
    "LegalPage.tsx was not found. Complete the Privacy Policy redesign first."
  );
}

if (!fs.existsSync(FOOTER_COMPONENT)) {
  fail(
    "Footer.tsx was not found. Create the universal footer first."
  );
}

/* ==========================================
   UPDATE LEGAL CONTENT STYLING
========================================== */

function redesignSectionStyles(source) {
  const replacements = {
    "text-white": "text-ink",

    "text-[#38DDF2]":
      "text-terracotta",

    "border-[#38DDF2]/15":
      "border-pencil",

    "bg-[#38DDF2]/[0.05]":
      "bg-paper",

    "hover:text-white":
      "hover:text-ink",

    "rounded-xl": "",
  };

  return source.replace(
    /className="([^"]*)"/g,

    (_, classNames) => {
      const updated = classNames

        .split(/\s+/)

        .map((className) => {
          return Object.prototype.hasOwnProperty.call(
            replacements,
            className
          )
            ? replacements[className]
            : className;
        })

        .filter(Boolean)

        .join(" ");

      return `className="${updated}"`;
    }
  );
}

/* ==========================================
   PREPARE INDIVIDUAL DOCUMENT
========================================== */

function prepareDocument(config) {
  const filePath = path.join(
    ROOT,
    "src",
    "app",
    config.route,
    "page.tsx"
  );

  if (!fs.existsSync(filePath)) {
    fail(
      `Could not find ${filePath}`
    );
  }

  const original = fs.readFileSync(
    filePath,
    "utf8"
  );

  /* Already migrated */

  if (
    original.includes("import LegalPage") &&
    original.includes("<LegalPage")
  ) {
    console.log(
      `\n${config.title}: already migrated. Skipping.`
    );

    return null;
  }

  /* Locate original sections */

  const sectionStart = original.indexOf(
    "const sections = ["
  );

  const pageStart = original.indexOf(
    `export default function ${config.functionName}()`
  );

  if (
    sectionStart < 0 ||
    pageStart < 0 ||
    pageStart <= sectionStart
  ) {
    fail(
      `${config.title}: expected page structure not found.`
    );
  }

  const originalSections = original.slice(
    sectionStart,
    pageStart
  );

  const sectionTitles = extractSectionTitles(
    originalSections
  );

  if (
    sectionTitles.length !==
    config.expectedSections
  ) {
    fail(
      `${config.title}: expected ${config.expectedSections} sections, but found ${sectionTitles.length}.`
    );
  }

  /* Preserve original metadata */

  let header = original.slice(
    0,
    sectionStart
  );

  const navbarImport =
    /import\s+Navbar\s+from\s+["']\.\.\/components\/Navbar["'];?/;

  if (!navbarImport.test(header)) {
    fail(
      `${config.title}: expected Navbar import not found.`
    );
  }

  header = header.replace(
    navbarImport,

    'import LegalPage from "../components/LegalPage";'
  );

  /*
   * The Terms page still uses Link inside its
   * original legal content.
   *
   * Disclaimer used Link only in its old layout.
   */

  if (config.removeLinkImport) {
    if (/<Link\b/.test(originalSections)) {
      fail(
        `${config.title}: Link is still required by the legal content.`
      );
    }

    header = header.replace(
      /import\s+Link\s+from\s+["']next\/link["'];?\r?\n?/,

      ""
    );
  }

  /* Apply the Study Desk palette */

  const updatedSections =
    redesignSectionStyles(
      originalSections
    );

  /* Verify all legal content is unchanged */

  if (
    stripStyleAttributes(originalSections) !==
    stripStyleAttributes(updatedSections)
  ) {
    fail(
      `${config.title}: legal content changed unexpectedly.`
    );
  }

  const updatedTitles =
    extractSectionTitles(
      updatedSections
    );

  if (
    JSON.stringify(sectionTitles) !==
    JSON.stringify(updatedTitles)
  ) {
    fail(
      `${config.title}: section titles changed unexpectedly.`
    );
  }

  /* Build new shared layout */

  const closingProp = config.closing
    ? `
      closing={
        ${config.closing.trim()}
      }
    `
    : "";

  const newPage = `
export default function ${config.functionName}() {
  return (
    <LegalPage
      title=${JSON.stringify(config.title)}
      documentNumber="${config.documentNumber}"
      description=${JSON.stringify(config.description)}
      lastUpdated="${config.lastUpdated}"
      sections={sections}
      notice={
        ${config.notice.trim()}
      }
      ${closingProp.trim()}
    />
  );
}
`;

  const replacement =
    header +
    updatedSections.trimEnd() +
    "\n\n" +
    newPage.trimStart();

  return {
    config,
    filePath,
    original,
    replacement,
    sectionTitles,
  };
}

/* ==========================================
   PREPARE ALL CHANGES BEFORE WRITING
========================================== */

console.log(
  "\n===================================="
);

console.log(
  "ELEVIT LEGAL PAGE REDESIGN"
);

console.log(
  "===================================="
);

const prepared = documents

  .map(prepareDocument)

  .filter(Boolean);

if (prepared.length === 0) {
  console.log(
    "\nAll legal pages have already been migrated."
  );

  process.exit(0);
}

/* ==========================================
   DISPLAY MIGRATION PLAN
========================================== */

for (const document of prepared) {
  console.log(
    `\nDOCUMENT: ${document.config.title}`
  );

  console.log(
    `Sections preserved: ${document.sectionTitles.length}`
  );

  for (const title of document.sectionTitles) {
    console.log(
      `  - ${title}`
    );
  }

  console.log(
    "\nLegal section wording: preserved"
  );

  console.log(
    "Section titles and order: preserved"
  );

  console.log(
    "Original metadata: preserved"
  );

  console.log(
    "Contact information: preserved"
  );

  console.log(
    `Revision date: ${document.config.lastUpdated}`
  );

  console.log(
    "Shared legal layout: integrated"
  );

  console.log(
    "Universal footer: integrated"
  );
}

console.log(
  `\nTotal files to update: ${prepared.length}`
);

/* ==========================================
   DRY RUN
========================================== */

if (!APPLY) {
  console.log(
    "\nDRY RUN COMPLETE."
  );

  console.log(
    "No files were modified."
  );

  console.log(
    "\nRun with --apply to perform the migration."
  );

  process.exit(0);
}

/* ==========================================
   BACK UP BOTH ORIGINAL DOCUMENTS
========================================== */

const backupDirectory = fs.mkdtempSync(
  path.join(
    os.tmpdir(),
    "elevit-legal-backup-"
  )
);

for (const document of prepared) {
  const backupPath = path.join(
    backupDirectory,
    document.config.route,
    "page.tsx"
  );

  fs.mkdirSync(
    path.dirname(backupPath),
    {
      recursive: true,
    }
  );

  fs.copyFileSync(
    document.filePath,
    backupPath
  );

  console.log(
    `\nBackup created: ${backupPath}`
  );
}

/* ==========================================
   APPLY MIGRATION
========================================== */

const attempted = [];

try {
  for (const document of prepared) {
    attempted.push(document);

    fs.writeFileSync(
      document.filePath,
      document.replacement,
      "utf8"
    );

    console.log(
      `Updated: ${document.config.route}/page.tsx`
    );
  }

} catch (error) {
  console.error(
    "\nMigration failed. Restoring original files."
  );

  for (const document of attempted) {
    try {
      fs.writeFileSync(
        document.filePath,
        document.original,
        "utf8"
      );

    } catch (restoreError) {
      console.error(
        "Could not restore:",
        document.filePath,
        restoreError
      );
    }
  }

  console.error(
    "Backup location:",
    backupDirectory
  );

  console.error(error);

  process.exit(1);
}

/* ==========================================
   SUCCESS
========================================== */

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
  "\nLegal pages redesigned successfully."
);

console.log(
  "Original legal sections have been preserved."
);

console.log(
  "Original source backup:",
  backupDirectory
);

console.log(
  "\nRun npx tsc --noEmit to check compilation."
);
