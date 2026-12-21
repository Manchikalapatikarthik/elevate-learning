
"use client";

import { useState, type FormEvent } from "react";
import { X, Loader2, ArrowUpRight } from "lucide-react";

import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  COLLABORATION_MODES,
} from "../../../lib/projects/categories";

import type {
  ProjectInput,
} from "../../../lib/projects/types";

interface ProjectFormProps {
  onSubmit: (input: ProjectInput) => Promise<void>;
  onClose: () => void;
  initial?: ProjectInput;
}

const fieldClass =
  "w-full border border-pencil bg-paper px-4 py-3 text-sm text-ink outline-none focus:border-terracotta disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-semibold text-ink";

export default function ProjectForm({
  onSubmit,
  onClose,
  initial,
}: ProjectFormProps) {
  const [title, setTitle] =
    useState(initial?.title ?? "");

  const [description, setDescription] =
    useState(initial?.description ?? "");

  const [category, setCategory] =
    useState<ProjectInput["category"] | "">(
      initial?.category ?? ""
    );

  const [status, setStatus] =
    useState<ProjectInput["status"]>(
      initial?.status ?? "Idea"
    );

  const [collaboration, setCollaboration] =
    useState<ProjectInput["collaboration"]>(
      initial?.collaboration ?? "Open"
    );

  const [college, setCollege] =
    useState(initial?.college ?? "");

  const [technologies, setTechnologies] =
    useState(initial?.technologies.join(", ") ?? "");

  const [skillsNeeded, setSkillsNeeded] =
    useState(initial?.skillsNeeded.join(", ") ?? "");

  const [githubUrl, setGithubUrl] =
    useState(initial?.githubUrl ?? "");

  const [demoUrl, setDemoUrl] =
    useState(initial?.demoUrl ?? "");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function parseTags(value: string) {
    return [...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )];
  }

  function validUrl(value: string) {
    if (!value.trim()) return true;

    try {
      const url = new URL(value.trim());

      return (
        url.protocol === "https:" &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!category) {
      setError("Please select a project category.");
      return;
    }

    if (title.trim().length < 5) {
      setError("Enter a title with at least 5 characters.");
      return;
    }

    if (description.trim().length < 20) {
      setError("Enter a description with at least 20 characters.");
      return;
    }

    const technologyList = parseTags(technologies);
    const skillList = parseTags(skillsNeeded);

    if (
      technologyList.length > 10 ||
      skillList.length > 10
    ) {
      setError("You can enter a maximum of 10 technologies and 10 skills.");
      return;
    }

    if (
      [...technologyList, ...skillList]
        .some((item) => item.length > 50)
    ) {
      setError("Each technology or skill must be 50 characters or fewer.");
      return;
    }

    if (
      !validUrl(githubUrl) ||
      !validUrl(demoUrl)
    ) {
      setError("Please enter valid HTTPS links.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        status,
        collaboration,
        college: college.trim(),
        technologies: technologyList,
        skillsNeeded: skillList,
        githubUrl: githubUrl.trim(),
        demoUrl: demoUrl.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your project."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-8 border border-ink bg-ivory p-5 sm:p-8">

      {/* FORM HEADING */}

      <div className="flex items-start justify-between gap-4 border-b border-pencil pb-6">

        <div>
          <p className="elevit-label">
            The student workshop
          </p>

          <h3 className="mt-3 font-editorial text-3xl font-bold text-ink sm:text-4xl">
            {initial
              ? "Edit your project."
              : "Build something great."}
          </h3>

          <p className="mt-3 text-sm leading-7 text-graphite">
            Share your idea, showcase your work and find
            people who want to build with you.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close project form"
          className="border border-pencil p-2 disabled:opacity-50"
        >
          <X size={21} />
        </button>

      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8"
      >

        <fieldset
          disabled={submitting}
          className="min-w-0 space-y-6"
        >

          {/* PROJECT TITLE */}

          <div>
            <label
              htmlFor="project-title"
              className={labelClass}
            >
              Project title *
            </label>

            <input
              id="project-title"
              required
              minLength={5}
              maxLength={100}
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="e.g. Smart Coral Reef Monitoring"
              className={fieldClass}
            />

            <p className="mt-2 text-right text-xs text-graphite">
              {title.length}/100
            </p>
          </div>

          {/* PROJECT DESCRIPTION */}

          <div>
            <label
              htmlFor="project-description"
              className={labelClass}
            >
              About your project *
            </label>

            <textarea
              id="project-description"
              required
              minLength={20}
              maxLength={3000}
              rows={7}
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="What problem are you solving? How does your project work? What do you want to achieve?"
              className={fieldClass}
            />

            <p className="mt-2 text-right text-xs text-graphite">
              {description.length}/3000
            </p>
          </div>

          {/* CATEGORY AND STATUS */}

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label
                htmlFor="project-category"
                className={labelClass}
              >
                Category *
              </label>

              <select
                id="project-category"
                required
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as
                      ProjectInput["category"] | ""
                  )
                }
                className={fieldClass}
              >
                <option value="">
                  Select a category
                </option>

                {PROJECT_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="project-status"
                className={labelClass}
              >
                Project stage
              </label>

              <select
                id="project-status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as ProjectInput["status"]
                  )
                }
                className={fieldClass}
              >
                {PROJECT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* COLLEGE */}

          <div>
            <label
              htmlFor="project-college"
              className={labelClass}
            >
              College or university
            </label>

            <input
              id="project-college"
              maxLength={120}
              value={college}
              onChange={(e) =>
                setCollege(e.target.value)
              }
              placeholder="Your institution (optional)"
              className={fieldClass}
            />
          </div>

          {/* TECHNOLOGIES */}

          <div>
            <label
              htmlFor="project-technologies"
              className={labelClass}
            >
              Technologies used
            </label>

            <input
              id="project-technologies"
              maxLength={510}
              value={technologies}
              onChange={(e) =>
                setTechnologies(e.target.value)
              }
              placeholder="ESP32, Python, LoRa, Firebase"
              className={fieldClass}
            />

            <p className="mt-2 text-xs text-graphite">
              Separate technologies with commas.
              Maximum 10.
            </p>
          </div>

          {/* COLLABORATION */}

          <div>
            <label
              htmlFor="project-collaboration"
              className={labelClass}
            >
              Collaboration availability
            </label>

            <select
              id="project-collaboration"
              value={collaboration}
              onChange={(e) =>
                setCollaboration(
                  e.target.value as ProjectInput["collaboration"]
                )
              }
              className={fieldClass}
            >
              {COLLABORATION_MODES.map((item) => (
                <option key={item} value={item}>
                  {item === "Open"
                    ? "Open to collaborators"
                    : "Not accepting collaborators"}
                </option>
              ))}
            </select>
          </div>

          {/* SKILLS NEEDED */}

          <div>
            <label
              htmlFor="project-skills"
              className={labelClass}
            >
              Skills you are looking for
            </label>

            <input
              id="project-skills"
              maxLength={510}
              value={skillsNeeded}
              onChange={(e) =>
                setSkillsNeeded(e.target.value)
              }
              placeholder="Machine learning, PCB design, UI design"
              className={fieldClass}
            />

            <p className="mt-2 text-xs text-graphite">
              Separate skills with commas. Maximum 10.
            </p>
          </div>

          {/* PROJECT LINKS */}

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label
                htmlFor="project-github"
                className={labelClass}
              >
                GitHub repository
              </label>

              <input
                id="project-github"
                type="url"
                maxLength={500}
                value={githubUrl}
                onChange={(e) =>
                  setGithubUrl(e.target.value)
                }
                placeholder="https://github.com/..."
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="project-demo"
                className={labelClass}
              >
                Demo or project website
              </label>

              <input
                id="project-demo"
                type="url"
                maxLength={500}
                value={demoUrl}
                onChange={(e) =>
                  setDemoUrl(e.target.value)
                }
                placeholder="https://..."
                className={fieldClass}
              />
            </div>

          </div>

          {/* PRIVACY NOTICE */}

          <div className="border border-pencil bg-paper p-4 text-sm leading-7 text-graphite">
            Your project details, display name and college
            will be publicly visible. Do not include
            passwords, private contact information or
            confidential research.
          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="border border-terracotta/40 bg-desk-alert p-4 text-sm text-terracotta"
            >
              {error}
            </div>
          )}

          {/* FORM BUTTONS */}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-pencil pt-6">

            <button
              type="button"
              onClick={onClose}
              className="border border-pencil px-5 py-3 text-sm font-semibold text-ink"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="elevit-primary flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Saving...
                </>
              ) : (
                <>
                  {initial
                    ? "Save changes"
                    : "Publish project"}

                  <ArrowUpRight size={18} />
                </>
              )}
            </button>

          </div>

        </fieldset>

      </form>

    </section>
  );
}
