const path = require('path');
const fs = require('fs-extra');

/**
 * Cross-platform LibreOffice executable path detection.
 * Returns the path to soffice (LibreOffice) or null if not found.
 * @returns {string|null}
 */
function getLibreOfficePath() {
  const platform = process.platform;
  const candidates = [];

  if (platform === 'win32') {
    const programFiles = process.env['ProgramFiles'] || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    candidates.push(path.join(programFiles, 'LibreOffice', 'program', 'soffice.exe'));
    candidates.push(path.join(programFilesX86, 'LibreOffice', 'program', 'soffice.exe'));
  } else if (platform === 'darwin') {
    candidates.push('/Applications/LibreOffice.app/Contents/MacOS/soffice');
  } else {
    candidates.push('libreoffice');
  }

  for (const candidate of candidates) {
    if (candidate === 'libreoffice') {
      return candidate;
    }
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Ensures the output directory exists; creates it recursively if missing.
 * @param {string} dirPath - Absolute or relative path to the output directory
 * @throws {Error} If directory creation fails
 */
function ensureOutputDir(dirPath) {
  const resolved = path.resolve(dirPath);
  fs.ensureDirSync(resolved);
  return resolved;
}

/**
 * Resolves the output PDF path for a given DOCX file and output directory.
 * Preserves the base filename and changes extension to .pdf.
 * @param {string} docxPath - Absolute path to the DOCX file
 * @param {string} outputDir - Absolute path to the output directory
 * @returns {string} Absolute path of the output PDF file
 */
function getOutputPdfPath(docxPath, outputDir) {
  const baseName = path.basename(docxPath, '.docx');
  return path.join(path.resolve(outputDir), baseName + '.pdf');
}

module.exports = {
  getLibreOfficePath,
  ensureOutputDir,
  getOutputPdfPath,
};
