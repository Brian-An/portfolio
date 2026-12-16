export type ProjectMedia =
  | { type: "image"; src: string; width: number; height: number; alt: string; fit?: "contain" }
  | { type: "video"; src: string; poster: string; alt: string; fit?: "contain" };

export interface Project {
  title: string;
  link: string;
  year: string;
  summary: string;
  points: string[];
  media: ProjectMedia[];
}

export const PROJECTS: Project[] = [
  {
    title: "Legal Desk",
    link: "https://github.com/Brian-An/Legal-Desk",
    year: "2026",
    summary: "A chat assistant that answers Wisconsin officers' questions from statutes, case law, and policy.",
    points: [
      "Hybrid keyword and semantic search",
      "Follows statute cross-references",
      "Cites sources and flags use-of-force",
    ],
    media: [
      { type: "video", src: "/projects/legal-desk-ask.mp4", poster: "/projects/legal-desk-ask.jpg", alt: "Asking Legal Desk about Wisconsin's use-of-force policy" },
      { type: "image", src: "/projects/legal-desk-answer.jpg", width: 1600, height: 764, alt: "Legal Desk answer with cited statutes and a source detail panel" },
      { type: "video", src: "/projects/legal-desk-followup.mp4", poster: "/projects/legal-desk-followup.jpg", alt: "A follow-up question answered with citations" },
      { type: "image", src: "/projects/legal-desk-request.png", width: 2400, height: 1115, alt: "Sequence diagram of a Legal Desk chat request", fit: "contain" },
      { type: "image", src: "/projects/legal-desk-chunking.png", width: 2168, height: 1104, alt: "Diagram of document-type-aware chunking for statutes, case law, and training material", fit: "contain" },
    ],
  },
  {
    title: "Turnstone",
    link: "https://github.com/Brian-An/turnstone",
    year: "2026",
    summary: "An open source macOS file converter that opens next to your cursor while you drag a file.",
    points: [
      "Drag, tap a shortcut, drop to convert",
      "Images, video, audio, and PDFs, offline",
      "Lives in the menu bar, keeps originals",
    ],
    media: [
      { type: "video", src: "/projects/turnstone-finder.mp4", poster: "/projects/turnstone-finder.jpg", alt: "Dragging a file in Finder onto Turnstone's conversion wheel" },
      { type: "video", src: "/projects/turnstone-wheel.mp4", poster: "/projects/turnstone-wheel.jpg", alt: "Turnstone's wheel of conversion formats", fit: "contain" },
      { type: "video", src: "/projects/turnstone-background.mp4", poster: "/projects/turnstone-background.jpg", alt: "Turnstone's background editor framing an image", fit: "contain" },
    ],
  },
  {
    title: "Beacon",
    link: "https://github.com/owenguoo/htn26",
    year: "2026",
    summary: "Turns responders' phones into tracked cameras for search and rescue. Built at Hack the North 2026.",
    points: [
      "Live 3D map from phone keyframes",
      "Finds a person from one reference photo",
      "RL-trained commander directs responders",
    ],
    media: [
      { type: "video", src: "/projects/beacon-reconstruction.mp4", poster: "/projects/beacon-reconstruction.jpg", alt: "Beacon console showing a live 3D reconstruction of a room with a flagged person" },
      { type: "video", src: "/projects/beacon-phone.mp4", poster: "/projects/beacon-phone.jpg", alt: "A responder's phone streaming its camera and receiving directions" },
      { type: "video", src: "/projects/beacon-simulation.mp4", poster: "/projects/beacon-simulation.jpg", alt: "Simulated search comparing a greedy planner with the RL commander" },
      { type: "image", src: "/projects/beacon-results.jpg", width: 1600, height: 900, alt: "Results of the RL commander against baseline policies across 1,024 incidents" },
    ],
  },
  {
    title: "Bantr",
    link: "https://github.com/Brian-An/yc-elevenlabs-hackathon",
    year: "2026",
    summary: "An AI dating simulator for practicing real conversations. Won the YC Startups x ElevenLabs hackathon.",
    points: [
      "Live voice dates with ElevenLabs agents",
      "Claude reviews each date with examples",
      "Picks your next date from weak skills",
    ],
    media: [
      { type: "video", src: "/projects/bantr-world.mp4", poster: "/projects/bantr-world.jpg", alt: "Walking through Bantr's 3D town to pick a date" },
      { type: "video", src: "/projects/bantr-date.mp4", poster: "/projects/bantr-date.jpg", alt: "A live video date with Maya, with captions" },
      { type: "video", src: "/projects/bantr-feedback.mp4", poster: "/projects/bantr-feedback.jpg", alt: "Bantr flagging a mistake during the date" },
      { type: "video", src: "/projects/bantr-coach.mp4", poster: "/projects/bantr-coach.jpg", alt: "Riley the coach replaying a moment from the date" },
    ],
  },
  {
    title: "UWGitRank",
    link: "https://uwgitrank.com",
    year: "2026",
    summary: "A leaderboard that ranks University of Waterloo students by their open source work.",
    points: [
      "Scores stars, PRs, commits, endorsements",
      "Filters by time period and faculty",
      "Head-to-head battles with ELO ratings",
    ],
    media: [
      { type: "image", src: "/projects/uwgitrank.jpg", width: 1440, height: 900, alt: "UWGitRank home page" },
      { type: "image", src: "/projects/uwgitrank-leaderboard.jpg", width: 1440, height: 900, alt: "UWGitRank leaderboard with the top three students on a podium" },
    ],
  },
  {
    title: "AdBrain",
    link: "https://github.com/brian-fu/adbrain",
    year: "2025",
    summary: "Turns a short product or event description into a promotional video. Built at CalHacks 12.0.",
    points: [
      "Generates ad videos with Google Veo",
      "FastAPI backend on Supabase and S3",
      "Next.js dashboard with live progress",
    ],
    media: [
      { type: "image", src: "/projects/adbrain.jpg", width: 1600, height: 741, alt: "AdBrain landing page reading Create viral ads in seconds" },
      { type: "image", src: "/projects/adbrain-generator.jpg", width: 1600, height: 755, alt: "AdBrain video generator form" },
    ],
  },
  {
    title: "Jane Street Estimathon",
    link: "https://estimathon.vercel.app/",
    year: "2025",
    summary: "A real-time scoring dashboard for running Jane Street's Estimathon game.",
    points: [
      "Admins create rooms, players join by name",
      "Scores update live as estimates come in",
    ],
    media: [
      { type: "image", src: "/projects/estimathon.jpg", width: 1440, height: 900, alt: "Estimathon room screen with admin and player options" },
    ],
  },
  {
    title: "DropLink",
    link: "https://droplink-28ro.onrender.com/",
    year: "2025",
    summary: "Upload a file and share it with a link.",
    points: [
      "Drag-and-drop upload, one-click links",
      "React frontend, Express and Multer API",
    ],
    media: [
      { type: "image", src: "/projects/droplink.jpg", width: 1600, height: 940, alt: "DropLink upload screen" },
    ],
  },
  {
    title: "Refyne",
    link: "https://github.com/UOFTHACKSLEET/uofthacks-updated",
    year: "2025",
    summary: "Practice behavioural interviews with live feedback. Built at UofTHacks 12.",
    points: [
      "Tracks pace, pauses, and filler words",
      "Guides camera framing in real time",
      "Tailors tips to your resume",
    ],
    media: [
      { type: "video", src: "/projects/refyne-interview.mp4", poster: "/projects/refyne-interview.jpg", alt: "Starting a timed interview question in Refyne" },
      { type: "video", src: "/projects/refyne-feedback.mp4", poster: "/projects/refyne-feedback.jpg", alt: "Refyne feedback with metrics, tips, and a speaking volume graph" },
      { type: "image", src: "/projects/refyne-dashboard.jpg", width: 1600, height: 900, alt: "Refyne home with six interview categories" },
      { type: "image", src: "/projects/refyne-volume.png", width: 1000, height: 400, alt: "Refyne graph of speaking volume over time", fit: "contain" },
    ],
  },
  {
    title: "C++ Chess Engine",
    link: "https://github.com/Brian-An/chess",
    year: "2025",
    summary: "Chess with human and computer players, built in C++20 for CS 246.",
    points: [
      "Four computer levels share one move tree",
      "Text and X11 boards via observers",
      "Opening recognition, undo, and hints",
    ],
    media: [
      { type: "image", src: "/projects/chess-italian.png", width: 500, height: 500, alt: "X11 chess board after the Italian Game opening", fit: "contain" },
      { type: "image", src: "/projects/chess-computer.png", width: 500, height: 500, alt: "Chess board mid-game against the level 4 computer", fit: "contain" },
      { type: "image", src: "/projects/chess-start.png", width: 500, height: 500, alt: "Chess board at the starting position", fit: "contain" },
      { type: "image", src: "/projects/chess.png", width: 1600, height: 1023, alt: "UML class diagram of the chess engine", fit: "contain" },
    ],
  },
  {
    title: "RevealAI",
    link: "https://github.com/Brian-An/revealai",
    year: "2025",
    summary: "A Chrome extension that checks where the images on a page came from.",
    points: [
      "Reads Content Credentials locally",
      "Explains the evidence for each image",
      "Never uploads page images",
    ],
    media: [
      { type: "image", src: "/projects/revealai.png", width: 400, height: 600, alt: "RevealAI popup listing scanned images", fit: "contain" },
    ],
  },
];
