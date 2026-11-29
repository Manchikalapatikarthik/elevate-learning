
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const ROOT = process.cwd();
const APPLY = process.argv.includes("--apply");
const BASE_URL = "https://elevateorbit.in";

/* ==========================================
   SUBJECT CONFIGURATION
========================================== */

const subjects = [
  {
    name: "Electrical Technology",
    slug: "electrical-technology",
    color: "#936B38",
    folders: [["Notes1", 42]],
  },

  {
    name: "Electronic Devices",
    slug: "electronic-devices",
    color: "#AD493A",
    folders: [["Notes1", 47]],
  },

  {
    name: "Chemistry",
    slug: "chemistry",
    color: "#397B7C",
    folders: [["Notes1", 45]],
  },

  {
    name: "Electrical Circuits and Network Analysis",
    slug: "electrical-circuits-and-network-analysis",
    color: "#465B82",
    folders: [["Notes1", 45]],
  },

  {
    name: "Signals and Systems",
    slug: "signals-and-systems",
    color: "#52745B",
    folders: [["Notes1", 48]],
  },

  {
    name: "Electromagnetic Field Theory",
    slug: "electromagnetic-field-theory",
    color: "#795F91",
    folders: [["Notes1", 30]],
  },

  {
    name: "Analog Integrated Circuits",
    slug: "analog-integrated-circuits",
    imageSlug: "anolog-integrated-circuit",
    color: "#93605C",
    folders: [["Notes1", 64]],
  },

  {
    name: "Smart Antenna Systems",
    slug: "smart-antenna-systems",
    color: "#4B777F",
    combine: true,

    folders: [
      ["unit-1", 23],
      ["unit-2", 12],
      ["unit-3", 22],
      ["unit-4", 27],
      ["unit-5", 14],
    ],
  },

  {
    name: "CMOS VLSI Design",
    slug: "cmos-vlsi-design",
    color: "#605478",
    combine: true,

    folders: [
      ["unit-1", 41],
      ["unit-2", 31],
      ["unit-3", 36],
      ["unit-4", 32],
    ],

    extraHref: "/notes/cmos-vlsi-design/unit-5",
  },

  {
    name: "Control Systems",
    slug: "control-systems",
    color: "#3566A2",
    combine: true,

    folders: [
      ["unit-1", 22],
      ["unit-2", 21],
      ["unit-3", 20],
      ["unit-4", 14],
      ["unit-5", 17],
    ],
  },

  {
    name: "Microprocessor and Microcontroller",
    slug: "microprocessor-and-microcontroller",
    color: "#555D43",

    folders: [
      ["Notes1", 29],
      ["Notes2", 34],
    ],
  },

  {
    name: "Computer Networks",
    slug: "computer-networks",
    color: "#397B65",
    combine: true,

    folders: [
      ["unit-1", 16],
      ["unit-2", 29],
      ["unit-3", 24],
      ["unit-4", 14],
      ["unit-5", 12],
    ],
  },
];

/* ==========================================
   MIGRATION STATE
========================================== */

const plannedFiles = new Map();
const previews = {};
const warnings = [];

let scannedPages = 0;
let sourceFolders = 0;
let notebookCount = 0;

const q = (value) => JSON.stringify(value);

/* ==========================================
   VALIDATE REQUIRED FILES
========================================== */

function requireFile(relativePath) {
  const fullPath = path.join(ROOT, relativePath);

  if (!fs.existsSync(fullPath)) {
    throw new Error(
      `Required file not found: ${relativePath}`
    );
  }

  return fullPath;
}

/* ==========================================
   READ ORIGINAL SCANNED IMAGES
========================================== */

