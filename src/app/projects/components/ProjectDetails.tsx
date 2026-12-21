"use client";

import { useState } from "react";

import {
  ArrowUpRight,
  Bookmark,
  Pencil,
  Trash2,
  Users,
  GraduationCap,
  Loader2,
  LayoutDashboard,
  MessageSquare,
  ClipboardList,
} from "lucide-react";

import type {
  ProjectDetails as ProjectDetailsType,
} from "../../../lib/projects/types";

import ProjectCollaboration from "./ProjectCollaboration";
import ProjectChat from "./ProjectChat";

/* WORKSPACE TABS */

type WorkspaceTab =
  | "overview"
  | "team"
  | "discussion"
  | "requests";

/* COMPONENT PROPS */

interface ProjectDetailsProps {
  project: ProjectDetailsType;
  busy: boolean;
  onSave: () => Promise<void>;
  onEdit: () => void;
  onDelete: (confirmation: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

/* SAFE EXTERNAL LINKS */

function safeLink(value: string) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password
    )
      ? url.href
      : "";
  } catch {
    return "";
  }
}

/* MAIN COMPONENT */

export default function ProjectDetails({
  project,
  busy,
  onSave,
  onEdit,
  onDelete,
  onRefresh,
}: ProjectDetailsProps) {
  const [tab, setTab] =
    useState<WorkspaceTab>("overview");

  const [confirmDelete, setConfirmDelete] =
    useState(false);

  const [confirmation, setConfirmation] =
    useState("");

  const [error, setError] = useState("");

  const githubUrl = safeLink(project.githubUrl);
  const demoUrl = safeLink(project.demoUrl);

  const pendingCount = project.requests.filter(
    (item) => item.status === "pending"
  ).length;

  /* WORKSPACE PERMISSIONS */

  const tabs = [
    {
      id: "overview" as const,
      label: "Overview",
      Icon: LayoutDashboard,
      visible: true,
    },
    {
      id: "team" as const,
      label: "Team",
      Icon: Users,
      visible: project.isMember,
    },
    {
      id: "discussion" as const,
      label: "Discussion",
      Icon: MessageSquare,
      visible: project.isMember,
    },
    {
      id: "requests" as const,
      label: "Requests",
      Icon: ClipboardList,
      visible: project.isOwner,
    },
  ].filter((item) => item.visible);

  const activeTab = tabs.some(
    (item) => item.id === tab
  )
    ? tab
    : "overview";

  /* DELETE PROJECT */

  async function handleDelete() {
    if (
      busy ||
      confirmation !== project.title
    ) {
      return;
    }

    setError("");

    try {
      await onDelete(confirmation);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this project."
      );
    }
  }

  return (
    <div className="text-ink">

      {/* PROJECT HEADING */}

      <p className="elevit-label">
        {project.category}
      </p>

      <h2 className="mt-4 break-words font-editorial text-3xl font-bold leading-tight sm:text-5xl">
        {project.title}
      </h2>

      <div className="mt-5 flex flex-wrap gap-2">

        <span className="border border-pencil bg-ivory px-3 py-1.5 font-technical text-xs">
          {project.status}
        </span>

        <span
          className={`border px-3 py-1.5 text-xs ${
            project.collaboration === "Open" &&
            project.memberCount < 10
              ? "border-sage/40 bg-desk-green text-sage"
              : "border-pencil bg-ivory text-graphite"
          }`}
        >
          {project.memberCount >= 10
            ? "Team full"
            : project.collaboration === "Open"
              ? "Open for collaboration"
              : "Collaboration closed"}
        </span>

        {project.isOwner ? (
          <span className="bg-desk-note px-3 py-1.5 text-xs font-semibold">
            Your project
          </span>
        ) : project.isMember ? (
          <span className="border border-sage/40 bg-desk-green px-3 py-1.5 text-xs font-semibold text-sage">
            Team member
          </span>
        ) : project.requestStatus === "pending" ? (
          <span className="border border-pencil bg-desk-note px-3 py-1.5 text-xs text-ink">
            Application pending
          </span>
        ) : null}

      </div>

      {/* PROJECT OWNER */}

      <div className="mt-7 border-y border-pencil py-5">

        <p className="text-xs text-graphite">
          Project owner
        </p>

        <p className="mt-1 break-words font-semibold">
          {project.ownerName}
        </p>

        {project.college && (
          <div className="mt-2 flex items-center gap-2 text-sm text-graphite">

            <GraduationCap size={17} />

            <span className="break-words">
              {project.college}
            </span>

          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-sm text-graphite">

          <Users size={17} />

          {project.memberCount}/10 team members

        </div>

      </div>

      {/* WORKSPACE NAVIGATION */}

      <nav
        aria-label="Project workspace"
        className="mt-5 flex flex-wrap gap-1 border-b border-pencil"
      >

        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            aria-pressed={activeTab === id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 border-b-2 px-3 py-4 text-sm font-semibold transition-colors sm:px-5 ${
              activeTab === id
                ? "border-terracotta text-terracotta"
                : "border-transparent text-graphite hover:text-ink"
            }`}
          >

            <Icon size={17} />

            {label}

            {id === "requests" &&
              pendingCount > 0 && (
                <span className="bg-desk-note px-2 py-0.5 text-xs text-ink">
                  {pendingCount}
                </span>
              )}

          </button>
        ))}

      </nav>

      {/* OVERVIEW */}

      {activeTab === "overview" && (
        <>

          <section className="mt-8">

            <h3 className="font-editorial text-2xl font-bold">
              About the project
            </h3>

            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-8 text-graphite">
              {project.description}
            </p>

          </section>

          {/* TECHNOLOGIES */}

          {project.technologies.length > 0 && (
            <section className="mt-8">

              <h3 className="font-editorial text-xl font-bold">
                Technologies used
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">

                {project.technologies.map((item) => (
                  <span
                    key={item}
                    className="break-all border border-pencil bg-ivory px-3 py-2 font-technical text-xs"
                  >
                    {item}
                  </span>
                ))}

              </div>

            </section>
          )}

          {/* SKILLS */}

          {project.skillsNeeded.length > 0 && (
            <section className="mt-8">

              <h3 className="font-editorial text-xl font-bold">
                Skills we are looking for
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">

                {project.skillsNeeded.map((item) => (
                  <span
                    key={item}
                    className="break-all border border-pencil bg-ivory px-3 py-2 text-xs"
                  >
                    {item}
                  </span>
                ))}

              </div>

            </section>
          )}

          {/* EXTERNAL LINKS */}

          {(githubUrl || demoUrl) && (
            <section className="mt-8">

              <h3 className="font-editorial text-xl font-bold">
                Explore the work
              </h3>

              <div className="mt-4 flex flex-wrap gap-3">

                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 border border-ink bg-ivory px-4 py-3 text-sm font-semibold"
                  >
                    GitHub repository
                    <ArrowUpRight size={16} />
                  </a>
                )}

                {demoUrl && (
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 border border-ink bg-ivory px-4 py-3 text-sm font-semibold"
                  >
                    View demo
                    <ArrowUpRight size={16} />
                  </a>
                )}

              </div>

            </section>
          )}

          {/* PROJECT ACTIONS */}

          <div className="mt-8 flex flex-wrap gap-3 border-t border-pencil pt-6">

            <button
              type="button"
              disabled={busy}
              onClick={() => void onSave()}
              className="flex items-center gap-2 border border-pencil bg-ivory px-4 py-3 text-sm font-semibold disabled:opacity-50"
            >

              <Bookmark
                size={18}
                fill={
                  project.isSaved
                    ? "#E8590C"
                    : "none"
                }
              />

              {project.isSaved
                ? "Remove bookmark"
                : "Save project"}

            </button>

            {project.isOwner && (
              <>

                <button
                  type="button"
                  disabled={busy}
                  onClick={onEdit}
                  className="flex items-center gap-2 border border-ink bg-ivory px-4 py-3 text-sm font-semibold hover:bg-desk-ink-fill hover:text-white disabled:opacity-50"
                >
                  <Pencil size={17} />
                  Edit project
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirmDelete(true);
                    setConfirmation("");
                    setError("");
                  }}
                  className="flex items-center gap-2 border border-terracotta/40 px-4 py-3 text-sm font-semibold text-terracotta hover:bg-desk-alert disabled:opacity-50"
                >
                  <Trash2 size={17} />
                  Delete project
                </button>

              </>
            )}

          </div>

          {/* DELETE CONFIRMATION */}

          {project.isOwner && confirmDelete && (
            <section className="mt-6 border border-terracotta/40 bg-desk-alert p-5">

              <h3 className="font-editorial text-xl font-bold text-terracotta">
                Delete this project?
              </h3>

              <p className="mt-3 text-sm leading-7 text-terracotta">
                This project will be removed from the
                public directory. There is currently no
                restore option in the interface.
              </p>

              <p className="mt-4 text-sm text-terracotta">
                Type the exact project title to confirm:
              </p>

              <p className="mt-2 break-words text-sm font-bold text-terracotta">
                {project.title}
              </p>

              <input
                aria-label="Confirm project title"
                value={confirmation}
                disabled={busy}
                onChange={(event) =>
                  setConfirmation(event.target.value)
                }
                className="mt-3 w-full border border-terracotta/40 bg-ivory px-4 py-3 text-sm text-ink"
                placeholder="Enter project title"
              />

              {error && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-terracotta"
                >
                  {error}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirmDelete(false);
                    setConfirmation("");
                    setError("");
                  }}
                  className="border border-pencil bg-ivory px-4 py-3 text-sm font-semibold text-ink"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    busy ||
                    confirmation !== project.title
                  }
                  onClick={() => void handleDelete()}
                  className="flex items-center gap-2 bg-red-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
                >

                  {busy ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={17} />
                  )}

                  {busy
                    ? "Deleting..."
                    : "Confirm deletion"}

                </button>

              </div>

            </section>
          )}

          {/* COLLABORATION */}

          <ProjectCollaboration
            key="overview"
            project={project}
            section="overview"
            onRefresh={onRefresh}
            disabled={busy}
          />

        </>
      )}

      {/* TEAM WORKSPACE */}

      {activeTab === "team" &&
        project.isMember && (
          <ProjectCollaboration
            key="team"
            project={project}
            section="team"
            onRefresh={onRefresh}
            disabled={busy}
          />
        )}

      {/* OWNER REQUESTS */}

      {activeTab === "requests" &&
        project.isOwner && (
          <ProjectCollaboration
            key="requests"
            project={project}
            section="requests"
            onRefresh={onRefresh}
            disabled={busy}
          />
        )}

      {/* PRIVATE GROUP CHAT */}

      {activeTab === "discussion" &&
        project.isMember && (
          <section
            className="mt-6"
            aria-label="Private project discussion"
          >

            <ProjectChat
              key={project.id}
              projectId={project.id}
              projectTitle={project.title}
              memberCount={project.memberCount}
            />

          </section>
        )}

    </div>
  );
}