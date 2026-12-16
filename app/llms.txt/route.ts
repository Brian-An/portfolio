import { education, experiences } from "@/constants/experience";
import { PROJECTS } from "@/constants/projects";
import { socialLinks } from "@/constants/socials";
import { siteUrl } from "@/constants/site";

// /llms.txt (https://llmstxt.org): a plain Markdown summary of the site for AI assistants and answer engines.
// Crawlers find it by convention, so nothing links to it. It reads the same data as the pages.
export const dynamic = "force-static";

const contact = socialLinks.map(({ label, href }) => `- ${label}: ${href.replace(/^mailto:/, "")}`).join("\n");

const body = `# Brian An

> Brian An is a Computer Science and Finance student at the University of Waterloo, interested in product engineering and applied AI.

## About

- Studies Computer Science and Finance at the [${education.name}](${education.href}).
- Interested in product engineering and applied AI.
- Outside of work: making content, the gym, volleyball and golf.

## Work

${experiences.map((experience) => `- ${experience.role} at [${experience.name}](${experience.href}) (${experience.year})`).join("\n")}

## Projects

${PROJECTS.map((project) => `- [${project.title}](${project.link}) (${project.year}): ${project.summary} ${project.points.join(". ")}.`).join("\n")}

## Pages

- [Home](${siteUrl}/): about and work history
- [Projects](${siteUrl}/projects): software projects with demos
- [Photography](${siteUrl}/photography): travel and everyday photos

## Contact

${contact}
- Website: ${siteUrl}
`;

export function GET() {
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
