from __future__ import annotations

from typing import List
import language_tool_python


tool = language_tool_python.LanguageTool("en-US")


def check_grammar(text: str) -> List[dict[str, int | str]]:
    matches = tool.check(text)
    grammar_errors: List[dict[str, int | str]] = []

    for match in matches:
        grammar_errors.append(
            {
                "type": "grammar",
                "message": match.message,
                "offset": match.offset,
                "length": match.error_length,
                "suggestions": match.replacements[:5],
            }
        )

    return grammar_errors
