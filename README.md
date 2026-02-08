# docx2pdf

A production-ready command-line utility that converts DOCX files to PDF using LibreOffice headless mode. Works locally and in server environments on Linux, macOS, and Windows.

## Features

- Accept a single `.docx` file or a folder of `.docx` files
- Optional recursive folder conversion
- Auto-create output directory if missing
- Preserve filenames (same base name, `.pdf` extension)
- Skip already-converted files unless `--force` is used
- Display conversion status for each file
- Clear error message if LibreOffice is not installed
- Sequential batch conversion to avoid LibreOffice lock conflicts
- Verbose mode for detailed logging

## Prerequisites

- **Node.js** 14 or higher
- **LibreOffice** installed on your system  
  - [Download LibreOffice](https://www.libreoffice.org/download/)
  - On Linux, the `libreoffice` command is typically in PATH
  - On macOS: `/Applications/LibreOffice.app/Contents/MacOS/soffice`
  - On Windows: `C:\Program Files\LibreOffice\program\soffice.exe` (or `Program Files (x86)`)

## Installation

```bash
npm install
npm link
```

After `npm link`, the `docx2pdf` command is available globally (or run via `node src/cli.js` from the project root).

## Usage

```bash
docx2pdf <input> <output> [options]
```

### Examples

Convert a single file:

```bash
docx2pdf input.docx output/
```

Convert all DOCX files in a directory (non-recursive):

```bash
docx2pdf ./docs ./pdfs
```

Convert recursively (include subdirectories):

```bash
docx2pdf ./docs ./pdfs --recursive
```

Force overwrite existing PDFs and show verbose status:

```bash
docx2pdf ./docs ./pdfs --force --verbose
```

### Options

| Option | Short | Description |
|--------|--------|-------------|
| `--recursive` | `-r` | Recursively scan directories for .docx files |
| `--force` | `-f` | Overwrite existing PDF files |
| `--verbose` | `-v` | Show status for every file (converted/skipped) |

## Behavior

- **Input**: Can be a single `.docx` file or a directory. Directories are scanned for `.docx` files (optionally recursively).
- **Output**: All PDFs are written to the specified output directory. The output directory is created if it does not exist.
- **Skip existing**: If a PDF with the same base name already exists in the output directory, the file is skipped unless `--force` is used.
- **Batch**: Conversions run one at a time to avoid LibreOffice process conflicts.
- **Exit code**: `0` on success (all files converted or skipped); `1` if any conversion failed or if the input path is invalid.

## Error handling

- Missing or invalid input path: clear error message and exit code 1.
- LibreOffice not found: message instructing to install LibreOffice and exit code 1.
- Per-file conversion failures: reported in the summary; batch continues; exit code 1 if any failed.
- Output directory creation failure: clear error and exit code 1.
- No DOCX files found: message and exit code 0.

## License

MIT
