# JCRC Casework — Product Specification (v1)

## Purpose

A web-based incident response and case management application for the Jewish Community Relations Council of Minnesota and the Dakotas (JCRC).

The application supports JCRC's work with individuals and institutions impacted by antisemitism, helping staff coordinate responses, maintain relationships, track follow-through, and encourage meaningful institutional change.

The goal is not simply to document incidents, but to support effective interventions and address underlying problems.

## Platform

- Web application accessible on desktop and mobile devices.
- Desktop-first for case management, documentation, and reporting.
- Mobile-friendly for quick intake, lookups, and follow-ups.
- Microsoft 365 authentication.
- Access limited to authorized users.
- Central Time.
- Primary service area: Minnesota, North Dakota, and South Dakota.

## Who It Is For

Initially, the JCRC Education Team, with the ability to expand access to other JCRC staff over time.

The application should support collaborative casework rather than siloed individual records.

### Staff Access

- Education Team members have shared access to cases, contacts, institutions, and case notes.
- Each assigned case has one designated lead.
- Multiple staff members can participate in a case.
- Staff can follow cases, individuals, and institutions without being directly assigned to them.
- Administrators manage user access and application settings.
- Pastoral-style restrictions on individual case records are not part of the initial model.

## Core Functionality

### 1. Dashboard

A central landing page that helps staff understand what needs their attention.

- New incident reports awaiting review.
- New cases awaiting assignment.
- Active cases.
- My assigned cases.
- Cases, individuals, and institutions I follow.
- Upcoming follow-ups.
- Overdue tasks.
- Recent case activity.

### 2. Incident Intake in Cases

Incidents and requests for support arrive through multiple channels:

- JCRC's formal website reporting form.
- Emails.
- Phone calls.
- Meetings and conversations.
- Direct outreach to staff.
- Other informal reporting channels.

Staff can quickly capture a report without needing to complete every field immediately.

Incoming reports can be reviewed, assigned, connected to an existing case, converted into a new case, or closed without further action.

The Cases section includes the intake queue. Staff can also initiate cases directly.

The goal is to integrate JCRC's existing website reporting form directly into the intake system, eliminating the need to manually forward reports to the entire Education Team.

Original reports should be preserved in accordance with JCRC's data retention policy. Linked reports and their evidence remain accessible from the case.

### 3. Triage and Case Assignment

The application uses a hybrid model of centralized triage and staff self-assignment.

- A designated staff member oversees incoming formal reports.
- The designated staff member receives notifications of new reports.
- New cases awaiting assignment remain visible to the entire Education Team.
- Staff can independently initiate cases and assign themselves as case lead.
- Cases can be assigned or reassigned to other staff members.
- Each assigned case has one designated lead and may have multiple participating staff members.
- Staff can follow cases without being directly responsible for them.

The application should surface relevant institutional and individual case history during the triage process.

### 4. Case Management

A case represents an incident or issue requiring JCRC attention, intervention, or follow-up.

Each case should support:

- Case title.
- Incident date.
- Report date.
- Description.
- Incident category.
- Geographic location.
- Source of report.
- Reporting individual or individuals.
- Other associated individuals.
- Associated institutions.
- Designated case lead.
- Additional participating staff.
- Followers.
- Priority.
- Status.
- Case notes and activity history.
- Follow-up tasks.
- Supporting photos and documents.
- Resolution and outcomes.

Multiple reports may relate to a single case. Multiple cases may relate to the same individual or institution.

#### Case Statuses

- **New (awaiting assignment):** A case has been opened but does not yet have a designated case lead.
- **Active:** A case has been assigned and remains open, including cases awaiting a response or being monitored.
- **Closed:** No further active casework is currently anticipated.

New cases automatically become Active when a case lead is assigned.

Closed cases remain searchable and can be reopened when needed.

Closing a case does not prevent staff from continuing to follow or maintain contact with the associated individuals and institutions.

### 5. Individuals and Institutions

Individuals and institutions are distinct but connected records.

#### Individuals

Individual records may include:

- Name.
- Contact information.
- Role or position.
- Institutional affiliations.
- Associated cases.
- Communication history.
- Follow-up tasks.
- Staff followers.
- Salesforce record identifier, where applicable.

