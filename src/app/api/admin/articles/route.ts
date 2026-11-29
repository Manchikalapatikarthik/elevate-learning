
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  FieldValue,
} from "firebase-admin/firestore";

import sanitizeHtml from "sanitize-html";

import {
  adminDb,
} from "../../../../lib/firebaseAdmin";

import {
  verifyAdmin,
} from "../../../../lib/verifyAdmin";

/* ==========================================
   ELEVIT EDITORIAL STUDIO
   ARTICLE MANAGEMENT API
========================================== */

export const runtime = "nodejs";

const articlesCollection =
  adminDb.collection("articles");

class ArticleValidationError extends Error {}

/* ==========================================
   SERIALIZE FIRESTORE ARTICLES
========================================== */

function serializeArticle(
  doc: FirebaseFirestore.QueryDocumentSnapshot
) {
  const data = doc.data();

  return {
    id: doc.id,

    ...data,

    createdAt:
      data.createdAt
        ?.toDate?.()
        .toISOString() ?? null,

    updatedAt:
      data.updatedAt
        ?.toDate?.()
        .toISOString() ?? null,

    publishedAt:
      data.publishedAt
        ?.toDate?.()
        .toISOString() ?? null,
  };
}

/* ==========================================
   ADVANCED ARTICLE SANITIZATION

   Preserve supported editor formatting
   while removing unsafe HTML and CSS.
========================================== */

function cleanArticleContent(
  content: string
) {
  const colorPatterns = [
    /^#[0-9a-fA-F]{3}$/,

    /^#[0-9a-fA-F]{6}$/,

    /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i,

    /^(black|white|red|blue|green|yellow|orange|purple|gray|grey|transparent)$/i,
  ];

  return sanitizeHtml(content, {

    /* ==========================================
       ALLOWED HTML ELEMENTS
    ========================================== */

    allowedTags: [
      ...new Set([
        ...sanitizeHtml.defaults.allowedTags,

        // Headings

        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",

        // Text formatting

        "span",
        "strong",
        "b",
        "em",
        "i",
        "u",
        "s",
        "del",
        "mark",
        "sup",
        "sub",

        // Images

        "img",
        "figure",
        "figcaption",

        // Tables

        "table",
        "caption",
        "thead",
        "tbody",
        "tfoot",
        "tr",
        "th",
        "td",
        "colgroup",
        "col",

        // Technical content

        "pre",
        "code",
        "blockquote",
        "hr",

        // Video embeds

        "iframe",
      ]),
    ],

    /* ==========================================
       ALLOWED HTML ATTRIBUTES
    ========================================== */

    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,

      "*": ["style"],

      span: ["data-type", "data-latex"],
      div: ["data-type", "data-latex"],

      a: [
        "href",
        "name",
        "target",
        "rel",
        "title",
      ],

      img: [
        "src",
        "alt",
        "title",
        "width",
        "height",
        "loading",
        "decoding",
      ],

      iframe: [
        "src",
        "title",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "loading",
        "referrerpolicy",
      ],

      code: ["class"],

      pre: ["class"],

      td: [
        "colspan",
        "rowspan",
        "colwidth",
        "data-colwidth",
      ],

      th: [
        "colspan",
        "rowspan",
        "colwidth",
        "data-colwidth",
        "scope",
      ],

      col: [
        "span",
        "width",
      ],

      ol: ["start"],
    },

    /* ==========================================
       ALLOWED CSS CLASSES
    ========================================== */

    allowedClasses: {
      code: [
        "language-*",
      ],

      pre: [
        "language-*",
      ],
    },

    /* ==========================================
       ADVANCED TEXT AND IMAGE FORMATTING
    ========================================== */

    allowedStyles: {
      "*": {

        // Text alignment and justification

        "text-align": [
          /^(left|center|right|justify)$/,
        ],

        // Text colour

        color: colorPatterns,

        // Text highlighting

        "background-color": colorPatterns,

        // Font size

        "font-size": [
          /^(?:1[0-9]|[2-5][0-9]|6[0-4])px$/,

          /^(?:0\.[5-9]|[1-4](?:\.\d{1,2})?)rem$/,
        ],

        // Font weight

        "font-weight": [
          /^(normal|bold|[1-9]00)$/,
        ],

        // Italic formatting

        "font-style": [
          /^(normal|italic)$/,
        ],

        // Underline and strikethrough

        "text-decoration": [
          /^(none|underline|line-through)$/,
        ],

        // Superscript, subscript
        // and table cell alignment

        "vertical-align": [
          /^(baseline|sub|super|middle|top|bottom)$/,
        ],

        // Image and table width

        width: [
          /^(?:[1-9][0-9]?|100)%$/,

          /^\d{1,4}px$/,

          /^auto$/,
        ],

        "max-width": [
          /^(?:[1-9][0-9]?|100)%$/,

          /^\d{1,4}px$/,
        ],

        // Image height

        height: [
          /^\d{1,4}px$/,

          /^auto$/,
        ],
      },
    },

    /* ==========================================
       SAFE URL PROTOCOLS
    ========================================== */

    allowedSchemes: [
      "http",
      "https",
      "mailto",
    ],

    allowedSchemesByTag: {
      iframe: ["https"],

      img: [
        "http",
        "https",
      ],
    },

    allowProtocolRelative: false,

    /* ==========================================
       SAFE VIDEO PROVIDERS
    ========================================== */

    allowedIframeHostnames: [
      "www.youtube.com",

      "www.youtube-nocookie.com",

      "player.vimeo.com",
    ],

    allowIframeRelativeUrls: false,

    /* ==========================================
       HTML TRANSFORMATIONS
    ========================================== */

    transformTags: {

      a: sanitizeHtml.simpleTransform(
        "a",
        {
          rel: "noopener noreferrer",
        }
      ),

      img: sanitizeHtml.simpleTransform(
        "img",
        {
          loading: "lazy",
          decoding: "async",
        }
      ),

      iframe: sanitizeHtml.simpleTransform(
        "iframe",
        {
          loading: "lazy",

          referrerpolicy: "no-referrer",
        }
      ),
    },
  });
}

