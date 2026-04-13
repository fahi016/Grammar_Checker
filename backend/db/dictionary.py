from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import List


class CustomDictionary:
    def __init__(self, db_path: Path | str | None = None) -> None:
        self.db_path = Path(db_path or Path(__file__).parent / "custom_dictionary.db")
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._ensure_database()

    def _get_connection(self) -> sqlite3.Connection:
        return sqlite3.connect(str(self.db_path))

    def _ensure_database(self) -> None:
        with self._get_connection() as connection:
            connection.execute(
                "CREATE TABLE IF NOT EXISTS custom_words (word TEXT PRIMARY KEY COLLATE NOCASE)"
            )
            connection.commit()

    def get_custom_words(self) -> List[str]:
        with self._get_connection() as connection:
            cursor = connection.execute("SELECT word FROM custom_words")
            return [row[0].lower() for row in cursor.fetchall()]

    def add_custom_word(self, word: str) -> bool:
        normalized = word.strip().lower()
        if not normalized:
            return False
        with self._get_connection() as connection:
            try:
                connection.execute(
                    "INSERT OR IGNORE INTO custom_words (word) VALUES (?)",
                    (normalized,),
                )
                connection.commit()
                return True
            except sqlite3.DatabaseError:
                return False

    def remove_custom_word(self, word: str) -> bool:
        normalized = word.strip().lower()
        with self._get_connection() as connection:
            cursor = connection.execute(
                "DELETE FROM custom_words WHERE word = ?",
                (normalized,),
            )
            connection.commit()
            return cursor.rowcount > 0

    def is_custom_word(self, word: str) -> bool:
        normalized = word.strip().lower()
        with self._get_connection() as connection:
            cursor = connection.execute(
                "SELECT 1 FROM custom_words WHERE word = ? LIMIT 1",
                (normalized,),
            )
            return cursor.fetchone() is not None


custom_dictionary = CustomDictionary()
