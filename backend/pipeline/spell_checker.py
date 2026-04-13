from __future__ import annotations

import os
import urllib.request
from pathlib import Path
from typing import List

from symspellpy import SymSpell, Verbosity
from db.dictionary import CustomDictionary

SYMSPELL_DICT_PATH = os.getenv("SYMSPELL_DICT_PATH", "./data/frequency_dictionary_en_82_765.txt")
SYMSPELL_DOWNLOAD_URL = (
    "https://raw.githubusercontent.com/wolfgarbe/SymSpell/master/SymSpell/frequency_dictionary_en_82_765.txt"
)

custom_dictionary = CustomDictionary()


def _ensure_dictionary_file(path: Path) -> None:
    if path.exists():
        return

    path.parent.mkdir(parents=True, exist_ok=True)
    urllib.request.urlretrieve(SYMSPELL_DOWNLOAD_URL, path)


def _load_symspell() -> SymSpell:
    path = Path(SYMSPELL_DICT_PATH)
    _ensure_dictionary_file(path)

    sym_spell = SymSpell(max_dictionary_edit_distance=2, prefix_length=7)
    loaded = sym_spell.load_dictionary(str(path), term_index=0, count_index=1)
    if not loaded:
        raise RuntimeError(f"Failed to load SymSpell dictionary from {path}")
    return sym_spell


def check_spelling(parsed_tokens: List[dict[str, int | str]]) -> List[dict[str, int | str]]:
    sym_spell = _load_symspell()
    known_words = custom_dictionary.get_custom_words()
    errors: List[dict[str, int | str]] = []

    for token in parsed_tokens:
        word = str(token["word"])
        lower_word = word.lower()
        if lower_word in known_words:
            continue

        suggestions = sym_spell.lookup(word, Verbosity.CLOSEST, max_edit_distance=2)
        exact_match = any(result.term.lower() == lower_word for result in suggestions)
        if exact_match:
            continue

        suggestion_terms = [result.term for result in suggestions][:5]
        errors.append(
            {
                "word": word,
                "type": "spelling",
                "line": int(token["line"]),
                "char_start": int(token["start_char"]),
                "char_end": int(token["end_char"]),
                "message": f"Possible spelling mistake for '{word}'",
                "suggestions": suggestion_terms,
            }
        )

    return errors
