import { XMAS } from './stories.js';

const GUTLY = XMAS ? '/assets/gutly/xmas' : '/assets/gutly';

export const codingMasteryData = [
  {
    id: "c",
    logoKey: "c",
    name: "C Programming",
    shortName: "C",
    tag: "SYSTEMS & MEMORY",
    level: "Core Systems Architecture",
    icon: "01",
    brandColor: "#00599C",
    description: "Low-level systems programming with a strong foundation in manual memory management, pointer arithmetic, struct memory layout, and hardware-adjacent efficiency.",
    keyConcepts: [
      "Pointer Arithmetic & References",
      "Manual Memory Allocation (malloc, realloc, free)",
      "Dynamic Data Structures (Linked Lists, Trees)",
      "File I/O Buffers & POSIX Fundamentals"
    ],
    snippetName: "memory_manager.c",
    code: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int id;
    int value;
    struct Node* next;
} Node;

Node* create_node(int id, int value) {
    Node* n = (Node*)malloc(sizeof(Node));
    if (!n) return NULL;
    n->id = id;
    n->value = value;
    n->next = NULL;
    return n;
}

int main(void) {
    Node* head = create_node(1, 42);
    head->next = create_node(2, 84);

    printf("[C_SYS] Node[#%d] at %p -> val: %d\\n", head->id, (void*)head, head->value);
    printf("[C_SYS] Node[#%d] at %p -> val: %d\\n", head->next->id, (void*)head->next, head->next->value);

    // Memory clean up
    free(head->next);
    free(head);
    printf("[C_SYS] Memory released cleanly. No leaks.\\n");
    return 0;
} `,
    simulatedOutput: `$ gcc -Wall -O2 memory_manager.c -o mem_mgr && ./mem_mgr
[C_SYS] Node[#1] at 0x7ffd5820a010 -> val: 42
[C_SYS] Node[#2] at 0x7ffd5820a030 -> val: 84
[C_SYS] Memory released cleanly. No leaks.
[EXEC] Process finished with exit code 0.`
  },
  {
    id: "cpp",
    logoKey: "cpp",
    name: "C++",
    shortName: "C++",
    tag: "OBJECT-ORIENTED & STL",
    level: "Advanced OOP & Algorithms",
    icon: "02",
    brandColor: "#004482",
    description: "Modern object-oriented software engineering leveraging STL containers, smart pointers, RAII lifetime guarantees, templates, and algorithmic problem solving.",
    keyConcepts: [
      "Object-Oriented Architecture (Encapsulation, Polymorphism)",
      "Standard Template Library (vector, map, set, algorithms)",
      "Smart Pointers & RAII Memory Safety (std::unique_ptr, shared_ptr)",
      "Template Metaprogramming & Modern C++ Standards"
    ],
    snippetName: "engine_controller.cpp",
    code: `#include <iostream>
#include <vector>
#include <memory>
#include <string>
#include <numeric>

class DataPipeline {
private:
    std::string pipelineName;
    std::vector<int> streamMetrics;
public:
    DataPipeline(std::string name, std::initializer_list<int> metrics)
        : pipelineName(std::move(name)), streamMetrics(metrics) {}

    [[nodiscard]] double computeThroughput() const {
        if (streamMetrics.empty()) return 0.0;
        int total = std::accumulate(streamMetrics.begin(), streamMetrics.end(), 0);
        return static_cast<double>(total) / streamMetrics.size();
    }

    void inspect() const {
        std::cout << "[CPP_STL] Pipeline: " << pipelineName 
                  << " | Avg Throughput: " << computeThroughput() << " MB/s\\n";
    }
};

int main() {
    auto pipeline = std::make_unique<DataPipeline>("SysStream-01", std::initializer_list<int>{128, 142, 135, 150});
    pipeline->inspect();
    std::cout << "[CPP_STL] Resource managed via RAII unique_ptr.\\n";
    return 0;
}`,
    simulatedOutput: `$ g++ -std=c++20 -O2 engine_controller.cpp -o engine && ./engine
[CPP_STL] Pipeline: SysStream-01 | Avg Throughput: 138.75 MB/s
[CPP_STL] Resource managed via RAII unique_ptr.
[EXEC] Process exited normally (0).`
  },
  {
    id: "html",
    logoKey: "html",
    name: "HTML5",
    shortName: "HTML5",
    tag: "SEMANTIC WEB ARCHITECTURE",
    level: "Modern Semantic Standards",
    icon: "03",
    brandColor: "#E34F26",
    description: "Structuring web applications with strict semantic HTML5, clean document outlines, accessibility standards (WCAG), and responsive landmark elements.",
    keyConcepts: [
      "Semantic Landmark Elements (<header>, <nav>, <main>, <article>)",
      "Accessibility & ARIA Roles (a11y standards)",
      "SEO Metadata, Open Graph & Structured Data",
      "Mobile-First Responsive Document Viewports"
    ],
    snippetName: "semantic_portfolio.html",
    code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wilyman Heagan | SWE & Creative</title>
  </head>
  <body>
    <header class="retro-header">
      <nav aria-label="Primary Navigation">
        <a href="#about" class="nav-item">About</a>
        <a href="#code-lab" class="nav-item">Coding Lab</a>
        <a href="#projects" class="nav-item">Projects</a>
      </nav>
    </header>
    <main id="main-content">
      <article class="code-showcase" role="region" aria-label="Coding Lab">
        <pre><code class="language-c">printf("Hello, World!\\n");</code></pre>
      </article>
    </main>
  </body>
</html>`,
    simulatedOutput: `[DOM Inspector] Parsing HTML5 document tree...
✓ DOCTYPE html (HTML5 Living Standard)
✓ Semantic landmark tags: <header>, <nav>, <main>, <article>
✓ Viewport meta configured for mobile-first responsiveness
✓ Accessibility audit: 100% WCAG AA compliant`
  },
  {
    id: "css",
    logoKey: "css",
    name: "CSS3",
    shortName: "CSS3",
    tag: "RESPONSIVE LAYOUTS & UI",
    level: "Modern Design Systems",
    icon: "04",
    brandColor: "#1572B6",
    description: "Designing modern cyber-retro aesthetics, responsive flexbox and CSS grids, custom properties, glassmorphism, and hardware-accelerated animations.",
    keyConcepts: [
      "CSS Grid & Flexbox Responsive Systems",
      "Custom Properties / CSS Variables for Theming",
      "Micro-animations & 3D Retro Drop Shadows",
      "Media Queries & Fluid Typography"
    ],
    snippetName: "cyber_retro.css",
    code: `:root {
  --bg-main: #0a0a0c;
  --accent-lime: #bef264;
  --border-retro: 2px solid #ffffff;
}

.retro-window-card {
  display: flex;
  flex-direction: column;
  border: var(--border-retro);
  box-shadow: 6px 6px 0px #ffffff;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.retro-window-card:hover {
  transform: translate(-3px, -3px);
  box-shadow: 9px 9px 0px var(--accent-lime);
}`,
    simulatedOutput: `[CSS Engine] Stylesheet parsed and validated.
✓ Responsive media queries compiled.
✓ Theme variable tokens mapped: 18 variables.
✓ Hardware accelerated 3D transform active.`
  },
  {
    id: "js",
    logoKey: "js",
    name: "JavaScript (ES6+)",
    shortName: "JavaScript",
    tag: "DYNAMIC LOGIC & APPS",
    level: "Frontend & Runtime Logic",
    icon: "05",
    brandColor: "#F7DF1E",
    description: "Modern ECMAScript logic, asynchronous promises, DOM manipulation, interactive sound synthesis, state management, and full-stack component ecosystems.",
    keyConcepts: [
      "ES6+ Modern Syntax (Arrow functions, Destructuring, Modules)",
      "Asynchronous Runtime & Promises (fetch, async/await)",
      "Interactive DOM Manipulation & Event Listeners",
      "Web Audio API Synthesis & Oscillator Nodes"
    ],
    snippetName: "terminal_engine.js",
    code: `const runSimulation = async (compilerName, sourceFile) => {
  console.log(\`[SYS] Spawning compiler: \${compilerName} for \${sourceFile}...\`);
  
  const processResult = await new Promise((resolve) => {
    setTimeout(() => {
      resolve({ exitCode: 0, status: 'SUCCESS' });
    }, 400);
  });

  return \`✓ Compilation \${processResult.status} (code \${processResult.exitCode})\`;
};

// Execute engine
runSimulation('gcc', 'linked_list.c').then(console.log);`,
    simulatedOutput: `[V8 Runtime] Executing terminal_engine.js...
[SYS] Spawning compiler: gcc for linked_list.c...
✓ Compilation SUCCESS (code 0)
[EXEC] Memory heap used: 14.2 MB.`
  },
  {
    id: "react",
    logoKey: "react",
    name: "React 19",
    shortName: "React",
    tag: "COMPONENT ARCHITECTURE & SPA",
    level: "Modern Web & App Framework",
    icon: "06",
    brandColor: "#61DAFB",
    description: "Building reactive, high-performance Single-Page Applications (SPA) with React 19, custom hooks, virtual DOM reconciliation, and interactive component state pipelines.",
    keyConcepts: [
      "React 19 Hooks (useState, useEffect, useContext, useMemo)",
      "Component-Driven UI Architecture & Lifecycle",
      "Virtual DOM Reconciliation & High-Frequency Rendering",
      "Web Audio Sound Synthesis & Realtime Typewriter Systems"
    ],
    snippetName: "InteractivePortfolio.jsx",
    code: `import React, { useState, useEffect } from 'react';

export default function InteractiveApp() {
  const [activeSession, setActiveSession] = useState('ONLINE');
  const [latency, setLatency] = useState(14);

  useEffect(() => {
    const pinger = setInterval(() => {
      setLatency(prev => 10 + Math.floor(Math.random() * 8));
    }, 2000);
    return () => clearInterval(pinger);
  }, []);

  return (
    <div className="retro-terminal p-4 rounded-xl border">
      <div className="status-pill text-emerald-400">ENGINE: {activeSession}</div>
      <div className="latency-text font-mono text-xs">LATENCY: {latency}ms</div>
    </div>
  );
}`,
    simulatedOutput: `[React Engine] Component mounted to #root.
✓ Virtual DOM reconciled with 0 wasted renders.
✓ Context Provider initialized: ProjectsProvider.
✓ Reactive hooks connected: [useState, useEffect].`
  },
  {
    id: "tailwind",
    logoKey: "tailwind",
    name: "Tailwind CSS",
    shortName: "Tailwind",
    tag: "RESPONSIVE UI & DESIGN SYSTEM",
    level: "Utility-First CSS & Theming",
    icon: "07",
    brandColor: "#38BDF8",
    description: "Architecting modern cyber-retro design systems using Tailwind CSS v4, custom theme tokens, hardware-accelerated animations, responsive breakpoints, and tactile Mac UI controls.",
    keyConcepts: [
      "Utility-First Atomic Styling & JIT Compiler Engine",
      "Custom Theme Variables & Dual Cyber / Cream Palettes",
      "Hardware-Accelerated 3D Transforms & Drop Shadows",
      "Mobile-First Responsive Layouts (sm, md, lg, xl)"
    ],
    snippetName: "theme.css",
    code: `@import "tailwindcss";

@layer components {
  .retro-window-card {
    @apply border-2 border-white rounded-2xl bg-neutral-900;
    box-shadow: 6px 6px 0px rgba(255, 255, 255, 0.9);
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .retro-window-card:hover {
    transform: translate(-2px, -2px);
    box-shadow: 8px 8px 0px #10b981;
  }
}`,
    simulatedOutput: `[Tailwind Engine] JIT compiler generated stylesheet in 14ms.
✓ Responsive media queries compiled: [sm, md, lg, xl].
✓ Dark & Light theme tokens active.
✓ 0 unused CSS rules shipped to production bundle.`
  },
  {
    id: "vite",
    logoKey: "vite",
    name: "Vite",
    shortName: "Vite",
    tag: "NEXT-GEN FRONTEND TOOLING",
    level: "Build Engine & Fast HMR",
    icon: "08",
    brandColor: "#BD34FE",
    description: "High-speed developer tooling powered by native ES modules, instant Hot Module Replacement (HMR), optimized Rollup production bundling, and fast static builds.",
    keyConcepts: [
      "Native ES Modules (ESM) Dev Server with Sub-Second Start",
      "Instant Hot Module Replacement (HMR) State Preservation",
      "Optimized Rollup Production Bundling & Code Splitting",
      "Asset Processing & Automated Firebase Deployment Pipelines"
    ],
    snippetName: "vite.config.js",
    code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 5173,
    host: true
  }
});`,
    simulatedOutput: `[VITE v8.2.0] ready in 184 ms
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
✓ 12 modules transformed via HMR in 8ms.`
  },
  {
    id: "firebase",
    logoKey: "firebase",
    name: "Firebase",
    shortName: "Firebase",
    tag: "CLOUD NO-SQL & HOSTING",
    level: "Backend-as-a-Service (BaaS)",
    icon: "09",
    brandColor: "#FFA000",
    description: "Cloud database and hosting platform utilizing Cloud Firestore realtime listeners, automatic offline-first caching, global CDN hosting, and declarative security rules.",
    keyConcepts: [
      "Cloud Firestore Realtime Document Synchronization",
      "Offline-First Caching & Dual LocalStorage Fallbacks",
      "Firebase Hosting Worldwide Edge CDN Distribution",
      "Declarative Firestore Security Rules & Access Control"
    ],
    snippetName: "firestore.rules",
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /projects/{projectId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /languages/{langId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}`,
    simulatedOutput: `[Firebase SDK] Initializing Firestore connection...
✓ Firestore channel established: ws-ready.
✓ Realtime listeners active on ['projects', 'languages'].
✓ Firebase Hosting target: https://heagan-porto.web.app (Online).`
  }
];

