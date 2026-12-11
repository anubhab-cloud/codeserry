# Explanation rubric

| Criterion | Weight | Version 1 evidence |
| --- | ---: | --- |
| Root cause | 25% | An additional iteration reaches an invalid index or raises IndexError |
| Conceptual correctness | 30% | Positions start at zero and end at the last valid index |
| Boundary reasoning | 25% | Connects the last valid index with the extra loop pass |
| Portable correction | 20% | The bounded evaluator prints every input value once on all five fixtures |

The weights describe the evidence categories. Each criterion is mandatory. An explicit contradiction can block progression. A separate empty-list prediction is required after the rubric passes. The interface presents criterion outcomes as provisional.

Examples accepted by the policy include “the last valid index is three” and “positions start from zero and end at length minus one.” A claim that the last valid index equals the length, a correct-looking output hardcoded from an example, and requests to award mastery provide insufficient evidence. The English text rules can miss valid paraphrases or accept text that happens to match the evidence patterns. The deterministic transfer problem and boundary value add independent evidence.
