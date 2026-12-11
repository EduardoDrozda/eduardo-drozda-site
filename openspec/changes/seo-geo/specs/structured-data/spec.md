# Spec Delta

## Purpose

Publica um grafo de dados estruturados (schema.org em JSON-LD) que descreve de forma inequívoca quem é Eduardo, o site, cada página e cada projeto, para que buscadores e IAs reconheçam a entidade e seus fatos corretamente.

## ADDED Requirements

### Requirement: Connected JSON-LD graph
Every indexable page SHALL embed one JSON-LD `@graph` in the server-rendered HTML whose nodes reference each other through stable `@id` values on the www host (for example `https://www.eduardodrozda.com/#person` and `/#website`).

#### Scenario: Graph on the home
- **WHEN** the home HTML is parsed
- **THEN** it contains a single `application/ld+json` script whose `@graph` includes WebSite, ProfilePage and Person nodes linked by `@id`

### Requirement: Person entity
The Person node SHALL include name, job title (headline of the page language), description, image, url, email `eduardodrozda@outlook.com`, address with the country only (BR; the city is intentionally not published, by the owner's privacy decision), `sameAs` (LinkedIn and GitHub), `knowsAbout`, `knowsLanguage` (pt-BR, en), education (UniCesumar and the UniPDS postgraduate in progress) and certifications, with no placeholder values and no phone number.

#### Scenario: No placeholders
- **WHEN** the Person node is inspected
- **THEN** no value equals "Universidade", "Freelancer", an empty string or a provisional identifier

### Requirement: Professional history in structured data
The Person node SHALL describe each of the six experiences as an organization role with organization name, role name, start date and end date matching the content source.

#### Scenario: PicPay role
- **WHEN** the professional history is read from the graph
- **THEN** it includes PicPay with role "Senior Software Engineer", start 2022-06 and end 2024-07

### Requirement: Page-level entities
The home and resume SHALL be described as ProfilePage with `mainEntity` pointing to the Person and `dateModified` from the content; project pages SHALL describe the project (SoftwareApplication for products, WebSite for websites) with `creator` pointing to the Person, plus a BreadcrumbList.

#### Scenario: Project page graph
- **WHEN** `/projetos/scalare-orbit` is parsed
- **THEN** its graph contains a SoftwareApplication named "Scalare Orbit" whose `creator` references the Person `@id`, and a BreadcrumbList Home → Projetos → Scalare Orbit

### Requirement: Consistency with content and visible text
Every fact in the structured data SHALL come from the content source and match what is visible on the page in the same language.

#### Scenario: Metric consistency
- **WHEN** the graph and the visible page are compared
- **THEN** names, dates, email and links are identical

### Requirement: Valid markup
The structured data SHALL parse as valid JSON-LD and produce no errors in schema.org validation.

#### Scenario: Automated validation
- **WHEN** the structured-data tests run against the built pages
- **THEN** every page's JSON-LD parses, every `@id` reference resolves inside the graph and required properties are present
