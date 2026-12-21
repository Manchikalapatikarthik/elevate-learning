import { createHash } from "node:crypto";
import { FieldPath } from "firebase-admin/firestore";

import {
  adminAuth,
  adminDb,
} from "../../../lib/firebaseAdmin";

import {
  isProjectCategory,
  isProjectStatus,
  isCollaborationMode,
} from "../../../lib/projects/categories";

import type {
  ProjectInput,
  ProjectSummary,
  ProjectDetails,
  CollaborationRequest,
  ProjectMessage,
  ProjectMessageCursor,
  ProjectMessageDirection,
  ProjectMessagesResponse,
  ProjectSendMessageResponse,
} from "../../../lib/projects/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* CONFIGURATION */

const MAX_TEAM_SIZE = 10;
const MAX_APPLICATIONS = 100;

const MESSAGE_LIMIT = 30;
const MAX_MESSAGE_LENGTH = 1000;
const MESSAGE_INTERVAL = 3000;

/* ERROR HANDLING */

class ApiError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

/* ENVIRONMENT ISOLATION */

function environment() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL_ENV === "production"
  ) {
    return "Live";
  }

  if (process.env.VERCEL_ENV === "preview") {
    return "Preview";
  }

  return "Dev";
}

/* VALIDATION HELPERS */

function hash(value: string) {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function clean(value: unknown) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function validateText(
  value: unknown,
  label: string,
  min: number,
  max: number
) {
  const text = clean(value);

  if (text.length < min || text.length > max) {
    throw new ApiError(
      `${label} must contain ${min}-${max} characters.`
    );
  }

  return text;
}

function validateList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const items = value
    .filter(
      (item): item is string =>
        typeof item === "string"
    )
    .map((item) => item.trim())
    .filter(Boolean);

  if (
    items.length > 10 ||
    items.some((item) => item.length > 50)
  ) {
    throw new ApiError(
      "Use up to 10 tags with 50 characters each."
    );
  }

  return [...new Set(items)];
}

function validateUrl(value: unknown) {
  const text = clean(value);

  if (!text) return "";

  if (text.length > 500) {
    throw new ApiError("URL is too long.");
  }

  try {
    const url = new URL(text);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      throw new Error();
    }

    return url.toString();
  } catch {
    throw new ApiError(
      "Please enter a valid HTTPS URL."
    );
  }
}

function validateInput(value: unknown): ProjectInput {
  if (!value || typeof value !== "object") {
    throw new ApiError("Invalid project details.");
  }

  const input = value as Record<string, unknown>;

  if (!isProjectCategory(input.category)) {
    throw new ApiError("Select a valid category.");
  }

  if (!isProjectStatus(input.status)) {
    throw new ApiError(
      "Select a valid project status."
    );
  }

  if (!isCollaborationMode(input.collaboration)) {
    throw new ApiError(
      "Select a collaboration mode."
    );
  }

  return {
    title: validateText(
      input.title,
      "Title",
      5,
      100
    ),

    description: validateText(
      input.description,
      "Description",
      20,
      3000
    ),

    category: input.category,
    status: input.status,
    collaboration: input.collaboration,

    college: validateText(
      input.college,
      "College",
      0,
      120
    ),

    technologies: validateList(
      input.technologies
    ),

    skillsNeeded: validateList(
      input.skillsNeeded
    ),

    githubUrl: validateUrl(input.githubUrl),
    demoUrl: validateUrl(input.demoUrl),
  };
}

function validateId(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(value)
  ) {
    throw new ApiError(
      "Invalid project identifier."
    );
  }

  return value;
}

/* CHAT CURSOR VALIDATION */

function validateMessageCursor(
  value: unknown
): ProjectMessageCursor {
  if (
    !value ||
    typeof value !== "object"
  ) {
    throw new ApiError(
      "Invalid message cursor."
    );
  }

  const cursor =
    value as Record<string, unknown>;

  if (
    typeof cursor.createdAt !== "number" ||
    !Number.isSafeInteger(cursor.createdAt) ||
    cursor.createdAt < 0
  ) {
    throw new ApiError(
      "Invalid message timestamp."
    );
  }

  return {
    createdAt: cursor.createdAt,
    id: validateId(cursor.id),
  };
}

function validateMessageDirection(
  value: unknown
): ProjectMessageDirection {
  if (
    value === undefined ||
    value === null ||
    value === "latest"
  ) {
    return "latest";
  }

  if (
    value === "newer" ||
    value === "older"
  ) {
    return value;
  }

  throw new ApiError(
    "Invalid message loading direction."
  );
}

