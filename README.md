# Spiegel Portfolio

A living engineering portfolio built with WordPress, Lit, TypeScript, MDUI, and a shared design system. The portfolio demonstrates real applications, accessible interfaces, engineering decisions, and verified professional accomplishments.

**Owner:** Melissa Spiegel  
**Project:** `spiegel-theme`  
**Current milestone:** PORT-001 — Portfolio Foundation  
**Last updated:** December 25, 2026

---

## Start here

> Our goal is a published portfolio, not an endlessly expanding framework.

- [ ] Review the existing theme configuration and confirm a clean baseline.
- [ ] Complete PORT-001 before starting another feature.
- [ ] Publish the initial portfolio with at least two working project demonstrations.

**Current focus:** establish the responsive layout foundation without breaking the existing WordPress editor, MDUI blocks, or component documentation.

## Working agreement

1. Work on one ticket at a time.
2. Create a feature branch for each ticket.
3. Reuse existing components and patterns before creating new ones.
4. Keep styling, application logic, and content responsibilities separate.
5. Test during development, not only at the end.
6. Commit and open a PR when the acceptance criteria are met.
7. Put unrelated ideas in the parking lot; do not implement them during the current ticket.
8. Publish only public, sanitized, and verified work. Never expose employer source code, production data, credentials, internal URLs, or confidential screenshots.

## Architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Content | WordPress | Pages, posts, navigation, publishing |
| Structured content | ACF Pro | Project metadata, case studies, engineering activity |
| Page layout | Bootstrap 6 | Containers, grid, spacing, responsive utilities |
| UI primitives | MDUI | Cards, buttons, dialogs, inputs, menus |
| Interactive features | Lit 3 + TypeScript | Reusable Web Components and application logic |
| Styling | Shared design tokens + scoped CSS | Color, typography, spacing, theming |
| Build | Vite + pnpm | Frontend assets and dependency management |
| Validation | Vitest, Playwright, axe | Unit, browser, accessibility testing |
| Automation | GitHub Actions | Continuous integration |
| App demos | Separate projects | Independent releases, linked or embedded where appropriate |

**Bootstrap decision:** evaluate the pinned Bootstrap 6 prerelease in an isolated branch. Import only layout and utility styles, not competing UI components or JavaScript. Global CSS styles the WordPress light DOM; use explicitly shared scoped styles or CSS custom properties for Lit shadow roots. If the alpha causes compatibility or build problems, retain the existing layout CSS until the integration is stable.

## Existing foundation

The supplied directory tree confirms these files and directories exist. Their behavior has not yet been revalidated in the current portfolio branch.

- [x] WordPress theme structure: `style.css`, `theme.json`, `functions.php`.
- [x] Existing header and footer template parts.
- [x] Existing page, post, archive, landing, documentation, and UI gallery templates.
- [x] MDUI block definitions under `blocks/`.
- [x] Generated MDUI documentation under `generated/mdui-docs/`.
- [x] Reusable content-card and shell blocks.
- [x] Configuration Studio and card configuration assets.
- [x] Lit entry point, components, layouts, and design tokens.
- [x] Existing container, navigation, utility, and showcase CSS.
- [x] Python generation and WordPress setup scripts.
- [x] ACF JSON directory.
- [ ] Verify all existing features build and render correctly before extending them.

Do not regenerate all blocks, replace existing templates, or reorganize hundreds of files as part of the first ticket.

## Roadmap

| Ticket | Deliverable | Release |
| --- | --- | --- |
| PORT-001 | Portfolio foundation and responsive layout | MVP |
| PORT-002 | Structured content types and ACF fields | MVP |
| PORT-003 | Home, project listing, and project detail pages | MVP |
| PORT-004 | Live demonstrations and project case studies | MVP |
| PORT-005 | Component gallery and documentation | MVP |
| PORT-006 | Accessibility and CI validation | MVP |
| PORT-007 | Public portfolio launch | MVP |
| PORT-008 | Private engineering journal and public articles | Next |
| PORT-009 | GitHub activity and daily summary workflow | Next |
| PORT-010 | Resume and interview preparation from verified activity | Later |

---

## MVP checklist — launch the portfolio first

### PORT-001 — Portfolio Foundation

Branch: `feature/port-001-portfolio-foundation`

- [ ] Start the existing Local WordPress site.
- [ ] Inspect Git status, current branch, and existing package scripts.
- [ ] Review `package.json`, `vite.config.ts`, `functions.php`, `theme.json`, `src/main.ts`, and existing style imports.
- [ ] Confirm a baseline production build and verify the frontend/editor.
- [ ] Create the feature branch from the intended, clean baseline.
- [ ] Evaluate a pinned Bootstrap 6 prerelease with layout/utilities only.
- [ ] Integrate Bootstrap into the existing Vite stylesheet pipeline.
- [ ] Review conflicts with `containers.css`, `utilities.css`, the MDUI stylesheet, and WordPress block styles; do not delete working CSS prematurely.
- [ ] Connect layout styling to existing Spiegel design tokens.
- [ ] Verify header, navigation, footer, responsive content widths, and a sample project-card grid.
- [ ] Verify a WordPress block editor preview and a Lit component.
- [ ] Run available validation scripts; document the Bootstrap version and import strategy.
- [ ] Open and merge the PR.

