# Spec Delta

## Purpose

Dá a cada projeto do portfólio uma página própria, com URL estável por idioma, para que o trabalho possa ser encontrado, compartilhado e citado individualmente.

## ADDED Requirements

### Requirement: Project URLs
Each project in the content source SHALL have a page at `/projetos/<slug>` in Portuguese and `/en/projects/<slug>` in English, using the same slug in both languages.

#### Scenario: Known project
- **WHEN** a client requests `/projetos/scalare-orbit`
- **THEN** the response is HTTP 200 with the Scalare Orbit page in Portuguese

#### Scenario: English project page
- **WHEN** a client requests `/en/projects/scalare-orbit`
- **THEN** the response is HTTP 200 with the same project in English

#### Scenario: Unknown slug
- **WHEN** a client requests `/projetos/nao-existe`
- **THEN** the response status is 404

### Requirement: Project page content
A project page SHALL show the project title as its only `h1`, the tagline, the description, key features, stack tags and the author's role, plus the screenshot (with a text alternative) and a link to the live product opening in a new tab when the project has them.

#### Scenario: Authorship statement
- **WHEN** the Scalare Orbit or IntraAct Brasil page is rendered
- **THEN** it states that Eduardo architected and developed the project end to end (front-end, back-end and infrastructure)

#### Scenario: Project without live link or screenshot
- **WHEN** the Sr. Maromba page is rendered
- **THEN** it shows a decorative retrowave cover instead of a screenshot and no live-product link

#### Scenario: External link safety
- **WHEN** a live product link is rendered
- **THEN** it has `target="_blank"` and `rel="noopener noreferrer"`

### Requirement: Project page navigation
A project page SHALL offer a way back to the home Projects section and links to the previous and next projects in the content order.

#### Scenario: Back to projects
- **WHEN** the visitor activates the back action
- **THEN** the browser navigates to the home of the same language at `#projetos`

#### Scenario: Next project
- **WHEN** the visitor activates the next-project link on the last project
- **THEN** the browser navigates to the first project, wrapping around

### Requirement: Static generation of project pages
Project pages SHALL be generated at build time for every project and language, with no request-time data fetching.

#### Scenario: New project added to content
- **WHEN** a project is added to the content source and the site is built
- **THEN** its pages exist in both languages without any routing code change
