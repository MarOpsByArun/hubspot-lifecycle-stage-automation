# Workflow rules and record effects

I use this document to distinguish confirmed business behaviour from proposed rules used to make the public demonstration coherent.

## Source and precedence

The source board is [Lifecycle Stages Overview](https://www.figma.com/board/EozcG1FFjWypDeDcCvuDwB/Lifecycle-Stages-Overview). The board is a reference, not a dependency needed to watch the video. The public documentation reproduces only the agreed workflow concepts, not an export of the board.

Where a connector is abbreviated, the clarified rules govern the animation: SQL requires a meeting plus deal creation; SAO requires gathered requirements plus a sent contract; Customer represents a signed Closed Won deal with payment assumed received.

## Confirmed stage rules

| Stage | Rule |
| :--- | :--- |
| Prospect | New CRM contacts enter through a form, event import or BDR addition. Recycled contacts can return through a qualifying new action. |
| MQL | TAM fit is mandatory. An eligible buying role and sufficient weighted score are also required. Managers and technical evaluators can qualify; VP and C-level titles receive a higher fit score. |
| SAL | A BDR confirms the selected required DISCO/MEDPICC criteria. The full confidential checklist is not included. |
| SQL | A meeting is confirmed and a deal is created. |
| SAO | Requirements have been gathered and the contract has been sent. Both conditions must hold. |
| Customer | The deal is Closed Won with a signed contract. The example assumes payment has been received; there is no separate payment integration shown. |
| Recycle | MQL or SAL disqualification, Closed Lost at SQL or SAO, or customer expiry/churn can trigger recycling, subject to applicable relationship protection. |

For existing contacts, lifecycle-related fields and history change; unrelated contact properties are not rewritten. In the demonstration, contact stage updates are explicit contact-specific milestones. The exact deployed workflow enrolment configuration is outside the material provided.

## Every stage visit creates a record

1. Close the prior open lifecycle visit with its exit timestamp.
2. Record that visit's duration as `exit − entry`.
3. Create a separate record for the next stage and associate the relevant objects.
4. Leave the new visit open until its exit event.

The fictional record `prospect-Rahul-78738783` uses a **lifecycle record ID**, not a contact ID. In a real API implementation, an ID-based name may require creating the record first and updating its name after HubSpot returns the ID. The demonstration allocates fictional IDs locally.

The term “cumulative time” in the supplied description refers to duration for **one visit**, not a sum across repeated visits. An open record has no final duration yet.

| Demonstration field | Meaning | Boundary |
| :--- | :--- | :--- |
| `id`, `name` | Fictional new lifecycle record ID and display name | Not portal IDs |
| `stage` | Stage visited | Demonstration field, not a promised internal HubSpot property name |
| `cycle` | Distinguishes re-entry journeys | Proposed explicit modelling field |
| `entered`, `exited` | UTC entry and exit timestamps | Display uses month-day and time |
| `durationMs` | Exit minus entry | Null for open or reconstructed visits |
| `source` | The reason/trigger for this visit | Not a claim about a native first-touch attribution property |
| `contactId`, `companyId`, `dealIds` | Associated records | Company properties stay unchanged |
| `reconstructed` | History created during catch-up | Proposed marker to prevent false historical reporting |

These are animation model fields, not a deployment-ready HubSpot schema. Suggested implementation properties would need to be mapped to the actual portal configuration.

## Contract expiry and relationship protection

The example contract expires on 28 February 2027 at 09:00 UTC. The two-calendar-month grace period ends on 28 April at 09:00 UTC. No active renewal or other active contract exists in this path, so the contact enters Recycle then.

An active renewal or another active contract prevents expiry-based recycling. Month calculations use calendar months rather than a fixed 60-day interval; dates are clamped to the last valid day when necessary.

**Proposed demonstration rule:** an active customer relationship also prevents a single lost deal from recycling the contact. Otherwise, the furthest qualified stage among active associated deals takes precedence after a contact-specific qualification update. A lower-stage or lost deal does not overwrite that stronger active relationship.

This does not broadcast a deal stage to all contacts. Choosing which relationships protect a contact in a real portal requires agreed association labels and enrolment rules; those are not supplied here.

## Recycling and re-entry

Confirmed: re-entry restarts scoring and qualification and creates another lifecycle history cycle. Event attendance values follow `<year><month><event-name>`, illustrated as `202705-cloud-forum` in the `events attended` enumeration.

Proposed demonstration details:

- An event value must be newly added; importing the same value again does not restart the cycle.
- A new form submission or explicit BDR reactivation can also be a qualifying action.
- Reset engagement for the new cycle, then recheck TAM and buying-role eligibility.
- Retain every prior stage record, source, timestamp and association.

These rules describe lifecycle processing. An import or reactivation action does not itself establish permission for marketing communication.

## A new contact joins an existing deal

Maya joins fictional deal D-301 while it is at SQL. She receives Prospect, MQL, SAL and SQL history records, associated to her contact, the company and that deal in this demonstration.

Because earlier visits were not observed, all records use the association timestamp and are marked reconstructed. Intermediate visits close at the same timestamp; their duration is reported as unavailable, rather than genuine zero-time progression. The current SQL record remains open. Reconstruction does not prove that Maya personally performed the earlier qualifying actions.

Unlike this catch-up case, existing associated contacts are not automatically advanced en masse. This repository does not include production automation for determining each existing contact's next transition.

## Not included

I do not publish confidential scoring values, playbook details, workflow exports, real contacts or companies. Detailed negative scoring, decay, exception remediation, concurrent-run controls, HubSpot subscription requirements and deployable API integration are outside this animation's scope.
