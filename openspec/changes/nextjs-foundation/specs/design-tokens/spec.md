# Spec Delta

## Purpose

Define os design tokens do tema Retrowave v2 como fonte única de valores visuais (cor, tipografia, espaçamento, raio, efeitos, motion e breakpoints), mantendo paridade de nomes com o Figma e impedindo valores visuais soltos no código.

## ADDED Requirements

### Requirement: Single token source
The project SHALL keep all design tokens in a single versioned source file using the W3C Design Tokens (DTCG) format, from which every styling output is generated.

#### Scenario: Token output is generated from the source
- **WHEN** the token build runs
- **THEN** the generated styling outputs are derived only from the DTCG source file and regenerate identically on repeated runs

#### Scenario: Generated output out of sync
- **WHEN** the committed generated outputs differ from what the source file produces
- **THEN** the project's verification step fails and reports the drift

### Requirement: Color tokens match Figma
The color tokens SHALL include every variable of the Figma collection `Retrowave v2` with the same names and values (bg/void, bg/deep, surface/card, surface/raised, border/subtle, neon/magenta, neon/cyan, neon/purple, sun/yellow, sun/orange, sun/pink, text/primary, text/secondary, text/muted).

#### Scenario: Figma variable is represented
- **WHEN** a color variable exists in the `Retrowave v2` collection
- **THEN** a color token with the same path and hex value exists in the token source

#### Scenario: Contrast of text tokens
- **WHEN** text/primary or text/secondary is rendered over bg/void
- **THEN** the contrast ratio is at least 7:1, and text/muted over bg/void is at least 4.5:1

### Requirement: Typography tokens match Figma text styles
The typography tokens SHALL represent each Figma text style (Display/Hero, Display/Hero-M, Display/Section, Display/Section-M, Display/Card, Display/Metric, Display/Metric-M, Heading/L, Heading/M, Body/L, Body/M, Body/S, Label/Nav, Button/Label, Mono/Label, Mono/Body, Mono/Small) with family, weight, size, line height, letter spacing and text case.

#### Scenario: Text style is represented
- **WHEN** a text style exists in the Figma file
- **THEN** a typography token with the same name and the same font properties exists

#### Scenario: Minimum readable sizes
- **WHEN** a typography token is used for body or label text
- **THEN** its size is at least 14px for body text and at least 12px for mono labels

### Requirement: Non-color foundation tokens
The token source SHALL define spacing scale, corner radii, glow/shadow effects, motion durations and easings, and responsive breakpoints used by the v2 design.

#### Scenario: Foundation categories are present
- **WHEN** the token source is inspected
- **THEN** it contains the categories spacing, radius, shadow, motion and breakpoint, each with at least the values used by the v2 Figma frames

#### Scenario: Motion tokens cover the background spec
- **WHEN** the retrowave background animations are implemented
- **THEN** every duration and easing they use comes from a motion token

### Requirement: No hard-coded visual values
Components SHALL reference tokens for colors, font properties, spacing, radii, shadows and motion instead of literal values.

#### Scenario: Literal color in component styles
- **WHEN** component source code contains a literal hex, rgb or hsl color outside the token source and generated files
- **THEN** the lint or verification step reports it as a violation
