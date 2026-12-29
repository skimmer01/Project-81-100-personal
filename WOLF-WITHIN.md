# Project 0 → 100 — The Wolf Within (local pilot)

Owner requested a clean start and a live trial. The Wolf namespace is separate
from all previous Alpha and legacy localStorage keys. Prior data is not deleted
or migrated automatically. Settings can export previous Alpha records when
present on the same browser origin; older-format archives remain available.

## Experience
- 17 short, skippable, resumable discovery questions. Explicit priorities,
  foundation anchors, curiosity, boundaries, preferred pace and support style.
- A living profile, available for review, editing and clearing. A weekly prompt
  invites recalibration rather than enforcing a fixed identity.
- Five daily modes, a stuck-state selector, one recommended action, optional
  alternatives, a focus companion timer and editable choice of up to three daily
  actions. Suggestions respect explicit exclusions and daily declines.
- Original microlearning matched to selected interests/areas and linked to an action.
- Feedback records completion and asks before changing the starting pace.
- Existing local capture, goal, reflection, journey and backup features remain.
- Speech-to-text depends on browser capability and may use a browser speech service.

## Design basis (not a validated psychological instrument or treatment)
Motivation research: self-determination theory (autonomy, competence, connection),
goal adjustment research, and if–then planning. The questions are our original
preference prompts, not a clinical scale. Users can skip, correct and delete them.
No personal inference service or account sync exists in this pilot; all decisions
are transparent local rules. Do not store sensitive personal data in local storage.

## Run and test
Serve alpha/ as a static site. Run `node --test tests/*.test.mjs`.
Production deploys use the existing Netlify site's Git-connected main branch.

## Immediate-value experiment
The home screen now starts with a free-form thought composer. The local
organizer proposes a reviewable next action and separates likely decisions and
other thoughts into an optional mental inbox. Users choose which action to
focus on and whether to park the rest. The decision worksheet records trade-offs,
not verdicts, and the life mirror uses actual completion/parking records.
The full discovery questionnaire remains optional; a single optional question
appears after the first saved/completed action, with a daily limit. No data
leaves the app for AI inference. This is a prototype of the experience, not
a genuine conversational model, account system, or paid product.