function readImages(subject, folder, expectedPages) {
  const imageSlug =
    subject.imageSlug ?? subject.slug;

  const directory = path.join(
    ROOT,
    "public",
    "notes",
    imageSlug,
    folder
  );

  if (!fs.existsSync(directory)) {
    throw new Error(
      `Missing image directory: ${directory}`
    );
  }

  const images = fs
    .readdirSync(directory, {
      withFileTypes: true,
    })
    .filter(
      (file) =>
        file.isFile() &&
        /\.(jpg|jpeg|png|webp)$/i.test(file.name)
    )
    .map((file) => file.name)
    .sort((a, b) =>
      a.localeCompare(b, "en", {
        numeric: true,
        sensitivity: "base",
      })
    );

  if (images.length !== expectedPages) {
    throw new Error(
      `Page count mismatch: ${subject.name}/${folder}. ` +
      `Expected ${expectedPages}, found ${images.length}.`
    );
  }

  sourceFolders++;
  scannedPages += images.length;

  return images.map(
    (filename) =>
      `/notes/${imageSlug}/${folder}/${encodeURIComponent(filename)}`
  );
}

/* ==========================================
   PRESERVE EXISTING READING PROGRESS
========================================== */

function getStorageKey(subject, folder) {
  const viewerFile = path.join(
    ROOT,
    "src",
    "app",
    "notes",
    subject.slug,
    folder,
    "NotesViewer.tsx"
  );

  if (fs.existsSync(viewerFile)) {
    const code = fs.readFileSync(
      viewerFile,
      "utf8"
    );

    const patterns = [
      /\bSTORAGE_KEY\s*=\s*["']([^"']+)["']/,

      /\bstorageKey\s*=\s*["']([^"']+)["']/,

      /localStorage\.getItem\(\s*["']([^"']+)["']\s*\)/,
    ];

    for (const pattern of patterns) {
      const match = code.match(pattern);

      if (match) {
        return match[1];
      }
    }
  }

  const fallback =
    `elevit-${subject.slug}-${folder.toLowerCase()}-page`;

  warnings.push(
    `Previous progress key not verified: ${subject.slug}/${folder}. Using ${fallback}.`
  );

  return fallback;
}

/* ==========================================
   REGISTER PLANNED FILES
========================================== */

function plan(relativePath, content) {
  if (plannedFiles.has(relativePath)) {
    throw new Error(
      `Duplicate migration destination: ${relativePath}`
    );
  }

  plannedFiles.set(relativePath, content);
}

/* ==========================================
   GENERATE SEO METADATA
========================================== */

function generateMetadata(
  title,
  description,
  pageUrl,
  type
) {
  return `
const title = ${q(title)};

const description = ${q(description)};

const pageUrl = ${q(pageUrl)};

export const metadata: Metadata = {
  title,
  description,

  alternates: {
    canonical: pageUrl,
  },

  openGraph: {
    title: title + " | ELEVIT",
    description,
    url: pageUrl,
    siteName: "ELEVIT",
    type: ${q(type)},
  },

  twitter: {
    card: "summary",
    title: title + " | ELEVIT",
    description,
  },

  robots: {
    index: true,
    follow: true,
  },
};
`;
}

/* ==========================================
   GENERATE SUBJECT LANDING PAGE
========================================== */

function generateSubjectPage(
  subject,
  resources
) {
  const metadata = generateMetadata(
    `${subject.name} Notes`,

    `Explore handwritten ${subject.name} notes and engineering study resources on ELEVIT.`,

    `${BASE_URL}/notes/${subject.slug}`,

    "website"
  );

  return `import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";

${metadata}

export default function SubjectLandingPage() {
  return (
    <SubjectPage
      title={${q(subject.name)}}
      description={${q(
        `Explore handwritten notes and study resources for ${subject.name}.`
      )}}
      resources={${JSON.stringify(resources, null, 2)}}
    />
  );
}
`;
}

/* ==========================================
   GENERATE CONTINUOUS READING PAGE
========================================== */

