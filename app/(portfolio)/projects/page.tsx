import type { Metadata } from "next";
import Projects from "@/components/sections/Projects";
import { PROJECTS } from "@/constants/projects";
import { siteUrl } from "@/constants/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore Brian An's software development projects and experiments.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects | Brian An",
    description: "Explore Brian An's software development projects and experiments.",
    url: "/projects",
    type: "website",
    siteName: "Brian An",
    images: ["/opengraph-image.png"],
  },
};

const projectsJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Projects by Brian An",
  url: `${siteUrl}/projects`,
  itemListElement: PROJECTS.map((project, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "CreativeWork",
      name: project.title,
      url: project.link,
      description: `${project.summary} ${project.points.join(". ")}.`,
      dateCreated: project.year,
      creator: { "@type": "Person", name: "Brian An", url: siteUrl },
    },
  })),
};

export default function ProjectsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsJsonLd).replace(/</g, "\\u003c") }}
      />
      <Projects />
    </>
  );
}
