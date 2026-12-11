# Spec Delta

## Purpose

Define o conteúdo, a ordem e o comportamento das seções da home do portfólio no design v2 "Retrowave Neon Horizon", em desktop e mobile, nos dois idiomas.

## ADDED Requirements

### Requirement: Section order
The home SHALL render, in this order: hero, technology ticker, About, AI, Stack, Projects & Cases, Experience, Contact and footer, each section reachable by a stable anchor id.

#### Scenario: Anchors present
- **WHEN** the home HTML is inspected
- **THEN** sections with ids `sobre`, `ia`, `stack`, `projetos`, `experiencia` and `contato` exist in that order (same ids in both languages)

### Requirement: Hero identity in real text
The hero SHALL present the name "Eduardo Drozda" as the page's only `h1` in server-rendered text, followed by the headline (Software Engineer · Full Stack · AI Engineer), an availability badge and a one-paragraph summary.

#### Scenario: Name readable without JavaScript
- **WHEN** the home is fetched without executing JavaScript
- **THEN** the `h1` text content is "Eduardo Drozda" and the summary paragraph is present in the HTML

#### Scenario: Single h1
- **WHEN** the home HTML is inspected
- **THEN** exactly one `h1` element exists

### Requirement: Hero calls to action
The hero SHALL offer, in priority order, a primary action to view projects (scrolls to `#projetos`), a secondary action that downloads the resume PDF of the current language, and links to GitHub and LinkedIn that open in a new tab with `rel="noopener noreferrer"`.

#### Scenario: Primary action
- **WHEN** the visitor activates "Ver projetos"
- **THEN** the page scrolls to the Projects section and the URL hash becomes `#projetos`

#### Scenario: Resume download by language
- **WHEN** the visitor activates the resume action on `/` or on `/en`
- **THEN** the browser downloads `/files/Eduardo_Drozda_PT_BR.pdf` or `/files/Eduardo_Drozda_EN.pdf` respectively

#### Scenario: Mobile hero actions
- **WHEN** the viewport is narrower than 768px
- **THEN** the hero shows the primary action filling the width beside a compact resume action, and social links move to the menu and Contact section

### Requirement: About section
The About section SHALL show the animated VHS profile media, a location caption, the bio, exactly three equally sized metric cards from the content source, the code card and the quote by Dan Tocchini.

#### Scenario: Equal metric cards
- **WHEN** the About section renders at any supported viewport
- **THEN** the three metric cards have identical width and height

#### Scenario: Profile media alternative
- **WHEN** the profile media is rendered
- **THEN** it has a text alternative describing Eduardo's portrait and a static poster is shown until or instead of playback

### Requirement: AI section
The AI section SHALL show the workflow terminal, the human-in-the-loop pipeline (spec, plan, code, test, review, ship with human checkpoints distinguished from agent steps), six AI capability cards and three working principles.

#### Scenario: Capability cards on desktop
- **WHEN** the viewport is at least 1024px wide
- **THEN** the six capability cards are displayed in a two-column grid

#### Scenario: Capability carousel on mobile
- **WHEN** the viewport is narrower than 768px
- **THEN** the cards are shown in a horizontally scrollable carousel with snap points and a position indicator, and every card remains reachable by keyboard

### Requirement: Stack section
The Stack section SHALL show six categories (Front-end, Back-end, Data & Messaging, Cloud & DevOps including AWS and Azure, Quality & Testing, Mobile) with their technologies, marking Front-end and Back-end as core.

#### Scenario: Desktop grid
- **WHEN** the viewport is at least 1024px wide
- **THEN** the categories appear as a three-column grid with all technologies visible

#### Scenario: Mobile accordion
- **WHEN** the viewport is narrower than 768px
- **THEN** categories appear as an accordion with Front-end expanded, each collapsed item showing a short summary, and toggles exposing `aria-expanded`

### Requirement: Projects and cases section
The Projects section SHALL show Scalare Orbit as a featured card followed by Sr. Maromba, IntraAct Brasil, Recruta Simples and Jaque Rosa, each linking to its project page, plus three career highlight cards (PicPay 50M+, Casas Bahia 900+, Nipponflex R$ 1M+).

#### Scenario: Project card navigation
- **WHEN** the visitor activates a project card's "Ver projeto" action
- **THEN** the browser navigates to that project's page in the current language

#### Scenario: Project without screenshot
- **WHEN** a project has no screenshot (such as Sr. Maromba)
- **THEN** its card shows a decorative retrowave cover with the project name instead of an image

### Requirement: Experience section
The Experience section SHALL show the six experiences as a timeline with period, duration, company, role, context, highlights and stack, followed by education and certifications.

#### Scenario: Progressive detail on mobile
- **WHEN** the viewport is narrower than 768px
- **THEN** the three most recent experiences show highlights, the older three show context only, and a "Ver detalhes de todas" control reveals the remaining highlights

### Requirement: Contact section
The Contact section SHALL show the public email, location, languages, availability status, GitHub/LinkedIn actions, the resume PDF download of the current language and the area where the contact form is rendered.

#### Scenario: Email is actionable
- **WHEN** the visitor activates the email address
- **THEN** a `mailto:` link to `eduardodrozda@outlook.com` opens

### Requirement: Visual fidelity to the v2 design
Each section SHALL match the corresponding Figma frames for desktop (1440px) and mobile (390px) in layout, tokens and content, within token-level tolerance.

#### Scenario: Visual regression baseline
- **WHEN** the visual tests capture the home at 1440px and 390px
- **THEN** the captures are reviewed against the Figma frames and stored as the regression baseline
