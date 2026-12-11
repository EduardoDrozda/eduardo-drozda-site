# Spec Delta

## Purpose

Mantém em um único lugar, tipado e bilíngue, todos os fatos do portfólio, para que interface, dados estruturados, arquivos para IAs e sitemap nunca divirjam entre si.

## ADDED Requirements

### Requirement: Single source of portfolio facts
Every fact shown or published by the site (name, headline, location, email, links, metrics, experiences, projects, skills, AI capabilities, education, certifications) SHALL come from one content source; no surface may declare its own copy of a fact.

#### Scenario: Fact changed in one place
- **WHEN** a fact such as the years-of-experience metric is updated in the content source
- **THEN** the page text, structured data and AI-facing files all show the new value after the next build

#### Scenario: Duplicated literal fact
- **WHEN** a component or generated file hard-codes a fact that exists in the content source
- **THEN** code review rejects it and the fact is read from the content source instead

### Requirement: Bilingual parity
Every localizable content entry SHALL provide both a pt-BR and an en value; a missing translation SHALL fail the build or the test suite.

#### Scenario: Missing English value
- **WHEN** a content entry has a pt-BR value and no en value
- **THEN** type checking or the content test fails and names the entry

### Requirement: Professional history content
The content SHALL list exactly these professional experiences, newest first, each with period, duration, company and client, role, context, highlights (merging the PT and EN resumes) and stack: FCamara · Casas Bahia (Jul 2024 – Aug 2026), PicPay (Jun 2022 – Jul 2024), Zup Innovation · Itaú (Jun 2020 – Jun 2022), Objective Solutions · ADIQ · Rede D'Or (Jul 2019 – Jun 2020), Elotech Gestão Pública (Jun 2017 – Jul 2019), UDS Tecnologia · Nipponflex (Feb 2016 – Jun 2017).

#### Scenario: Experience list order
- **WHEN** the experiences are read from the content source
- **THEN** they are the six listed above, ordered from the most recent start date to the oldest

#### Scenario: Excluded employers
- **WHEN** the content source is searched for Mottu or Gwcloud
- **THEN** no experience, metric or highlight references them

### Requirement: Project content
The content SHALL describe, in this order, the projects Scalare Orbit, Sr. Maromba, IntraAct Brasil, Recruta Simples and Jaque Rosa, each with slug, title, tagline, description, stack tags and the author's role, plus public URL and screenshot when they exist.

#### Scenario: End-to-end authorship message
- **WHEN** the Scalare Orbit or IntraAct Brasil project is rendered or published
- **THEN** its role states that Eduardo architected and developed it end to end (front-end, back-end and infrastructure)

#### Scenario: Featured project
- **WHEN** the project list is read
- **THEN** Scalare Orbit is marked as the featured project

#### Scenario: Project stacks from the resumes
- **WHEN** the stack tags of Scalare Orbit, Sr. Maromba and IntraAct Brasil are read
- **THEN** they include respectively Node.js, TypeScript, LangGraph and DeepSeek; .NET, React Native, React, Microsoft Agent Framework and Azure; Angular, NestJS, .NET, Python and OMR

#### Scenario: Project without public assets
- **WHEN** a project has no public URL or screenshot (such as Sr. Maromba)
- **THEN** the content marks those fields as absent instead of using placeholder links or fake images

### Requirement: Headline per language
The content SHALL define the professional headline per language exactly as in the resumes: "Desenvolvedor Full Stack Sênior | .NET, C# e Angular" (pt-BR) and "Senior Full-Stack Software Engineer | Java, Spring Boot and Angular" (en).

#### Scenario: English headline
- **WHEN** the English profile is read
- **THEN** the headline equals the English resume headline

### Requirement: Education and languages
The content SHALL list the Bachelor's degree in Software Engineering (UniCesumar, 2019), the postgraduate program in Software Architecture with AI (UniPDS, in progress), native Portuguese and upper-intermediate English.

#### Scenario: Postgraduate in progress
- **WHEN** the education entries are read
- **THEN** the UniPDS program is flagged as in progress and has no end date

### Requirement: Resume documents per language
The content SHALL reference one resume PDF per language: `/files/Eduardo_Drozda_PT_BR.pdf` for pt-BR and `/files/Eduardo_Drozda_EN.pdf` for en.

#### Scenario: Resume for the current language
- **WHEN** the resume document is requested for `en`
- **THEN** the content returns `/files/Eduardo_Drozda_EN.pdf`

### Requirement: Private data stays out of content
The content SHALL NOT contain the phone number or any personal data other than name, city, public email and public profile links.

#### Scenario: Phone number search
- **WHEN** the content source and generated pages are searched for the phone number present in the PDFs
- **THEN** no match is found

### Requirement: Canonical contact identity
The content SHALL expose a single public email, `eduardodrozda@outlook.com`, plus the LinkedIn and GitHub profile URLs, and every surface SHALL use these values.

#### Scenario: Email consistency
- **WHEN** the rendered pages, structured data and AI-facing files are searched for email addresses
- **THEN** the only email found is `eduardodrozda@outlook.com`

### Requirement: Headline metrics
The content SHALL define exactly three headline metrics: 10+ years of experience, 6 companies and 50M+ users impacted.

#### Scenario: Metrics read
- **WHEN** the headline metrics are read from the content source
- **THEN** exactly these three metrics are returned in this order
