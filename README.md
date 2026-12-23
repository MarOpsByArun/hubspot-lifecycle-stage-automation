# HubSpot Lifecycle Stage Object (LSO) Automation

Automated, reportable lifecycle history for HubSpot using a **Lifecycle Stages custom object**, native workflows, and custom-code actions.

> Pipeline: `Recycle → Prospect → MQL → SAL → SQL → SAO → Customer`

---

## Animated lifecycle walkthrough

![Illustrative animation using dummy records: a deal progresses from SAL to SQL, SAO and Customer; lifecycle history records are associated to two contacts and previous stage records receive exit timestamps.](assets/lifecycle-transition-walkthrough.svg)

I reconstructed this sequence from the workflows and scripts in this repository. It uses dummy records and illustrative times, rather than a recording from an employer's HubSpot portal. The animation plays once for 30 seconds; open or reload the image to replay it.

[View the static final state](assets/lifecycle-transition-static.svg)

<details>
<summary><strong>Read the animation and property effects as text</strong></summary>

1. **Before the transition:** Contacts A and B have separate open SAL history records.
2. **Deal reaches SQL:** The native deal workflow creates a new SQL Lifecycle Stage Object record and associates it to the deal. The association script links that record to both contacts on the deal.
3. **Previous stage closes:** Each contact workflow ignores the newly associated record, finds its previous open LSO record and writes `date_exited`. The new SQL record stays open.
4. **Deal reaches SAO:** The process creates and associates the SAO record, then closes the prior SQL record.
5. **Deal reaches Customer:** The Customer record is created and associated; the prior SAO record closes. History remains available for stage duration reporting.

| Record | Documented effect |
| :--- | :--- |
| Deal | A configured stage transition triggers the native workflow. These JavaScript actions do not update deal properties. |
| Associated contacts | The new LSO record is associated to each contact on the triggering deal. The scripts do not write the contact's native `lifecyclestage` property. |
| Lifecycle Stage custom object | The native workflow creates the new stage record; the close-previous script writes `date_exited` on a prior open record. |
| Company | No company associations or company property writes are implemented in the supplied scripts. |
| Catch-up branch | Missing stages receive `stage_name`, `name` and `date_entered`; intermediate stages also receive `date_exited`. These records are associated to the contact only. |

This illustrates the main transition path, not every branch. Multiple prior open records cause a skip for review. Catch-up refuses contacts with Recycle history; its timestamps represent the catch-up action, not measured historical stage times.

</details>

---

## Table of Contents

