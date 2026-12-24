# Milestone pilot

This repo plans and accepts work by milestone, decided by Alice on memory issue #90. These rules add to `/plan-story` and `/xp-story` and win where they differ.

## Planning a milestone

Before proposing a decomposition, obtain Alice's agreement to observable milestone done conditions and explicit exclusions. Give conditions stable IDs (C1, C2, ...); size the milestone for one focused playtest, not a feature backlog. Keep the title as the milestone's name and its description as one line saying what Alice can do when it is finished, with a link to the planning record.

Keep one planning record in an existing milestone seed/story issue, linked from the milestone description and each story. It contains the conditions, exclusions, a link to the agreement comment (or the recorded verbatim chat answer and its source), the coverage tables below, and unresolved decisions. A proposed contract is not an agreed one: if Alice is absent, record that agreement is pending and stop decomposition. Do not infer agreement from a `ready` label. Keep agreed condition IDs and exclusions stable; a scope change needs Alice's explicit agreement, recorded with the change and refreshed coverage before dependent work resumes.

After agreement, propose client-visible story slices, then plan and obtain Alice's acceptance of each story individually through the normal planning flow. Keep per-story planning; milestone agreement does not approve an unplanned story. Every story issue links back to the contract and names the condition IDs it serves. Record both directions in the planning record:

| Story issue | Serves conditions |
| --- | --- |
| #101: assign a crew member | C1 |
| #102: show station coverage | C1, C2 |

| Condition | Implementation issue(s) | Verification |
| --- | --- | --- |
| C1: assign crew and see their station | #101, #102 | #101 assignment test; #102 still showing the assigned station |
| C2: see uncovered stations | #102 | #102 empty-station test and playtest steps: unassign crew, see an uncovered station |

Verification names the responsible story and the concrete test, still or playtest steps and expected result, not just "tests" or "Alice checks". Check that every story serves agreed conditions without entering exclusions, and every condition has implementation and verification assigned. Before building, report `Uncovered conditions:` with missing IDs/assignments, or `none`; the report is information for the milestone playtest, not a launch gate. A story Alice has planned in the current milestone launches once it names the condition IDs it serves; it does not wait for the whole milestone's coverage, and no story from a later milestone launches until Alice has playtested and accepted the current one. Recheck after any story split, drop or contract change.

Seed provenance is explicit: preserve `Alice's verbatim idea` as an unchanged quote with its source before replacing a seed body with a story. If that issue hosts the planning record, retain the contract, agreement, tables and decisions too; do not overwrite them during conversion. Mark agent-written seeds `Agent proposal`, link the agreed milestone and condition IDs, and state that they are proposed decompositions, not authority to expand the milestone. They are not invented features, automatic `ready` labels or a way round Alice's per-story acceptance.

Record unresolved product decisions in the same planning record, not as separate question issues:

| Decision | Affected conditions/stories | Status / Alice's answer |
| --- | --- | --- |
| Can one crew member cover two stations? | C1 / #101, #102 | Unresolved; dependent work held for Alice |

Stop dependent work until Alice answers in planning; report the decision and the affected work to them. Implementation details may be chosen by the team, but must not silently revise product intent, the agreed conditions or exclusions. A placeholder is not permission to guess a product answer. Unaffected work may proceed once its independence from the decision is clear.

When uncertainty threatens the rest of the milestone, plan and show Alice the smallest playable slice before committing to dependent stories. Explicitly identify what it will settle and hold those stories until the feedback is recorded. Use the repo's existing acceptance evidence, not a new video ritual; a marked no-demo repo stays on tests, available stills and playtest. If decomposition itself needs this feedback, first agree a separate, fully covered exploratory milestone for that slice with Alice; leave the larger milestone pending rather than inventing its plan.

Ideas still come from Alice. `Agent proposal` seeds are decompositions of agreed conditions, not new features. A question Alice cannot answer without seeing something is recorded as an unresolved decision and settled with the early-feedback slice above; dependent behaviour stays held rather than guessed behind a placeholder.

## Accepting a milestone

A merged story is integrated, not accepted; a tagged candidate is ready for playtest, not production. There is one unaccepted milestone from its first story through acceptance; later milestone development stays held throughout, not just after its last merge. Agent playtests during development and early feedback are useful, but cannot substitute for Alice's acceptance. A playtest with a blocker leaves the milestone open and later work held.

Show Alice findings before filing: failure of agreed behaviour or regression is a required fix in the current milestone; a new preference is normally a seed for later. A changed done condition must be stated explicitly and agreed by Alice, not disguised as a bug or optional polish. Return to planning and refresh coverage before dependent work proceeds. The milestone becomes production only after Alice explicitly accepts the named candidate and required fixes have been retested. Record where Alice accepted it and the retest evidence on the milestone issue before closing the milestone and releasing later work. A builder still stops at its PR and never merges.
