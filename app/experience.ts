export const experience = [
  {
    id: "ibm-skillsbuild",
    organization: "IBM SkillsBuild & Edunet Foundation",
    role: "Full Stack Development Intern",
    location: "Remote",
    period: "6 weeks",
    highlights: [
      "Built web apps with React, Node.js, and Express.",
      "Deployed REST APIs for scale and improved accessibility in responsive UIs.",
    ],
  },
  {
    id: "infinitus-fest",
    organization: "Infinitus Fest, SRM University, AP",
    role: "Web Developer",
    location: "Amaravati, AP",
    period: "February 2026",
    highlights: [
      "Built the responsive Next.js 16 event site, deployed it on Vercel, and improved SEO.",
      "Earned 100 in Lighthouse for performance and accessibility.",
    ],
  },
] as const;

export const experienceReveal = .84;
export const experienceStairs = { startZ: -32.62, count: 5, tread: .62, rise: .20 };
export const experienceWall = { x: 6.39, z: -39.50, width: 8.20, height: 4.615, baseY: 1 };

export function experienceWallDistance(aspect: number, fov: number) {
  const horizontalSpan = 2 * Math.tan(fov * Math.PI / 360) * aspect;
  return aspect < 1.17 ? 4.68 : Math.max(4.57, 6.45 / (horizontalSpan * .94));
}