/* ==========================================
   VALIDATE IMAGE URL
========================================== */

function validImageUrl(
  value: string
) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      !!url.hostname
    );

  } catch {
    return false;
  }
}

/* ==========================================
   VALIDATE ARTICLE ID
========================================== */

function validArticleId(
  id: string | null
): id is string {

  return Boolean(
    id &&
    /^[a-zA-Z0-9_-]+$/.test(id)
  );
}

/* ==========================================
   VALIDATE ARTICLE DATA
========================================== */

function validateArticle(
  body: Record<string, unknown>
) {

  const {
    title,
    slug,
    excerpt,
    content,
    category,
    author,
    status,
    tags,
    coverImage,
    seoTitle,
    metaDescription,
  } = body;

  /* REQUIRED FIELD TYPES */

  if (
    typeof title !== "string" ||
    typeof slug !== "string" ||
    typeof excerpt !== "string" ||
    typeof content !== "string" ||
    typeof category !== "string" ||
    typeof author !== "string"
  ) {
    throw new ArticleValidationError(
      "Please provide all required article fields."
    );
  }

  /* CLEAN INPUT VALUES */

  const cleanTitle =
    title.trim();

  const cleanSlug =
    slug.trim().toLowerCase();

  const cleanExcerpt =
    excerpt.trim();

  const cleanCategory =
    category.trim();

  const cleanAuthor =
    author.trim();

  const cleanSeoTitle =
    typeof seoTitle === "string"
      ? seoTitle.trim()
      : "";

  const cleanMetaDescription =
    typeof metaDescription === "string"
      ? metaDescription.trim()
      : "";

  const cleanCoverImage =
    typeof coverImage === "string"
      ? coverImage.trim()
      : "";

  /* REQUIRED FIELD VALIDATION */

  if (
    !cleanTitle ||
    !cleanSlug ||
    !cleanExcerpt ||
    !content.trim() ||
    !cleanCategory ||
    !cleanAuthor
  ) {
    throw new ArticleValidationError(
      "Required fields cannot be empty."
    );
  }

  /* FIELD LENGTH VALIDATION */

  if (
    cleanTitle.length > 160 ||

    cleanSlug.length > 180 ||

    cleanExcerpt.length > 300 ||

    cleanCategory.length > 80 ||

    cleanAuthor.length > 100 ||

    cleanSeoTitle.length > 70 ||

    cleanMetaDescription.length > 160 ||

    content.length > 500000
  ) {
    throw new ArticleValidationError(
      "One or more fields exceed the allowed length."
    );
  }

  /* URL SLUG VALIDATION */

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      cleanSlug
    )
  ) {
    throw new ArticleValidationError(
      "Slug must contain lowercase letters, numbers and hyphens only."
    );
  }

  /* PUBLISHING STATUS VALIDATION */

  if (
    status !== "draft" &&
    status !== "published"
  ) {
    throw new ArticleValidationError(
      "Status must be draft or published."
    );
  }

  /* TAG VALIDATION */

  if (
    !Array.isArray(tags) ||

    !tags.every(
      (tag) => typeof tag === "string"
    ) ||

    tags.length > 15
  ) {
    throw new ArticleValidationError(
      "Tags must be an array of up to 15 strings."
    );
  }

  const cleanTags = tags
    .map(
      (tag: string) => tag.trim()
    )
    .filter(Boolean);

  if (
    cleanTags.some(
      (tag: string) => tag.length > 40
    )
  ) {
    throw new ArticleValidationError(
      "Each tag must be 40 characters or fewer."
    );
  }

  /* COVER IMAGE VALIDATION */

  if (
    coverImage !== undefined &&

    coverImage !== null &&

    typeof coverImage !== "string"
  ) {
    throw new ArticleValidationError(
      "Cover image must be a URL string."
    );
  }

  if (
    cleanCoverImage &&

    !validImageUrl(cleanCoverImage)
  ) {
    throw new ArticleValidationError(
      "Cover image must be a valid HTTPS URL."
    );
  }

  /* SANITIZE ARTICLE HTML */

  const cleanContent =
    cleanArticleContent(content);

  if (!cleanContent.trim()) {
    throw new ArticleValidationError(
      "Article content is empty after sanitization."
    );
  }

  /* RETURN VALIDATED ARTICLE */

  return {
    title: cleanTitle,

    slug: cleanSlug,

    excerpt: cleanExcerpt,

    content: cleanContent,

    category: cleanCategory,

    author: cleanAuthor,

    status,

    tags: cleanTags,

    coverImage: cleanCoverImage,

    seoTitle: cleanSeoTitle,

    metaDescription: cleanMetaDescription,
  };
}

