# Spec Delta

## Purpose

Garante que cada página do site seja descrita corretamente para buscadores e redes sociais, com URL canônica única, alternativas de idioma, imagens de compartilhamento, sitemap e regras de rastreamento coerentes.

## ADDED Requirements

### Requirement: Page title and description
Every indexable page SHALL have a unique, language-specific `title` (at most 60 characters, ending with "Eduardo Drozda" on subpages) and `meta description` (between 70 and 160 characters) derived from the content source.

#### Scenario: Home title in Portuguese
- **WHEN** `/` is rendered
- **THEN** the title identifies Eduardo Drozda as a software engineer in Portuguese and the description summarizes his profile within 160 characters

#### Scenario: Uniqueness
- **WHEN** titles and descriptions of all indexable pages in both languages are compared
- **THEN** no two pages share the same title or the same description

### Requirement: Canonical URL on the www host
Every indexable page SHALL declare a self-referencing absolute canonical URL on `https://www.eduardodrozda.com`, without query strings or fragments.

#### Scenario: Canonical of the English resume
- **WHEN** `/en/cv` is rendered
- **THEN** its canonical is `https://www.eduardodrozda.com/en/cv`

### Requirement: Language alternates
Every indexable page SHALL declare `hreflang` alternates for `pt-BR`, `en` and `x-default` (pointing to the Portuguese URL), reciprocally between the two language versions.

#### Scenario: Project page alternates
- **WHEN** `/projetos/intraact` is rendered
- **THEN** it declares `pt-BR` → `/projetos/intraact`, `en` → `/en/projects/intraact` and `x-default` → `/projetos/intraact`, all absolute on the www host

### Requirement: Social sharing previews
Every indexable page SHALL provide Open Graph (`og:title`, `og:description`, `og:url`, `og:type`, `og:locale` with alternate, `og:image`) and Twitter Card `summary_large_image` tags, with a 1200×630 image in the retrowave theme whose declared dimensions match the real file.

#### Scenario: Generated share image
- **WHEN** the `og:image` URL of a project page is requested
- **THEN** it returns a 1200×630 PNG showing the project title and Eduardo's name in the v2 visual style

### Requirement: Sitemap
The site SHALL publish `/sitemap.xml` listing every indexable URL in both languages (home, resume, each project), each with `hreflang` alternates and a `lastmod` taken from the content's last update date, and no fragment URLs.

#### Scenario: Sitemap content
- **WHEN** `/sitemap.xml` is requested
- **THEN** it contains the home, resume and five project URLs for each language, all absolute on the www host, and no URL containing `#`

### Requirement: Non-indexable responses
Not-found pages SHALL return HTTP 404 with `noindex`, and development-only routes SHALL NOT be reachable in production.

#### Scenario: 404 page
- **WHEN** an unknown URL is requested
- **THEN** the status is 404 and the page carries `<meta name="robots" content="noindex">`

### Requirement: Web app manifest and icons
The site SHALL publish a valid web manifest whose name, colors (v2 theme) and icons all exist, and a `theme-color` matching bg/void.

#### Scenario: Manifest icons resolve
- **WHEN** each icon listed in the manifest is requested
- **THEN** every one responds HTTP 200 with the declared size

### Requirement: Search engine verification
The site SHALL emit Google Search Console and Bing verification meta tags when their values are configured through environment variables, and omit them otherwise.

#### Scenario: Verification configured
- **WHEN** the Google verification variable is set at build time
- **THEN** the home contains `<meta name="google-site-verification">` with that value
