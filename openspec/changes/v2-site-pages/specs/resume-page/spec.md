# Spec Delta

## Purpose

Oferece o currículo de Eduardo em dois formatos: o PDF oficial de cada idioma para download e uma página HTML completa, sempre gerada do conteúdo do site, legível por recrutadores, buscadores e IAs.

## ADDED Requirements

### Requirement: Resume download by language
Every resume action on the site SHALL download the PDF of the current language: `/files/Eduardo_Drozda_PT_BR.pdf` on Portuguese pages and `/files/Eduardo_Drozda_EN.pdf` on English pages, with a descriptive download file name.

#### Scenario: Portuguese download
- **WHEN** the visitor activates any resume action on a Portuguese page
- **THEN** the browser downloads `Eduardo_Drozda_PT_BR.pdf`

#### Scenario: English download
- **WHEN** the visitor activates any resume action on an English page
- **THEN** the browser downloads `Eduardo_Drozda_EN.pdf`

### Requirement: Resume page URLs
The resume SHALL also be available as an HTML page at `/cv` in Portuguese and `/en/cv` in English, linked from the Experience section ("Ver currículo completo") and from the footer.

#### Scenario: Portuguese resume page
- **WHEN** a client requests `/cv`
- **THEN** the response is HTTP 200 with the resume in Portuguese and Eduardo's name as the only `h1`

### Requirement: Complete resume content
The resume page SHALL contain, from the content source: name, headline of the page language, city, public email and profile links, professional summary, the six experiences with full highlights, skills by category, AI capabilities, projects, education (including the postgraduate program in progress), certifications and languages, and SHALL NOT show the phone number.

#### Scenario: All experiences with highlights
- **WHEN** the resume page is rendered
- **THEN** all six experiences are listed with every highlight, without collapsed content

#### Scenario: Dates are machine-readable
- **WHEN** the resume HTML is inspected
- **THEN** every experience start and end date is wrapped in a `time` element with a `datetime` attribute (YYYY-MM)

### Requirement: PDF download on the resume page
The resume page SHALL show, near the top, a "Baixar PDF" / "Download PDF" action for the PDF of its language.

#### Scenario: English resume page download
- **WHEN** the visitor activates the download action on `/en/cv`
- **THEN** the browser downloads `Eduardo_Drozda_EN.pdf`

### Requirement: Frequently asked questions
The resume page SHALL end with a short FAQ answering who Eduardo is, his main technologies, his AI experience, where he is based and how to contact him, using only facts from the content source.

#### Scenario: FAQ consistency
- **WHEN** the FAQ answers mention years of experience, location or email
- **THEN** the values are identical to those in the content source

### Requirement: Print-friendly page
A print stylesheet SHALL render the resume page as a light, single-column A4 document without the animated background, navigation or interactive controls.

#### Scenario: Printing
- **WHEN** the visitor prints the resume page from the browser
- **THEN** the output is light-themed A4 with all content visible, no navigation and no background scene