1. [Business Case](#1-business-case)
2. [Strategy](#2-strategy)
3. [Solution Architecture](#3-solution-architecture)
4. [Data Model](#4-data-model)
5. [Workflow Catalogue](#5-workflow-catalogue)
6. [Process Flows (Mermaid)](#6-process-flows-mermaid)
7. [Code](#7-code)
8. [Configuration](#8-configuration)
9. [Troubleshooting Log](#9-troubleshooting-log)
10. [Known Limitations and Roadmap](#10-known-limitations-and-roadmap)

---

## 1. Business Case

### Problem

HubSpot's native Contact lifecycle stage stores only the *current* stage and a single entry date per stage. That causes:

- No history when a person is recycled and re-enters the funnel.
- No reliable `Date Exited` per stage, so stage duration and velocity cannot be reported.
- Contacts added to an in-flight Deal skip earlier stages (for example MQL), breaking conversion-path reporting.
- Source attribution (`hs_latest_source`) changes over time, so the original source is lost.

### Objectives

| Objective | Outcome |
|---|---|
| Full stage history | One record per stage visit per Contact |
| Stage duration reporting | `date_entered` and `date_exited` on every record |
| Complete funnel paths | No skipped stages, even for late-added Contacts |
| Recycle tracking | Disqualified MQLs and Closed-Lost SAOs enter `Recycle` and exit on return to `Prospect` |
| Source integrity | Original source copied onto every stage record |

### Benefits

- Accurate funnel conversion and velocity reporting by source.
- Auditable history across multiple recycle cycles.
- Less manual data repair for RevOps.

### Success metrics

- 100% of Contacts in the pipeline have a continuous stage chain with no gaps.
- At most one open (blank `date_exited`) record per Contact.
- Zero workflow errors in custom-code actions over a rolling 30 days.

---

## 2. Strategy

1. **History table pattern.** Each stage visit is a new custom-object record. Records are never reopened.
2. **Separation of concerns.**
   - Deal workflows: create the stage record and associate it.
   - Contact workflows: close the previous stage once the new record is associated to the Contact.
   - Catch-up workflow: backfill missing stages for Contacts added late.
3. **Exclude the current record** when searching for the previous open stage, so the new record is never closed by mistake.
4. **Association first, automation second.** Contact workflows depend on the Contact association existing, so association is created deterministically before closing logic runs.
5. **Retroactive honesty.** Backfilled stages use a single catch-up timestamp and are not presented as measured stage time.
6. **Preserve original source.** Snapshot source at Prospect creation, then copy it forward.

---

## 3. Solution Architecture

```mermaid
flowchart LR
    subgraph CRM[HubSpot CRM]
        C[Contact]
        D[Deal]
        L[(Lifecycle Stage<br/>Custom Object)]
    end
    subgraph AUTO[Automation]
        DW[Deal Workflows<br/>SQL / SAO / Customer]
        CW[Contact Workflows<br/>Close previous stage]
        CU[Catch-up Workflow<br/>Backfill missing stages]
        SW[Source Workflow<br/>Copy stage_source]
    end
    D --> DW
    DW -->|create and associate| L
    L --- C
    L --- D
    C --> CW
    CW -->|set date_exited| L
    D --> CU
    CU -->|create missing stages| L
    C --> SW
    SW -->|stage_source| L
```

---

## 4. Data Model

### Lifecycle Stage custom object

| Property | Internal name | Purpose |
|---|---|---|
| Name | `name` | Display, e.g. `SQL-Contact123-Deal456` |
| Stage Name | `stage_name` | Recycle, Prospect, MQL, SAL, SQL, SAO, Customer |
| Date Entered | `date_entered` | When the stage began |
| Date Exited | `date_exited` | When the stage ended |
| Stage Source | `stage_source` | Original source copied across stages |

### Contact properties

| Property | Internal name | Purpose |
|---|---|---|
| Latest source | `hs_latest_source` | Source to snapshot at Prospect |
| Attached to LSO Pipeline | `attached_to_lso_pipeline` | Checkbox, default No; true once in the pipeline |

---

## 5. Workflow Catalogue

| # | Workflow | Type | Trigger | Action |
|---|---|---|---|---|
| 1 | SQL / SAO / Customer (Deal) | Deal | Deal reaches stage | Create stage record, associate to Deal, run association script |
| 2 | Close previous stage: SQL | Contact | Most recent associated stage = SQL | Run close-previous script |
| 3 | Close previous stage: SAO | Contact | Most recent associated stage = SAO | Run close-previous script |
| 4 | Close previous stage: Customer | Contact | Most recent associated stage = Customer | Run close-previous script |
| 5 | Catch-up missing stages | Deal | Contact added to Deal, or manual enrolment | Run catch-up script |
| 6 | Copy source to stages | Contact | `Attached to LSO Pipeline = true`, re-enrol on new stage | Copy source to blank `stage_source` |
| 7 | Prospect entry | Contact | Form submit, import list, or email to Sales | Create Prospect, close Recycle |
| 8 | Recycle entry | Contact / Deal | MQL Disqualified or SAO Closed Lost | Create Recycle, close MQL or SAO |

---

## 6. Process Flows (Mermaid)

### 6.1 Lifecycle state flow

```mermaid
stateDiagram-v2
    [*] --> Prospect
    Prospect --> MQL
    MQL --> SAL
    SAL --> SQL
    SQL --> SAO
    SAO --> Customer
    MQL --> Recycle: Lead Status Disqualified
    SAO --> Recycle: Deal Closed Lost
    Recycle --> Prospect: Form, Import or Email to Sales
    Customer --> [*]
```

### 6.2 Prospect entry and recycle exit

```mermaid
flowchart TD
    A[Form submitted] --> P
    B[Added to import list or event] --> P
    C[Contact emails Sales] --> P
    P[Meets any Prospect condition] --> N[Create Prospect record<br/>date_entered = action date]
    N --> S[Copy hs_latest_source to stage_source]
    N --> F[Set Attached to LSO Pipeline = true]
    N --> R{Open Recycle record?}
    R -- Yes --> X[Set Recycle date_exited = Prospect date_entered]
    R -- No --> Z[Done]
    X --> Z
```

### 6.3 Deal stage change and closing the previous stage

```mermaid
sequenceDiagram
    participant Deal
    participant DW as Deal Workflow
    participant LSO as Lifecycle Stage Object
    participant Contact
    participant CW as Contact Workflow
    Deal->>DW: Deal reaches SQL / SAO / Customer
    DW->>LSO: Create new stage record
    DW->>LSO: Associate to Deal
    DW->>Contact: Code associates record to each Contact
    Contact->>CW: Most recent stage changed
    CW->>LSO: Get all stage records for Contact
    CW->>CW: Exclude current record, find prior open record
    CW->>LSO: Set prior record date_exited
```

### 6.4 Close-previous-stage logic

```mermaid
flowchart TD
    A[Contact enrolled] --> B[Get associated stage records]
    B --> C[Remove currentLifecycleStageId]
    C --> D{Open records with blank date_exited}
    D -- 0 --> E[Return: No prior open stage]
    D -- 1 --> F[PATCH date_exited = now]
    D -- more than 1 --> G[Skip and report for manual clean-up]
```

### 6.5 Catch-up for Contacts added to a Deal late

```mermaid
flowchart TD
    A[Deal enrolled with targetStage] --> B[Get Contacts on Deal]
    B --> C[For each Contact load stage records]
    C --> D{Has Recycle history?}
    D -- Yes --> E[Stop: needs manual handling]
    D -- No --> F{Already has a later stage?}
    F -- Yes --> G[Skip Contact]
    F -- No --> H[List missing stages up to target]
    H --> I[Create each missing stage in order]
    I --> J[Intermediate stages: entered = exited = catch-up time]
    I --> K[Target stage: left open]
    J --> L[Associate each record to Contact]
    K --> L
```

Example: a Contact with `Prospect` added to an SQL Deal.

```mermaid
flowchart LR
    P[Prospect<br/>existing] --> M[MQL<br/>created] --> S[SAL<br/>created] --> Q[SQL<br/>existing or created]
```

### 6.6 Source propagation

```mermaid
flowchart LR
    CS[Contact.hs_latest_source] -->|at Prospect creation| PS[Prospect.stage_source]
    CS -->|snapshot| SN[Contact.lso_initial_source]
    SN --> M[MQL.stage_source]
    SN --> SA[SAL.stage_source]
    SN --> SQ[SQL.stage_source]
    SN --> SO[SAO.stage_source]
    SN --> CU[Customer.stage_source]
```

---

## 7. Code

| File | Used in | Inputs |
|---|---|---|
| `code/hubspot_close_previous_lifecycle_stage.js` | Contact workflows (SQL, SAO, Customer) | `contactId`, `currentLifecycleStageId` |
| `code/hubspot_deal_associate_lifecycle_stage_to_contacts.js` | Deal workflows | `dealId`, `lifecycleStageId` |
| `code/hubspot_catch_up_missing_lifecycle_stages.js` | Deal catch-up workflow | `dealId`, `targetStage` |

Each script reads its token from `process.env.PRIVATE_APP_TOKEN`. Attach a secret with that exact name to **every individual code action**; the secret is not stored in this repository.

---

## 8. Configuration

Every script has a `CONFIG` block at the top. Fill in the values for your portal before use. Placeholders are intentionally generic so this repository contains no portal-specific identifiers.

| Constant | Placeholder | Where to find it |
|---|---|---|
| Object type ID | `YOUR_OBJECT_TYPE_ID` | Object settings URL, or `GET /crm/v3/schemas` and read `objectTypeId` |
| Object API name | `your_lifecycle_stages` | `GET /crm/v3/schemas`, read `name` |
| Lifecycle → Contact association type ID | `YOUR_LIFECYCLE_TO_CONTACT_ASSOCIATION_TYPE_ID` | `GET /crm/v4/associations/your_lifecycle_stages/contacts/labels` |

Object type IDs follow the form `2-XXXXXXXX`. Use the numeric form in API URLs; the API name only works in the associations schema endpoint.

The private app needs read and write scopes for contacts, deals and the custom object.

---

## 9. Troubleshooting Log

| Symptom | Cause | Fix |
|---|---|---|
| `Date Exited` not set on SAL/SQL | New record counted as the open record, and Contact association not yet present | Exclude the current record; move closing into Contact workflows |
| `Missing currentLifecycleStageId input` | Input not mapped in the code action | Add the input key and map the enrolled record ID |
| `Missing PRIVATE_APP_TOKEN secret` | Secret not attached to that action | Add secret named exactly `PRIVATE_APP_TOKEN` per action |
| `One or more associations are invalid` | Wrong association type ID or direction | Retrieve the label via the associations schema API |
| HTTP 400 on association lookup | Object API name used in an object URL | Use the numeric object type ID |
| SQL not closing when SAO is created | SAO record not associated to Contact when trigger evaluated | Use Contact-based workflow on most recent associated stage |
| Contact skips MQL when added to a Deal | Deal workflow creates only the Deal's stage | Use catch-up workflow |

---

## 10. Known Limitations and Roadmap

- Catch-up handles the first cycle only and refuses Contacts with Recycle history.
- Backfilled stages carry a catch-up timestamp, not true historic dates.
- Catch-up records are associated to the Contact only, not the Deal.
- Concurrent runs could create duplicates; avoid overlapping triggers.
- Confirm that an enrolment trigger for "Contact added to Deal" exists in your account; otherwise enrol manually.
- Roadmap: source snapshot property, Recycle cycle handling in catch-up, duplicate-record audit report, dashboard of stage duration by source.
