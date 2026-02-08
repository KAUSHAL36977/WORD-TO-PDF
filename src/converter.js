const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs-extra');
const { getLibreOfficePath, ensureOutputDir, getOutputPdfPath } = require('./utils');
const logger = require('./logger');

const LIBREOFFICE_NOT_FOUND_MSG =
  'LibreOffice is not installed or could not be found. Please install LibreOffice from https://www.libreoffice.org/download/ and ensure it is available at the expected path for your platform.';

/**
 * Runs LibreOffice headless to convert a single DOCX file to PDF.
 * @param {string} docxPath - Absolute path to the DOCX file
 * @param {string} outputDir - Absolute path to the output directory
 * @param {{ force?: boolean, verbose?: boolean }} options
 * @returns {Promise<{ status: 'success'|'failed'|'skipped', path: string, error?: string }>}
 */
function convertFile(docxPath, outputDir, options = {}) {
  const { force = false } = options;
  const outputPdfPath = getOutputPdfPath(docxPath, outputDir);

  if (!force && fs.existsSync(outputPdfPath)) {
    return Promise.resolve({ status: 'skipped', path: docxPath });
  }

  const sofficePath = getLibreOfficePath();
  if (!sofficePath) {
    return Promise.reject(new Error(LIBREOFFICE_NOT_FOUND_MSG));
  }

  return new Promise((resolve, reject) => {
    const args = [
      '--headless',
      '--convert-to',
      'pdf',
      '--outdir',
      path.resolve(outputDir),
      path.resolve(docxPath),
    ];

    const proc = spawn(sofficePath, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    });

    let stderr = '';
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    proc.on('error', (err) => {
      resolve({
        status: 'failed',
        path: docxPath,
        error: err.message || String(err),
      });
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ status: 'success', path: docxPath });
      } else {
        const errMsg = stderr.trim() || `Exit code ${code}`;
        resolve({
          status: 'failed',
          path: docxPath,
          error: errMsg,
        });
      }
    });
  });
}

/**
 * Converts all given DOCX paths to PDF sequentially (one at a time to avoid LibreOffice lock conflicts).
 * Ensures output directory exists, then processes each file and aggregates results.
 * @param {string[]} docxPaths - Array of absolute paths to DOCX files
 * @param {string} outputDir - Path to the output directory (created if missing)
 * @param {{ force?: boolean, verbose?: boolean }} options
 * @returns {Promise<{ total: number, successful: string[], failed: Array<{ path: string, error?: string }>, skipped: string[] }>}
 */
async function convertAll(docxPaths, outputDir, options = {}) {
  const resolvedOutputDir = path.resolve(outputDir);
  ensureOutputDir(resolvedOutputDir);

  const result = {
    total: docxPaths.length,
    successful: [],
    failed: [],
    skipped: [],
  };

  for (const docxPath of docxPaths) {
    const fileResult = await convertFile(docxPath, resolvedOutputDir, options);
    if (fileResult.status === 'success') {
      result.successful.push(fileResult.path);
      logger.logFileStatus(fileResult.path, 'converted', options);
    } else if (fileResult.status === 'skipped') {
      result.skipped.push(fileResult.path);
      logger.logFileStatus(fileResult.path, 'skipped', options);
    } else {
      result.failed.push({ path: fileResult.path, error: fileResult.error });
      logger.logFileStatus(fileResult.path, 'failed', {
        ...options,
        error: fileResult.error,
      });
    }
  }

  return result;
}

module.exports = {
  convertFile,
  convertAll,
  LIBREOFFICE_NOT_FOUND_MSG,
};