function generateReadingPage(
  subject,
  folder,
  setName,
  images,
  storageKey,
  units
) {
  const subjectHref =
    `/notes/${subject.slug}`;

  const pageUrl =
    `${BASE_URL}${subjectHref}/${folder}`;

  const metadata = generateMetadata(
    `${subject.name} – ${setName} Handwritten Notes`,

    `Read ${images.length} pages of handwritten ${subject.name} notes on ELEVIT with vertical scrolling, zoom and saved reading position.`,

    pageUrl,

    "article"
  );

  return `import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";

${metadata}

const imageSources = ${JSON.stringify(images, null, 2)};

const units: { label: string; startPage: number }[] = ${JSON.stringify(units, null, 2)};

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={${q(subject.name)}}
      setName={${q(setName)}}
      subjectHref={${q(subjectHref)}}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={${q(storageKey)}}
      units={units}
      extraHref={${q(subject.extraHref) ?? "undefined"}}
    />
  );
}
`;
}

/* ==========================================
   PRESERVE EXISTING UNIT URLS
========================================== */

function generateUnitRedirect(
  subject,
  startPage,
  unitPages
) {
  const destination =
    `/notes/${subject.slug}/Notes1`;

  return `import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

export default async function LegacyUnitPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const raw = Array.isArray(params.page)
    ? params.page[0]
    : params.page;

  const requested = Number(raw ?? "1");

  const localPage =
    Number.isInteger(requested) && requested >= 1
      ? Math.min(requested, ${unitPages})
      : 1;

  const combinedPage =
    ${startPage} + localPage - 1;

  redirect(
    ${q(destination)} + "?page=" + combinedPage
  );
}
`;
}

/* ==========================================
   CREATE NOTEBOOK RESOURCE
========================================== */

function createResource({
  subject,
  folder,
  title,
  images,
  storageKey,
  unitCount = 0,
}) {
  return {
    title,

    description:
      unitCount > 0
        ? `${unitCount} units combined in one continuous notebook.`
        : "Handwritten study notes for concept learning and revision.",

    href: `/notes/${subject.slug}/${folder}`,

    type: "notes",

    totalPages: images.length,

    previewSrc: images[0],

    storageKey,

    coverColor: subject.color,
  };
}

/* ==========================================
   PROCESS UNIT-BASED SUBJECTS
========================================== */

function processCombinedSubject(subject) {
  const allImages = [];
  const units = [];

  for (
    const [folder, expectedPages]
    of subject.folders
  ) {
    const images = readImages(
      subject,
      folder,
      expectedPages
    );

    const startPage = allImages.length + 1;

    const unitNumber =
      folder.replace("unit-", "");

    units.push({
      label: `Unit ${unitNumber}`,
      startPage,
    });

    allImages.push(...images);

    const oldPage =
      `src/app/notes/${subject.slug}/${folder}/page.tsx`;

    requireFile(oldPage);

    plan(
      oldPage,

      generateUnitRedirect(
        subject,
        startPage,
        images.length
      )
    );

    console.log(
      `  Unit ${unitNumber}: pages ${startPage}–${allImages.length}`
    );
  }

  if (subject.extraHref) {
    requireFile(
      `src/app${subject.extraHref}/page.tsx`
    );
  }

  const storageKey =
    `elevit-${subject.slug}-combined-notes-page`;

  const folder = "Notes1";

  const setName = "Notes Set 1";

  plan(
    `src/app/notes/${subject.slug}/${folder}/page.tsx`,

    generateReadingPage(
      subject,
      folder,
      setName,
      allImages,
      storageKey,
      units
    )
  );

  notebookCount++;

  previews[`/notes/${subject.slug}`] =
    allImages[0];

  console.log(
    `  Combined notebook: ${allImages.length} pages`
  );

  return [
    createResource({
      subject,
      folder,
      title: setName,
      images: allImages,
      storageKey,
      unitCount: units.length,
    }),
  ];
}

/* ==========================================
   PROCESS STANDARD NOTES SETS
========================================== */

