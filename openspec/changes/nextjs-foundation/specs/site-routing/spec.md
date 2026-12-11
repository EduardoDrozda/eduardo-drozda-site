# Spec Delta

## Purpose

Define como as URLs do site se organizam por idioma, como o visitante troca de idioma, como rotas inexistentes respondem e como caminhos públicos já publicados continuam funcionando após a migração.

## ADDED Requirements

### Requirement: Locale-prefixed URLs
The site SHALL serve pt-BR content without a locale prefix (`/`) and English content under `/en`, each URL rendering its language in the server-delivered HTML with the matching `lang` attribute (`pt-BR` or `en`).

#### Scenario: Portuguese home
- **WHEN** a client requests `/`
- **THEN** the response is HTTP 200 with Portuguese content and `<html lang="pt-BR">`

#### Scenario: English home
- **WHEN** a client requests `/en`
- **THEN** the response is HTTP 200 with English content and `<html lang="en">`

#### Scenario: Redundant default prefix
- **WHEN** a client requests a URL prefixed with the default locale, such as `/pt-BR` or `/pt-BR/cv`
- **THEN** the response permanently redirects (HTTP 308) to the unprefixed URL

### Requirement: No automatic locale redirect
The site SHALL NOT redirect visitors or crawlers between languages based on the Accept-Language header, cookies or geolocation.

#### Scenario: English browser visits root
- **WHEN** a client with `Accept-Language: en-US` requests `/`
- **THEN** the response is HTTP 200 Portuguese content without any redirect

### Requirement: Language switcher keeps the page
The language switcher SHALL link to the equivalent page in the other language and mark the current language as active.

#### Scenario: Switching from a Portuguese subpage
- **WHEN** the visitor is on the Portuguese version of a page and activates the English option
- **THEN** the browser navigates to the English URL of the same page

### Requirement: Real not-found responses
Any URL that does not map to a page or public file SHALL respond with HTTP 404 and a not-found page in the visitor's language context, never with the home page and status 200.

#### Scenario: Unknown path
- **WHEN** a client requests `/nao-existe-xyz`
- **THEN** the response status is 404 and the page offers a link back to the home

#### Scenario: Unknown locale segment
- **WHEN** a client requests `/fr`
- **THEN** the response status is 404

### Requirement: Legacy public paths preserved
Files already published under `/images/`, `/favicon.ico` and `/apple-touch-icon.png` SHALL remain reachable at the same paths after the migration.

#### Scenario: Existing image link
- **WHEN** a client requests `/images/me.jpeg`
- **THEN** the response is HTTP 200 with the image

### Requirement: Resume PDFs and legacy resume links
The site SHALL serve `/files/Eduardo_Drozda_PT_BR.pdf` and `/files/Eduardo_Drozda_EN.pdf`, and SHALL permanently redirect (HTTP 308) the old resume URLs to the new PDF of the same language.

#### Scenario: Old Portuguese resume link
- **WHEN** a client requests `/files/Curriculo Eduardo Fullstack - PT.pdf`
- **THEN** the response redirects with HTTP 308 to `/files/Eduardo_Drozda_PT_BR.pdf`

#### Scenario: Old English resume link
- **WHEN** a client requests `/files/Curriculo Eduardo Drozda International - En.pdf`
- **THEN** the response redirects with HTTP 308 to `/files/Eduardo_Drozda_EN.pdf`

#### Scenario: New PDF served
- **WHEN** a client requests `/files/Eduardo_Drozda_EN.pdf`
- **THEN** the response is HTTP 200 with content type `application/pdf`
