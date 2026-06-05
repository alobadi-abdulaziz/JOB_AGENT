import os
import subprocess
import tempfile
from pathlib import Path


class PDFExporter:
    """Convert DOCX files to PDF using LibreOffice headless mode."""

    LIBREOFFICE_COMMANDS = [
        "libreoffice",
        "libreoffice7.6",
        "soffice",
        "/usr/bin/libreoffice",
        "/usr/lib/libreoffice/program/soffice",
    ]

    def export(self, docx_bytes: bytes) -> bytes:
        """Convert DOCX bytes to PDF bytes via LibreOffice headless.

        Args:
            docx_bytes: Raw bytes of the DOCX file.

        Returns:
            Raw bytes of the resulting PDF.

        Raises:
            RuntimeError: If LibreOffice is not found or conversion fails.
        """
        lo_cmd = self._find_libreoffice()
        if lo_cmd is None:
            raise RuntimeError(
                "LibreOffice is not installed. Cannot convert DOCX to PDF."
            )

        with tempfile.TemporaryDirectory() as tmp_dir:
            # Write DOCX to temp file
            input_path = Path(tmp_dir) / "input.docx"
            input_path.write_bytes(docx_bytes)

            # Run LibreOffice conversion
            result = subprocess.run(
                [
                    lo_cmd,
                    "--headless",
                    "--convert-to", "pdf",
                    "--outdir", tmp_dir,
                    str(input_path),
                ],
                capture_output=True,
                text=True,
                timeout=120,
                env={**os.environ, "HOME": tmp_dir},  # Avoid lock conflicts
            )

            if result.returncode != 0:
                raise RuntimeError(
                    f"LibreOffice conversion failed (exit {result.returncode}): "
                    f"{result.stderr}"
                )

            # Read the output PDF
            output_path = Path(tmp_dir) / "input.pdf"
            if not output_path.exists():
                raise RuntimeError(
                    "LibreOffice did not produce a PDF output file. "
                    f"stdout: {result.stdout} stderr: {result.stderr}"
                )

            return output_path.read_bytes()

    def _find_libreoffice(self) -> str | None:
        """Find the LibreOffice executable path."""
        import shutil

        for cmd in self.LIBREOFFICE_COMMANDS:
            if shutil.which(cmd):
                return cmd
        return None
