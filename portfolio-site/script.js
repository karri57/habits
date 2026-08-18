"use strict";

/* =========================================================================
   1. MENU BAR CLOCK
   ========================================================================= */

function tickClock() {
  const el = document.getElementById("clock");
  if (!el) return;
  const now = new Date();
  const h = now.getHours() % 12 || 12;
  const m = String(now.getMinutes()).padStart(2, "0");
  const ampm = now.getHours() >= 12 ? "PM" : "AM";
  el.textContent = `${h}:${m} ${ampm}`;
}
tickClock();
setInterval(tickClock, 15000);

/* =========================================================================
   2. WINDOW MANAGER
   ========================================================================= */

const windowsLayer = document.getElementById("windowsLayer");
let zCounter = 10;
const openWindows = {}; // appId -> window element

function focusWindow(win) {
  zCounter += 1;
  win.style.zIndex = zCounter;
}

function createWindow({ id, title, bodyHTML, x = 60, y = 40, w = 480, h = 360 }) {
  if (openWindows[id]) {
    const existing = openWindows[id];
    existing.classList.remove("minimized");
    focusWindow(existing);
    return existing;
  }

  const win = document.createElement("div");
  win.className = "app-window";
  win.style.left = x + "px";
  win.style.top = y + "px";
  win.style.width = w + "px";
  win.style.height = h + "px";
  if (id === "terminal") win.classList.add("terminal-window");

  win.innerHTML = `
    <div class="window-titlebar">
      <div class="traffic-lights">
        <button class="tl-dot tl-close" title="Close"></button>
        <button class="tl-dot tl-min" title="Minimize"></button>
        <button class="tl-dot tl-zoom" title="Zoom"></button>
      </div>
      <div class="window-title">${title}</div>
    </div>
    <div class="window-body">${bodyHTML}</div>
  `;

  win.querySelector(".tl-close").addEventListener("click", () => {
    win.remove();
    delete openWindows[id];
  });
  win.querySelector(".tl-min").addEventListener("click", () => {
    win.classList.add("minimized");
  });
  win.querySelector(".tl-zoom").addEventListener("click", () => {
    win.classList.toggle("zoomed");
    if (win.classList.contains("zoomed")) {
      win.dataset.prevStyle = win.getAttribute("style");
      win.style.left = "20px";
      win.style.top = "20px";
      win.style.width = "1240px";
      win.style.height = "740px";
    } else if (win.dataset.prevStyle) {
      win.setAttribute("style", win.dataset.prevStyle);
    }
  });

  win.addEventListener("pointerdown", () => focusWindow(win));

  const titlebar = win.querySelector(".window-titlebar");
  titlebar.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".tl-dot")) return;
    focusWindow(win);
    const startX = e.clientX, startY = e.clientY;
    const startLeft = parseFloat(win.style.left) || 0;
    const startTop = parseFloat(win.style.top) || 0;
    titlebar.setPointerCapture(e.pointerId);

    function move(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      win.style.left = Math.max(0, startLeft + dx) + "px";
      win.style.top = Math.max(0, startTop + dy) + "px";
    }
    function up() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });

  windowsLayer.appendChild(win);
  openWindows[id] = win;
  focusWindow(win);
  return win;
}

/* =========================================================================
   3. APP CONTENT
   ========================================================================= */

function openProjectDetail(project) {
  createWindow({
    id: "project-" + project.id,
    title: project.title,
    x: 220,
    y: 120,
    w: 460,
    h: 320,
    bodyHTML: `
      <h2>${project.title}</h2>
      <p class="fill-in">${project.summary}</p>
      <h3>What it does</h3>
      <p class="fill-in">${project.details}</p>
      <p><a href="${project.link}" target="_blank" rel="noopener">View project ↗</a></p>
    `,
  });
}

const PROJECTS = [
  {
    id: "p1",
    icon: "🛍️",
    title: "Shopify Build",
    sub: "E-commerce",
    summary: "Describe this Shopify project here — what the store does and who it's for.",
    details: "Swap in the real details: theme customization, apps built, results.",
    link: "#",
  },
  {
    id: "p2",
    icon: "📈",
    title: "Trading Tool",
    sub: "Finance",
    summary: "Describe this trading/strategy project here.",
    details: "Swap in the real details: what it analyzes, tech used, outcomes.",
    link: "#",
  },
  {
    id: "p3",
    icon: "📱",
    title: "Mobile App",
    sub: "iOS / Android",
    summary: "Describe this mobile app project here.",
    details: "Swap in the real details: platform, features, screenshots/link.",
    link: "#",
  },
  {
    id: "p4",
    icon: "✨",
    title: "Add Your Own",
    sub: "New project",
    summary: "Edit the PROJECTS array in script.js to add more project cards.",
    details: "Each card can open its own detail window like this one.",
    link: "#",
  },
];

