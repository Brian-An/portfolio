import Image from "next/image";
import GitHubContributions from "@/components/GitHubContributions";
import { education, experiences } from "@/constants/experience";

export default function About() {
  return (
    <div className="home">
      <section className="intro" aria-label="About">
        <p>I study CS and Finance at the <a className="inline-link chip" href={education.href} target="_blank" rel="noopener noreferrer">{education.name}</a>.</p>
        <p>I’m interested in product engineering and applied AI. I like making content, going to the gym, and playing volleyball and golf.</p>
      </section>
      <section className="work-section" aria-labelledby="work-title">
        <h2 id="work-title" className="section-label">Work</h2>
        <ul className="work-list">
          {experiences.map((experience) => (
            <li key={experience.href}>
              {/* Logos are small vector or high-resolution marks, so the browser scales the original. */}
              <Image className="work-logo" src={experience.logo} alt="" width={20} height={20} unoptimized />
              <span className="work-role">{experience.role} at <a className="inline-link chip" href={experience.href} target="_blank" rel="noopener noreferrer">{experience.name}</a></span>
              <span className="work-year">{experience.year}</span>
            </li>
          ))}
        </ul>
      </section>
      <GitHubContributions />
    </div>
  );
}
