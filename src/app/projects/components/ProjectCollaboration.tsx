"use client";

import { useRef, useState } from "react";

import {
  Users,
  UserPlus,
  UserMinus,
  Check,
  X,
  Clock,
  LogOut,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { auth } from "../../../firebase";
import { signInWithGoogle } from "../../../lib/studentAuth";

import {
  requestCollaboration,
  cancelRequest,
  approveRequest,
  rejectRequest,
  removeMember,
  leaveProject,
} from "../../../lib/projects/client";

import type {
  ProjectDetails,
} from "../../../lib/projects/types";

interface Props {
  project: ProjectDetails;
  onRefresh: () => Promise<void>;
  section: "overview" | "team" | "requests";
  disabled?: boolean;
}

const MAX_TEAM_SIZE = 10;

const buttonClass =
  "inline-flex items-center justify-center gap-2 border border-pencil bg-ivory px-4 py-3 text-sm font-semibold text-ink hover:border-ink disabled:opacity-50";

export default function ProjectCollaboration({
  project,
  onRefresh,
  section,
  disabled = false,
}: Props) {
  const [message, setMessage] = useState("");
  const [showApplication, setShowApplication] =
    useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const lock = useRef(false);

  const blocked = busy || disabled;

  const teamFull =
    project.memberCount >= MAX_TEAM_SIZE;

  const pendingRequests = project.requests.filter(
    (item) => item.status === "pending"
  );

  const previousRequests = project.requests.filter(
    (item) => item.status !== "pending"
  );

  async function execute(
    action: () => Promise<unknown>,
    successMessage: string
  ) {
    if (lock.current || disabled) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await auth.authStateReady();

      if (!auth.currentUser) {
        throw new Error("Please sign in first.");
      }

      await action();

      setSuccess(successMessage);
      setShowApplication(false);
      setMessage("");

      try {
        await onRefresh();
      } catch {
        setError(
          "Action completed, but the project could not refresh. Please reopen the project."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete this action."
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function refresh() {
    if (lock.current || disabled) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await onRefresh();
      setSuccess("Project status refreshed.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh the project."
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function openApplication() {
    if (lock.current || disabled) return;

    setError("");

    try {
      await auth.authStateReady();

      if (!auth.currentUser) {
        await signInWithGoogle();
        return;
      }

      setShowApplication(true);
    } catch {
      setError(
        "Unable to sign in. Please try again."
      );
    }
  }

  async function handleRequest() {
    const text = message.trim();

    if (teamFull) {
      setError("This project team is full.");
      return;
    }

    if (text.length < 10 || text.length > 1000) {
      setError(
        "Your application must contain between 10 and 1000 characters."
      );
      return;
    }

    await execute(
      () => requestCollaboration(project.id, text),
      "Your collaboration request has been sent."
    );
  }

  if (section === "requests" && !project.isOwner) {
    return null;
  }

  if (section === "team" && !project.isMember) {
    return null;
  }

  return (
    <section className="mt-6">

      <div className="flex items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <Users size={22} className="text-terracotta" />

          <h3 className="font-editorial text-2xl font-bold text-ink">
            {section === "team"
              ? "Project team"
              : section === "requests"
                ? "Collaboration requests"
                : "Collaboration"}
          </h3>

        </div>

        <button
          type="button"
          disabled={blocked}
          aria-label="Refresh collaboration status"
          onClick={() => void refresh()}
          className="border border-pencil bg-ivory p-2 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={busy ? "animate-spin" : ""}
          />
        </button>

      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 border border-terracotta/40 bg-desk-alert p-4 text-sm text-terracotta"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-4 border border-sage/40 bg-desk-green p-4 text-sm text-sage"
        >
          {success}
        </div>
      )}

      {/* TEAM CAPACITY */}

      <div className="mt-5 border border-pencil bg-ivory p-5">

        <div className="flex items-center justify-between gap-3">

          <p className="text-sm font-semibold text-ink">
            Team capacity
          </p>

          <p className="font-technical text-xs text-graphite">
            {project.memberCount}/{MAX_TEAM_SIZE}
          </p>

        </div>

        <div className="mt-4 grid grid-cols-10 gap-1">

          {Array.from(
            { length: MAX_TEAM_SIZE },
            (_, index) => (
              <div
                key={index}
                className={`h-3 ${
                  index < project.memberCount
                    ? index === 0
                      ? "bg-terracotta"
                      : "bg-desk-ink-fill"
                    : "bg-desk-decoration"
                }`}
              />
            )
          )}

        </div>

        <p className="mt-3 text-xs leading-6 text-graphite">
          One owner and a maximum of nine collaborators.
        </p>

        {teamFull && (
          <p className="mt-2 text-xs font-semibold text-terracotta">
            This project team is full.
          </p>
        )}

      </div>

      {/* OWNER REQUESTS */}

      {section === "requests" && project.isOwner && (
        <div className="mt-6 space-y-6">

          <div className="border border-pencil bg-ivory p-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <h4 className="font-editorial text-xl font-bold text-ink">
                Incoming requests
              </h4>

              <span className="bg-desk-note px-3 py-1 text-xs font-semibold text-ink">
                {pendingRequests.length} pending
              </span>

            </div>

            {teamFull && (
              <p className="mt-4 border border-pencil bg-desk-note p-3 text-sm text-ink">
                Your team is full. Remove a collaborator
                before accepting another application.
              </p>
            )}

            {project.collaboration === "Closed" && (
              <p className="mt-4 text-sm text-graphite">
                Reopen collaboration in the project
                settings before accepting requests.
              </p>
            )}

            {pendingRequests.length === 0 ? (
              <p className="mt-4 text-sm leading-7 text-graphite">
                No pending collaboration requests.
                Applications from interested students
                will appear here.
              </p>
            ) : (
              <div className="mt-5 space-y-4">

                {pendingRequests.map((item) => (
                  <article
                    key={item.id}
                    className="border border-pencil bg-paper p-4"
                  >

                    <p className="break-words font-semibold text-ink">
                      {item.applicantName}
                    </p>

                    <p className="mt-2 text-xs text-graphite">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-graphite">
                      {item.message}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">

                      <button
                        type="button"
                        disabled={
                          blocked ||
                          teamFull ||
                          project.collaboration !== "Open"
                        }
                        onClick={() =>
                          void execute(
                            () =>
                              approveRequest(
                                project.id,
                                item.id
                              ),
                            "Application accepted. The student has joined your team."
                          )
                        }
                        className="inline-flex items-center gap-2 border border-green-700 bg-desk-green px-4 py-2 text-sm font-semibold text-sage disabled:opacity-50"
                      >
                        <Check size={17} />
                        Accept
                      </button>

                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() =>
                          void execute(
                            () =>
                              rejectRequest(
                                project.id,
                                item.id
                              ),
                            "Application rejected."
                          )
                        }
                        className="inline-flex items-center gap-2 border border-terracotta/40 bg-ivory px-4 py-2 text-sm font-semibold text-terracotta disabled:opacity-50"
                      >
                        <X size={17} />
                        Reject
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </div>

          {previousRequests.length > 0 && (
            <details className="border border-pencil bg-ivory p-5">

              <summary className="cursor-pointer font-semibold text-ink">
                Application history
              </summary>

              <div className="mt-4 divide-y divide-gray-200">

                {previousRequests.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >

                    <span className="break-words text-sm text-ink">
                      {item.applicantName}
                    </span>

                    <span className="text-xs capitalize text-graphite">
                      {item.status}
                    </span>

                  </div>
                ))}

              </div>

            </details>
          )}

        </div>
      )}

      {/* TEAM MEMBERS */}

      {section === "team" && project.isMember && (
        <div className="mt-6 border border-pencil bg-ivory p-5">

          <h4 className="font-editorial text-xl font-bold text-ink">
            {project.isOwner
              ? "Manage your team"
              : "Your teammates"}
          </h4>

          <div className="mt-4 divide-y divide-gray-200">

            {project.members.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pencil bg-paper font-bold text-ink">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">

                    <p className="break-words text-sm font-semibold text-ink">
                      {member.name}
                    </p>

                    <p className="mt-1 text-xs capitalize text-graphite">
                      {member.role === "owner"
                        ? "Project owner"
                        : "Collaborator"}
                    </p>

                  </div>

                </div>

                {project.isOwner &&
                  member.role !== "owner" && (
                    <button
                      type="button"
                      disabled={blocked}
                      onClick={() => {
                        if (
                          !window.confirm(
                            `Remove ${member.name} from this project?`
                          )
                        ) return;

                        void execute(
                          () =>
                            removeMember(
                              project.id,
                              member.id
                            ),
                          "Team member removed."
                        );
                      }}
                      className="inline-flex items-center gap-2 border border-terracotta/40 px-3 py-2 text-xs font-semibold text-terracotta disabled:opacity-50"
                    >
                      <UserMinus size={15} />
                      Remove
                    </button>
                  )}

              </div>
            ))}

          </div>

          {!project.isOwner && (
            <div className="mt-5 border-t border-pencil pt-5">

              <button
                type="button"
                disabled={blocked}
                onClick={() => {
                  if (
                    !window.confirm(
                      "Are you sure you want to leave this project?"
                    )
                  ) return;

                  void execute(
                    () => leaveProject(project.id),
                    "You have left the project."
                  );
                }}
                className="inline-flex items-center gap-2 border border-terracotta/40 bg-ivory px-4 py-2 text-sm font-semibold text-terracotta disabled:opacity-50"
              >
                <LogOut size={17} />
                Leave project
              </button>

            </div>
          )}

        </div>
      )}

      {/* OWNER OVERVIEW */}

      {section === "overview" && project.isOwner && (
        <div className="mt-5 border border-pencil bg-ivory p-5">

          <h4 className="font-editorial text-xl font-bold text-ink">
            Your project workspace
          </h4>

          <p className="mt-3 text-sm leading-7 text-graphite">
            Manage collaborators from the Team tab and
            review applications from the Requests tab.
          </p>

          <p className="mt-3 text-sm font-semibold text-terracotta">
            {pendingRequests.length} pending applications
          </p>

        </div>
      )}

      {/* APPROVED MEMBER OVERVIEW */}

      {section === "overview" &&
        !project.isOwner &&
        project.isMember && (
          <div className="mt-5 border border-sage/40 bg-desk-green p-5">

            <div className="flex items-center gap-2 text-sage">
              <Check size={20} />

              <p className="font-semibold">
                You are part of this project.
              </p>
            </div>

            <p className="mt-3 text-sm leading-7 text-sage">
              Your collaboration request has been accepted.
              You can access the private team workspace.
            </p>

          </div>
        )}

      {/* PENDING APPLICATION */}

      {section === "overview" &&
        !project.isOwner &&
        !project.isMember &&
        project.requestStatus === "pending" && (
          <div className="mt-6 border border-pencil bg-desk-note p-5">

            <div className="flex items-center gap-2 text-ink">

              <Clock size={20} />

              <p className="font-semibold">
                Application pending
              </p>

            </div>

            <p className="mt-3 text-sm leading-7 text-ink">
              The project owner will review your
              collaboration request.
            </p>

            <button
              type="button"
              disabled={blocked}
              onClick={() => {
                if (
                  !window.confirm(
                    "Withdraw your collaboration request?"
                  )
                ) return;

                void execute(
                  () => cancelRequest(project.id),
                  "Your application has been withdrawn."
                );
              }}
              className={`${buttonClass} mt-4`}
            >
              <X size={17} />
              Cancel request
            </button>

          </div>
        )}

      {/* NEW APPLICATION */}

      {section === "overview" &&
        !project.isOwner &&
        !project.isMember &&
        project.requestStatus !== "pending" && (
          <div className="mt-6 border border-pencil bg-ivory p-5">

            {project.requestStatus === "rejected" && (
              <p className="mb-4 border border-terracotta/30 bg-desk-alert p-3 text-sm text-terracotta">
                Your previous application was declined.
              </p>
            )}

            {teamFull ? (
              <p className="text-sm leading-7 text-graphite">
                All collaboration slots are currently
                occupied. Check back later.
              </p>
            ) : project.collaboration !== "Open" ? (
              <p className="text-sm leading-7 text-graphite">
                This project is not currently accepting
                new collaborators.
              </p>
            ) : (
              <>

                <h4 className="font-editorial text-2xl font-bold text-ink">
                  Build together.
                </h4>

                <p className="mt-3 text-sm leading-7 text-graphite">
                  Interested in this project? Tell the
                  owner about your skills, experience
                  and how you would like to contribute.
                </p>

                {!showApplication ? (
                  <button
                    type="button"
                    disabled={blocked}
                    onClick={() => void openApplication()}
                    className="elevit-primary mt-5 inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    <UserPlus size={18} />
                    Request collaboration
                  </button>
                ) : (
                  <form
                    className="mt-5"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void handleRequest();
                    }}
                  >

                    <label
                      htmlFor="collaboration-message"
                      className="mb-2 block text-sm font-semibold text-ink"
                    >
                      Your application
                    </label>

                    <textarea
                      id="collaboration-message"
                      required
                      minLength={10}
                      maxLength={1000}
                      rows={5}
                      disabled={blocked}
                      value={message}
                      onChange={(event) =>
                        setMessage(event.target.value)
                      }
                      placeholder="Introduce yourself and explain how you can contribute..."
                      className="w-full border border-pencil bg-paper p-4 text-sm text-ink outline-none focus:border-terracotta"
                    />

                    <p className="mt-2 text-right text-xs text-graphite">
                      {message.length}/1000
                    </p>

                    <p className="mt-3 text-xs leading-6 text-graphite">
                      Your application will be visible to
                      the project owner. Avoid sharing
                      sensitive personal information.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">

                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() => {
                          setShowApplication(false);
                          setMessage("");
                        }}
                        className={buttonClass}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={
                          blocked ||
                          message.trim().length < 10
                        }
                        className="elevit-primary inline-flex items-center gap-2 disabled:opacity-50"
                      >

                        {busy ? (
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <UserPlus size={17} />
                        )}

                        {busy
                          ? "Sending..."
                          : "Send application"}

                      </button>

                    </div>

                  </form>
                )}

              </>
            )}

          </div>
        )}

    </section>
  );
}