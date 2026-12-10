import {
  siCplusplus, siExpress, siGit, siGithub, siJavascript, siLinux, siMongodb, siMysql,
  siNextdotjs, siNodedotjs, siPostman, siPython, siReact, siRedux, siSocketdotio, siTailwindcss,
  siTypescript, siVercel,
} from "simple-icons";

type Tool = { name: string; path?: string; monogram?: string };

export const techGroups: { id: string; title: string; description: string; tools: Tool[] }[] = [
  {
    id: "languages",
    title: "Programming Languages",
    description: "Languages I use for web development, scripting, and problem solving.",
    tools: [
      { name: "JavaScript", path: siJavascript.path }, { name: "TypeScript", path: siTypescript.path },
      { name: "Python", path: siPython.path }, { name: "C++", path: siCplusplus.path },
    ],
  },
  {
    id: "frontend",
    title: "Interface Engineering",
    description: "Responsive, accessible interfaces for Infinitus Fest, Code Guru, and this portfolio.",
    tools: [
      { name: "React", path: siReact.path }, { name: "Next.js", path: siNextdotjs.path },
      { name: "Tailwind CSS", path: siTailwindcss.path }, { name: "Redux", path: siRedux.path },
    ],
  },
  {
    id: "backend",
    title: "Backend Engineering",
    description: "The APIs and services behind Code Guru and the real-time stock simulator.",
    tools: [
      { name: "Node.js", path: siNodedotjs.path }, { name: "Express.js", path: siExpress.path },
      { name: "REST APIs", monogram: "REST" }, { name: "OAuth 2.0", monogram: "OAuth" },
    ],
  },
  {
    id: "data",
    title: "Data & Persistence",
    description: "Relational and document databases, including MongoDB for the stock simulator.",
    tools: [{ name: "MongoDB", path: siMongodb.path }, { name: "MySQL", path: siMysql.path }],
  },
  {
    id: "real-time",
    title: "Real-Time Systems",
    description: "Live, bidirectional stock updates with Socket.IO.",
    tools: [{ name: "Socket.IO", path: siSocketdotio.path }],
  },
  {
    id: "cloud",
    title: "Cloud & Deployment",
    description: "Serverless infrastructure for the AWS chatbot and Vercel deployment for Infinitus Fest.",
    tools: [
      { name: "AWS Lambda", monogram: "λ" }, { name: "Amazon S3", monogram: "S3" },
      { name: "Amazon Lex", monogram: "LEX" }, { name: "Vercel", path: siVercel.path },
    ],
  },
  {
    id: "workflow",
    title: "Development Workflow",
    description: "Version control, API testing, and the development environment I work in.",
    tools: [
      { name: "Git", path: siGit.path }, { name: "GitHub", path: siGithub.path },
      { name: "Postman", path: siPostman.path }, { name: "Linux", path: siLinux.path },
    ],
  },
];

export const techRoomCenter = { x: 7.4, z: -25.45 };
export const techTableX = 8.52;
export const techTableY = .94;
export const stationOffset = (index: number) => (index - (techGroups.length - 1) / 2) * 1.56;

export function techStopId(index: number) {
  return index === 0 ? "tech-stack" : `tech-${techGroups[index].id}`;
}
