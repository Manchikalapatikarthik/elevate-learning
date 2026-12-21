
export const PROJECT_CATEGORIES = [
  "Embedded Systems",
  "Electronics & IoT",
  "AI & Machine Learning",
  "Robotics & Automation",
  "Web Development",
  "Mobile Applications",
  "VLSI & Semiconductor",
  "Communication Systems",
  "Mechanical Engineering",
  "Civil Engineering",
  "Cybersecurity",
  "Research & Innovation",
  "Sustainability & Energy",
  "Data Science",
  "Other Projects",
] as const;

export const PROJECT_STATUSES = [
  "Idea",
  "In Progress",
  "Completed",
] as const;

export const COLLABORATION_MODES = [
  "Open",
  "Closed",
] as const;

export type ProjectCategory =
  (typeof PROJECT_CATEGORIES)[number];

export type ProjectStatus =
  (typeof PROJECT_STATUSES)[number];

export type CollaborationMode =
  (typeof COLLABORATION_MODES)[number];

export function isProjectCategory(
  value: unknown
): value is ProjectCategory {
  return PROJECT_CATEGORIES.some(
    (category) => category === value
  );
}

export function isProjectStatus(
  value: unknown
): value is ProjectStatus {
  return PROJECT_STATUSES.some(
    (status) => status === value
  );
}

export function isCollaborationMode(
  value: unknown
): value is CollaborationMode {
  return COLLABORATION_MODES.some(
    (mode) => mode === value
  );
}
