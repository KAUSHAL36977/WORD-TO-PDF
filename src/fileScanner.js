const path = require('path');
const fs = require('fs-extra');

/**
 * Recursively collect all .docx file paths under a directory.
 * @param {string} dirPath - Absolute path to directory
 * @param {string[]} acc - Accumulator of absolute .docx paths
 * @returns {string[]}
 */
function collectDocxRecursive(dirPath, acc = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectDocxRecursive(fullPath, acc);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.docx')) {
      acc.push(path.resolve(fullPath));
    }
  }
  return acc;
}

/**
 * Collect .docx file paths from a directory (non-recursive).
 * @param {string} dirPath - Absolute path to directory
 * @returns {string[]}
 */
function collectDocxInDir(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name.toLowerCase().endsWith('.docx')) {
      result.push(path.resolve(path.join(dirPath, entry.name)));
    }
  }
  return result;
}

/**
 * Resolves input path to a list of absolute .docx file paths.
 * Input can be a single file or a directory; optional recursive for directories.
 * @param {string} inputPath - File or directory path
 * @param {{ recursive?: boolean }} options
 * @returns {string[]} Array of absolute paths to .docx files
 */
function scanDocxFiles(inputPath, options = {}) {
  const resolved = path.resolve(inputPath);

  if (!fs.existsSync(resolved)) {
    return [];
  }

  const stat = fs.statSync(resolved);

  if (stat.isFile()) {
    if (resolved.toLowerCase().endsWith('.docx')) {
      return [resolved];
    }
    return [];
  }

  if (stat.isDirectory()) {
    return options.recursive
      ? collectDocxRecursive(resolved, [])
      : collectDocxInDir(resolved);
  }

  return [];
}

module.exports = {
  scanDocxFiles,
};
