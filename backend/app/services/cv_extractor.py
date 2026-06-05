import io
from typing import Any

from docx import Document
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph


class CVExtractor:
    """Dynamically parse a DOCX CV into a structured JSON representation.

    The extractor does NOT use a hardcoded list of section names. Instead it
    detects section boundaries by the paragraph's Word style name:
      - 'Heading 1' / 'Heading 2' → new top-level section
      - 'List Bullet' / 'List Paragraph' → bullet items within current section
      - Normal paragraphs → body content within current section
    """

    HEADING_STYLES = {"heading 1", "heading 2", "heading 3", "heading1", "heading2", "heading3"}
    BULLET_STYLES = {"list bullet", "list paragraph", "list bullet 2", "list number"}

    def extract(self, docx_bytes: bytes) -> dict[str, Any]:
        """Parse DOCX bytes and return a structured CV dictionary.

        Returns:
            {
                "sections": [
                    {
                        "heading": "Work Experience",
                        "level": 1,
                        "content": ["bullet or paragraph text", ...],
                        "raw_text": "full text of this section"
                    },
                    ...
                ],
                "raw_text": "full document text",
                "metadata": { "paragraph_count": N, "section_count": M }
            }
        """
        doc = Document(io.BytesIO(docx_bytes))
        sections: list[dict[str, Any]] = []
        current_section: dict[str, Any] | None = None
        full_text_parts: list[str] = []

        for para in doc.paragraphs:
            text = para.text.strip()
            if not text:
                continue

            style_name = (para.style.name or "").lower()
            full_text_parts.append(text)

            if self._is_heading(style_name, para):
                # Save previous section
                if current_section is not None:
                    current_section["raw_text"] = "\n".join(current_section["content"])
                    sections.append(current_section)

                level = self._heading_level(style_name)
                current_section = {
                    "heading": text,
                    "level": level,
                    "content": [],
                    "raw_text": "",
                }
            else:
                if current_section is None:
                    # Text before the first heading — treat as a header/intro section
                    current_section = {
                        "heading": "Header",
                        "level": 0,
                        "content": [],
                        "raw_text": "",
                    }
                current_section["content"].append(text)

        # Append last section
        if current_section is not None:
            current_section["raw_text"] = "\n".join(current_section["content"])
            sections.append(current_section)

        # Extract tables as additional data
        tables_data = self._extract_tables(doc)

        return {
            "sections": sections,
            "tables": tables_data,
            "raw_text": "\n".join(full_text_parts),
            "metadata": {
                "paragraph_count": len(doc.paragraphs),
                "section_count": len(sections),
                "table_count": len(doc.tables),
            },
        }

    def _is_heading(self, style_name: str, para: Paragraph) -> bool:
        """Determine if a paragraph is a section heading."""
        if any(style_name.startswith(h) for h in self.HEADING_STYLES):
            return True
        # Also check if paragraph has outline level set in XML
        pPr = para._p.find(qn("w:pPr"))
        if pPr is not None:
            outlineLvl = pPr.find(qn("w:outlineLvl"))
            if outlineLvl is not None:
                return True
        return False

    def _heading_level(self, style_name: str) -> int:
        """Extract numeric heading level from style name."""
        for i in range(1, 7):
            if str(i) in style_name:
                return i
        return 1

    def _extract_tables(self, doc: Document) -> list[dict[str, Any]]:
        """Extract all tables from the document as lists of rows."""
        tables_data = []
        for idx, table in enumerate(doc.tables):
            rows = []
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells]
                rows.append(cells)
            tables_data.append({"table_index": idx, "rows": rows})
        return tables_data
