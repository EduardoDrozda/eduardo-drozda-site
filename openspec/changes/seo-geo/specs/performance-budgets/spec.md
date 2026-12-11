# Spec Delta

## Purpose

Fixa limites mensuráveis de desempenho, acessibilidade e SEO para o portfólio e os aplica automaticamente, para que o visual animado nunca custe velocidade ou ranqueamento.

## ADDED Requirements

### Requirement: Lab performance budget
Each key page (home, one project page, resume) in both languages SHALL meet, in lab tests with mobile emulation: Lighthouse Performance ≥ 95, LCP < 2.0 s, CLS < 0.05 and Total Blocking Time < 150 ms.

#### Scenario: Home on mobile emulation
- **WHEN** the CI runs Lighthouse against the built home with mobile emulation
- **THEN** all four thresholds are met

### Requirement: Accessibility and SEO scores
Each key page SHALL score 100 in Lighthouse SEO and at least 95 in Lighthouse Accessibility and Best Practices.

#### Scenario: Resume page audit
- **WHEN** the CI audits `/cv`
- **THEN** SEO is 100 and Accessibility and Best Practices are at least 95

### Requirement: Payload budget
The home SHALL transfer at most 170 KB of compressed JavaScript and at most 500 KB in total on first load, excluding the lazily loaded profile video.

#### Scenario: Bundle growth
- **WHEN** a change makes the home exceed the payload budget
- **THEN** the CI check fails and reports the overage

### Requirement: Field performance target
In production, the 75th percentile of real-user LCP SHALL be under 2.5 s, INP under 200 ms and CLS under 0.1.

#### Scenario: Field data review
- **WHEN** the Speed Insights data for the last 28 days is reviewed
- **THEN** the p75 values are within the targets, or a follow-up change is opened

### Requirement: Budgets gate the merge
The budgets and the SEO/structured-data tests SHALL run in CI on every pull request, and a failure SHALL block the merge.

#### Scenario: Failing budget
- **WHEN** a pull request violates any lab budget or SEO test
- **THEN** the CI status is failed and the pull request cannot be merged
