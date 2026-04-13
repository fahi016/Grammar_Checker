from __future__ import annotations

from fastapi import UploadFile


async def parse_txt_file(file: UploadFile) -> str:
    content = await file.read()
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError:
        return content.decode("latin-1")
