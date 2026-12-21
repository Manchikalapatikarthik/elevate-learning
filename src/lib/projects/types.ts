import type {
  ProjectCategory,
  ProjectStatus,
  CollaborationMode,
} from "./categories";

/* COLLABORATION TYPES */

export type RequestStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled";

export type ProjectRole =
  | "owner"
  | "member";

/* PROJECT INPUT */

export interface ProjectInput {
  title: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  collaboration: CollaborationMode;
  college: string;
  technologies: string[];
  skillsNeeded: string[];
  githubUrl: string;
  demoUrl: string;
}

/* PROJECT MEMBERS */

export interface ProjectMember {
  id: string;
  name: string;
  role: ProjectRole;
  joinedAt: number;
}

/* COLLABORATION REQUESTS */

export interface CollaborationRequest {
  id: string;
  applicantId: string;
  applicantName: string;
  message: string;
  status: RequestStatus;
  createdAt: number;
  updatedAt: number;
}

/* PRIVATE CHAT MESSAGE */

export interface ProjectMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: number;
}

/* CHAT PAGINATION */

export interface ProjectMessageCursor {
  createdAt: number;
  id: string;
}

export type ProjectMessageDirection =
  | "latest"
  | "newer"
  | "older";

/* CHAT RESPONSE */

export interface ProjectMessagesResponse {
  messages: ProjectMessage[];

  currentMemberId: string;

  hasMore: boolean;

  oldestCursor: ProjectMessageCursor | null;

  newestCursor: ProjectMessageCursor | null;
}

/* SEND MESSAGE RESPONSE */

export interface ProjectSendMessageResponse {
  ok: boolean;
  projectId: string;
  message: ProjectMessage;
}

/* PROJECT SUMMARY */

export interface ProjectSummary extends ProjectInput {
  id: string;
  ownerName: string;
  createdAt: number;
  updatedAt: number;
  memberCount: number;
  isOwner: boolean;
  isMember: boolean;
  isSaved: boolean;
  requestStatus: RequestStatus | null;
}

/* COMPLETE PROJECT DETAILS */

export interface ProjectDetails extends ProjectSummary {
  members: ProjectMember[];
  requests: CollaborationRequest[];
  messages: ProjectMessage[];
}

/* PROJECT DIRECTORY RESPONSE */

export interface ProjectDirectoryResponse {
  projects: ProjectSummary[];
  authenticated: boolean;
  nextCursor: string | null;
}

/* PROJECT DETAILS RESPONSE */

export interface ProjectDetailsResponse {
  project: ProjectDetails;
}

/* GENERAL ACTION RESPONSE */

export interface ProjectActionResponse {
  ok: boolean;
  projectId?: string;
}

/* AVAILABLE API ACTIONS */

export type ProjectAction =
  | "read"
  | "details"
  | "create"
  | "update"
  | "delete"
  | "save"
  | "unsave"
  | "request"
  | "cancel"
  | "approve"
  | "reject"
  | "remove"
  | "leave"
  | "message"
  | "messages";