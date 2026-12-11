"""Versioned Python-list assessment content and deterministic policy."""
import re

from .evaluator import LessonError, evaluate, parse

POLICY = 1
SCENARIO = {
    "id": "loop-boundary", "version": 1, "name": "Sora",
    "topic": "python-lists", "difficulty": "Introductory",
    "misconception": "I count four items, so I think indices zero through four must all work.",
    "code": "nums = [4, 8, 15, 16]\nfor i in range(len(nums) + 1):\n    print(nums[i])",
    "objective": "Separate list length, the last valid index, and the exclusive range stop.",
}
CARDS = {
    "boundary": ["If there are four elements, how many non-negative indices are valid?",
                 "Trace a four-item list. How do its positions relate to its length?"],
    "cause": ["At what point does the extra iteration become an indexing error?",
              "What index does the extra iteration try to read?"],
    "correction": ["Can you demonstrate an iteration that prints each value exactly once?",
                   "Would your correction also work on an empty list?"],
    "transfer": ["For an empty list, how many values should a safe traversal print?",
                 "If nums contains no values, how many output lines do you expect?"],
}
FIXTURES = ((), (29,), (-9, 2, 33, 4), (3, 3, -7, 0, 1, 9), (11, -2, 6, 5, 1, -9, 4))
VARIANTS = {
    "stride-even": (0, 2, (17, 9, 5, 22, 48)),
    "stride-odd": (1, 2, (44, 12, 19, 28, 95)),
    "stride-third": (2, 3, (13, 22, 46, 3, 4, -1, 81)),
}
CHALLENGES = {
    "arena-coding": ("Coding challenge", 0, 2, (20, 31, 47, 80)),
    "arena-debugging": ("Debugging duel", 1, 2, (56, 33, 49, 81, 96)),
}


def rubric(explanation, correction_passed):
    text = explanation.casefold()
    zero = bool(re.search(r"\b(?:zero|0)[ -](?:based|indexed)|(?:start|begin)s?\s+(?:at|from)\s+(?:zero|0)|(?:first\s+(?:item|element).{0,25})(?:index\s+)?(?:zero|0)\b", text))
    last = bool(re.search(r"\b(?:len(?:gth)?(?:\([^)]{1,40}\))?\s*(?:-|minus)\s*(?:one|1)|(?:0|zero)\s*(?:through|to|[-–])\s*(?:3|three)|last\s+(?:valid\s+)?index\s+(?:is\s+)?(?:3|three))\b", text))
    extra = bool(re.search(r"\b(?:extra|too many|one too many|one past|additional|off.by.one|one more)\b|\+\s*1", text))
    error = bool(re.search(r"indexerror|out.of.bounds|out.of.range|invalid index", text))
    contradicts = bool(re.search(r"(?:starts?|begins?)\s+(?:at|from)\s+(?:one|1)\b|\b(?:0|zero)\s*(?:through|to|[-–])\s*(?:4|four)\s+(?:are|is)\s+valid", text))
    criteria = [
        {"id": "root", "label": "Root cause", "weight": 25, "met": extra and error},
        {"id": "concept", "label": "Indexing", "weight": 30, "met": zero and last and not contradicts},
        {"id": "reasoning", "label": "Boundary reasoning", "weight": 25, "met": extra and last and not contradicts},
        {"id": "correction", "label": "Portable correction", "weight": 20, "met": correction_passed},
    ]
    met = all(row["met"] for row in criteria)
    key = "boundary" if not criteria[1]["met"] else "cause" if not criteria[0]["met"] else "correction" if not correction_passed else "transfer"
    return {"criteria": criteria, "contradiction": contradicts, "provisional": True,
            "readyForFollowup": met, "gap": key}


def explains_boundary(reason):
    text = reason.casefold()
    incorrect = re.search(r"(?:last|largest|max(?:imum)?)\s+(?:valid\s+)?index\s*(?:is|equals?|=)\s*(?:the\s+)?(?:list\s+)?(?:length|len\([^)]*\))(?!\w)(?!\s*(?:minus\b|[-−]))|\bone.based\b", text)
    correct = re.search(
        r"(?:length|len\([^)]*\))\s*(?:minus\s*(?:one|1)|[-−]\s*1)"
        r"|(?:before|less than|below|short of)\s+(?:the\s+)?(?:list\s+)?(?:length|len\()"
        r"|(?:length|len\([^)]*\)).{0,40}(?:invalid|exclusive|outside|out.of.bounds|excluded)"
        r"|(?:invalid|exclusive|outside|out.of.bounds|excluded).{0,40}(?:length|len\()",
        text,
    )
    return bool(correct and not incorrect)


def safe_result(source, fixtures, expected, replace_fixture=False):
    try:
        tree = parse(source)
        results = [evaluate(tree, values, expected(values), replace_fixture=replace_fixture) for values in fixtures]
    except LessonError as error:
        return 0, error.category
    passed = sum(result["status"] == "passed" for result in results)
    return passed, "passed" if passed == len(fixtures) else "review"


def correction_passes(source):
    passed, _ = safe_result(source, FIXTURES, list, replace_fixture=True)
    return passed == len(FIXTURES)


def problem(task, *, arena=False):
    if arena:
        title, start, step, sample = CHALLENGES[task]
    else:
        start, step, sample = VARIANTS[task]
        title = "Independent indexing check"
    return {"variant": task, "version": POLICY, "title": title, "start": start, "step": step,
            "description": f"Print the values at indices {start}, {start + step}, {start + 2 * step}, and so on while the index is valid. Print one value per line. nums is supplied. For a short or empty list, print only the values that exist.",
            "example": list(sample), "expected": list(sample[start::step]),
            "starter": "for i in range(len(nums)):\n    print(nums[i])\n" if task == "arena-debugging" else "# nums is supplied\n"}


def score_task(task, source, *, arena=False):
    settings = CHALLENGES[task][1:] if arena else VARIANTS[task]
    start, step, _ = settings
    return safe_result(source, FIXTURES, lambda values: list(values[start::step]))


def run_public(task, source):
    _, start, step, sample = CHALLENGES[task]
    try:
        result = evaluate(parse(source), sample, sample[start::step], replace_fixture=False)
    except LessonError as error:
        return {"status": error.category, "stdout": "", "stderr": error.message, "line": error.line}
    return result
