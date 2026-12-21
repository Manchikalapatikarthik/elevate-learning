"use client";

import { auth } from "../../firebase";

import type {
  ProjectAction,
  ProjectInput,
  ProjectDirectoryResponse,
  ProjectDetailsResponse,
  ProjectActionResponse,
  ProjectMessageCursor,
  ProjectMessageDirection,
  ProjectMessagesResponse,
  ProjectSendMessageResponse,
} from "./types";

/* API ERROR HANDLING */

export class ProjectApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);

    this.name = "ProjectApiError";
  }
}

/* CENTRAL PROJECT API */

async function projectApi<T>(
  action: ProjectAction,
  payload: Record<string, unknown> = {}
): Promise<T> {
  await auth.authStateReady();

  const user = auth.currentUser;

  const publicAction =
    action === "read" ||
    action === "details";

  if (!publicAction && !user) {
    throw new ProjectApiError(
      "Please sign in to continue.",
      401
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (user) {
    const token = await user.getIdToken();

    headers.Authorization = `Bearer ${token}`;
  }

  if (auth.currentUser?.uid !== user?.uid) {
    throw new ProjectApiError(
      "Your account has changed. Please try again.",
      401
    );
  }

  let response: Response;

  try {
    response = await fetch("/api/projects", {
      method: "POST",

      headers,

      body: JSON.stringify({
        ...payload,
        action,
      }),

      cache: "no-store",
    });
  } catch {
    throw new ProjectApiError(
      "Unable to connect. Check your internet connection.",
      0
    );
  }

  if (auth.currentUser?.uid !== user?.uid) {
    throw new ProjectApiError(
      "Your account has changed. Please try again.",
      401
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new ProjectApiError(
      "The server returned an invalid response.",
      response.status
    );
  }

  if (auth.currentUser?.uid !== user?.uid) {
    throw new ProjectApiError(
      "Your account has changed. Please try again.",
      401
    );
  }

  if (!response.ok) {
    throw new ProjectApiError(
      typeof result?.error === "string"
        ? result.error
        : "Unable to complete the request.",

      response.status
    );
  }

  return result as T;
}

/* =====================================
   PROJECT DIRECTORY
   ===================================== */

export function getProjects(
  cursor?: string
) {
  return projectApi<ProjectDirectoryResponse>(
    "read",
    cursor ? { cursor } : {}
  );
}

/* GET PROJECT DETAILS */

export function getProject(
  projectId: string
) {
  return projectApi<ProjectDetailsResponse>(
    "details",
    {
      projectId,
    }
  );
}

/* =====================================
   PROJECT MANAGEMENT
   ===================================== */

/* CREATE PROJECT */

export function createProject(
  input: ProjectInput
) {
  return projectApi<ProjectActionResponse>(
    "create",
    {
      input,
    }
  );
}

/* UPDATE PROJECT */

export function updateProject(
  projectId: string,
  input: ProjectInput
) {
  return projectApi<ProjectActionResponse>(
    "update",
    {
      projectId,
      input,
    }
  );
}

/* DELETE PROJECT */

export function deleteProject(
  projectId: string,
  confirmation: string
) {
  return projectApi<ProjectActionResponse>(
    "delete",
    {
      projectId,
      confirmation,
    }
  );
}

/* =====================================
   PROJECT BOOKMARKS
   ===================================== */

/* SAVE PROJECT */

export function saveProject(
  projectId: string
) {
  return projectApi<ProjectActionResponse>(
    "save",
    {
      projectId,
    }
  );
}

/* REMOVE BOOKMARK */

export function unsaveProject(
  projectId: string
) {
  return projectApi<ProjectActionResponse>(
    "unsave",
    {
      projectId,
    }
  );
}

/* =====================================
   COLLABORATION REQUESTS
   ===================================== */

/* REQUEST COLLABORATION */

export function requestCollaboration(
  projectId: string,
  message: string
) {
  return projectApi<ProjectActionResponse>(
    "request",
    {
      projectId,
      message,
    }
  );
}

/* CANCEL REQUEST */

export function cancelRequest(
  projectId: string
) {
  return projectApi<ProjectActionResponse>(
    "cancel",
    {
      projectId,
    }
  );
}

/* APPROVE REQUEST */

export function approveRequest(
  projectId: string,
  requestId: string
) {
  return projectApi<ProjectActionResponse>(
    "approve",
    {
      projectId,
      requestId,
    }
  );
}

/* REJECT REQUEST */

export function rejectRequest(
  projectId: string,
  requestId: string
) {
  return projectApi<ProjectActionResponse>(
    "reject",
    {
      projectId,
      requestId,
    }
  );
}

/* =====================================
   TEAM MANAGEMENT
   ===================================== */

/* REMOVE MEMBER */

export function removeMember(
  projectId: string,
  memberId: string
) {
  return projectApi<ProjectActionResponse>(
    "remove",
    {
      projectId,
      memberId,
    }
  );
}

/* LEAVE PROJECT */

export function leaveProject(
  projectId: string
) {
  return projectApi<ProjectActionResponse>(
    "leave",
    {
      projectId,
    }
  );
}

/* =====================================
   PRIVATE PROJECT MESSAGING
   ===================================== */

/* RETRIEVE MESSAGES */

export function getProjectMessages(
  projectId: string,
  direction: ProjectMessageDirection = "latest",
  cursor?: ProjectMessageCursor
) {
  if (
    direction !== "latest" &&
    !cursor
  ) {
    return Promise.reject(
      new ProjectApiError(
        "A message cursor is required.",
        400
      )
    );
  }

  return projectApi<ProjectMessagesResponse>(
    "messages",
    {
      projectId,

      direction,

      ...(direction !== "latest" && cursor
        ? { cursor }
        : {}),
    }
  );
}

/* LOAD LATEST MESSAGES */

export function getLatestProjectMessages(
  projectId: string
) {
  return getProjectMessages(
    projectId,
    "latest"
  );
}

/* LOAD OLDER MESSAGES */

export function getOlderProjectMessages(
  projectId: string,
  cursor: ProjectMessageCursor
) {
  return getProjectMessages(
    projectId,
    "older",
    cursor
  );
}

/* RETRIEVE NEW MESSAGES */

export function getNewProjectMessages(
  projectId: string,
  cursor: ProjectMessageCursor
) {
  return getProjectMessages(
    projectId,
    "newer",
    cursor
  );
}

/* SEND PRIVATE MESSAGE */

export function sendProjectMessage(
  projectId: string,
  message: string
) {
  const text = message.trim();

  if (!text) {
    return Promise.reject(
      new ProjectApiError(
        "Please enter a message.",
        400
      )
    );
  }

  if (text.length > 1000) {
    return Promise.reject(
      new ProjectApiError(
        "Messages cannot exceed 1000 characters.",
        400
      )
    );
  }

  return projectApi<ProjectSendMessageResponse>(
    "message",
    {
      projectId,

      message: text,
    }
  );
}