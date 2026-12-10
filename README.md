# Ritesh Portfolio

An interactive, scroll-driven portfolio website for **Satya Ritesh Bommisetty**, set across the sands of Giza and transitioning from an exterior desert approach into a 3D-rendered pyramid interior chamber.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Animation:** Framer Motion
- **3D / WebGL:** Three.js
- **Typography:** Rakkas (`@fontsource/rakkas`) & Tektur (`@fontsource-variable/tektur`)

## Features

- **Scroll-Driven Giza Journey (`app/pyramid-hero.tsx`):** Multi-phase scroll narrative transitioning from the open desert dunes and wind loops up to the pyramid wall, entrance, and inner passage.
- **3D Pyramid Interior (`app/pyramid-interior.tsx`, `app/pyramid-interior-renderer.ts`):** WebGL chamber rendered with Three.js and synchronized with scroll progress, projecting interactive HTML content onto the stone wall (`app/pyramid-wall-projection.ts`).
- **Canvas Walking Camel Loader (`app/camel-loader.tsx`):** Custom procedural 2D canvas animation shown during initial scene loading.
- **About Chamber (`app/about-chamber.tsx`):** Showcases engineering background, core technologies, career highlights, and a limestone relief portrait.
- **Night Sky Layer (`app/night-sky.tsx`):** Procedural starfield and moon backdrop.

## Project Structure

```text
├── app/
│   ├── about-chamber.css             # Styling for the interior About chamber
│   ├── about-chamber.tsx             # Bio, tech stack, and career highlights
│   ├── camel-loader.tsx              # Procedural canvas camel loader
│   ├── globals.css                   # Global styles and scene transitions
│   ├── layout.tsx                    # Root layout, metadata, and Fontsource imports
│   ├── night-sky.tsx                 # Starfield and moon backdrop
│   ├── page.tsx                      # Entry page rendering PyramidHero
│   ├── pyramid-hero.tsx              # Main scroll-driven desert & pyramid experience
│   ├── pyramid-interior-renderer.ts  # Three.js interior scene & renderer
│   ├── pyramid-interior.tsx          # WebGL canvas lifecycle and scroll binding
│   └── pyramid-wall-projection.ts    # Wall projection math for chamber overlay
├── public/
│   └── scene/                        # WebP scene imagery, reliefs, and wind loops
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm (or compatible package manager)

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the portfolio.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

## Author

**Satya Ritesh Bommisetty**  
GitHub: [@satyaritesh](https://github.com/satyaritesh)