function processStandardSubject(subject) {
  const resources = [];

  for (
    const [folder, expectedPages]
    of subject.folders
  ) {
    const images = readImages(
      subject,
      folder,
      expectedPages
    );

    const storageKey = getStorageKey(
      subject,
      folder
    );

    const setNumber =
      folder.replace("Notes", "");

    const setName =
      `Notes Set ${setNumber}`;

    const readerPath =
      `src/app/notes/${subject.slug}/${folder}/page.tsx`;

    requireFile(readerPath);

    plan(
      readerPath,

      generateReadingPage(
        subject,
        folder,
        setName,
        images,
        storageKey,
        []
      )
    );

    resources.push(
      createResource({
        subject,
        folder,
        title: setName,
        images,
        storageKey,
      })
    );

    notebookCount++;

    if (!previews[`/notes/${subject.slug}`]) {
      previews[`/notes/${subject.slug}`] =
        images[0];
    }

    console.log(
      `  ${setName}: ${images.length} pages`
    );
  }

  return resources;
}

/* ==========================================
   VALIDATE AND PLAN MIGRATION
========================================== */

try {
  requireFile(
    "src/app/components/SubjectPage.tsx"
  );

  requireFile(
    "src/app/components/VerticalNotesReader.tsx"
  );

  requireFile(
    "src/app/components/CombinedNotesPage.tsx"
  );

  requireFile(
    "src/lib/notesCatalog.ts"
  );

  const readerCode = fs.readFileSync(
    path.join(
      ROOT,
      "src/app/components/VerticalNotesReader.tsx"
    ),
    "utf8"
  );

  if (
    !readerCode.includes("imageSources") ||
    !readerCode.includes("startPage")
  ) {
    throw new Error(
      "Replace VerticalNotesReader.tsx with the latest combined-reader code first."
    );
  }

  const subjectCode = fs.readFileSync(
    path.join(
      ROOT,
      "src/app/components/SubjectPage.tsx"
    ),
    "utf8"
  );

  if (
    !subjectCode.includes("previewSrc") ||
    !subjectCode.includes("storageKey")
  ) {
    throw new Error(
      "The notebook version of SubjectPage.tsx is required."
    );
  }

  for (const subject of subjects) {
    console.log(`\n${subject.name}`);

    const resources = subject.combine
      ? processCombinedSubject(subject)
      : processStandardSubject(subject);

    resources.push(
      {
        title: "Previous Year Questions",

        description:
          "Revise important examination questions.",

        type: "questions",
      },

      {
        title: "Video Lectures",

        description:
          "Explore concepts through visual explanations.",

        type: "video",
      },

      {
        title: "Assignments",

        description:
          "Practise what you have learned.",

        type: "assignment",
      }
    );

    plan(
      `src/app/notes/${subject.slug}/page.tsx`,

      generateSubjectPage(
        subject,
        resources
      )
    );
  }

  /* ==========================================
     AUTOMATIC HOVER PREVIEWS
  ========================================== */

  const notesIndex =
    "src/app/notes/page.tsx";

  requireFile(notesIndex);

  const oldCode = fs.readFileSync(
    path.join(ROOT, notesIndex),
    "utf8"
  );

  const previewPattern =
    /const\s+NOTE_PREVIEWS\s*:\s*Record<string,\s*string>\s*=\s*\{[\s\S]*?\};/;

  if (!previewPattern.test(oldCode)) {
    throw new Error(
      "Could not locate NOTE_PREVIEWS in notes/page.tsx. " +
      "Make sure the latest flat Notes page code is saved."
    );
  }

  const newCode = oldCode.replace(
    previewPattern,

    `const NOTE_PREVIEWS: Record<string, string> = ${JSON.stringify(
      previews,
      null,
      2
    )};`
  );

  plan(notesIndex, newCode);

  /* ==========================================
     FINAL INVENTORY VALIDATION
  ========================================== */

  if (
    scannedPages !== 811 ||
    sourceFolders !== 28 ||
    notebookCount !== 13
  ) {
    throw new Error(
      `Inventory mismatch. Found ${scannedPages} pages, ` +
      `${sourceFolders} folders and ${notebookCount} notebooks.`
    );
  }

} catch (error) {
  console.error("\nMIGRATION STOPPED");

  console.error(error.message);

  console.error(
    "No generated files have been modified."
  );

  process.exit(1);
}

