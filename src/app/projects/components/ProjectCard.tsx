
"use client";

import {
  ArrowUpRight,
  Bookmark,
  Users,
  GraduationCap,
  Cpu,
} from "lucide-react";

import type {
  ProjectSummary,
} from "../../../lib/projects/types";

interface ProjectCardProps {
  project: ProjectSummary;
  onOpen: (project: ProjectSummary) => void;
  onSave: (project: ProjectSummary) => void;
}

const categoryColors: Record<string, string> = {
  "Embedded Systems": "#2F80ED",
  "Electronics & IoT": "#16A34A",
  "AI & Machine Learning": "#8B5CF6",
  "Robotics & Automation": "#E8590C",
  "Web Development": "#2F80ED",
  "Mobile Applications": "#EC4899",
  "VLSI & Semiconductor": "#8B5CF6",
  "Communication Systems": "#0891B2",
  "Mechanical Engineering": "#78716C",
  "Civil Engineering": "#92400E",
  "Cybersecurity": "#DC2626",
  "Research & Innovation": "#16A34A",
  "Sustainability & Energy": "#15803D",
  "Data Science": "#7C3AED",
  "Other Projects": "#5B607F",
};

export default function ProjectCard({
  project,
  onOpen,
  onSave,
}: ProjectCardProps) {
  const color =
    categoryColors[project.category] || "#E8590C";

  return (
    <article
      className="
        group relative flex h-full flex-col
        overflow-hidden border border-pencil
        bg-ivory transition-all duration-300
        hover:-translate-y-1
        hover:shadow-[5px_5px_0px_#1B1F3B]
        motion-reduce:transform-none
        motion-reduce:transition-none
      "
    >
      {/* CATEGORY STRIPE */}

      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: color }}
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">

        {/* CATEGORY AND BOOKMARK */}

        <div className="flex items-start justify-between gap-3">

          <div
            className="flex items-center gap-2"
            style={{ color }}
          >
            <Cpu size={15} aria-hidden="true" />

            <span className="font-technical text-[10px] font-semibold uppercase tracking-wider">
              {project.category}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSave(project)}
            aria-label={
              project.isSaved
                ? "Remove saved project"
                : "Save project"
            }
            aria-pressed={project.isSaved}
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              border border-pencil
              transition-colors
              hover:bg-amber-50
              focus-visible:outline
              focus-visible:outline-2
            "
          >
            <Bookmark
              size={18}
              fill={
                project.isSaved
                  ? "#E8590C"
                  : "none"
              }
              className={
                project.isSaved
                  ? "text-terracotta"
                  : "text-ink"
              }
            />
          </button>

        </div>

        {/* PROJECT STATUS */}

        <div className="mt-4 flex flex-wrap items-center gap-2">

          <span className="border border-pencil bg-paper px-2.5 py-1 font-technical text-[10px] uppercase tracking-wide text-graphite">
            {project.status}
          </span>

          {project.isOwner && (
            <span className="bg-desk-note px-2.5 py-1 font-technical text-[10px] font-semibold uppercase text-ink">
              Your project
            </span>
          )}

        </div>

        {/* PROJECT TITLE */}

        <h3 className="mt-4 break-words font-editorial text-2xl font-bold leading-tight text-ink">
          {project.title}
        </h3>

        {/* DESCRIPTION */}

        <p className="mt-3 line-clamp-3 break-words text-sm leading-7 text-graphite">
          {project.description}
        </p>

        {/* TECHNOLOGIES */}

        {project.technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">

            {project.technologies
              .slice(0, 4)
              .map((technology) => (
                <span
                  key={technology}
                  className="
                    border border-pencil
                    bg-paper
                    px-2.5 py-1
                    font-technical
                    text-[11px] text-ink
                  "
                >
                  {technology}
                </span>
              ))}

          </div>
        )}

        {/* REQUIRED SKILLS */}

        {project.skillsNeeded.length > 0 && (
          <div className="mt-5">

            <p className="font-technical text-[10px] uppercase tracking-widest text-graphite">
              Looking for
            </p>

            <p className="mt-2 break-words text-sm font-medium text-ink">
              {project.skillsNeeded
                .slice(0, 3)
                .join(" · ")}
            </p>

          </div>
        )}

        {/* PROJECT OWNER */}

        <div className="mt-auto pt-6">

          <div className="border-t border-pencil pt-4">

            <p className="break-words text-sm font-semibold text-ink">
              {project.ownerName}
            </p>

            {project.college && (
              <div className="mt-1 flex items-center gap-2 text-xs text-graphite">

                <GraduationCap
                  size={14}
                  className="shrink-0"
                />

                <span className="break-words">
                  {project.college}
                </span>

              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2">

              <div className="flex items-center gap-2">

                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    project.collaboration === "Open"
                      ? "bg-green-600"
                      : "bg-gray-400"
                  }`}
                />

                <span className="text-xs text-graphite">
                  {project.collaboration === "Open"
                    ? "Open for collaboration"
                    : "Collaboration closed"}
                </span>

              </div>

              <div className="flex shrink-0 items-center gap-1.5 text-xs text-graphite">

                <Users size={15} />

                {project.memberCount}

              </div>

            </div>

          </div>

          {/* VIEW PROJECT BUTTON */}

          <button
            type="button"
            onClick={() => onOpen(project)}
            className="
              mt-5 flex w-full
              items-center justify-between
              border border-ink
              px-4 py-3
              text-sm font-semibold text-ink
              transition-colors
              hover:bg-desk-ink-fill
              hover:text-white
              focus-visible:outline
              focus-visible:outline-2
            "
          >
            View project

            <ArrowUpRight
              size={17}
              aria-hidden="true"
            />

          </button>

        </div>

      </div>

    </article>
  );
}

