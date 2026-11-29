
import type { Metadata } from "next";
import SubjectPage from "../../components/SubjectPage";

const title = "Signals and Systems";

const description =
  "Explore Signals and Systems handwritten engineering notes, study materials and academic resources.";

const pageUrl =
  "https://elevateorbit.in/notes/signals-and-systems";

export const metadata: Metadata = {
  title: "Signals and Systems Notes",
  description,

  alternates: {
    canonical: pageUrl,
  },

  openGraph: {
    title: "Signals and Systems Notes | ELEVIT",
    description,
    url: pageUrl,
    siteName: "ELEVIT",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "Signals and Systems Notes | ELEVIT",
    description,
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function SignalsAndSystemsPage() {
  return (
    <SubjectPage
      title={title}

      description="Understand signals, systems and their behaviour through handwritten notes and engineering study resources."

      resources={[
        {
          title: "Notes Set 1",

          description:
            "Your study companion for understanding concepts, revision and examination preparation.",

          href: "/notes/signals-and-systems/Notes1",

          type: "notes",

          totalPages: 48,

          previewSrc:
            "/notes/signals-and-systems/Notes1/1.jpg",

          storageKey:
            "elevit-signals-and-systems-notes1-page",

          coverColor: "#52745B",
        },

        {
          title: "Previous Year Questions",
          description:
            "Revise important questions and previous examination papers.",
          type: "questions",
        },

        {
          title: "Video Lectures",
          description:
            "Explore concepts through visual explanations.",
          type: "video",
        },

        {
          title: "Assignments",
          description:
            "Practise what you learn with academic exercises.",
          type: "assignment",
        },
      ]}
    />
  );
}
