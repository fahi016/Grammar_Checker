from __future__ import annotations

from typing import List


def _offset_to_line(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def _deduplicate_errors(errors: List[dict[str, int | str]]) -> List[dict[str, int | str]]:
    sorted_errors = sorted(errors, key=lambda item: (item["char_start"], item["char_end"], item["type"]))
    deduped: List[dict[str, int | str]] = []
    occupied_ranges: List[tuple[int, int]] = []

    for error in sorted_errors:
        start = int(error["char_start"])
        end = int(error["char_end"])
        overlap = any(start < existing_end and end > existing_start for existing_start, existing_end in occupied_ranges)
        if overlap:
            continue
        occupied_ranges.append((start, end))
        deduped.append(error)

    return deduped


def _build_corrected_text(text: str, errors: List[dict[str, int | str]]) -> str:
    replacements = []
    for error in errors:
        suggestions = error.get("suggestions", [])
        if not suggestions:
            continue
        replacement = str(suggestions[0])
        if not replacement:
            continue
        start = int(error["char_start"])
        end = int(error["char_end"])
        original = text[start:end]
        if replacement.lower() == original.lower():
            continue
        replacements.append({"start": start, "end": end, "replacement": replacement})

    replacements.sort(key=lambda item: item["start"], reverse=True)
    corrected = text
    for replace in replacements:
        corrected = corrected[: replace["start"]] + replace["replacement"] + corrected[replace["end"] :]

    return corrected


def annotate(
    full_text: str,
    spelling_errors: List[dict[str, int | str]],
    grammar_errors: List[dict[str, int | str]],
) -> dict[str, int | str | list[dict[str, int | str]]]:
    enriched_errors: List[dict[str, int | str]] = []

    for error in spelling_errors:
        enriched_errors.append(
            {
                "word": error["word"],
                "type": error["type"],
                "line": int(error["line"]),
                "char_start": int(error["char_start"]),
                "char_end": int(error["char_end"]),
                "message": error["message"],
                "suggestions": error["suggestions"],
            }
        )

    for error in grammar_errors:
        start = int(error["offset"])
        end = start + int(error["length"])
        enriched_errors.append(
            {
                "word": full_text[start:end],
                "type": error["type"],
                "line": _offset_to_line(full_text, start),
                "char_start": start,
                "char_end": end,
                "message": error["message"],
                "suggestions": error["suggestions"],
            }
        )

    deduped = _deduplicate_errors(enriched_errors)
    corrected_text = _build_corrected_text(full_text, deduped)

    return {
        "total_errors": len(deduped),
        "spelling_errors": len([error for error in deduped if error["type"] == "spelling"]),
        "grammar_errors": len([error for error in deduped if error["type"] == "grammar"]),
        "errors": [
            {
                "id": index + 1,
                "word": item["word"],
                "type": item["type"],
                "line": item["line"],
                "char_start": item["char_start"],
                "char_end": item["char_end"],
                "message": item["message"],
                "suggestions": item["suggestions"],
            }
            for index, item in enumerate(deduped)
        ],
        "corrected_text": corrected_text,
    }
