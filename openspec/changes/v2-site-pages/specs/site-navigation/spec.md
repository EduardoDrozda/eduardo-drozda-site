# Spec Delta

## Purpose

Define como o visitante se orienta e se move pelo site: barra de navegação, menu mobile, destaque da seção ativa, troca de idioma e atalhos de acessibilidade.

## ADDED Requirements

### Requirement: Primary navigation
Every page SHALL show a navigation bar with the ED//DROZDA logo (linking to the home of the current language), links to the home sections Sobre, IA, Stack, Projetos, Experiência and Contato, the language switcher and the resume action.

#### Scenario: Navigating from a subpage
- **WHEN** the visitor is on a project page and activates the "Stack" link
- **THEN** the browser navigates to the home of the same language at `#stack`

#### Scenario: New AI section badge
- **WHEN** the navigation renders
- **THEN** the IA link shows a "Novo"/"New" badge

### Requirement: Active section indication
On the home, the navigation SHALL mark the link of the section currently in view as active (`aria-current="location"`) and SHALL mark no link as active while the hero is in view.

#### Scenario: Hero in view
- **WHEN** the home loads at the top
- **THEN** no section link is marked active

#### Scenario: Scrolling into a section
- **WHEN** the Experience section occupies the viewport
- **THEN** only the Experiência link is marked active

### Requirement: Mobile menu
On viewports narrower than 768px, the links SHALL move into a full-screen menu opened by a menu button, matching the "Menu aberto" Figma frame, with numbered links, the language switcher, primary and resume actions and social links.

#### Scenario: Opening the menu
- **WHEN** the visitor activates the menu button
- **THEN** the full-screen menu opens, focus moves into it, background content is inert and the button exposes `aria-expanded="true"`

#### Scenario: Closing the menu
- **WHEN** the visitor presses Escape, activates the close button or selects a link
- **THEN** the menu closes and focus returns to the menu button (or the target section for links)

### Requirement: Touch target size
Interactive controls in the navigation and mobile menu SHALL have a hit area of at least 44×44 px.

#### Scenario: Menu button size
- **WHEN** the menu button is measured on a 390px viewport
- **THEN** its hit area is at least 44×44 px

### Requirement: Skip link and focus visibility
Every page SHALL provide a "skip to content" link as the first focusable element, and every focusable control SHALL show a visible focus indicator using the neon focus token.

#### Scenario: Keyboard user arrives
- **WHEN** a keyboard user presses Tab once after page load
- **THEN** the skip link appears and activating it moves focus to the main content

### Requirement: Smooth scrolling respects motion preference
Anchor navigation SHALL scroll smoothly with an offset for the fixed navigation, and SHALL jump instantly when the user prefers reduced motion.

#### Scenario: Section heading not hidden
- **WHEN** the visitor navigates to `#projetos`
- **THEN** the section heading is fully visible below the navigation bar