**Acceptance criteria:** existing WordPress pages and blocks still work, navigation is usable on mobile and desktop, the project grid is responsive, no duplicate UI library is loaded, and the production build passes.

### PORT-002 — Structured Content

Branch: `feature/port-002-structured-content`

- [ ] Register or configure a public Project post type (slug: `spiegel_project`).
- [ ] Configure a public Component post type if needed for component documentation; reuse existing generated documentation if it already meets the need.
- [ ] Create a Technology taxonomy for projects and components if useful for filtering.
- [ ] Create ACF project fields: summary, problem, solution, architecture, technology stack, outcomes, GitHub URL, demo URL, screenshot, accessibility/testing notes, and featured flag.
- [ ] Use the existing featured-image and editor fields instead of duplicate ACF fields where practical.
- [ ] Save field definitions as synchronized JSON in `acf-json/` or a documented portable location.
- [ ] Create two sample projects: Resume Studio and Spiegel PDF Studio.
- [ ] Verify that public project fields contain only intended public information.
- [ ] Record content setup steps and exportable definitions in Git.

**Acceptance criteria:** project entries can be created and updated from WordPress admin without modifying PHP or TypeScript. Content registration and fields are reproducible. Use ACF Pro or a small site plugin for portable content types if the existing architecture permits; avoid coupling permanent content to an active theme unnecessarily.

### PORT-003 — Portfolio Pages

- [ ] Confirm existing Home, Projects, UI Gallery, Documentation, About, and Contact pages; reuse pages rather than create duplicates.
- [ ] Update WordPress navigation to point to the portfolio pages.
- [ ] Build the homepage using the existing pattern system and MDUI card primitives.
- [ ] Add a featured-projects section backed by real WordPress content.
- [ ] Create a project archive and single-project template.
- [ ] Add a clear professional introduction and calls to action.
- [ ] Verify mobile layout, page headings, focus indicators, and navigation.

**Acceptance criteria:** visitors can navigate from the homepage to a project detail page, view its problem, solution, and technology stack, and follow its repository or demo link.

### PORT-004 — Live Applications and Case Studies

- [ ] Publish a Resume Studio project entry with a verified screenshot, repository link, and demo link when available.
- [ ] Publish a Spiegel PDF Studio project entry with a verified screenshot, repository link, and demo link when available.
- [ ] Publish a Spiegel UI project entry describing the existing WordPress/MDUI system.
- [ ] Record an architecture decision and testing approach for each featured project.
- [ ] Host working demo apps independently or link directly to their verified hosted URLs.
- [ ] Use synthetic or redacted sample data in public demos.
- [ ] Verify keyboard operation and any client-side file-handling claims.
- [ ] Add other projects only after the first two demonstrations work.

**Acceptance criteria:** at least two project detail pages have working demos or repository links with clear evidence of the implementation. No employer-owned artifacts or personal resume data are exposed.

### PORT-005 — Spiegel UI Component Gallery

- [ ] Reuse the existing `page-ui-gallery.html` and documentation template.
- [ ] Inventory existing generated component documentation and registrations.
- [ ] Display at least five useful MDUI or original Lit components with live examples.
- [ ] Include usage, properties, events, slots, styling, and accessibility information where applicable.
- [ ] Link to upstream MDUI documentation rather than copying entire upstream manuals.
- [ ] Provide examples for relevant keyboard and focus interactions.
- [ ] Keep generated outputs and generator inputs in their established locations.

**Acceptance criteria:** five or more components are demonstrable, documented, and usable from the keyboard. Do not delay launch until every existing component has a perfect documentation page.

### PORT-006 — Validation and CI

- [ ] Inspect the existing scripts and define a repeatable typecheck/build workflow.
- [ ] Add or confirm Vitest for pure TypeScript logic.
- [ ] Add a browser smoke test covering navigation and the projects page.
- [ ] Add axe checks for core public pages.
- [ ] Perform manual keyboard, focus order, zoom, and mobile layout checks.
- [ ] Document any accessibility issues and prioritize blockers before launch.
- [ ] Add or confirm a GitHub Actions workflow that runs available validation on pull requests.
- [ ] Ensure CI configuration does not require private data or commit secrets.
- [ ] Review Actions usage and billing settings before enabling potentially billable runners or jobs.

**Acceptance criteria:** documented validation commands run successfully, the public pages have no known critical blockers, and automated checks complement rather than replace manual accessibility evaluation.

### PORT-007 — Public Launch

