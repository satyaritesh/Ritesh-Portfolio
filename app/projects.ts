type ProjectLink = { title: string; href: string };
type Project = {
  id: string;
  title: string;
  description: string;
  details: string;
  highlights: readonly string[];
  stack: readonly string[];
  screenshot: string;
  screenshotAlt: string;
  screenshotHeight: number;
  links: ProjectLink[];
};

const github = "https://github.com/satyaritesh/";

export const projects: Project[] = [
  {
    id: "code-guru",
    title: "Code Guru",
    description: "A coding practice platform where developers solve challenges, run code in the browser, and submit solutions for automated evaluation.",
    details: "Learners can filter problems by difficulty, experiment with custom input in the playground, and review their submission history.",
    highlights: ["Monaco coding playground", "Judge0 evaluation across 10+ languages", "Google OAuth sign-in"],
    stack: ["React", "Vite", "Redux Toolkit", "Tailwind CSS", "Monaco Editor", "Node.js", "Express", "MongoDB", "Judge0"],
    screenshot: "code-guru",
    screenshotAlt: "Code Guru landing page with an introduction to its coding challenges",
    screenshotHeight: 753,
    links: [
      { title: "Frontend on GitHub", href: github + "code-guru-frontend" },
      { title: "Backend on GitHub", href: github + "code-guru-backend" },
    ],
  },
  {
    id: "jobhub",
    title: "JobHub",
    description: "A hiring platform for daily-wage workers and contractors. Contractors publish openings, and workers browse the job board and apply directly.",
    details: "Each listing includes a location and application deadline. The server checks a worker’s application history before accepting another submission for the same job.",
    highlights: ["Worker and contractor dashboards", "Role-based access with HTTP-only JWT cookies", "Duplicate application checks"],
    stack: ["React", "TypeScript", "Vite", "Redux Toolkit", "Tailwind CSS", "shadcn/ui", "Node.js", "Express", "MongoDB"],
    screenshot: "jobHub",
    screenshotAlt: "JobHub hiring platform web interface",
    screenshotHeight: 747,
    links: [
      { title: "Frontend on GitHub", href: github + "jobhub-frontend" },
      { title: "Backend on GitHub", href: github + "jobhub-backend" },
    ],
  },
  {
    id: "stock-simulator",
    title: "Real-Time Stock Simulator",
    description: "A trading simulator for Indian equities. Users start with ₹10,00,000 in virtual cash and can place orders, track portfolio gains and losses, and compare results on a live leaderboard.",
    details: "The simulator keeps a rolling price history for charts and recalculates the average purchase price when a user adds shares to a holding.",
    highlights: ["Price ticks streamed every 2 seconds", "Buy and sell orders with transaction history", "Leaderboard with seeded trading bots"],
    stack: ["React", "Vite", "Zustand", "Tailwind CSS", "Recharts", "Node.js", "Express", "Socket.IO", "MongoDB"],
    screenshot: "real-time-stock-simulator",
    screenshotAlt: "Real-Time Stock Simulator interface for virtual trading",
    screenshotHeight: 755,
    links: [{ title: "View on GitHub", href: github + "real-time-stocks/tree/main/Stock-simulation" }],
  },
  {
    id: "rider-guard",
    title: "Rider Guard",
    description: "A research dashboard that analyzes IMU and GPS telemetry to flag hazardous two-wheeler riding patterns, score riding behavior, and simulate emergency workflows.",
    details: "Researchers can compare braking and impact events against synchronized sensor traces and route maps, then export a PDF trip report.",
    highlights: ["CSV and Excel telemetry with sensor column mapping", "Safety scoring with waveform and GPS views", "Emergency dispatch simulation and PDF reports"],
    stack: ["Python", "FastAPI", "Pandas", "NumPy", "SQLite", "React", "Vite", "Chart.js", "Leaflet", "ReportLab"],
    screenshot: "rider-guard",
    screenshotAlt: "Rider Guard dashboard for reviewing ride telemetry",
    screenshotHeight: 750,
    links: [{ title: "View on GitHub", href: github + "Rider-Guard" }],
  },
  {
    id: "infinitus",
    title: "Infinitus Fest",
    description: "The official site for SRM University AP’s Infinitus 2026 festival, with a space-themed landing page, event schedules, and a registration portal.",
    details: "The landing page pairs an interactive starfield with scroll-linked transitions. Dedicated pages let visitors browse events and reach the registration portal.",
    highlights: ["Interactive 3D starfield", "Scroll-linked zoom and parallax", "Responsive event and registration pages"],
    stack: ["Next.js", "React", "Tailwind CSS", "Three.js", "React Three Fiber", "Drei", "Framer Motion", "Radix UI", "Vercel"],
    screenshot: "infinitus",
    screenshotAlt: "Space-themed Infinitus Fest website for SRM University AP’s 2026 festival",
    screenshotHeight: 745,
    links: [
      { title: "Visit live site", href: "https://infinitus-2026.vercel.app/" },
      { title: "View on GitHub", href: github + "INFINITUS-2026" },
    ],
  },
];

export const tombRoomCenter = { x: -7.52, z: -30.75 };
export const tombWallX = -11.71;
export const tombFrameRail = { thickness: .049, horizontalOffset: 1.061, verticalOffset: .988 };
export const tombFrameOpening = {
  width: 2 * tombFrameRail.horizontalOffset - tombFrameRail.thickness,
  height: 2 * tombFrameRail.verticalOffset - tombFrameRail.thickness,
  centerY: 1.43,
  planeX: tombWallX - .025 + .047 + .052 / 2,
};
export const tombSpacing = 2.65;
export const tombRevealProgress = .955;
export const tombOffset = (index: number) => (index - (projects.length - 1) / 2) * tombSpacing;
export const projectStopId = (index: number) => index === 0 ? "projects" : `project-${projects[index].id}`;

export function getProjectStop(value: number) {
  const index = Math.round(value);
  const distance = value - index;
  return { index, inspecting: distance >= -.09 && distance <= .13 };
}
