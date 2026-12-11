# Spec Delta

## Purpose

Define a cena de fundo retrowave clássica (sol listrado, montanhas wireframe e grid em perspectiva) que dá identidade ao site, incluindo como ela se anima e como se comporta para acessibilidade e desempenho.

## ADDED Requirements

### Requirement: Layered scene
The hero SHALL display a retrowave scene composed of separate layers, back to front: sky gradient, stars, sun haze, striped sun, VHS glitch lines, wireframe mountains, floor, perspective grid, horizon glow, scanlines and vignette; the footer SHALL display a reduced sunset variant of the same scene.

#### Scenario: Scene layers in hero
- **WHEN** the hero renders
- **THEN** all listed layers are present, positioned as in the Figma hero frame, behind the hero content

#### Scenario: Footer bookend
- **WHEN** the footer renders
- **THEN** it shows the setting sun, horizon line and perspective grid behind the footer content

### Requirement: Scene animation
When motion is allowed, the scene SHALL animate continuously: grid moving toward the viewer, sun stripes drifting upward, stars twinkling, occasional VHS glitch flashes and rolling scanlines, using the durations and easings defined in the motion tokens.

#### Scenario: Default motion
- **WHEN** the hero is visible and the user has no reduced-motion preference
- **THEN** the grid, sun stripes, stars, glitch lines and scanlines animate with their token-defined timings

#### Scenario: Seamless loop
- **WHEN** the grid animation completes one cycle
- **THEN** the next cycle starts without a visible jump

### Requirement: Reduced motion
When the user prefers reduced motion, the scene SHALL be rendered static, matching the Figma frame, with no looping or flashing animation.

#### Scenario: Reduced-motion preference
- **WHEN** the browser reports `prefers-reduced-motion: reduce`
- **THEN** no scene layer animates and the static composition is shown

### Requirement: Animation pauses when not visible
Scene animations SHALL pause while the scene is outside the viewport and resume when it re-enters.

#### Scenario: Scrolled past the hero
- **WHEN** the hero scene leaves the viewport
- **THEN** its animations are paused until it becomes visible again

### Requirement: Performance-safe rendering
The scene SHALL be built with CSS and inline SVG only (no video, GIF, canvas or WebGL), animate only transform and opacity, be decorative to assistive technologies, and never be the Largest Contentful Paint element.

#### Scenario: Assistive technologies
- **WHEN** a screen reader traverses the hero
- **THEN** the scene layers are hidden from the accessibility tree

#### Scenario: Layout stability
- **WHEN** the hero loads
- **THEN** the scene causes no layout shift and the LCP element is the hero name or summary text

### Requirement: Mobile adaptation
On viewports narrower than 768px, the scene SHALL use the mobile composition: smaller sun, reduced side mountains and a sparser grid.

#### Scenario: Mobile scene
- **WHEN** the viewport is 390px wide
- **THEN** the scene matches the mobile hero frame of the Figma file
