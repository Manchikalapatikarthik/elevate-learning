"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Search,
  Plus,
  Bookmark,
  FolderOpen,
  Loader2,
  X,
} from "lucide-react";

import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../../../firebase";

import {
  signInWithGoogle,
} from "../../../lib/studentAuth";

import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
} from "../../../lib/projects/categories";

import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  saveProject,
  unsaveProject,
} from "../../../lib/projects/client";

import type {
  ProjectSummary,
  ProjectDetails as ProjectDetailsType,
  ProjectInput,
} from "../../../lib/projects/types";

import ProjectCard from "./ProjectCard";
import ProjectForm from "./ProjectForm";
import ProjectOverlay from "./ProjectOverlay";
import ProjectDetails from "./ProjectDetails";

type Tab = "explore" | "mine" | "saved";

type OverlayMode =
  | "create"
  | "edit"
  | "details"
  | null;

function errorMessage(
  error: unknown,
  fallback: string
) {
  return error instanceof Error
    ? error.message
    : fallback;
}

function toSummary(
  project: ProjectDetailsType
): ProjectSummary {
  const {
    members,
    requests,
    messages,
    ...summary
  } = project;

  return summary;
}

export default function ProjectHub() {
  const [projects, setProjects] =
    useState<ProjectSummary[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formBusy, setFormBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [tab, setTab] =
    useState<Tab>("explore");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [openOnly, setOpenOnly] = useState(false);

  const [overlay, setOverlay] =
    useState<OverlayMode>(null);

  const [selected, setSelected] =
    useState<ProjectDetailsType | null>(null);

  const [cursor, setCursor] =
    useState<string | null>(null);

  const loadVersion = useRef(0);
  const authVersion = useRef(0);
  const operationLock = useRef(false);
  const detailsVersion = useRef(0);

  const loadProjects = useCallback(async () => {
    const version = ++loadVersion.current;

    setLoading(true);
    setError("");

    try {
      const result = await getProjects();

      if (version !== loadVersion.current) return;

      setProjects(result.projects);
      setCursor(result.nextCursor);
    } catch (err) {
      if (version !== loadVersion.current) return;

      setError(
        errorMessage(
          err,
          "Unable to load projects."
        )
      );
    } finally {
      if (version === loadVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        authVersion.current++;
        detailsVersion.current++;

        setProjects([]);
        setCursor(null);
        setSelected(null);
        setOverlay(null);
        setSuccess("");
        setError("");

        if (!user) {
          setTab("explore");
        }

        void loadProjects();
      }
    );

    return () => {
      loadVersion.current++;
      authVersion.current++;
      detailsVersion.current++;
      unsubscribe();
    };
  }, [loadProjects]);

  async function requireSignIn() {
    await auth.authStateReady();

    if (auth.currentUser) return true;

    try {
      await signInWithGoogle();

      return Boolean(auth.currentUser);
    } catch {
      setError(
        "Unable to sign in. Please try again."
      );

      return false;
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("All");
    setStatus("All");
    setOpenOnly(false);
  }

  function closeOverlay() {
    if (busy || formBusy) return;

    detailsVersion.current++;

    setOverlay(null);
    setSelected(null);
    setError("");
  }

  async function handleTab(next: Tab) {
    if (busy || formBusy) return;

    if (
      next !== "explore" &&
      !(await requireSignIn())
    ) {
      return;
    }

    detailsVersion.current++;

    setTab(next);
    setOverlay(null);
    setSelected(null);
    setSuccess("");
    setError("");

    clearFilters();
  }

  async function handlePublish() {
    if (busy || formBusy) return;

    if (!(await requireSignIn())) return;

    detailsVersion.current++;

    setError("");
    setSuccess("");
    setSelected(null);
    setOverlay("create");
  }

  async function handleCreate(input: ProjectInput) {
    const version = authVersion.current;

    setFormBusy(true);

    try {
      await createProject(input);

      if (version !== authVersion.current) return;

      detailsVersion.current++;

      setOverlay(null);
      setSelected(null);
      setTab("mine");

      clearFilters();

      setSuccess(
        "Your project has been published successfully!"
      );

      await loadProjects();
    } finally {
      setFormBusy(false);
    }
  }

  async function handleOpen(project: ProjectSummary) {
    if (operationLock.current || formBusy) return;

    operationLock.current = true;

    const version = authVersion.current;
    const detailVersion = ++detailsVersion.current;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const result = await getProject(project.id);

      if (
        version !== authVersion.current ||
        detailVersion !== detailsVersion.current
      ) {
        return;
      }

      setSelected(result.project);
      setOverlay("details");

      setProjects((previous) =>
        previous.map((item) =>
          item.id === project.id
            ? toSummary(result.project)
            : item
        )
      );
    } catch (err) {
      if (version !== authVersion.current) return;

      setError(
        errorMessage(
          err,
          "Unable to open project."
        )
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  /* REFRESH PROJECT AFTER COLLABORATION ACTIONS */

  async function refreshSelectedProject() {
    if (!selected) return;

    const projectId = selected.id;
    const version = authVersion.current;
    const detailVersion = ++detailsVersion.current;

    const result = await getProject(projectId);

    if (
      version !== authVersion.current ||
      detailVersion !== detailsVersion.current
    ) {
      return;
    }

    setSelected((previous) =>
      previous?.id === projectId
        ? result.project
        : previous
    );

    setProjects((previous) =>
      previous.map((item) =>
        item.id === projectId
          ? toSummary(result.project)
          : item
      )
    );
  }

  /* BOOKMARK PROJECT */

  async function handleSave(project: ProjectSummary) {
    if (operationLock.current || formBusy) return;

    operationLock.current = true;

    setBusy(true);
    setError("");

    try {
      if (!(await requireSignIn())) return;

      const version = authVersion.current;

      const result = await getProject(project.id);

      if (version !== authVersion.current) return;

      const currentlySaved = result.project.isSaved;

      if (currentlySaved) {
        await unsaveProject(project.id);
      } else {
        await saveProject(project.id);
      }

      if (version !== authVersion.current) return;

      setProjects((previous) =>
        previous.map((item) =>
          item.id === project.id
            ? {
                ...item,
                isSaved: !currentlySaved,
              }
            : item
        )
      );

      setSelected((previous) =>
        previous?.id === project.id
          ? {
              ...previous,
              isSaved: !currentlySaved,
            }
          : previous
      );
    } catch (err) {
      setError(
        errorMessage(
          err,
          "Unable to save project."
        )
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  function handleEdit() {
    if (!selected?.isOwner || busy) return;

    detailsVersion.current++;

    setError("");
    setOverlay("edit");
  }

  async function handleUpdate(input: ProjectInput) {
    if (!selected?.isOwner) {
      throw new Error(
        "Only the project owner can edit this project."
      );
    }

    const projectId = selected.id;
    const version = authVersion.current;

    setFormBusy(true);

    try {
      await updateProject(projectId, input);

      if (version !== authVersion.current) return;

      detailsVersion.current++;

      setOverlay(null);
      setSelected(null);

      setSuccess(
        "Project updated successfully."
      );

      await loadProjects();
    } finally {
      setFormBusy(false);
    }
  }

  async function handleDelete(confirmation: string) {
    if (!selected?.isOwner) {
      throw new Error(
        "Only the project owner can delete this project."
      );
    }

    if (operationLock.current) return;

    operationLock.current = true;

    const projectId = selected.id;
    const version = authVersion.current;

    setBusy(true);
    setError("");

    try {
      await deleteProject(
        projectId,
        confirmation
      );

      if (version !== authVersion.current) return;

      detailsVersion.current++;

      setProjects((previous) =>
        previous.filter(
          (item) => item.id !== projectId
        )
      );

      setOverlay(null);
      setSelected(null);

      setSuccess(
        "Project deleted successfully."
      );

      await loadProjects();
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  /* LOAD MORE PROJECTS */

  async function loadMore() {
    if (
      !cursor ||
      operationLock.current ||
      loading
    ) {
      return;
    }

    operationLock.current = true;

    const version = authVersion.current;
    const directoryVersion = loadVersion.current;

    setBusy(true);
    setError("");

    try {
      const result = await getProjects(cursor);

      if (
        version !== authVersion.current ||
        directoryVersion !== loadVersion.current
      ) {
        return;
      }

      setProjects((previous) => {
        const combined = [
          ...previous,
          ...result.projects,
        ];

        return Array.from(
          new Map(
            combined.map((item) => [item.id, item])
          ).values()
        );
      });

      setCursor(result.nextCursor);
    } catch (err) {
      if (version !== authVersion.current) return;

      setError(
        errorMessage(
          err,
          "Unable to load more projects."
        )
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  /* SEARCH AND FILTER PROJECTS */

  const filteredProjects = projects.filter(
    (project) => {
      if (
        tab === "mine" &&
        !project.isOwner &&
        !project.isMember
      ) {
        return false;
      }

      if (
        tab === "saved" &&
        !project.isSaved
      ) {
        return false;
      }

      if (
        category !== "All" &&
        project.category !== category
      ) {
        return false;
      }

      if (
        status !== "All" &&
        project.status !== status
      ) {
        return false;
      }

      if (
        openOnly &&
        (
          project.collaboration !== "Open" ||
          project.memberCount >= 10
        )
      ) {
        return false;
      }

      const searchable = [
        project.title,
        project.description,
        project.category,
        project.ownerName,
        project.college,
        ...project.technologies,
        ...project.skillsNeeded,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(
        search.trim().toLowerCase()
      );
    }
  );

  return (
    <section
      id="project-hub"
      className="border-b border-pencil py-14 sm:py-20"
    >

      {/* SECTION HEADING */}

      <div className="flex flex-wrap items-end justify-between gap-6">

        <div>

          <p className="elevit-label">
            The student workshop / 01
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold text-ink sm:text-5xl">
            The Project Hub.
          </h2>

          <p className="mt-4 max-w-xl text-base leading-8 text-graphite">
            Discover ideas, find people with similar
            interests and build something that matters.
            Engineering is better when we build together.
          </p>

        </div>

        <button
          type="button"
          disabled={busy || formBusy}
          onClick={() => void handlePublish()}
          className="elevit-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Plus size={19} />
          Publish a project
        </button>

      </div>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 border border-sage/40 bg-desk-green p-4 text-sm text-sage"
        >

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* DIRECTORY NAVIGATION */}

      <div className="mt-10 flex flex-wrap gap-2 border-b border-pencil">

        {([
          {
            id: "explore",
            label: "Explore projects",
            Icon: Search,
          },
          {
            id: "mine",
            label: "My projects",
            Icon: FolderOpen,
          },
          {
            id: "saved",
            label: "Saved projects",
            Icon: Bookmark,
          },
        ] as const).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            disabled={busy || formBusy}
            onClick={() => void handleTab(id)}
            aria-pressed={tab === id}
            className={`flex items-center gap-2 border-b-2 px-3 py-4 text-sm font-semibold transition-colors sm:px-5 ${
              tab === id
                ? "border-terracotta text-terracotta"
                : "border-transparent text-graphite hover:text-ink"
            }`}
          >

            <Icon size={17} />

            {label}

          </button>
        ))}

      </div>

      {tab === "mine" && (
        <p className="mt-5 text-sm leading-7 text-graphite">
          Projects you own and projects you have
          joined as a collaborator.
        </p>
      )}

      {/* SEARCH AND FILTERS */}

      <div className="mt-7 border border-pencil bg-ivory p-4 sm:p-6">

        <div className="flex items-center gap-3 border border-pencil px-4 py-3">

          <Search
            size={20}
            className="shrink-0 text-graphite"
          />

          <input
            type="search"
            aria-label="Search projects"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search projects, technologies or skills..."
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}

        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

          <select
            aria-label="Project category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            className="w-full border border-pencil bg-paper p-3 text-sm text-ink"
          >

            <option value="All">
              All categories
            </option>

            {PROJECT_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

          <select
            aria-label="Project status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="w-full border border-pencil bg-paper p-3 text-sm text-ink"
          >

            <option value="All">
              All project stages
            </option>

            {PROJECT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

          <label className="flex items-center gap-3 border border-pencil bg-paper p-3 text-sm text-ink">

            <input
              type="checkbox"
              checked={openOnly}
              onChange={(event) =>
                setOpenOnly(event.target.checked)
              }
              className="h-4 w-4 accent-[#E8590C]"
            />

            Open for collaboration

          </label>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <p className="font-technical text-xs text-graphite">
            {filteredProjects.length} matching loaded projects
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-terracotta hover:underline"
          >
            Clear filters
          </button>

        </div>

      </div>

      {/* ERROR MESSAGE */}

      {error && !overlay && (
        <div
          role="alert"
          className="mt-5 border border-terracotta/40 bg-desk-alert p-4 text-sm text-terracotta"
        >

          {error}

          <button
            type="button"
            onClick={() => void loadProjects()}
            className="ml-3 font-semibold underline"
          >
            Reload projects
          </button>

        </div>
      )}

      {/* PROJECT DIRECTORY */}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-20 text-graphite">

          <Loader2
            size={23}
            className="animate-spin"
          />

          Loading projects...

        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={handleOpen}
              onSave={handleSave}
            />
          ))}

        </div>
      ) : (
        <div className="mt-8 border border-dashed border-pencil bg-ivory px-6 py-16 text-center">

          <FolderOpen
            size={42}
            className="mx-auto text-terracotta"
          />

          <h3 className="mt-5 font-editorial text-3xl font-bold text-ink">

            {tab === "saved"
              ? "Your collection starts here."
              : tab === "mine"
                ? "Your next great idea."
                : projects.length === 0
                  ? "Every great project starts somewhere."
                  : "No matching projects."}

          </h3>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-graphite">

            {tab === "saved"
              ? "Save interesting projects to revisit them later."
              : tab === "mine"
                ? "Publish a project or join an existing team to start building together."
                : projects.length === 0
                  ? "This workshop is waiting for its first student project."
                  : "Try changing your filters or loading more projects."}

          </p>

          {tab !== "saved" && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">

              <button
                type="button"
                disabled={busy}
                onClick={() => void handlePublish()}
                className="elevit-primary inline-flex items-center gap-2"
              >
                <Plus size={18} />
                Publish a project
              </button>

              {tab === "mine" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleTab("explore")}
                  className="inline-flex items-center gap-2 border border-pencil bg-ivory px-4 py-3 text-sm font-semibold text-ink"
                >
                  <Search size={17} />
                  Explore projects
                </button>
              )}

            </div>
          )}

        </div>
      )}

      {/* PAGINATION */}

      {cursor && (
        <div className="mt-8 text-center">

          <button
            type="button"
            disabled={busy || loading}
            onClick={() => void loadMore()}
            className="border border-ink px-6 py-3 text-sm font-semibold text-ink disabled:opacity-50"
          >
            {busy
              ? "Loading..."
              : "Load more projects"}
          </button>

        </div>
      )}

      {/* CREATE PROJECT OVERLAY */}

      {overlay === "create" && (
        <ProjectOverlay
          key="create"
          title="Publish a project"
          busy={formBusy}
          onClose={closeOverlay}
        >

          <ProjectForm
            onSubmit={handleCreate}
            onClose={closeOverlay}
          />

        </ProjectOverlay>
      )}

      {/* EDIT PROJECT OVERLAY */}

      {overlay === "edit" &&
        selected?.isOwner && (
          <ProjectOverlay
            key={`edit-${selected.id}`}
            title="Edit project"
            busy={formBusy}
            onClose={closeOverlay}
          >

            <ProjectForm
              key={selected.id}
              initial={selected}
              onSubmit={handleUpdate}
              onClose={closeOverlay}
            />

          </ProjectOverlay>
        )}

      {/* PROJECT DETAILS OVERLAY */}

      {overlay === "details" && selected && (
        <ProjectOverlay
          key={`details-${selected.id}`}
          title="Project workspace"
          busy={busy}
          onClose={closeOverlay}
        >

          {error && (
            <div
              role="alert"
              className="mb-5 border border-terracotta/40 bg-desk-alert p-4 text-sm text-terracotta"
            >
              {error}
            </div>
          )}

          <ProjectDetails
            key={selected.id}
            project={selected}
            busy={busy}
            onSave={() => handleSave(selected)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRefresh={refreshSelectedProject}
          />

        </ProjectOverlay>
      )}

    </section>
  );
}