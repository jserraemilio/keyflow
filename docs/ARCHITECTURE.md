# Architecture

## Training flow

The React root owns the selected drill, preferences, session, lesson progress and transient UI controls. They share a single screen, so no external state store is required. Lesson definitions in `src/training/lessons.ts` are data. Lesson and exercise indexes are persisted IDs in schemas 1 and 2. Append to these lists or migrate old records when reordering.

1. The focused textarea in `ui/Exercise.tsx` receives input. The adapter in `training/input.ts` uses keydown and keyup for pressed state, shortcuts and repeat suppression. Only committed textarea content advances the engine. Interim composition is ignored and the value is consumed and cleared after commit. Paste and drop are blocked. A window blur or hidden document pauses a running session.
2. The React-independent engine accepts NFC-normalized text and a monotonic timestamp. Each attempt captures the current position, expected and actual characters, active time and interval. A mistake breaks the streak and leaves the cursor in place. The state moves from ready to running, optionally paused and resumed, then completed. Restart creates a new ready state.
3. Metrics derive from this state. A timer refreshes the display while running. Timer ticks never increment the measured duration. The result view uses frozen active time.
4. Dexie stores preferences, progress, completed results and lifetime character counts. Completion writes the last three tables in one transaction. Raw in-progress keystrokes remain in memory. A reload restarts an unfinished drill. Storage failures display a warning and allow in-memory practice.

## Exercise progress and migration

Version 2 retains the schema 1 stores. Its transactional upgrade replaces the old lesson streaks with an array of independent drill records per lesson. `training/progress.ts` replays completed results in insertion order, ignoring unknown indexes and invalid or missing scores. Each slot contains an attempt count, a permanent pass bit and the latest accuracy and WPM. A null slot means no qualifying evidence of practice. A lesson-wide pass in the old cache provides no exercise-level evidence. Raw results and aggregate character statistics are preserved. Existing hint preferences initialise the new instruction and hand switches.

The result view compares against the previous slot before advancing it. The storage transaction rereads the current lesson before saving, so a newer saved pass is retained. The UI loads a snapshot on startup. Reload to see practice saved in another tab.

## Assistance and keyboard scope

`training/assistance.ts` derives a preset name from the active switches. Space markers remain an independent reading preference. Concentration is transient UI state. `ui/Hands.tsx` mirrors a single SVG hand and selects a recommended digit via the same physical finger map used by the board. Hover never replaces a live recommendation.

Typing shortcuts are scoped to the field, resume to the paused control and results actions to the focused summary. Repeated keydown and IME events cannot activate those commands. Native dialogs handle Escape. Window events only monitor visibility and focus loss.

## Silakka54

Sources from [the official project at 75d168c](https://github.com/Squalius-cephalus/silakka54/tree/75d168c5eaea4bdb635313a8fbcdd6d7009b212f) include the [KiCad PCB](https://github.com/Squalius-cephalus/silakka54/blob/75d168c5eaea4bdb635313a8fbcdd6d7009b212f/kicad/silakka54.kicad_pcb), [Vial matrix](https://github.com/Squalius-cephalus/silakka54/blob/75d168c5eaea4bdb635313a8fbcdd6d7009b212f/firmware/keymaps/vial/vial.json) and [assembled keyboard](https://github.com/Squalius-cephalus/silakka54/blob/75d168c5eaea4bdb635313a8fbcdd6d7009b212f/silakka54.png).

- `keyboard/geometry.ts` uses the 27 MX footprint centres on the reversible PCB, mirrored for the right half. Rows and columns run top to bottom and left to right within each half. Pitch in the file is 19.05 mm, rendered as 64 SVG units. Outer to inner, offsets are 0.25, 0.25, 0.125, 0, 0.125 and 0.25 pitches. S25–S27 use the source centres. For square caps the 0°, −15° and −120° footprint rotations give visual tilts of 0°, 15° and 30° in SVG after sign conversion and quarter-turn normalization. Spacing between halves, unrotated desk pose, keycap size, bevels and label orientation are presentation choices.
- `keyboard/layout.ts` maps stable position IDs to provisional base-layer firmware outputs, then Spanish legends and characters. The Vial graphic simplifies the stagger and thumb cluster. Its default assignments are independent of this course. `keyboard/fingers.ts` assigns instructional fingers by physical column. The SVG receives a layout and never uses a letter as its physical ID.
- A browser code describes the reported key position after firmware mapping. The event key depends on modifiers and OS translation. A dead key can yield no text until composition finishes. The committed text determines correctness. A remap, alternate layer or real finger cannot reliably be inferred from these events. Fn is a visual label only. The character lookup covers this course and the indicated punctuation. Full layer and modifier sequences are future work.

See the [KeyboardEvent reference](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent), [input event](https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event) and [compositionend](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event).
