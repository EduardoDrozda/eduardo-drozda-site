# Spec Delta

## Purpose

Torna o portfólio fácil de encontrar, ler e citar por buscadores e assistentes baseados em IA (GEO), com política explícita para os robôs de IA e conteúdo em formatos que modelos de linguagem consomem bem.

## ADDED Requirements

### Requirement: AI crawler access policy
The `robots.txt` SHALL allow all crawlers and SHALL explicitly allow the known AI search, assistant and training agents (at least GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, CCBot), and reference the sitemap.

#### Scenario: AI agent allowed
- **WHEN** `/robots.txt` is evaluated for the user agent `ClaudeBot` on `/cv`
- **THEN** access is allowed

#### Scenario: Sitemap reference
- **WHEN** `/robots.txt` is requested
- **THEN** it contains `Sitemap: https://www.eduardodrozda.com/sitemap.xml`

### Requirement: llms.txt
The site SHALL publish `/llms.txt` following the llms.txt convention: an H1 with Eduardo's name, a blockquote summary, and sections linking to the home, resume pages, resume PDFs and project pages in both languages, each link with a one-line description, generated from the content source.

#### Scenario: Real text response
- **WHEN** `/llms.txt` is requested
- **THEN** the response is HTTP 200 with a `text/plain` or `text/markdown` content type (never HTML) and starts with `# Eduardo Drozda`

### Requirement: llms-full.txt
The site SHALL publish `/llms-full.txt` containing the complete profile in Markdown (summary, experiences with highlights, projects, skills, AI capabilities, education, certifications, contact) in English followed by Portuguese, generated from the content source.

#### Scenario: Complete profile
- **WHEN** `/llms-full.txt` is requested
- **THEN** it contains all six experiences and all five projects in both languages and the email `eduardodrozda@outlook.com`, and no phone number

### Requirement: Citable summary
The home and resume SHALL include, near the top and in server-rendered text, a first-person summary, right below the heading with his name, stating his seniority, country (never the city), years of experience, main technologies and professional focus.

#### Scenario: Summary without JavaScript
- **WHEN** the home is fetched without executing JavaScript
- **THEN** the H1 with "Eduardo Drozda" is followed by the first-person summary, which contains the country ("Brasil" or "Brazil") and "2016", and never the city

### Requirement: Facts in plain semantic text
Key facts (experience dates, companies, metrics, project names, contact) SHALL be rendered as text with semantic markup (headings, lists, `time` elements), never only inside images, canvas, animations or text injected after load.

#### Scenario: Animated text has a static source
- **WHEN** a fact appears in an animated element (such as the ticker or typing effects)
- **THEN** the same fact is also present as static text in the HTML

### Requirement: Entity consistency across surfaces
The name, headline, location and profile links published on the site SHALL be identical across visible pages, structured data, `llms.txt` and `llms-full.txt`.

#### Scenario: Headline consistency
- **WHEN** the headline is compared across the home, the Person node and `llms.txt`
- **THEN** the text is identical for the same language