export const projectsData = [
  {
    id: "wilyman-kitchen-web",
    name: "Wilyman Kitchen Admin Web",
    category: "software",
    techStack: ["HTML", "React"],
    subtitle: "Software Engineer",
    yearRole: "2026",
    overview: "A simple and user-friendly admin panel designed to help Wilyman Kitchen manage orders, pre-orders, baking schedules, and customer information. It helps staff keep daily operations organized and makes it easier to track orders and customers in one place.",
    keyResults: ["Faster order management", "Easier pre-order scheduling", "Better customer tracking", "More organized bakery operations"],
    image: "/assets/wilyman-kitchen/kitchen_1.jpg",
    images: [
      "/assets/wilyman-kitchen/kitchen_1.jpg",
      "/assets/wilyman-kitchen/kitchen_2.jpg",
      "/assets/wilyman-kitchen/kitchen_3.jpg",
      "/assets/wilyman-kitchen/kitchen_4.jpg"
    ]
  },
  {
    id: "lovi",
    name: "Lovi",
    category: "software",
    techStack: ["React", "Three.js", "Firebase", "PeerJS", "Vite"],
    subtitle: "Web app",
    yearRole: "2026",
    overview: "A shared home for couples in a long-distance relationship. Two people meet in the same 3D room, play games across two phones, listen to songs in step, and keep their photos and letters in one place.",
    keyResults: ["A 3D room you walk around together", "Six games for two phones", "Music and videos that stay in step", "Photobooth, letters, and time capsules"],
    liveUrl: "https://lovi-73a1e.web.app",
    image: "/assets/lovi/lovi_home.jpg",
    images: [
      "/assets/lovi/lovi_home.jpg",
      "/assets/lovi/lovi_games.jpg",
      "/assets/lovi/lovi_music.jpg",
      "/assets/lovi/lovi_room.jpg",
      "/assets/lovi/lovi_photobooth.jpg"
    ]
  },
  {
    id: "gutly",
    name: "Gutly",
    category: "software",
    techStack: ["JavaScript", "Firebase", "Vite", "Vercel", "Push notifications"],
    subtitle: "Web app",
    yearRole: "2026",
    overview: "A friendly poop counter and gut health tracker that installs on your phone like an app. Log a visit in two taps, watch your calendar fill up, and read in plain words how your gut is doing. You can also add friends, compare calendars and battle for the best streak.",
    keyResults: ["Calendar, streaks, and a gut health score", "Friends, chat, and head-to-head battles", "Sign in with Google and use it on any device", "Snow and snowmen to play with at Christmas"],
    liveUrl: "https://gutly-app.vercel.app",
    image: `${GUTLY}/home.jpg`,
    images: ["home", "calendar", "insights", "friends"].map((screen) => `${GUTLY}/${screen}.jpg`)
  },
  {
    id: "natal-ppim",
    name: "Natal PPIM 2026",
    category: "creative",
    techStack: ["Photography", "Videography", "Video editing", "Event coverage"],
    subtitle: "Photography and recap film",
    yearRole: "2026",
    overview: "Photos and a recap film for the Christmas celebration of PPIM, the Indonesian students' association in Malaysia. I covered the worship, candlelight, performances, and lucky draw, along with a community visit, then edited the evening into a 90 second film.",
    keyResults: ["A 90 second recap film", "Edited photo sets of the evening and the community visit"],
    video: { src: "/assets/natal/natal_recap.mp4", preview: "/assets/natal/natal_preview.mp4", poster: "/assets/natal/natal_poster.jpg" },
    image: "/assets/natal/natal_1.jpg",
    images: [
      "/assets/natal/natal_1.jpg",
      "/assets/natal/natal_2.jpg",
      "/assets/natal/natal_3.jpg",
      "/assets/natal/natal_4.jpg",
      "/assets/natal/natal_5.jpg",
      "/assets/natal/natal_6.jpg",
      "/assets/natal/natal_7.jpg",
      "/assets/natal/natal_8.jpg",
      "/assets/natal/natal_9.jpg",
      "/assets/natal/natal_10.jpg"
    ]
  },
  {
    id: "spotlight",
    name: "Sportlight Community Service",
    category: "creative",
    techStack: ["PGVG", "Media Production", "Photography", "Leadership", "Event Management"],
    subtitle: "MPU Course Project",
    yearRole: "2026 • ROLE: HEAD OF PGVG",
    overview: "Managed the visual documentation and media production for the Sportlight Community Service project. Coordinated the PGVG team to capture event highlights, create promotional content, and preserve meaningful moments throughout the program.",
    keyResults: [
      "Directed a team of photographers, videographers, and designers during the project.",
      "Produced high-quality visual content for event promotion and documentation.",
      "Ensured comprehensive coverage of community service activities from preparation to completion.",
      "Contributed to increasing event visibility through engaging digital media."
    ],
    image: "/assets/spotlight/spotlight_1.jpg",
    images: [
      "/assets/spotlight/spotlight_1.jpg",
      "/assets/spotlight/spotlight_2.jpg",
      "/assets/spotlight/spotlight_3.jpg",
      "/assets/spotlight/spotlight_4.jpg",
      "/assets/spotlight/spotlight_5.jpg",
      "/assets/spotlight/spotlight_6.jpg"
    ],
    imageAlt: "Sportlight Community Service photography"
  },
  {
    id: "global-carnival",
    name: "Global Carnival",
    category: "creative",
    techStack: ["PGVG", "Videography", "Creative Media", "Graphic Design"],
    subtitle: "Under ISA",
    yearRole: "2026 • ROLE: PGVG MEMBER",
    overview: "Contributed as a Photography, Videography, and Graphic Design (PGVG) committee member for the Global Carnival. Assisted in capturing event highlights, cultural performances, and festival activities while supporting the production of promotional and documentation materials.",
    keyResults: [
      "Captured photos and videos of cultural performances and event activities.",
      "Assisted in producing visual content for social media and event documentation.",
      "Collaborated with the PGVG team to ensure complete media coverage throughout the event.",
      "Contributed to the successful promotion and archival of the Global Carnival."
    ],
    image: "/assets/global_carnival/gc_1.jpg",
    images: [
      "/assets/global_carnival/gc_1.jpg",
      "/assets/global_carnival/gc_2.jpg",
      "/assets/global_carnival/gc_3.jpg",
      "/assets/global_carnival/gc_4.jpg",
      "/assets/global_carnival/gc_5.jpg"
    ],
    imageAlt: "Global Carnival photography"
  },
  {
    id: "scds",
    name: "Student Council Of Data Science (SCDS)",
    category: "creative",
    techStack: ["PGVG", "Event Coverage", "Digital Archiving", "Leadership"],
    subtitle: "",
    yearRole: "2025 - 2026 • HEAD OF PGVG",
    overview: "Led the Photography, Videography, and Graphic Design (PGVG) team for the Student Council Data Science (SCDS). Managed media coverage for major student council events, including the Dean's List Recognition Ceremony and Coffee Talk sessions, while coordinating visual content for event promotion and documentation.",
    keyResults: [
      "Led the PGVG team in planning and executing event media coverage.",
      "Documented the Dean's List Recognition Ceremony through professional photography and videography.",
      "Produced visual content for Coffee Talk events and other student council activities.",
      "Delivered promotional and documentation materials for social media, reports, and future event archives."
    ],
    image: "/assets/scds/scds_1.jpg",
    images: [
      "/assets/scds/scds_1.jpg",
      "/assets/scds/scds_2.jpg",
      "/assets/scds/scds_3.jpg",
      "/assets/scds/scds_4.jpg"
    ],
    imageAlt: "Student Council Of Data Science (SCDS) photo"
  }
];
