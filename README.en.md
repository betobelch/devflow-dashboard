<div align="center">

# DevFlow · Projects and tasks dashboard

**A dashboard for developers to organize projects and tasks: stats, weekly activity, list and Kanban views, priorities and due dates, all saved in the browser.**

[![Live demo](https://img.shields.io/badge/demo-live-6366F1?style=flat-square)](https://betobelch.github.io/devflow-dashboard/)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Next.js](https://img.shields.io/badge/base-Next.js%20%2B%20shadcn%2Fui-000000?style=flat-square&logo=nextdotjs&logoColor=white)
[![MIT License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

[🇧🇷 Português](README.md) · 🇺🇸 English

**[Open the demo](https://betobelch.github.io/devflow-dashboard/)** · sign in with any email and password (simulated login)

</div>

![DevFlow dashboard in dark theme: cards for active projects, pending tasks, overall progress and completed tasks, a weekly activity chart and lists of projects and tasks](docs/dashboard.png)

> Front-end prototype: the login is simulated and data is stored in the browser's `localStorage`. The interface is in Portuguese.

## The problem

Freelance developers and small teams tend to spread their work across a Kanban board, a to-do list and loose notes.
Full-featured tools (Jira, ClickUp) are heavy for people who just need to know what is overdue, what is a priority and
how much is left to finish each project.

## The solution

A lightweight dark-theme dashboard with the essentials in one place:

- **Dashboard** with active projects, pending tasks, overall progress and completed tasks, a weekly activity chart and lists of projects and tasks with quick creation.
- **Projects** with a status (planning, in progress, done) and a progress bar.
- **Tasks** as a **list or Kanban board**, with priority (high, medium, low), due dates with overdue highlighting, filters by priority and project, search, editing and deletion.
- **Notifications**, **settings** (light, dark or system theme and preferences) and a simulated **sign-in and sign-up** flow that redirects when there is no user.
- **Data persisted in the browser:** projects, tasks and preferences survive a page reload.

| | |
|---|---|
| ![Task list with filters, counters and priorities](docs/tasks.png) | ![Projects page](docs/projects.png) |

## Tech stack

| Part | What was used |
|---|---|
| Interface running today | HTML, CSS and vanilla JavaScript in `public/` (one page per section, state in `localStorage`) |
| Foundation for the next version | Next.js (App Router), TypeScript, Tailwind CSS and shadcn/ui (Radix) components, already installed in `app/` and `components/ui/` |
| Demo hosting | GitHub Pages |

## Results

- **Live demo** at [betobelch.github.io/devflow-dashboard](https://betobelch.github.io/devflow-dashboard/). The address used to return a 404 because the page lived in `public/`; the root now redirects to the app.
- **No console errors:** the dashboard, projects, tasks, settings, sign-in and sign-up pages were checked in the browser. The projects, tasks and settings pages had JavaScript errors (the dashboard script looked for elements that only exist on the dashboard); they were fixed.
- **Six working screens** with project and task CRUD, Kanban and filters, with no server or database.

## Running locally

Nothing to install to see the interface: open `public/login.html` in a browser or serve the folder.

```bash
npx serve public
# or: python3 -m http.server 3000 --directory public
```

Sign in with any email and password. To start fresh, clear the site's `localStorage` in the browser.

The Next.js foundation (`app/`, `components/ui/`) uses `pnpm install` and `pnpm dev`, but it has no pages of its own
yet: the complete interface is in `public/`.

## Roadmap

- Move the screens in `public/` into Next.js pages using the shadcn/ui components already installed.
- Real authentication and a database (e.g. Auth.js + PostgreSQL) instead of the simulated login and `localStorage`.
- Global search, automatic progress based on task status, and PWA support.

## Project structure

```
index.html            redirects to public/ (GitHub Pages)
public/
  login.html, register.html     sign-in and sign-up (simulated)
  index.html, dashboard.js      dashboard
  projects.html, projects.js    projects
  tasks.html, tasks.js          tasks (list and Kanban)
  settings.html, settings.js    settings
  script.js, auth.js            state, navigation and simulated auth
  styles.css                    dark theme
app/, components/ui/  Next.js + shadcn/ui foundation for the next version
docs/                 screenshots and development notes (historico/)
```

## License

[MIT](LICENSE).

---

<div align="center">

Made by **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