Individuals may include reporting parties, parents, students, school administrators, educators, community members, and other stakeholders.

A case may involve multiple individuals with different roles.

#### Institutions

Institutional records may include:

- Institution name.
- Institution type.
- Location.
- Parent institution, where applicable.
- Associated individuals.
- Current and historical cases.
- Communication and meeting history related to casework.
- Follow-up tasks.
- Staff followers.
- Salesforce record identifier, where applicable.

Examples of institutions include:

- K–12 schools.
- School districts.
- Colleges and universities.
- Government agencies.
- Workplaces.
- Religious institutions.
- Community organizations.
- Other organizations.

The application should support relationships between institutions, such as an individual school belonging to a larger school district.

Staff should be able to follow both the person reporting an incident and the institution involved.

For example, a parent may report an antisemitic incident at a school. JCRC may have an existing relationship with the school administration and a history of previous incidents at that school. The application should connect these records while allowing staff to independently maintain communication and follow-ups with both the parent and the school administration.

The application should provide a longitudinal understanding of casework-related relationships rather than treating every incident as an isolated event.

### 6. Case Notes and Activity History

Staff can document:

- Phone calls.
- Emails.
- Meetings.
- Internal discussions.
- Research.
- Educational interventions.
- Advocacy efforts.
- Institutional responses.
- Other relevant developments.

Entries identify the author and date.

The application should maintain a chronological history of activity associated with each case, individual, and institution.

Staff should be able to associate a single interaction with multiple relevant records without having to enter the same information multiple times.

### 7. Tasks and Follow-Ups

Follow-ups may be associated with:

- A case.
- An individual.
- An institution.

Each follow-up includes:

- Description.
- Assigned staff member.
- Due date.
- Completion status.
- Relevant records.
- Optional recurring schedule.

Staff receive dashboard and email reminders about upcoming and overdue responsibilities.

Email reminders should not contain sensitive case details.

Completing a follow-up does not automatically close the associated case.

Follow-ups may continue after a case is closed.

Microsoft Teams and Outlook calendar integration may be considered in the future.

### 8. Reporting and Outcomes

The application should help JCRC understand both the volume and impact of its casework.

Reporting capabilities should include:

- Number of incidents reported.
- Number of cases opened and closed.
- Number of active cases.
- Incident categories.
- Geographic distribution.
- Institutional sectors.
- Recurring incidents and institutional patterns.
- Types of JCRC interventions.
- Case outcomes.
- Institutional changes resulting from JCRC engagement.
- Staff caseloads.
- Outstanding follow-ups.

Reporting should distinguish between incidents, cases, and individual reports to avoid double-counting.

The application should support qualitative outcomes as well as quantitative measures.

Reporting categories should align with JCRC's existing Salesforce data structure wherever possible.

## Salesforce Integration

Salesforce integration is a central objective of JCRC Casework.

JCRC currently uses Salesforce to document incidents and maintain organizational records. However, Salesforce does not currently provide the most effective interface for managing day-to-day casework, assignments, follow-ups, and team collaboration.

JCRC Casework should provide a more usable interface for this work while maintaining Salesforce as the central organizational database wherever practical.

The goal is to eliminate duplicate data entry and the need for separate static casework spreadsheets.

### Integration Objectives

- Search existing Salesforce contacts and institutions.
- Connect existing Salesforce records to cases.
- Retrieve relevant contact and institutional information.
- Access existing incident history.
- Create and update appropriate records in Salesforce.
- Synchronize casework information between the application and Salesforce.
- Avoid duplicate contact, institution, and incident records.
- Maintain consistent reporting categories.

The original Chesed application uses read-only Salesforce access. JCRC Casework will require additional development to support appropriate two-way integration.

JCRC's designated Salesforce leads should be involved in determining:

- Existing Salesforce objects and fields.
- Which records and fields should be synchronized.
- Which system serves as the source of truth for each type of information.
- Appropriate API access and permissions.
- How duplicate records and conflicting updates are handled.
- Treatment of case notes and sensitive information.

Initial development and testing may use an independent demonstration database with fictional records.

Salesforce integration should be established and verified before the application becomes the team's primary operational casework tool.

## Privacy and Security

