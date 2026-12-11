# Spec Delta

## Purpose

Permite que visitantes enviem uma mensagem a Eduardo pelo site, com entrega real por email via SMTP, proteção contra spam, privacidade dos dados e comportamento honesto quando o envio não está disponível.

## ADDED Requirements

### Requirement: Form fields and validation
The contact form SHALL collect name (2–80 characters), email (valid address), subject (optional, up to 120 characters) and message (10–5000 characters), validating on the client for feedback and again on the server as the authority.

#### Scenario: Invalid email
- **WHEN** the visitor submits with an email lacking a domain
- **THEN** the form is not sent and the email field shows an error message linked by `aria-describedby`

#### Scenario: Server rejects bypassed validation
- **WHEN** a request reaches the server with a message shorter than 10 characters
- **THEN** no email is sent and a field error is returned

### Requirement: Real delivery through configurable SMTP
When SMTP is configured, a valid submission SHALL send one email through the configured SMTP server to `CONTACT_TO` (default `eduardodrozda@outlook.com`), from `CONTACT_FROM`, with the visitor's address as `Reply-To` and a subject prefixed with "[Portfólio]".

#### Scenario: Successful submission
- **WHEN** a visitor submits valid data and the SMTP server accepts the message
- **THEN** one email is delivered to the configured recipient, replying to it addresses the visitor, and the form shows the success state

#### Scenario: SMTP failure
- **WHEN** the SMTP server rejects the message or does not answer within 10 seconds
- **THEN** the form shows an error state with the public email as an alternative and keeps the typed content

### Requirement: Unavailable state when not configured
When any required contact configuration value is missing (SMTP connection, sender address or anti-spam signing secret), the contact area SHALL render an unavailable notice with the public email `eduardodrozda@outlook.com` as a `mailto:` link instead of an active form, and the server SHALL refuse submissions.

#### Scenario: No SMTP configuration
- **WHEN** the site is built and run without `SMTP_HOST`
- **THEN** the contact area shows the unavailable notice and the email link, and no submit control is rendered

### Requirement: Spam protection
The server SHALL silently discard submissions that fill a hidden honeypot field or arrive less than 3 seconds after the form was rendered, and SHALL limit each origin to 5 submissions per hour.

#### Scenario: Honeypot filled
- **WHEN** a submission includes a value in the honeypot field
- **THEN** no email is sent and the response looks like a success to the sender

#### Scenario: Rate limit exceeded
- **WHEN** the same origin submits a sixth message within one hour
- **THEN** no email is sent and the form shows a "try again later" message

### Requirement: Accessible submission states
The form SHALL expose loading, success and error states to assistive technologies through a live region, disable the submit control while sending, and work as a standard form submission when JavaScript is unavailable.

#### Scenario: Without JavaScript
- **WHEN** JavaScript is disabled and the visitor submits valid data with SMTP configured
- **THEN** the email is sent and the page shows the success state after the full-page response

#### Scenario: Screen reader feedback
- **WHEN** the submission succeeds
- **THEN** the success message is announced by the live region and focus moves to it

### Requirement: Privacy of submitted data
Submitted data SHALL be used only to compose the email; it SHALL NOT be stored, logged in full or sent to analytics, and the form SHALL state this next to the submit control.

#### Scenario: Server logs on failure
- **WHEN** a delivery error is logged
- **THEN** the log contains the error type and timestamp but not the name, email, subject or message

#### Scenario: Privacy notice
- **WHEN** the form renders
- **THEN** a notice says the data is used only to reply to the message

### Requirement: Safe email content
The email body SHALL include the sender's name, email, subject, message, page language and send time, with user-provided text escaped so it cannot inject headers or HTML.

#### Scenario: Header injection attempt
- **WHEN** the subject contains line breaks followed by `Bcc:` text
- **THEN** the line breaks are rejected or stripped and no extra recipient is added
