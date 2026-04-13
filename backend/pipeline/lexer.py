from __future__ import annotations

import nltk
from nltk.tokenize import word_tokenize
from typing import List

nltk.download("punkt", quiet=True)


def tokenize_text(text: str) -> List[dict[str, int | str]]:
    tokens: List[dict[str, int | str]] = []
    lines = text.splitlines(keepends=True)
    absolute_offset = 0

    for line_number, raw_line in enumerate(lines, start=1):
        line = raw_line.rstrip("\n")
        search_start = 0
        for token in word_tokenize(line):
            start_position = line.find(token, search_start)
            if start_position == -1:
                start_position = search_start
            end_position = start_position + len(token)
            tokens.append(
                {
                    "word": token,
                    "start_char": absolute_offset + start_position,
                    "end_char": absolute_offset + end_position,
                    "line_number": line_number,
                }
            )
            search_start = end_position
        absolute_offset += len(raw_line)

    return tokens
