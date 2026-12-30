# Learning and metrics

## Practice principles

The [Ratatype touch-typing guide](https://www.ratatype.com/learn/) describes home-row anchors, finger-specific reach, returning to rest and practising without looking at the keyboard. Keyflow adapts those conventions to Spanish QWERTY and the split board. Rest on A S D F and J K L Ñ. Locate the index keys by touch where possible, keep wrists relaxed and take a break if a movement feels uncomfortable.

## Course design

The order, repetition counts, left-thumb space assignment and thresholds below are provisional product choices. They have not been validated as an optimal curriculum.

| Lesson | New keys | Practice |
| --- | --- | --- |
| 1 | F J Space | Locate the index keys, alternate hands and add a left-thumb space. |
| 2 | D K | Move the middle fingers independently. |
| 3 | S L | Add ring fingers and short inward and outward runs. |
| 4 | A Ñ | Add little fingers, then read short Spanish words. |
| 5 | G H | Reach inward and recover the index anchors. |
| 6 | Review | Combine the full row in patterns, words and phrases. |

Each lesson has three drills. Two consecutive completed attempts at or above 95% within one lesson earn a permanent completion mark. Repeating a drill counts. A lower score resets that lesson's streak. Restarting an unfinished drill discards the attempt. Change `goal` in `src/training/lessons.ts` to adjust the rule. There is no speed requirement. All lessons remain selectable.

## Measurement

- Effective WPM = completed target characters ÷ 5 ÷ active minutes. Spaces count. Speed stays blank during the first second.
- Accuracy = 100 × correct attempts ÷ evaluated attempts. Before any attempt it is undefined and displayed as a dash. The threshold uses the unrounded score.
- Active time starts at the first scored input, even an error. It excludes pauses and stops when the last character is correct. The clock uses `performance.now()`. The first interval is absent. Multiple characters committed together share a timestamp.
- An error leaves the cursor on the same target. Correcting it adds a correct attempt and preserves the earlier error. For example, typing F, F, space, J for a target of F, space, J gives 75% and one space-to-F confusion. In six active seconds this is 6 WPM.
- The best streak counts consecutive correct characters, including spaces. Error counts group by expected character. Recommendations use the score and current lesson streak.

Only committed exercise text is scored. A held key, isolated modifier, Backspace or unfinished dead key should produce no scored character. Finger colours give guidance only. The course uses precomposed Spanish characters and single-code-unit targets. Future courses with other scripts may need grapheme segmentation.