/* ==========================================
   DISPLAY MIGRATION PLAN
========================================== */

console.log("\n================================");

console.log("ELEVIT NOTES MIGRATION");

console.log("================================");

console.log(
  `Subjects: ${subjects.length}`
);

console.log(
  `Original image folders: ${sourceFolders}`
);

console.log(
  `Scanned pages: ${scannedPages}`
);

console.log(
  `Final notebook collections: ${notebookCount}`
);

console.log(
  `Hover previews: ${Object.keys(previews).length}`
);

console.log(
  `Files to create/update: ${plannedFiles.size}`
);

console.log("\nPlanned files:");

for (const [relativePath] of plannedFiles) {
  const exists = fs.existsSync(
    path.join(ROOT, relativePath)
  );

  console.log(
    `${exists ? "REPLACE" : "CREATE"}: ${relativePath}`
  );
}

if (warnings.length) {
  console.log("\nWarnings:");

  for (const warning of warnings) {
    console.log(`- ${warning}`);
  }
}

/* ==========================================
   DRY RUN
========================================== */

if (!APPLY) {
  console.log(
    "\nDRY RUN COMPLETE."
  );

  console.log(
    "No generated files were modified."
  );

  console.log(
    "Review the plan before running with --apply."
  );

  process.exit(0);
}

/* ==========================================
   BACKUP EXISTING SOURCE FILES
========================================== */

const backupDirectory = fs.mkdtempSync(
  path.join(os.tmpdir(), "elevit-notes-backup-")
);

const createdFiles = [];

try {
  for (
    const [relativePath]
    of plannedFiles
  ) {
    const destination = path.join(
      ROOT,
      relativePath
    );

    if (fs.existsSync(destination)) {
      const backupPath = path.join(
        backupDirectory,
        relativePath
      );

      fs.mkdirSync(
        path.dirname(backupPath),
        { recursive: true }
      );

      fs.copyFileSync(
        destination,
        backupPath
      );

    } else {
      createdFiles.push(relativePath);
    }
  }

  fs.writeFileSync(
    path.join(
      backupDirectory,
      "created-files.json"
    ),

    JSON.stringify(
      createdFiles,
      null,
      2
    ),

    "utf8"
  );

} catch (error) {
  console.error(
    "Backup failed. Migration not applied."
  );

  console.error(error.message);

  process.exit(1);
}

console.log(
  `\nBackup created: ${backupDirectory}`
);

/* ==========================================
   APPLY MIGRATION
========================================== */

try {
  for (
    const [relativePath, content]
    of plannedFiles
  ) {
    const destination = path.join(
      ROOT,
      relativePath
    );

    fs.mkdirSync(
      path.dirname(destination),
      { recursive: true }
    );

    fs.writeFileSync(
      destination,
      content,
      "utf8"
    );

    console.log(
      `Updated: ${relativePath}`
    );
  }

} catch (error) {
  console.error(
    "\nMigration interrupted."
  );

  console.error(error.message);

  console.error(
    `Original source backup: ${backupDirectory}`
  );

  process.exit(1);
}

/* ==========================================
   FINAL SUMMARY
========================================== */

console.log("\n================================");

console.log("MIGRATION COMPLETED");

console.log("================================");

console.log(
  "All 811 scanned pages have been preserved."
);

console.log(
  "All 12 subject hover previews have been configured."
);

console.log(
  "Unit-based subjects now have combined notebooks."
);

console.log(
  "Existing unit URLs redirect to the correct combined page."
);

console.log(
  "CMOS VLSI Unit 5 was not modified."
);

console.log(
  `Original source backup: ${backupDirectory}`
);

console.log(
  "Run local compilation and browser tests next."
);
