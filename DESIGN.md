# JCRC Casework — Design System

## Overview

JCRC Casework is a professional, desktop-first case management workspace designed to support incident response, staff collaboration, documentation, and follow-through.

The visual experience should be clean, calm, intuitive, and consistent with JCRC's organizational identity.

The application should prioritize usability over decoration and make complex casework easy to navigate.

## Branding

- Application name: JCRC Casework.
- Use the official JCRC logo.
- Use the horizontal organizational logo on the sign-in page.
- Use the JCRC star emblem alongside the application name in the navigation sidebar.
- Use the emblem for the browser favicon and application icon.
- Preserve the proportions and integrity of the original logo.
- Serve branding assets locally within the application.

## Color Palette

### Primary Colors

- JCRC Blue: #194D7D
- Slate Blue: #546994
- Lavender Gray: #ACB1C7

### Supporting Colors

- Page background: #F4F6F9
- Card and form background: #FFFFFF
- Primary text: #243247
- Secondary text: #536174
- Dividers: #D8DEE8
- Control borders: #77859A
- Selected navigation: #365E87
- Focus indicator: #2456C9

### Case Status Colors

- New (awaiting assignment): amber text on a pale amber background.
- Active: blue text on a pale blue background.
- Closed: gray text on a pale gray background.

### Additional Functional Colors

- Green: successful actions and completed tasks.
- Red: overdue tasks, urgent warnings, and destructive actions.
- Amber: items requiring attention.

Color should always be accompanied by a descriptive label or icon. Never communicate status through color alone.

## Typography

Use Public Sans or a comparable modern sans-serif typeface throughout the application.

- Page titles: 28px, semibold.
- Section headings: 20px, semibold.
- Card headings: 16px, semibold.
- Body text: 16px.
- Table text: 14px.
- Secondary information: 14px.
- Field labels: 14px, semibold.

Typography should support efficient reading and scanning.

Use locally served fonts rather than loading fonts from external services.

## Layout

### Desktop

Desktop is the primary working environment.

- Permanent left-hand navigation sidebar.
- Main content area that makes effective use of available screen width.
- Dashboard cards arranged in responsive columns.
- Tables for managing cases, people, institutions, and follow-ups.
- Two-column record layouts where appropriate.
- Consistent placement of primary actions.
- Adequate space for writing and reviewing case notes.

### Mobile

Mobile functionality should prioritize quick access and capture.

- Collapsible navigation.
- Single-column layouts.
- Quick case creation.
- Quick incident intake.
- Search for people and institutions.
- Case updates and notes.
- Follow-up management.

Tables should adapt to readable stacked layouts on smaller screens.

## Primary Navigation

The navigation sidebar should include:

1. Dashboard
2. Inbox
3. Cases
4. People
5. Institutions
6. Follow-ups
7. Reporting

Administrative settings and staff management should appear separately and only for authorized users.

The currently selected section should be clearly highlighted.

The signed-in staff member and sign-out option should appear near the bottom of the sidebar.

## Dashboard

The dashboard is the primary landing page.

It should immediately communicate what requires attention and what the staff member is responsible for.

### Summary Cards

- New reports awaiting review.
- New cases awaiting assignment.
- Total active cases.
- My active cases.
- Overdue follow-ups.

Summary cards should link to the corresponding filtered records.

### Dashboard Sections

- Cases awaiting assignment.
- My active cases.
- My upcoming follow-ups.
- My overdue follow-ups.
- Cases I am following.
- Recent activity on followed people and institutions.

### Quick Actions

- New case.
- Record an incident report.
- Add a follow-up.

## Inbox

The inbox should present incoming incident reports in a clear, chronological list.

Each entry should display available information about:

- Date received.
- Reporting individual.
- Institution.
- Report source.
- Brief description.
- Review status.

Staff should be able to review a report, connect it to existing records, create a case, or close the report without further action.

Inbox review status is distinct from case status.

## Cases

The primary cases page should use a searchable, filterable table.

### Suggested Columns

- Case title.
- Institution.
- Incident category.
- Case lead.
- Status.
- Last activity.
- Next follow-up.

### Filters

- All cases.
- New.
- Active.
- Closed.
- My cases.
- Cases I follow.
- Case lead.
- Institution type.
- Incident category.
- Date range.

### Individual Case Page

The case page should clearly display:

- Case title and status.
- Case lead and participating staff.
- Associated individuals and institutions.
- Incident information.
- Case description.
- Follow-up tasks.
- Chronological activity history.
- Supporting documentation.
- Outcomes and resolution.