function messageCursor(
  message: ProjectMessage | undefined
): ProjectMessageCursor | null {
  if (!message) return null;

  return {
    createdAt: message.createdAt,
    id: message.id,
  };
}

/* INTERNAL DATABASE TYPES */

type StoredMember = {
  id: string;
  user: string;
  name: string;
  role: "owner" | "member";
  joinedAt: number;
};

type StoredProject = ProjectInput & {
  ownerId: string;
  ownerName: string;
  createdAt: number;
  updatedAt: number;
  members: StoredMember[];
  deleted: boolean;
  requests?: CollaborationRequest[];
  lastMessageAt?: number;
};

/* PUBLIC PROJECT SUMMARY */

function summary(
  id: string,
  project: StoredProject,
  user: string | null,
  saved: boolean
): ProjectSummary {
  const isOwner =
    user !== null &&
    project.ownerId === user;

  const isMember =
    user !== null &&
    project.members.some(
      (member) => member.user === user
    );

  return {
    id,

    title: project.title,
    description: project.description,
    category: project.category,
    status: project.status,
    collaboration: project.collaboration,

    college: project.college,
    technologies: project.technologies,
    skillsNeeded: project.skillsNeeded,

    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,

    ownerName: project.ownerName,

    createdAt: project.createdAt,
    updatedAt: project.updatedAt,

    memberCount: project.members.length,

    isOwner,
    isMember,
    isSaved: saved,

    requestStatus: user
      ? (
          project.requests ?? []
        ).find(
          (request) =>
            request.applicantId ===
            hash(`${id}:${user}`)
        )?.status ?? null
      : null,
  };
}

/* MAIN API */

