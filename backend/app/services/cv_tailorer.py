import io
from typing import Any

from docx import Document
from docx.oxml.ns import qn

from app.services.storage_service import StorageService


class CVTailorer:
    """Apply AI-suggested edits to a DOCX CV while preserving formatting."""

    def __init__(self):
        self.storage = StorageService()

    async def apply_edits(
        self,
        input_cv_key: str,
        edits: list[dict[str, Any]],
        output_key: str,
    ) -> str:
        """Download the original DOCX, apply edits, and upload the result.

        Args:
            input_cv_key: MinIO key for the original DOCX.
            edits: List of dicts with keys: original_text, proposed_text, section_name.
            output_key: MinIO key where the tailored DOCX will be saved.

        Returns:
            The output_key of the stored result.
        """
        # Download original
        docx_bytes = await self.storage.download_file(input_cv_key)
        doc = Document(io.BytesIO(docx_bytes))

        # Build a lookup: original_text → proposed_text
        edit_map: dict[str, str] = {
            e["original_text"]: e["proposed_text"]
            for e in edits
            if e.get("original_text") and e.get("proposed_text")
        }

        # Apply replacements paragraph by paragraph
        for paragraph in doc.paragraphs:
            full_text = paragraph.text
            if not full_text.strip():
                continue

            for original, proposed in edit_map.items():
                if original in full_text:
                    self._replace_in_paragraph(paragraph, original, proposed)
                    break  # One edit per paragraph pass; re-scan handled by outer loop

        # Also scan tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    for paragraph in cell.paragraphs:
                        full_text = paragraph.text
                        for original, proposed in edit_map.items():
                            if original in full_text:
                                self._replace_in_paragraph(paragraph, original, proposed)
                                break

        # Serialize and upload
        output_buffer = io.BytesIO()
        doc.save(output_buffer)
        output_buffer.seek(0)

        await self.storage.upload_file(
            key=output_key,
            data=output_buffer,
            content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
        return output_key

    def _replace_in_paragraph(self, paragraph, original: str, proposed: str) -> None:
        """Replace text within a paragraph while preserving run-level formatting.

        Strategy: If the original text spans a single run, replace it directly.
        Otherwise, clear all runs and write the proposed text using the first
        run's formatting as the style template.
        """
        # Case 1: Original text found in a single run
        for run in paragraph.runs:
            if original in run.text:
                run.text = run.text.replace(original, proposed)
                return

        # Case 2: Original text spans multiple runs — merge and replace
        full_text = paragraph.text
        if original not in full_text:
            return

        # Capture formatting from the first non-empty run
        template_font = None
        for run in paragraph.runs:
            if run.text.strip():
                template_font = {
                    "bold": run.bold,
                    "italic": run.italic,
                    "underline": run.underline,
                    "font_name": run.font.name,
                    "font_size": run.font.size,
                    "color": run.font.color.rgb if run.font.color and run.font.color.type else None,
                }
                break

        # Clear all runs by removing their XML elements
        for run in paragraph.runs:
            run.text = ""

        # Write the new text into the first run with template formatting
        if paragraph.runs:
            first_run = paragraph.runs[0]
            first_run.text = full_text.replace(original, proposed)
            if template_font:
                first_run.bold = template_font["bold"]
                first_run.italic = template_font["italic"]
                first_run.underline = template_font["underline"]
                if template_font["font_name"]:
                    first_run.font.name = template_font["font_name"]
                if template_font["font_size"]:
                    first_run.font.size = template_font["font_size"]
        else:
            # No runs exist — add one
            new_run = paragraph.add_run(full_text.replace(original, proposed))