Primary actions should include adding a note, creating a follow-up, editing case information, assigning a case lead, following or unfollowing the case, and closing or reopening the case.

Closing a case should require confirmation.

## People

The People section should provide a searchable directory of individuals associated with JCRC casework.

Individual profiles should display:

- Contact information.
- Institutional affiliations.
- Associated cases.
- Communication history.
- Upcoming follow-ups.
- Staff followers.

A person may be associated with multiple institutions and cases.

## Institutions

The Institutions section should provide a searchable directory of organizations associated with JCRC casework.

Institutional profiles should display:

- Institution name and type.
- Location.
- Parent institution, where applicable.
- Associated individuals.
- Active cases.
- Historical cases.
- Communication history.
- Upcoming follow-ups.
- Staff followers.

Institutional records should support relationships such as schools belonging to school districts.

## Follow-ups

The Follow-ups section should provide a consolidated view of staff responsibilities.

### Views

- My follow-ups.
- All follow-ups.
- Overdue.
- Due today.
- Upcoming.
- Completed.

Each follow-up should display its description, assigned staff member, due date, completion status, and associated records.

Staff should be able to mark a follow-up complete directly from the list.

## Reporting

Reporting should use clear tables, summary metrics, and simple charts.

Reports should support filtering by relevant categories, dates, geography, and institutional sectors.

Reporting should distinguish between incident reports, cases, interventions, and outcomes.

Visualizations should prioritize accuracy and readability over decoration.

## Components

### Buttons

- Primary actions: JCRC Blue with white text.
- Secondary actions: white background with a visible border.
- Destructive actions: clearly labeled and visually distinct.
- Disabled actions: visually distinct and programmatically disabled.
- Saving actions: clear progress feedback.

Use one visually dominant primary action per logical group.

### Cards

- White background.
- Subtle borders.
- Gently rounded corners.
- Consistent internal spacing.
- Minimal or no shadows.

### Tables

- Clear column headings.
- Subtle horizontal dividers.
- Sortable columns where appropriate.
- Readable row spacing.
- Visible hover and keyboard focus states.
- Consistent status labels.
- Search and filtering controls.

### Forms

- Clearly labeled fields.
- Required fields identified.
- Optional fields remain optional during quick intake.
- Large text areas for case notes.
- Clear validation and error messages.
- Preserve entered information if saving fails.

### Status Labels

Use consistent, compact labels throughout the application.

The only case statuses are:

- New (awaiting assignment)
- Active
- Closed

Do not introduce additional case statuses for waiting, monitoring, or resolution.

### Activity History

Display case activity chronologically.

Each entry should identify:

- Date and time.
- Staff author.
- Activity type.
- Description.
- Associated records, where applicable.

Activity history should be easy to scan while accommodating longer notes.

## Accessibility

Target WCAG AA accessibility standards.

- Minimum text contrast of 4.5:1 for normal text.
- Minimum contrast of 3:1 for relevant control boundaries.
- Visible keyboard focus indicators.
- Logical heading hierarchy.
- Accessible form labels.
- Screen-reader support.
- Keyboard-accessible navigation.
- Touch targets of at least 44px where practical.
- Responsive layouts.
- Support for reduced-motion preferences.
- Never rely on color alone.

## Privacy-Conscious Design

- Display sensitive information only where needed.
- Do not expose internal records on public-facing pages.
- Avoid including confidential details in notifications.
- Clearly identify the demonstration environment.
- Use fictional demonstration records.
- Confirm destructive or significant record changes.

## Design Principles

- Professional, not corporate or impersonal.
- Clean, not sparse.
- Information-rich, not cluttered.
- Collaborative, not siloed.
- Consistent, not repetitive.
- Efficient, not unnecessarily complicated.

## Out of Scope

Remove pastoral care-specific design elements from the JCRC Casework interface, including:

- Prayer-book styling.
- Required facing English and Hebrew layouts.
- Jewish lifecycle occasion cards.
- Yahrzeit, shloshim, birthday, and anniversary color categories.
- Congregational care navigation.
- Prayer lists and volunteer caregiving interfaces.

Preserve the original application's useful accessibility, responsive layout, and component consistency.

## Implementation Notes

This document defines the intended JCRC Casework design rather than documenting the current inherited application.

Update the application branding, CSS design tokens, navigation, page layouts, and components to align with this specification as development progresses.

Do not remove underlying components or database functionality until their replacements have been implemented and tested.

Maintain appropriate attribution to the original Chesed Care application.
