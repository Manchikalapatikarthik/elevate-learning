"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
} from "react";

import {
  MessageSquare,
  Send,
  Lock,
  Loader2,
  RefreshCw,
  ChevronUp,
  ShieldCheck,
  AlertCircle,
  ArrowDown,
} from "lucide-react";

import {
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "../../../firebase";

import {
  getLatestProjectMessages,
  getOlderProjectMessages,
  getNewProjectMessages,
  sendProjectMessage,
  ProjectApiError,
} from "../../../lib/projects/client";

import type {
  ProjectMessage,
  ProjectMessageCursor,
} from "../../../lib/projects/types";

/* CONFIGURATION */

const REFRESH_INTERVAL = 15000;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_REFRESH_PAGES = 5;

/* COMPONENT PROPS */

interface ProjectChatProps {
  projectId: string;
  projectTitle: string;
  memberCount: number;
}

/* HELPERS */

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString(
    "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }
  );
}

function formatDate(timestamp: number) {
  const date = new Date(timestamp);

  const today = new Date();

  const yesterday = new Date();

  yesterday.setDate(
    yesterday.getDate() - 1
  );

  if (
    date.toDateString() ===
    today.toDateString()
  ) {
    return "Today";
  }

  if (
    date.toDateString() ===
    yesterday.toDateString()
  ) {
    return "Yesterday";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function getInitial(name: string) {
  return (
    name.trim().charAt(0).toUpperCase() ||
    "S"
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function mergeMessages(
  existing: ProjectMessage[],
  incoming: ProjectMessage[]
) {
  const unique = new Map<
    string,
    ProjectMessage
  >();

  for (const message of existing) {
    unique.set(message.id, message);
  }

  for (const message of incoming) {
    unique.set(message.id, message);
  }

  return Array.from(unique.values()).sort(
    (a, b) => {
      if (a.createdAt !== b.createdAt) {
        return a.createdAt - b.createdAt;
      }

      if (a.id === b.id) return 0;

      return a.id < b.id ? -1 : 1;
    }
  );
}

function isAccessError(error: unknown) {
  return (
    error instanceof ProjectApiError &&
    (
      error.status === 401 ||
      error.status === 403 ||
      error.status === 404
    )
  );
}

/* MAIN CHAT COMPONENT */

export default function ProjectChat({
  projectId,
  projectTitle,
  memberCount,
}: ProjectChatProps) {
  const [messages, setMessages] =
    useState<ProjectMessage[]>([]);

  const [currentMemberId, setCurrentMemberId] =
    useState("");

  const [draft, setDraft] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [loadingOlder, setLoadingOlder] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [hasOlder, setHasOlder] =
    useState(false);

  const [accessDenied, setAccessDenied] =
    useState(false);

  const [error, setError] =
    useState("");

  const [showJumpButton, setShowJumpButton] =
    useState(false);

  const [lastSynced, setLastSynced] =
    useState<number | null>(null);

  /* REFS */

  const containerRef =
    useRef<HTMLDivElement>(null);

  const bottomRef =
    useRef<HTMLDivElement>(null);

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const newestCursor =
    useRef<ProjectMessageCursor | null>(
      null
    );

  const oldestCursor =
    useRef<ProjectMessageCursor | null>(
      null
    );

  const generationRef = useRef(0);

  const accessDeniedRef = useRef(false);

  const initializedRef = useRef(false);

  const fetchLock = useRef(false);

  const sendLock = useRef(false);

  const shouldScroll = useRef(true);

  const restoreScroll =
    useRef<{
      height: number;
      top: number;
    } | null>(null);

  /* SESSION VALIDATION */

  const isCurrent = useCallback(
    (generation: number) =>
      generationRef.current === generation &&
      !accessDeniedRef.current,
    []
  );

  /* SCROLL MANAGEMENT */

  const scrollToBottom = useCallback(
    (
      behavior: ScrollBehavior = "auto"
    ) => {
      bottomRef.current?.scrollIntoView({
        behavior,
        block: "end",
      });

      setShowJumpButton(false);

      shouldScroll.current = true;
    },
    []
  );

  const isNearBottom = useCallback(() => {
    const element = containerRef.current;

    if (!element) return true;

    return (
      element.scrollHeight -
        element.scrollTop -
        element.clientHeight <
      100
    );
  }, []);

  function handleScroll() {
    const nearBottom = isNearBottom();

    shouldScroll.current = nearBottom;

    setShowJumpButton(!nearBottom);
  }

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    if (restoreScroll.current) {
      const previous =
        restoreScroll.current;

      element.scrollTop =
        previous.top +
        element.scrollHeight -
        previous.height;

      restoreScroll.current = null;

      return;
    }

    if (shouldScroll.current) {
      scrollToBottom();
    }
  }, [
    messages,
    loading,
    scrollToBottom,
  ]);

  /* CLEAR PRIVATE DATA ON ACCESS LOSS */

  const revokeAccess = useCallback(
    (message: string) => {
      generationRef.current += 1;

      accessDeniedRef.current = true;

      initializedRef.current = false;

      newestCursor.current = null;

      oldestCursor.current = null;

      restoreScroll.current = null;

      fetchLock.current = false;

      sendLock.current = false;

      setMessages([]);

      setCurrentMemberId("");

      setDraft("");

      setAccessDenied(true);

      setError(message);

      setLoading(false);

      setRefreshing(false);

      setLoadingOlder(false);

      setSending(false);

      setHasOlder(false);

      setLastSynced(null);
    },
    []
  );

  /* LOAD LATEST MESSAGES */

  const loadLatest = useCallback(
    async () => {
      if (
        fetchLock.current ||
        accessDeniedRef.current
      ) {
        return;
      }

      const generation =
        generationRef.current;

      fetchLock.current = true;

      setLoading(true);

      setError("");

      try {
        const result =
          await getLatestProjectMessages(
            projectId
          );

        if (!isCurrent(generation)) {
          return;
        }

        shouldScroll.current = true;

        newestCursor.current =
          result.newestCursor;

        oldestCursor.current =
          result.oldestCursor;

        setMessages(result.messages);

        setCurrentMemberId(
          result.currentMemberId
        );

        setHasOlder(result.hasMore);

        initializedRef.current = true;

        setLastSynced(Date.now());
      } catch (error) {
        if (!isCurrent(generation)) {
          return;
        }

        if (isAccessError(error)) {
          revokeAccess(
            errorMessage(error)
          );

          return;
        }

        setError(errorMessage(error));
      } finally {
        if (isCurrent(generation)) {
          fetchLock.current = false;

          setLoading(false);
        }
      }
    },
    [
      projectId,
      isCurrent,
      revokeAccess,
    ]
  );

  /* FETCH NEW MESSAGES */

  const refreshMessages = useCallback(
    async () => {
      if (
        fetchLock.current ||
        accessDeniedRef.current ||
        document.visibilityState !==
          "visible"
      ) {
        return;
      }

      if (!initializedRef.current) {
        await loadLatest();

        return;
      }

      const generation =
        generationRef.current;

      fetchLock.current = true;

      setRefreshing(true);

      try {
        /*
          If the conversation was empty,
          retrieve the latest messages.
        */

        if (!newestCursor.current) {
          const result =
            await getLatestProjectMessages(
              projectId
            );

          if (!isCurrent(generation)) {
            return;
          }

          newestCursor.current =
            result.newestCursor;

          oldestCursor.current =
            result.oldestCursor;

          setHasOlder(result.hasMore);

          setCurrentMemberId(
            result.currentMemberId
          );

          shouldScroll.current =
            isNearBottom();

          setMessages((previous) =>
            mergeMessages(
              previous,
              result.messages
            )
          );
        } else {
          /*
            Retrieve only messages after
            the last synchronized cursor.

            Limit the number of requests
            in each refresh cycle.
          */

          let pages = 0;

          let more = true;

          while (
            more &&
            pages < MAX_REFRESH_PAGES &&
            newestCursor.current &&
            isCurrent(generation)
          ) {
            const result =
              await getNewProjectMessages(
                projectId,
                newestCursor.current
              );

            if (!isCurrent(generation)) {
              return;
            }

            setCurrentMemberId(
              result.currentMemberId
            );

            if (
              result.messages.length > 0
            ) {
              shouldScroll.current =
                isNearBottom();

              setMessages((previous) =>
                mergeMessages(
                  previous,
                  result.messages
                )
              );

              newestCursor.current =
                result.newestCursor;
            }

            more =
              result.hasMore &&
              result.messages.length > 0;

            pages += 1;
          }
        }

        if (isCurrent(generation)) {
          setLastSynced(Date.now());

          setError("");
        }
      } catch (error) {
        if (!isCurrent(generation)) {
          return;
        }

        if (isAccessError(error)) {
          revokeAccess(
            errorMessage(error)
          );

          return;
        }

        setError(errorMessage(error));
      } finally {
        if (isCurrent(generation)) {
          fetchLock.current = false;

          setRefreshing(false);
        }
      }
    },
    [
      projectId,
      loadLatest,
      isCurrent,
      isNearBottom,
      revokeAccess,
    ]
  );

  /* LOAD OLDER MESSAGE HISTORY */

  async function loadOlder() {
    if (
      fetchLock.current ||
      !oldestCursor.current ||
      !hasOlder ||
      accessDeniedRef.current
    ) {
      return;
    }

    const generation =
      generationRef.current;

    fetchLock.current = true;

    setLoadingOlder(true);

    setError("");

    try {
      const result =
        await getOlderProjectMessages(
          projectId,
          oldestCursor.current
        );

      if (!isCurrent(generation)) {
        return;
      }

      const element =
        containerRef.current;

      if (
        element &&
        result.messages.length > 0
      ) {
        restoreScroll.current = {
          height: element.scrollHeight,
          top: element.scrollTop,
        };
      }

      if (result.oldestCursor) {
        oldestCursor.current =
          result.oldestCursor;
      }

      shouldScroll.current = false;

      setHasOlder(result.hasMore);

      setCurrentMemberId(
        result.currentMemberId
      );

      setMessages((previous) =>
        mergeMessages(
          previous,
          result.messages
        )
      );
    } catch (error) {
      if (!isCurrent(generation)) {
        return;
      }

      if (isAccessError(error)) {
        revokeAccess(
          errorMessage(error)
        );

        return;
      }

      setError(errorMessage(error));
    } finally {
      if (isCurrent(generation)) {
        fetchLock.current = false;

        setLoadingOlder(false);
      }
    }
  }

  /* AUTHENTICATION AND AUTOMATIC REFRESH */

  useEffect(() => {
    generationRef.current += 1;

    accessDeniedRef.current = false;

    initializedRef.current = false;

    fetchLock.current = false;

    sendLock.current = false;

    newestCursor.current = null;

    oldestCursor.current = null;

    restoreScroll.current = null;

    shouldScroll.current = true;

    setMessages([]);

    setCurrentMemberId("");

    setDraft("");

    setError("");

    setAccessDenied(false);

    setHasOlder(false);

    setSending(false);

    setRefreshing(false);

    setLoadingOlder(false);

    setShowJumpButton(false);

    setLastSynced(null);

    setLoading(true);

    let disposed = false;

    let initialUid: string | null = null;

    let authInitialized = false;

    const unsubscribe =
      onAuthStateChanged(
        auth,
        (user) => {
          if (disposed) return;

          if (!authInitialized) {
            authInitialized = true;

            initialUid =
              user?.uid ?? null;

            if (!user) {
              revokeAccess(
                "Please sign in to access this discussion."
              );

              return;
            }

            void loadLatest();

            return;
          }

          if (
            !user ||
            user.uid !== initialUid
          ) {
            revokeAccess(
              "Your account has changed. Reopen the project to continue."
            );
          }
        }
      );

    const interval = window.setInterval(
      () => {
        if (
          document.visibilityState ===
          "visible"
        ) {
          void refreshMessages();
        }
      },
      REFRESH_INTERVAL
    );

    function handleVisibility() {
      if (
        document.visibilityState ===
        "visible"
      ) {
        void refreshMessages();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      disposed = true;

      generationRef.current += 1;

      unsubscribe();

      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [
    projectId,
    loadLatest,
    refreshMessages,
    revokeAccess,
  ]);

  /* SEND MESSAGE */

  async function handleSend(
    event?: FormEvent<HTMLFormElement>
  ) {
    event?.preventDefault();

    const text = draft.trim();

    if (
      !text ||
      text.length > MAX_MESSAGE_LENGTH ||
      sendLock.current ||
      accessDeniedRef.current ||
      !initializedRef.current
    ) {
      return;
    }

    const generation =
      generationRef.current;

    sendLock.current = true;

    setSending(true);

    setError("");

    try {
      const result =
        await sendProjectMessage(
          projectId,
          text
        );

      if (!isCurrent(generation)) {
        return;
      }

      shouldScroll.current = true;

      setMessages((previous) =>
        mergeMessages(
          previous,
          [result.message]
        )
      );

      setDraft((current) =>
        current.trim() === text
          ? ""
          : current
      );

      /*
        Do not advance the synchronized
        cursor here.

        Other members may have sent
        messages before this message.

        The next refresh will retrieve
        them without skipping anything.
      */

      void refreshMessages();
    } catch (error) {
      if (!isCurrent(generation)) {
        return;
      }

      if (isAccessError(error)) {
        revokeAccess(
          errorMessage(error)
        );

        return;
      }

      setError(errorMessage(error));
    } finally {
      if (isCurrent(generation)) {
        sendLock.current = false;

        setSending(false);

        textareaRef.current?.focus();
      }
    }
  }

  /* ENTER TO SEND */

  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      void handleSend();
    }
  }

  /* ACCESS DENIED SCREEN */

  if (accessDenied) {
    return (
      <section
        className="
          border border-pencil
          bg-ivory p-8
          text-center
        "
      >
        <Lock
          size={30}
          className="
            mx-auto mb-4
            text-graphite
          "
        />

        <h3
          className="
            font-serif text-xl
            font-bold text-ink
          "
        >
          Private discussion
        </h3>

        <p
          className="
            mx-auto mt-2
            max-w-sm text-sm
            leading-relaxed
            text-graphite
          "
        >
          {error ||
            "Only approved team members can access this conversation."}
        </p>
      </section>
    );
  }

  /* MAIN CHAT INTERFACE */

  return (
    <section
      className="
        overflow-hidden
        border border-pencil
        bg-ivory
      "
    >
      {/* CHAT HEADER */}

      <div
        className="
          flex items-center
          justify-between gap-3
          border-b border-pencil
          bg-paper
          px-4 py-4
          sm:px-5
        "
      >
        <div
          className="
            flex min-w-0
            items-center gap-3
          "
        >
          <div
            className="
              flex h-11 w-11
              shrink-0
              items-center justify-center
              bg-desk-ink-fill
              text-white
            "
          >
            <MessageSquare size={21} />
          </div>

          <div className="min-w-0">
            <h3
              className="
                font-serif text-lg
                font-bold text-ink
              "
            >
              Team discussion
            </h3>

            <p
              className="
                truncate text-xs
                text-graphite
              "
            >
              {projectTitle}
            </p>

            <p
              className="
                mt-1 text-[11px]
                text-graphite
              "
            >
              {memberCount}{" "}
              {memberCount === 1
                ? "member"
                : "members"}
              {" · "}
              Private workspace
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            void refreshMessages()
          }
          disabled={
            loading ||
            loadingOlder ||
            refreshing
          }
          aria-label="Refresh messages"
          title="Refresh messages"
          className="
            shrink-0 border
            border-pencil
            p-2.5 text-ink
            transition-colors
            hover:bg-desk-hover
            disabled:opacity-40
          "
        >
          <RefreshCw
            size={17}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />
        </button>
      </div>

      {/* PRIVACY NOTICE */}

      <div
        className="
          flex items-center
          justify-center gap-2
          border-b border-pencil
          bg-paper
          px-3 py-2.5
          text-center text-[11px]
          text-graphite
        "
      >
        <Lock
          size={12}
          className="shrink-0"
        />

        Only approved team members
        can access this conversation.
      </div>

      {/* CHAT MESSAGES */}

      <div className="relative">
        <div
          ref={containerRef}
          onScroll={handleScroll}
          role="log"
          aria-label="Project messages"
          aria-live="polite"
          className="
            h-[340px]
            overflow-y-auto
            overscroll-contain
            bg-paper
            px-3 py-4
            sm:h-[420px]
            sm:px-5
          "
        >
          {/* INITIAL LOADING */}

          {loading ? (
            <div
              className="
                flex h-full
                flex-col items-center
                justify-center gap-3
                text-graphite
              "
            >
              <Loader2
                size={24}
                className="animate-spin"
              />

              <p className="text-sm">
                Loading discussion...
              </p>
            </div>
          ) : (
            <>
              {/* OLDER MESSAGES */}

              {hasOlder && (
                <div
                  className="
                    mb-5 flex
                    justify-center
                  "
                >
                  <button
                    type="button"
                    onClick={() =>
                      void loadOlder()
                    }
                    disabled={
                      loadingOlder ||
                      refreshing
                    }
                    className="
                      inline-flex
                      items-center gap-2
                      border border-pencil
                      bg-ivory
                      px-3 py-2
                      text-xs text-ink
                      hover:bg-desk-hover
                      disabled:opacity-50
                    "
                  >
                    {loadingOlder ? (
                      <Loader2
                        size={13}
                        className="
                          animate-spin
                        "
                      />
                    ) : (
                      <ChevronUp
                        size={14}
                      />
                    )}

                    {loadingOlder
                      ? "Loading..."
                      : "Load older messages"}
                  </button>
                </div>
              )}

              {/* EMPTY CONVERSATION */}

              {messages.length === 0 &&
                initializedRef.current && (
                <div
                  className="
                    flex h-full
                    flex-col items-center
                    justify-center
                    text-center
                  "
                >
                  <div
                    className="
                      mb-4 flex
                      h-14 w-14
                      items-center
                      justify-center
                      border
                      border-pencil
                      bg-ivory
                    "
                  >
                    <MessageSquare
                      size={25}
                      className="
                        text-graphite
                      "
                    />
                  </div>

                  <h4
                    className="
                      font-serif
                      text-lg font-bold
                      text-ink
                    "
                  >
                    Every great project
                    starts with a conversation.
                  </h4>

                  <p
                    className="
                      mt-2 max-w-xs
                      text-sm
                      leading-relaxed
                      text-graphite
                    "
                  >
                    Introduce yourself,
                    share an idea or
                    discuss your next
                    milestone.
                  </p>
                </div>
              )}

              {/* INITIAL LOAD FAILED */}

              {messages.length === 0 &&
                !initializedRef.current && (
                <div
                  className="
                    flex h-full
                    flex-col items-center
                    justify-center gap-3
                    text-center
                  "
                >
                  <AlertCircle
                    size={24}
                    className="text-graphite"
                  />

                  <p
                    className="
                      text-sm text-graphite
                    "
                  >
                    Unable to load the
                    discussion.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      void loadLatest()
                    }
                    className="
                      border
                      border-pencil
                      bg-ivory
                      px-4 py-2
                      text-sm text-ink
                    "
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* MESSAGE BUBBLES */}

              {messages.map(
                (message, index) => {
                  const own =
                    message.senderId ===
                    currentMemberId;

                  const previous =
                    messages[index - 1];

                  const showDate =
                    !previous ||
                    new Date(
                      previous.createdAt
                    ).toDateString() !==
                      new Date(
                        message.createdAt
                      ).toDateString();

                  return (
                    <div key={message.id}>
                      {showDate && (
                        <div
                          className="
                            my-5 flex
                            items-center
                            gap-3
                          "
                        >
                          <div
                            className="
                              h-px flex-1
                              bg-pencil
                            "
                          />

                          <span
                            className="
                              text-[11px]
                              text-graphite
                            "
                          >
                            {formatDate(
                              message.createdAt
                            )}
                          </span>

                          <div
                            className="
                              h-px flex-1
                              bg-pencil
                            "
                          />
                        </div>
                      )}

                      <div
                        className={`
                          mb-4 flex
                          items-start gap-2
                          ${
                            own
                              ? "justify-end"
                              : "justify-start"
                          }
                        `}
                      >
                        {!own && (
                          <div
                            className="
                              flex h-8 w-8
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              bg-desk-warm
                              text-xs
                              font-bold
                              text-ink
                            "
                          >
                            {getInitial(
                              message.senderName
                            )}
                          </div>
                        )}

                        <div
                          className={`
                            flex min-w-0
                            max-w-[82%]
                            flex-col
                            sm:max-w-[75%]
                            ${
                              own
                                ? "items-end"
                                : "items-start"
                            }
                          `}
                        >
                          <div
                            className="
                              mb-1 flex
                              flex-wrap
                              items-center
                              gap-x-2
                              text-[11px]
                              text-graphite
                            "
                          >
                            <span
                              className="
                                font-semibold
                                text-graphite
                              "
                            >
                              {own
                                ? "You"
                                : message.senderName}
                            </span>

                            <span>
                              {formatTime(
                                message.createdAt
                              )}
                            </span>
                          </div>

                          <div
                            className={`
                              max-w-full
                              whitespace-pre-wrap
                              break-words
                              rounded-lg
                              px-3.5 py-2.5
                              text-sm
                              leading-relaxed
                              [overflow-wrap:anywhere]
                              ${
                                own
                                  ? "rounded-tr-none bg-desk-ink-fill text-white"
                                  : "rounded-tl-none border border-pencil bg-ivory text-ink"
                              }
                            `}
                          >
                            {message.message}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }
              )}
            </>
          )}

          <div ref={bottomRef} />
        </div>

        {/* JUMP TO LATEST */}

        {showJumpButton && (
          <button
            type="button"
            onClick={() =>
              scrollToBottom("smooth")
            }
            className="
              absolute bottom-4
              right-4
              flex items-center
              gap-2 rounded-full
              border border-pencil
              bg-ivory
              px-3 py-2
              text-xs font-medium
              text-ink shadow-sm
            "
          >
            <ArrowDown size={14} />

            Latest messages
          </button>
        )}
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="
            flex items-start
            gap-2 border-t
            border-terracotta/30
            bg-desk-alert
            px-4 py-3
            text-xs text-terracotta
          "
        >
          <AlertCircle
            size={15}
            className="shrink-0"
          />

          <span>{error}</span>
        </div>
      )}

      {/* MESSAGE COMPOSER */}

      <form
        onSubmit={handleSend}
        className="
          border-t border-pencil
          bg-ivory p-3
          sm:p-4
        "
      >
        <div
          className="
            flex items-end gap-2
          "
        >
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) =>
              setDraft(
                event.target.value
              )
            }
            onKeyDown={handleKeyDown}
            maxLength={
              MAX_MESSAGE_LENGTH
            }
            rows={2}
            disabled={
              loading ||
              sending ||
              !initializedRef.current
            }
            aria-label="Write a message"
            placeholder="Write a message..."
            className="
              min-h-[48px]
              max-h-32
              min-w-0 flex-1
              resize-y
              border border-pencil
              bg-paper
              px-3 py-3
              text-sm text-ink
              outline-none
              placeholder:text-graphite
              focus:border-terracotta
              focus:ring-1
              focus:ring-terracotta
              disabled:opacity-50
            "
          />

          <button
            type="submit"
            disabled={
              !draft.trim() ||
              sending ||
              loading ||
              !initializedRef.current
            }
            aria-label="Send message"
            className="
              flex h-12
              shrink-0
              items-center
              justify-center gap-2
              bg-desk-accent-fill
              px-4 text-sm
              font-semibold
              text-white
              transition-colors
              hover:bg-desk-accent-hover
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {sending ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <Send size={17} />
            )}

            <span
              className="
                hidden sm:inline
              "
            >
              {sending
                ? "Sending"
                : "Send"}
            </span>
          </button>
        </div>

        {/* CHARACTER COUNT */}

        <div
          className="
            mt-2 flex
            items-center
            justify-between gap-2
            text-[10px]
            text-graphite
          "
        >
          <span
            className="
              hidden sm:inline
            "
          >
            Enter to send · Shift + Enter
            for a new line
          </span>

          <span className="ml-auto">
            {draft.length}/
            {MAX_MESSAGE_LENGTH}
          </span>
        </div>

        {/* CONNECTION INFORMATION */}

        <div
          className="
            mt-3 flex
            flex-wrap items-center
            justify-between gap-2
            border-t border-pencil
            pt-3 text-[10px]
            text-graphite
          "
        >
          <span
            className="
              flex items-center gap-1.5
            "
          >
            <ShieldCheck
              size={13}
              className="text-sage"
            />

            Members-only discussion
          </span>

          <span>
            {refreshing
              ? "Checking for messages..."
              : lastSynced
                ? `Last checked ${formatTime(
                    lastSynced
                  )}`
                : "Not synchronized yet"}
          </span>
        </div>
      </form>
    </section>
  );
}