const APPS = {
  about: {
    title: "About Me",
    w: 460,
    h: 380,
    x: 90,
    y: 70,
    bodyHTML: `
      <h2>Hi, I'm <span class="fill-in">Your Name</span> 👋</h2>
      <p class="fill-in">
        This is your bio. Talk about who you are, what you build, and what
        you're into — e.g. Shopify development, trading strategy, mobile apps.
      </p>
      <h3>What I do</h3>
      <ul>
        <li class="fill-in">Skill or focus area one</li>
        <li class="fill-in">Skill or focus area two</li>
        <li class="fill-in">Skill or focus area three</li>
      </ul>
      <p class="fill-in">Edit this content in the APPS.about object in script.js.</p>
    `,
  },
  resume: {
    title: "Resume.pdf",
    w: 480,
    h: 420,
    x: 140,
    y: 90,
    bodyHTML: `
      <h2 class="fill-in">Your Name — Resume</h2>
      <h3>Experience</h3>
      <p class="fill-in"><strong>Role</strong> — Company (Year–Year)<br>What you did, in one or two lines.</p>
      <p class="fill-in"><strong>Role</strong> — Company (Year–Year)<br>What you did, in one or two lines.</p>
      <h3>Skills</h3>
      <p class="fill-in">List your key skills / tools here.</p>
      <p><a href="assets/resume.pdf" target="_blank" rel="noopener">Open full resume PDF ↗</a></p>
      <p class="fill-in">(Add your real resume as assets/resume.pdf and link it above.)</p>
    `,
  },
  projects: {
    title: "Projects",
    w: 520,
    h: 400,
    x: 180,
    y: 60,
    bodyHTML: `
      <h2>Projects</h2>
      <div class="project-grid" id="projectGrid"></div>
    `,
  },
};

function openApp(appId) {
  if (appId === "projects") {
    const win = createWindow({ id: "projects", ...APPS.projects });
    const grid = win.querySelector("#projectGrid");
    if (grid && !grid.dataset.filled) {
      grid.dataset.filled = "1";
      grid.innerHTML = PROJECTS.map(
        (p) => `
        <button class="project-card" data-project="${p.id}">
          <div class="p-icon">${p.icon}</div>
          <div class="p-title">${p.title}</div>
          <div class="p-sub">${p.sub}</div>
        </button>`
      ).join("");
      grid.querySelectorAll(".project-card").forEach((card) => {
        card.addEventListener("click", () => {
          const proj = PROJECTS.find((p) => p.id === card.dataset.project);
          if (proj) openProjectDetail(proj);
        });
      });
    }
    return;
  }

  if (appId === "terminal") {
    openTerminal();
    return;
  }

  const app = APPS[appId];
  if (app) createWindow({ id: appId, ...app });
}

document.querySelectorAll("[data-app]").forEach((btn) => {
  btn.addEventListener("click", () => openApp(btn.dataset.app));
});

/* ---- Terminal app ---- */

const TERMINAL_LINKS = {
  email: "you@example.com",
  github: "https://github.com/yourhandle",
  linkedin: "https://linkedin.com/in/yourhandle",
};

function terminalHelp() {
  return [
    "Available commands:",
    "  help       show this list",
    "  about      short bio",
    "  projects   list projects",
    "  resume     link to resume",
    "  contact    email & social links",
    "  whoami     one-liner",
    "  clear      clear the screen",
  ].join("\n");
}

function runTerminalCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  switch (cmd) {
    case "":
      return "";
    case "help":
      return terminalHelp();
    case "about":
      return "Your Name — edit APPS.about / TERMINAL copy in script.js to fill this in.";
    case "projects":
      return PROJECTS.map((p) => `- ${p.title}: ${p.summary}`).join("\n");
    case "resume":
      return "Resume: assets/resume.pdf (add the real file, then open Resume.pdf on the desktop)";
    case "contact":
      return `Email: ${TERMINAL_LINKS.email}\nGitHub: ${TERMINAL_LINKS.github}\nLinkedIn: ${TERMINAL_LINKS.linkedin}`;
    case "whoami":
      return "a developer who put their whole portfolio inside a photo of their laptop.";
    case "clear":
      return "__CLEAR__";
    default:
      return `command not found: ${cmd} (try "help")`;
  }
}

function openTerminal() {
  const win = createWindow({
    id: "terminal",
    title: "Terminal — zsh",
    w: 520,
    h: 340,
    x: 260,
    y: 160,
    bodyHTML: `
      <div class="terminal-output" id="termOutput">Last login: today
Type "help" to see what this terminal can do.
</div>
      <div class="terminal-input-row">
        <span class="terminal-prompt">visitor@portfolio ~ %</span>
        <input class="terminal-input" id="termInput" autocomplete="off" spellcheck="false">
      </div>
    `,
  });

  const input = win.querySelector("#termInput");
  const output = win.querySelector("#termOutput");
  if (!input || input.dataset.bound) return;
  input.dataset.bound = "1";

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const value = input.value;
    const result = runTerminalCommand(value);
    if (result === "__CLEAR__") {
      output.textContent = "";
    } else {
      output.textContent += `\nvisitor@portfolio ~ % ${value}\n${result}\n`;
    }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  });

  setTimeout(() => input.focus(), 50);
}

/* Open the About window by default so the desktop doesn't look empty */
window.addEventListener("load", () => {
  setTimeout(() => openApp("about"), 300);
});