/* ==========================================
   GET

   FETCH ALL ARTICLES
========================================== */

export async function GET() {

  try {

    /* VERIFY ADMIN AUTHENTICATION */

    const admin =
      await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized access.",
        },
        {
          status: 401,
        }
      );
    }

    /* FETCH ARTICLES */

    const snapshot =
      await articlesCollection
        .orderBy("updatedAt", "desc")
        .get();

    /* RETURN ARTICLE LIST */

    return NextResponse.json({
      articles: snapshot.docs.map(
        serializeArticle
      ),
    });

  } catch (error) {

    console.error(
      "Fetch articles error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to fetch articles.",
      },
      {
        status: 500,
      }
    );
  }
}

/* ==========================================
   POST

   CREATE NEW ARTICLE
========================================== */

export async function POST(
  request: NextRequest
) {

  try {

    /* VERIFY ADMIN AUTHENTICATION */

    const admin =
      await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized access.",
        },
        {
          status: 401,
        }
      );
    }

    /* VALIDATE ARTICLE DATA */

    const body =
      await request.json();

    const articleData =
      validateArticle(body);

    /* CHECK DUPLICATE SLUG */

    const existing =
      await articlesCollection
        .where(
          "slug",
          "==",
          articleData.slug
        )
        .limit(1)
        .get();

    if (!existing.empty) {

      return NextResponse.json(
        {
          error:
            "An article with this slug already exists.",
        },
        {
          status: 409,
        }
      );
    }

    /* SAVE ARTICLE TO FIRESTORE */

    const articleRef =
      await articlesCollection.add({

        ...articleData,

        createdBy: admin.uid,

        createdAt:
          FieldValue.serverTimestamp(),

        updatedAt:
          FieldValue.serverTimestamp(),

        publishedAt:
          articleData.status === "published"
            ? FieldValue.serverTimestamp()
            : null,
      });

    /* SUCCESS RESPONSE */

    return NextResponse.json(
      {
        success: true,

        message:
          "Article created successfully.",

        id: articleRef.id,
      },
      {
        status: 201,
      }
    );

  } catch (error) {

    console.error(
      "Create article error:",
      error
    );

    if (
      error instanceof ArticleValidationError
    ) {
      return NextResponse.json(
        {
          error: error.message,
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json(
      {
        error:
          "Unable to create article.",
      },
      {
        status: 500,
      }
    );
  }
}

/* ==========================================
   PATCH

   UPDATE OR UNPUBLISH ARTICLE
========================================== */

export async function PATCH(
  request: NextRequest
) {

  try {

    /* VERIFY ADMIN AUTHENTICATION */

    const admin =
      await verifyAdmin();

    if (!admin) {

      return NextResponse.json(
        {
          error: "Unauthorized access.",
        },
        {
          status: 401,
        }
      );
    }

    /* VALIDATE ARTICLE ID */

    const id =
      request.nextUrl.searchParams.get(
        "id"
      );

    if (!validArticleId(id)) {

      return NextResponse.json(
        {
          error:
            "A valid article ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    /* FETCH EXISTING ARTICLE */

    const articleRef =
      articlesCollection.doc(id);

    const existingDoc =
      await articleRef.get();

    if (!existingDoc.exists) {

      return NextResponse.json(
        {
          error: "Article not found.",
        },
        {
          status: 404,
        }
      );
    }

    /* ==========================================
       UNPUBLISH ARTICLE

       Preserve existing article content.
    ========================================== */

    if (
      request.nextUrl.searchParams.get(
        "action"
      ) === "unpublish"
    ) {

      await articleRef.update({

        status: "draft",

        publishedAt: null,

        updatedAt:
          FieldValue.serverTimestamp(),
      });

      return NextResponse.json({
        success: true,

        message:
          "Article moved to drafts.",
      });
    }

    /* ==========================================
       UPDATE ARTICLE
    ========================================== */

    const body =
      await request.json();

    const articleData =
      validateArticle(body);

    /* CHECK DUPLICATE SLUG */

    const duplicate =
      await articlesCollection
        .where(
          "slug",
          "==",
          articleData.slug
        )
        .limit(2)
        .get();

    if (
      duplicate.docs.some(
        (doc) => doc.id !== id
      )
    ) {

      return NextResponse.json(
        {
          error:
            "Another article already uses this slug.",
        },
        {
          status: 409,
        }
      );
    }

    /* PRESERVE ORIGINAL PUBLICATION DATE */

    const previousData =
      existingDoc.data();

    /* UPDATE FIRESTORE ARTICLE */

    await articleRef.update({

      ...articleData,

      updatedAt:
        FieldValue.serverTimestamp(),

      publishedAt:
        articleData.status === "published"

          ? previousData?.publishedAt ||
            FieldValue.serverTimestamp()

          : null,
    });

    /* SUCCESS RESPONSE */

    return NextResponse.json({

      success: true,

      message:
        "Article updated successfully.",

      id,
    });

  } catch (error) {

    console.error(
      "Update article error:",
      error
    );

    if (
      error instanceof ArticleValidationError
    ) {

      return NextResponse.json(
        {
          error: error.message,
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json(
      {
        error:
          "Unable to update article.",
      },
      {
        status: 500,
      }
    );
  }
}

/* ==========================================
   DELETE

   PERMANENTLY DELETE ARTICLE
========================================== */

export async function DELETE(
  request: NextRequest
) {

  try {

    /* VERIFY ADMIN AUTHENTICATION */

    const admin =
      await verifyAdmin();

    if (!admin) {

      return NextResponse.json(
        {
          error: "Unauthorized access.",
        },
        {
          status: 401,
        }
      );
    }

    /* VALIDATE ARTICLE ID */

    const id =
      request.nextUrl.searchParams.get(
        "id"
      );

    if (!validArticleId(id)) {

      return NextResponse.json(
        {
          error:
            "A valid article ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    /* CHECK ARTICLE EXISTS */

    const articleRef =
      articlesCollection.doc(id);

    const articleDoc =
      await articleRef.get();

    if (!articleDoc.exists) {

      return NextResponse.json(
        {
          error:
            "Article not found.",
        },
        {
          status: 404,
        }
      );
    }

    /* DELETE ARTICLE */

    await articleRef.delete();

    /* SUCCESS RESPONSE */

    return NextResponse.json({

      success: true,

      message:
        "Article deleted successfully.",
    });

  } catch (error) {

    console.error(
      "Delete article error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to delete article.",
      },
      {
        status: 500,
      }
    );
  }
}
