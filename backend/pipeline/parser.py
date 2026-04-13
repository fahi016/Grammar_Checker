from __future__ import annotations

import re
from typing import List


def build_token_stream(tokens: List[dict[str, int | str]]) -> List[dict[str, int | str]]:
    parsed_tokens: List[dict[str, int | str]] = []

    for token in tokens:
        word = str(token["word"])
        if word.isnumeric():
            continue
        if re.fullmatch(r"\W+", word):
            continue
        if not re.search(r"[A-Za-z]", word):
            continue

        parsed_tokens.append(
            {
                "word": word,
                "start_char": token["start_char"],
                "end_char": token["end_char"],
                "line": token["line_number"],
            }
        )

    return parsed_tokens
