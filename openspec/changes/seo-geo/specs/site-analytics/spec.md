# Spec Delta

## Purpose

Mede audiência, conversões dos CTAs e Web Vitals reais do portfólio sem cookies e sem coletar dados pessoais, dispensando banner de consentimento.

## ADDED Requirements

### Requirement: Cookieless page analytics
The site SHALL record page views using a cookieless analytics provider that stores no persistent identifiers in the visitor's browser.

#### Scenario: No cookies set
- **WHEN** a visitor loads any page in a clean browser session
- **THEN** no cookie and no localStorage entry is created by analytics

### Requirement: Real-user Web Vitals
The site SHALL report real-user Core Web Vitals (LCP, INP, CLS) for production traffic.

#### Scenario: Vitals collected in production
- **WHEN** the site runs on the production domain
- **THEN** Web Vitals are sent to the analytics provider, and nothing is sent in local development

### Requirement: Call-to-action events
The site SHALL record events for the main actions — view projects, open resume, GitHub, LinkedIn, project live link, language switch and contact form success — with only the action name, language and page path as properties.

#### Scenario: Resume click
- **WHEN** the visitor activates a resume action on `/en`
- **THEN** one event `cv_open` with `lang=en` and the page path is recorded

#### Scenario: No personal data
- **WHEN** the contact form is submitted successfully
- **THEN** the recorded event carries no name, email, subject or message content

### Requirement: No consent banner required
Because no cookies or personal data are collected, the site SHALL NOT display a cookie consent banner.

#### Scenario: First visit
- **WHEN** a visitor opens the site for the first time
- **THEN** no consent banner or overlay is shown