export async function POST(req: Request) {
  try {
    if (
      process.env.PROJECT_HUB_DISABLE === "1"
    ) {
      return reply(
        {
          error:
            "Project Hub is temporarily unavailable.",
        },
        503
      );
    }

    const suffix = environment();

    const projects = adminDb.collection(
      "studentProjects" + suffix
    );

    const bookmarks = adminDb.collection(
      "studentProjectBookmarks" + suffix
    );

    /* AUTHENTICATION */

    const authorization =
      req.headers.get("authorization");

    const bearer =
      authorization?.match(/^Bearer (\S+)$/i);

    if (authorization && !bearer) {
      throw new ApiError(
        "Invalid authorization.",
        401
      );
    }

    const claims = bearer
      ? await adminAuth
          .verifyIdToken(bearer[1], true)
          .catch(() => null)
      : null;

    if (
      bearer &&
      (
        !claims ||
        claims.email_verified !== true
      )
    ) {
      throw new ApiError(
        "Please sign in with a verified account.",
        401
      );
    }

    const user = claims
      ? hash(claims.uid)
      : null;

    const name =
      clean(claims?.name).slice(0, 60) ||
      "ELEVIT student";

    /* REQUEST VALIDATION */

    const raw = await req.text();

    if (
      Buffer.byteLength(raw, "utf8") > 20000
    ) {
      throw new ApiError(
        "Request is too large.",
        413
      );
    }

    let body;

    try {
      body = JSON.parse(raw);
    } catch {
      throw new ApiError("Invalid request.");
    }

    if (
      !body ||
      typeof body !== "object" ||
      typeof body.action !== "string"
    ) {
      throw new ApiError("Invalid request.");
    }

    const action = body.action;

    /* PUBLIC PROJECT DIRECTORY */

    if (action === "read") {
      let query = projects
        .where("deleted", "==", false)
        .orderBy("createdAt", "desc")
        .limit(21);

      if (body.cursor) {
        const cursor = await projects
          .doc(validateId(body.cursor))
          .get();

        if (!cursor.exists) {
          throw new ApiError(
            "Invalid page cursor."
          );
        }

        query = query.startAfter(cursor);
      }

      const snapshot = await query.get();

      const rows = snapshot.docs.slice(0, 20);

      const savedDocs =
        user && rows.length
          ? await adminDb.getAll(
              ...rows.map((row) =>
                bookmarks.doc(
                  `${user}_${row.id}`
                )
              )
            )
          : [];

      return reply({
        authenticated: Boolean(user),

        projects: rows.map((row, index) =>
          summary(
            row.id,
            row.data() as StoredProject,
            user,
            savedDocs[index]?.exists ?? false
          )
        ),

        nextCursor:
          snapshot.docs.length > 20
            ? rows[rows.length - 1].id
            : null,
      });
    }

    /* PROJECT DETAILS */

    if (action === "details") {
      const id = validateId(body.projectId);

      const snapshot = await projects
        .doc(id)
        .get();

      const project =
        snapshot.data() as
          | StoredProject
          | undefined;

      if (!project || project.deleted) {
        throw new ApiError(
          "Project not found.",
          404
        );
      }

      const saved = user
        ? (
            await bookmarks
              .doc(`${user}_${id}`)
              .get()
          ).exists
        : false;

      const base = summary(
        id,
        project,
        user,
        saved
      );

      const details: ProjectDetails = {
        ...base,

        members: base.isMember
          ? project.members.map((member) => ({
              id: member.id,
              name: member.name,
              role: member.role,
              joinedAt: member.joinedAt,
            }))
          : [],

        requests: base.isOwner
          ? project.requests ?? []
          : [],

        // Messages are retrieved separately.
        messages: [],
      };

      return reply({
        project: details,
      });
    }

    /* AUTHENTICATED ACTIONS ONLY */

    if (!user) {
      throw new ApiError(
        "Please sign in.",
        401
      );
    }

    /* CREATE PROJECT */

    if (action === "create") {
      const input = validateInput(body.input);

      const ref = projects.doc();

      const now = Date.now();

      const project: StoredProject = {
        ...input,

        ownerId: user,
        ownerName: name,

        createdAt: now,
        updatedAt: now,

        deleted: false,
        requests: [],

        members: [
          {
            id: hash(`${ref.id}:${user}`),
            user,
            name,
            role: "owner",
            joinedAt: now,
          },
        ],
      };

      await ref.create(project);

      return reply(
        {
          ok: true,
          projectId: ref.id,
        },
        201
      );
    }

    const id = validateId(body.projectId);
    const ref = projects.doc(id);

    /* =====================================
       PRIVATE CHAT — RETRIEVE MESSAGES
       ===================================== */

    if (action === "messages") {
      const direction =
        validateMessageDirection(
          body.direction
        );

      const cursor =
        direction === "latest"
          ? null
          : validateMessageCursor(
              body.cursor
            );

      const response =
        await adminDb.runTransaction(
          async (tx) => {
            const projectSnapshot =
              await tx.get(ref);

            const project =
              projectSnapshot.data() as
                | StoredProject
                | undefined;

            if (
              !project ||
              project.deleted
            ) {
              throw new ApiError(
                "Project not found.",
                404
              );
            }

            const member =
              project.members.find(
                (item) =>
                  item.user === user
              );

            if (!member) {
              throw new ApiError(
                "Only approved team members can access this discussion.",
                403
              );
            }

            const messagesCollection =
              ref.collection("messages");

            const ascending =
              direction === "newer";

            const order = ascending
              ? "asc"
              : "desc";

            let query = messagesCollection
              .orderBy("createdAt", order)
              .orderBy(
                FieldPath.documentId(),
                order
              )
              .limit(MESSAGE_LIMIT + 1);

            if (cursor) {
              query = query.startAfter(
                cursor.createdAt,
                cursor.id
              );
            }

            const snapshot =
              await tx.get(query);

            const hasMore =
              snapshot.docs.length >
              MESSAGE_LIMIT;

            const messages: ProjectMessage[] =
              snapshot.docs
                .slice(0, MESSAGE_LIMIT)
                .map((doc) => {
                  const data = doc.data();

                  return {
                    id: doc.id,
                    senderId: data.senderId,
                    senderName: data.senderName,
                    message: data.message,
                    createdAt: data.createdAt,
                  };
                });

            // Return messages in chronological order.
            if (!ascending) {
              messages.reverse();
            }

            const result: ProjectMessagesResponse = {
              messages,

              currentMemberId: member.id,

              hasMore,

              oldestCursor:
                messageCursor(messages[0]),

              newestCursor:
                messageCursor(
                  messages[
                    messages.length - 1
                  ]
                ),
            };

            return result;
          },
          {
            readOnly: true,
          }
        );

      return reply(response);
    }

    /* =====================================
       PRIVATE CHAT — SEND MESSAGE
       ===================================== */

    if (action === "message") {
      const text = validateText(
        body.message,
        "Message",
        1,
        MAX_MESSAGE_LENGTH
      );

      const messageRef = ref
        .collection("messages")
        .doc();

      const response =
        await adminDb.runTransaction(
          async (tx) => {
            const projectSnapshot =
              await tx.get(ref);

            const project =
              projectSnapshot.data() as
                | StoredProject
                | undefined;

            if (
              !project ||
              project.deleted
            ) {
              throw new ApiError(
                "Project not found.",
                404
              );
            }

            const member =
              project.members.find(
                (item) =>
                  item.user === user
              );

            if (!member) {
              throw new ApiError(
                "Only approved team members can send messages.",
                403
              );
            }

            /* SERVER-SIDE SPAM PROTECTION */

            const rateRef = ref
              .collection("messageLimits")
              .doc(member.id);

            const rateSnapshot =
              await tx.get(rateRef);

            const lastSentAt =
              rateSnapshot.data()?.lastSentAt;

            const now = Date.now();

            if (
              typeof lastSentAt === "number" &&
              now - lastSentAt <
                MESSAGE_INTERVAL
            ) {
              throw new ApiError(
                "Please wait three seconds before sending another message.",
                429
              );
            }

            /*
              Ensure messages have increasing
              timestamps even when multiple
              members send at the same time.
            */

            const previousTimestamp =
              typeof project.lastMessageAt ===
              "number"
                ? project.lastMessageAt
                : 0;

            const createdAt = Math.max(
              now,
              previousTimestamp + 1
            );

            const message: ProjectMessage = {
              id: messageRef.id,

              senderId: member.id,

              senderName: member.name,

              message: text,

              createdAt,
            };

            /* STORE MESSAGE */

            tx.create(messageRef, {
              senderId: message.senderId,
              senderName: message.senderName,
              message: message.message,
              createdAt: message.createdAt,
            });

            /* UPDATE RATE LIMIT */

            tx.set(rateRef, {
              lastSentAt: now,
            });

            /* UPDATE MESSAGE SEQUENCE */

            tx.update(ref, {
              lastMessageAt: createdAt,
            });

            const result: ProjectSendMessageResponse = {
              ok: true,
              projectId: id,
              message,
            };

            return result;
          }
        );

      return reply(response, 201);
    }

    /* REMOVE BOOKMARK */

    if (action === "unsave") {
      await bookmarks
        .doc(`${user}_${id}`)
        .delete();

      return reply({
        ok: true,
      });
    }

    /* =====================================
       PROJECT AND COLLABORATION ACTIONS
       ===================================== */

    await adminDb.runTransaction(
      async (tx) => {
        const snapshot = await tx.get(ref);

        const project =
          snapshot.data() as
            | StoredProject
            | undefined;

        if (
          !project ||
          project.deleted
        ) {
          throw new ApiError(
            "Project not found.",
            404
          );
        }

        const isOwner =
          project.ownerId === user;

        const now = Date.now();

        const memberId =
          hash(`${id}:${user}`);

        const members =
          project.members;

        const requests =
          project.requests ?? [];

        const isMember = members.some(
          (member) =>
            member.user === user
        );

        const ownRequest = requests.find(
          (request) =>
            request.applicantId === memberId
        );

        /* REQUEST COLLABORATION */

        if (action === "request") {
          if (isOwner || isMember) {
            throw new ApiError(
              "You already belong to this project.",
              409
            );
          }

          if (
            project.collaboration !== "Open"
          ) {
            throw new ApiError(
              "Collaboration is closed.",
              409
            );
          }

          if (
            members.length >= MAX_TEAM_SIZE
          ) {
            throw new ApiError(
              "This project team is full.",
              409
            );
          }

          if (
            ownRequest?.status === "pending"
          ) {
            throw new ApiError(
              "You already have a pending request.",
              409
            );
          }

          if (
            !ownRequest &&
            requests.length >=
              MAX_APPLICATIONS
          ) {
            throw new ApiError(
              "This project has reached its application limit.",
              409
            );
          }

          const message = validateText(
            body.message,
            "Application message",
            10,
            1000
          );

          tx.set(
            ref
              .collection(
                "applicantIdentities"
              )
              .doc(memberId),
            {
              user,
            }
          );

          const application: CollaborationRequest = {
            id: hash(
              `${id}:${user}:request`
            ),

            applicantId: memberId,
            applicantName: name,

            message,

            status: "pending",

            createdAt: now,
            updatedAt: now,
          };

          tx.update(ref, {
            requests: [
              ...requests.filter(
                (request) =>
                  request.applicantId !==
                  memberId
              ),
              application,
            ],

            updatedAt: now,
          });

          return;
        }

        /* CANCEL APPLICATION */

        if (action === "cancel") {
          if (
            ownRequest?.status !== "pending"
          ) {
            throw new ApiError(
              "No pending request found.",
              409
            );
          }

          tx.update(ref, {
            requests: requests.map(
              (request) =>
                request.id === ownRequest.id
                  ? {
                      ...request,
                      status: "cancelled",
                      updatedAt: now,
                    }
                  : request
            ),

            updatedAt: now,
          });

          return;
        }

        /* APPROVE OR REJECT APPLICATION */

        if (
          action === "approve" ||
          action === "reject"
        ) {
          if (!isOwner) {
            throw new ApiError(
              "Only the owner can review requests.",
              403
            );
          }

          const requestId =
            validateId(body.requestId);

          const application =
            requests.find(
              (request) =>
                request.id === requestId
            );

          if (
            !application ||
            application.status !== "pending"
          ) {
            throw new ApiError(
              "Pending request not found.",
              409
            );
          }

          const nextRequests =
            requests.map((request) =>
              request.id === requestId
                ? {
                    ...request,

                    status:
                      action === "approve"
                        ? "accepted"
                        : "rejected",

                    updatedAt: now,
                  }
                : request
            );

          if (action === "reject") {
            tx.update(ref, {
              requests: nextRequests,
              updatedAt: now,
            });

            return;
          }

          if (
            project.collaboration !== "Open"
          ) {
            throw new ApiError(
              "Reopen collaboration before approving requests.",
              409
            );
          }

          if (
            members.length >= MAX_TEAM_SIZE
          ) {
            throw new ApiError(
              "The team is full. A project can have a maximum of 9 collaborators and 1 owner.",
              409
            );
          }

          if (
            members.some(
              (member) =>
                member.id ===
                application.applicantId
            )
          ) {
            throw new ApiError(
              "Applicant is already a member.",
              409
            );
          }

          const identity =
            await tx.get(
              ref
                .collection(
                  "applicantIdentities"
                )
                .doc(
                  application.applicantId
                )
            );

          const applicantUser =
            identity.data()?.user;

          if (
            typeof applicantUser !==
              "string" ||
            hash(
              `${id}:${applicantUser}`
            ) !== application.applicantId
          ) {
            throw new ApiError(
              "Applicant identity unavailable.",
              409
            );
          }

          const member: StoredMember = {
            id: application.applicantId,

            user: applicantUser,

            name: application.applicantName,

            role: "member",

            joinedAt: now,
          };

          tx.update(ref, {
            requests: nextRequests,

            members: [
              ...members,
              member,
            ],

            updatedAt: now,
          });

          return;
        }

        /* REMOVE MEMBER OR LEAVE PROJECT */

        if (
          action === "remove" ||
          action === "leave"
        ) {
          if (
            action === "remove" &&
            !isOwner
          ) {
            throw new ApiError(
              "Only the owner can remove members.",
              403
            );
          }

          const targetId =
            action === "leave"
              ? memberId
              : validateId(
                  body.memberId
                );

          const target =
            members.find(
              (member) =>
                member.id === targetId
            );

          if (!target) {
            throw new ApiError(
              "Team member not found.",
              404
            );
          }

          if (target.role === "owner") {
            throw new ApiError(
              "The project owner cannot leave or be removed.",
              409
            );
          }

          tx.update(ref, {
            members: members.filter(
              (member) =>
                member.id !== targetId
            ),

            requests: requests.map(
              (request) =>
                request.applicantId ===
                  targetId &&
                request.status === "accepted"
                  ? {
                      ...request,
                      status: "cancelled",
                      updatedAt: now,
                    }
                  : request
            ),

            updatedAt: now,
          });

          return;
        }

        /* SAVE PROJECT */

        if (action === "save") {
          tx.set(
            bookmarks.doc(
              `${user}_${id}`
            ),
            {
              user,
              projectId: id,
              savedAt: now,
            }
          );

          return;
        }

        /* UPDATE PROJECT */

        if (action === "update") {
          if (!isOwner) {
            throw new ApiError(
              "Only the project owner can edit this project.",
              403
            );
          }

          const input =
            validateInput(body.input);

          tx.update(ref, {
            ...input,
            updatedAt: now,
          });

          return;
        }

        /* DELETE PROJECT */

        if (action === "delete") {
          if (!isOwner) {
            throw new ApiError(
              "Only the project owner can delete this project.",
              403
            );
          }

          if (
            body.confirmation !==
            project.title
          ) {
            throw new ApiError(
              "Enter the exact project title to confirm deletion."
            );
          }

          tx.update(ref, {
            deleted: true,
            deletedAt: now,
            updatedAt: now,
          });

          return;
        }

        throw new ApiError(
          "This action is not available yet.",
          400
        );
      }
    );

    return reply({
      ok: true,
      projectId: id,
    });

  } catch (error) {
    if (error instanceof ApiError) {
      return reply(
        {
          error: error.message,
        },
        error.status
      );
    }

    console.error(
      "Project Hub API error:",
      error
    );

    return reply(
      {
        error:
          "Project Hub request failed. Please try again.",
      },
      500
    );
  }
}