Casework may involve sensitive personal information, minors, educational records, and confidential communications.

- Authentication is required for access to internal records.
- Access is limited to authorized JCRC staff.
- All authorized Education Team members have shared access to casework records.
- Sensitive information must not appear in application logs, routine email notifications, or error messages.
- Administrative and significant record changes should be auditable.
- Access must be revocable when staff leave the organization.
- Database credentials and authentication secrets must be stored securely.
- Data retention, deletion, backup, and export policies must be established before production use.
- Public reporting mechanisms must not expose internal records.
- Demo and production data must remain separate.

No actual casework data should be entered until authentication, authorization, database security, backups, and privacy safeguards have been verified.

## AI Integration

AI may eventually assist staff with:

- Organizing incoming reports.
- Identifying potential duplicate records.
- Suggesting incident categories.
- Summarizing case activity.
- Identifying outstanding follow-ups.
- Preparing aggregate reports.

Staff remain responsible for reviewing and confirming AI-generated outputs.

No sensitive case information should be transmitted to an external AI service until appropriate privacy, security, and data retention arrangements have been established.

AI integration is not required for the initial release.

## Accessibility and Usability

- Clear, intuitive navigation.
- Responsive desktop and mobile layouts.
- WCAG AA accessibility target.
- Keyboard and screen-reader support.
- Minimal required fields for initial intake.
- Searchable and filterable records.
- Efficient documentation and follow-up workflows.
- Consistent terminology throughout the application.

The application should reduce administrative burden rather than create additional work for staff.

## Primary Navigation

The application should include the following primary sections:

- Dashboard
- Cases
- People
- Institutions
- Follow-ups
- Reporting

Administrative settings and staff management should be accessible to authorized administrators.

## Development Roadmap

### Phase 1 — Core Casework Prototype

- JCRC branding and navigation.
- Dashboard.
- Incident intake and review in Cases.
- Triage and case assignment.
- Case management.
- Individual and institutional records.
- Staff assignments and followers.
- Case notes and activity history.
- Follow-up tasks.
- Fictional demonstration data.

### Phase 2 — Operational Integration

- Microsoft 365 authentication.
- Shared staff access.
- Salesforce integration, beginning with read-only access and progressing to approved two-way synchronization.
- Formal website reporting integration.
- Email reminders.
- Reporting and analytics.
- Supporting document management.
- Security and privacy review.
- Staff testing.

### Phase 3 — Future Enhancements

- Incident response templates.
- Additional intake channels.
- AI-assisted workflows.
- Advanced institutional reporting.
- Microsoft Teams and Outlook calendar integration.
- Expanded access across JCRC departments.
- Potential expansion into proactive institutional engagement.

## Scope of Initial Release

The initial release focuses exclusively on incident response and case management.

JCRC already has a separate system for proactive institutional engagement and relationship-building that is functioning well. The initial application should not replace or duplicate that system.

Casework-related institutional relationships and follow-ups remain within scope.

The underlying data structure should accommodate potential future expansion without requiring a complete rebuild.

Pastoral care functionality inherited from the original application is outside the scope of JCRC Casework, including:

- Birthdays and anniversaries.
- Yahrzeits and other lifecycle dates.
- Prayer lists.
- Meal coordination.
- Shiva coordination.
- Volunteer caregiving.
- Congregational household and membership tracking.

## Technical Principles

- Maintain version-controlled application code in GitHub.
- Maintain organizational ownership of the application.
- Use the existing Vercel and Neon PostgreSQL demonstration infrastructure, subject to hosting eligibility.
- Prioritize free or existing organizational resources.
- Obtain approval before introducing paid services.
- Run database migrations explicitly rather than automatically during production builds.
- Ensure automated tests cannot access the production database.
- Avoid unnecessary database polling.
- Maintain separate demonstration and production environments.
- Preserve useful security and accessibility principles from the original application.
- Retain appropriate attribution and comply with the original application's license.

## Application Identity

- Application name: JCRC Casework
- Organization: Jewish Community Relations Council of Minnesota and the Dakotas
- Short organization name: JCRC
- GitHub repository: jcrcminndak/casework
- Initial hosting: Vercel demonstration environment
- Future organizational web address: To be determined
