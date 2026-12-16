export interface Experience {
  role: string;
  name: string;
  href: string;
  logo: string;
  year: string;
}

export const education = {
  name: "University of Waterloo",
  href: "https://uwaterloo.ca/computing-financial-management/",
};

export const experiences: Experience[] = [
  { role: "Forward Deployed Engineer Intern", name: "TriFetch", href: "https://trifetch.ai/", logo: "/logo/trifetch.png", year: "2027" },
  { role: "Software Engineer Intern", name: "AXL Labs", href: "https://www.axl.vc/", logo: "/logo/axl.svg", year: "2026" },
  { role: "Software Engineer Intern", name: "Rogers", href: "https://www.rogers.com/", logo: "/logo/rogers.svg", year: "2025" },
  { role: "Software Engineer Intern", name: "TouchBistro", href: "https://www.touchbistro.com/", logo: "/logo/touchbistro.svg", year: "2024" },
];