- [ ] Choose WordPress hosting and confirm the deployment method.
- [ ] Back up the Local site and database before migration.
- [ ] Deploy the theme and configure production content, media, navigation, and permalinks.
- [ ] Confirm application demo links and public repository links.
- [ ] Verify site HTTPS, contact links, responsive pages, metadata, and 404 behavior.
- [ ] Review the public site for confidential information and unpublished/private content.
- [ ] Verify resume download and contact information are correct and intentional.
- [ ] Tag the first portfolio release.

**MVP is complete when:** someone can visit the site, understand Melissa's engineering focus, explore projects and live demonstrations, browse component documentation, and contact her.

---

## After launch — career knowledge system

### PORT-008 — Engineering Journal

- [ ] Define a private `spiegel_activity` content type or separate private data store.
- [ ] Configure appropriate access rules; private records must not appear in public search, feeds, REST responses, or archives.
- [ ] Define activity fields: date, project, problem, action, result, skills, evidence/reference, reflection, and review status.
- [ ] Add a simple daily entry workflow.
- [ ] Create a separate, explicitly reviewed public article or sanitized case study from eligible entries.
- [ ] Record actual outcomes only; distinguish observations from estimates and planned work.
- [ ] Ensure private work details remain private and follow employer policy.

### PORT-009 — GitHub Activity

- [ ] Connect approved personal/public repositories.
- [ ] Import relevant commits and PR metadata into drafts.
- [ ] Link each activity to verified evidence where appropriate.
- [ ] Add an optional daily or weekly engineering summary.
- [ ] Review imported text before publication; avoid employer repositories unless authorized.

### PORT-010 — Career Intelligence

- [ ] Define an exportable JSON schema for verified professional accomplishments.
- [ ] Allow approved entries to be filtered by skill, project, role, or date.
- [ ] Map job descriptions to actual experience.
- [ ] Generate resume accomplishment suggestions grounded in verified entries.
- [ ] Prepare STAR interview stories from real problems and outcomes.
- [ ] Integrate with Resume Studio or Spiegel PDF Studio through an explicit JSON exchange.
- [ ] Require human review before publishing or exporting generated career content.

## Parking lot — not part of the MVP

Capture ideas here, then return to the active ticket.

- [ ] AI portfolio chatbot
- [ ] Full interactive component playground and code editor
- [ ] More templates and theme variants
- [ ] Automated WordPress pattern builder
- [ ] Design-token editor and theme generator
- [ ] Public accessibility dashboard
- [ ] Full GitHub synchronization
- [ ] Automated resume tailoring and interview question generation beyond PORT-010
- [ ] Monetization and paid tools

Add new ideas as unchecked items; only move them into the roadmap deliberately.

---

## Development workflow

From the existing Local theme directory:

```bash
cd "$HOME/Local Sites/wordpress-ui/app/public/wp-content/themes/spiegel-theme"

git status
git branch --show-current
pnpm run
```

Inspect before changing dependencies:

```bash
for file in package.json vite.config.ts functions.php theme.json src/main.ts src/styles/index.css; do
  printf '\n===== %s =====\n' "$file"
  cat "$file"
done
```

After confirming the baseline branch and a clean working tree, create the first feature branch:

```bash
git switch -c feature/port-001-portfolio-foundation
git push -u origin feature/port-001-portfolio-foundation
```

Run the existing build script during development if it is present:

```bash
pnpm install --frozen-lockfile
pnpm build
```

Run only scripts confirmed in `package.json`. Set up or expand testing in PORT-006; do not assume test tooling from the separate PDF Studio repository is already installed here.

To share the project tree without build output or dependencies on macOS:

```bash
tree -a -L 3 -I 'node_modules|.git|dist|.DS_Store|.vite|.spiegel-backups' | pbcopy
```

To inspect the changes before opening a PR:

```bash
git status --short
git diff
git diff --staged
```

## Definition of done

Every PR should satisfy all applicable items:

- [ ] Scope matches the current ticket; unrelated ideas are parked.
- [ ] Changes are understandable and documented.
- [ ] Existing functionality is preserved.
- [ ] Applicable build, typecheck, and test commands pass.
- [ ] Browser behavior has been checked.
- [ ] Relevant keyboard and accessibility behavior has been checked.
- [ ] No secrets, confidential materials, or unrelated generated artifacts are committed.
- [ ] README checklist and progress log are updated.
- [ ] PR merged or explicitly deferred with a reason.

## Progress log

| Date | Ticket | Outcome / evidence | Next action |
| --- | --- | --- | --- |
| 2026-12-25 | PORT-001 | Reviewed theme directory inventory; existing structure identified | Review configuration and verify baseline |
| YYYY-MM-DD | PORT-XXX | PR link, test result, or documented decision | Next actionable task |

### Daily focus

Update this short section at the start of a coding session:

- **Today's ticket:** PORT-001
- **Today's one goal:** Verify the baseline and decide how to add Bootstrap layout without breaking MDUI.
- **Evidence of completion:** successful baseline build and documented integration approach.
- **Blocked by:** None identified yet.
- **Next session:** Continue the first unchecked PORT-001 task.
