
import type { Metadata } from "next";
import LegalPage from "../components/LegalPage";

export const metadata: Metadata = {
  title: "Disclaimer | ELEVIT - Elevate Orbit",
  description:
    "Read the ELEVIT disclaimer covering educational content, accuracy, external links, intellectual property and website usage.",
  alternates: {
    canonical: "https://www.elevateorbit.in/disclaimer",
  },
};

const sections = [
  {
    title: "1. General Information",
    content: (
      <p>
        ELEVIT (Elevate Orbit) is an educational platform that provides
        engineering notes, study materials, articles, project information,
        technology resources and other learning content. The information
        available on this website is intended for general educational and
        informational purposes.
      </p>
    ),
  },
  {
    title: "2. Educational Purpose Only",
    content: (
      <p>
        The content published on ELEVIT is intended to support learning and
        academic preparation. It should not be treated as a substitute for
        official university materials, prescribed textbooks, faculty
        instructions, laboratory supervision or professional guidance.
        Students should refer to their institution's official syllabus and
        academic requirements.
      </p>
    ),
  },
  {
    title: "3. Accuracy and Completeness",
    content: (
      <p>
        We make reasonable efforts to provide useful and accurate educational
        information. However, we do not guarantee that all content is always
        complete, accurate, current or free from errors. Technical information,
        software, academic syllabi and technologies may change over time.
        Readers should independently verify important information before
        relying on it.
      </p>
    ),
  },
  {
    title: "4. Study Notes and Learning Resources",
    content: (
      <p>
        Study notes, handwritten materials, PDFs, explanations and other
        resources are provided to assist students. Differences may exist
        between these materials and the requirements of individual universities
        or examination boards. ELEVIT does not guarantee examination results,
        grades, academic performance or any particular learning outcome.
      </p>
    ),
  },
  {
    title: "5. Projects and Technical Information",
    content: (
      <p>
        Project descriptions, circuit diagrams, code examples, hardware
        instructions and technical demonstrations are shared for educational
        purposes. Actual results may vary depending on components, equipment,
        software versions and implementation conditions. Always follow
        appropriate safety precautions and consult qualified supervision
        before attempting electrical, electronic or hardware experiments.
      </p>
    ),
  },
  {
    title: "6. External Links",
    content: (
      <p>
        ELEVIT may contain links to external websites, tools, platforms and
        resources. These websites are operated by third parties. We do not
        control their content, availability, privacy practices or policies.
        Visiting external websites is at your own discretion.
      </p>
    ),
  },
  {
    title: "7. Third-Party Services and Advertising",
    content: (
      <p>
        ELEVIT may use third-party services for hosting, analytics,
        authentication, file uploads and advertising. These services may
        operate under their own terms, privacy policies and data practices.
        If advertising services such as Google AdSense are enabled, third-party
        vendors may use cookies or similar technologies as described in our
        Privacy Policy.
      </p>
    ),
  },
  {
    title: "8. Intellectual Property",
    content: (
      <p>
        Website branding, original written content, design elements and other
        materials created by ELEVIT are protected by applicable intellectual
        property laws. Third-party materials remain the property of their
        respective owners. If you believe material on this website infringes
        your rights, please contact us with relevant details.
      </p>
    ),
  },
  {
    title: "9. User Contributions",
    content: (
      <p>
        Resources, notes, articles or other materials submitted by users may
        be reviewed before publication. Contributors are responsible for
        ensuring they have the necessary rights and permissions to share their
        submissions. Please do not submit copyrighted or confidential
        materials without authorization.
      </p>
    ),
  },
  {
    title: "10. Limitation of Responsibility",
    content: (
      <p>
        To the extent permitted by applicable law, ELEVIT is not responsible
        for losses or damages arising from reliance on website content,
        interruptions in website availability, technical errors or the use
        of external services. Nothing in this disclaimer excludes liability
        that cannot legally be excluded.
      </p>
    ),
  },
  {
    title: "11. Changes to This Disclaimer",
    content: (
      <p>
        We may update this Disclaimer when website features, services or
        applicable requirements change. Any updated version will be published
        on this page with a revised date.
      </p>
    ),
  },
  {
    title: "12. Contact",
    content: (
      <p>
        If you have questions, concerns or requests relating to this
        Disclaimer or content published on ELEVIT, contact us at:
        {" "}
        <a
          href="mailto:elevateorbit.contribute@gmail.com"
          className="font-medium text-terracotta hover:text-ink"
        >
          elevateorbit.contribute@gmail.com
        </a>
        .
      </p>
    ),
  },
];

export default function DisclaimerPage() {
  return (
    <LegalPage
      title="Website Disclaimer"
      documentNumber="03"
      description="Important information about the educational resources, technical content and services available on ELEVIT – Elevate Orbit."
      lastUpdated="5 November 2026"
      sections={sections}
      notice={
        <>
          By accessing or using ELEVIT, you acknowledge that you have
          read and understood this Disclaimer. Please also review our
          Privacy Policy and Terms &amp; Conditions to understand the
          applicable website policies.
        </>
      }
      
    />
  );
}
