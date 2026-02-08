const path = require('path');

let verbose = false;

/**
 * Enable or disable verbose logging.
 * @param {boolean} v
 */
function setVerbose(v) {
  verbose = v;
}

/**
 * Log per-file conversion status. Shows message when verbose is true or status is failed.
 * @param {string} filePath - Path to the file (displayed as basename for brevity)
 * @param {'converted'|'skipped'|'failed'} status
 * @param {{ verbose?: boolean, error?: string }} options
 */
function logFileStatus(filePath, status, options = {}) {
  const useVerbose = options.verbose !== undefined ? options.verbose : verbose;
  const displayPath = path.basename(filePath);

  if (status === 'failed') {
    const err = options.error ? `: ${options.error}` : '';
    console.error(`  [FAILED] ${displayPath}${err}`);
    return;
  }

  if (useVerbose || status === 'skipped') {
    const label = status === 'converted' ? 'OK' : status === 'skipped' ? 'SKIPPED' : status;
    console.log(`  [${label}] ${displayPath}`);
  }
}

/**
 * Log final summary: total detected, converted, skipped, failed; list failed paths if any.
 * @param {{ total: number, successful: string[], failed: Array<{path: string, error?: string}>, skipped: string[] }} stats
 */
function logSummary(stats) {
  const { total, successful, failed, skipped } = stats;
  console.log('');
  console.log('--- Summary ---');
  console.log(`Total files detected: ${total}`);
  console.log(`Converted: ${successful.length}`);
  console.log(`Skipped (already exists): ${skipped.length}`);
  console.log(`Failed: ${failed.length}`);

  if (failed.length > 0) {
    console.log('');
    console.log('Failed files:');
    failed.forEach(({ path: p, error }) => {
      const err = error ? ` - ${error}` : '';
      console.error(`  ${p}${err}`);
    });
  }
}

/**
 * Log a fatal error (e.g. LibreOffice not found) to stderr.
 * @param {string} message
 */
function logError(message) {
  console.error(message);
}

module.exports = {
  setVerbose,
  logFileStatus,
  logSummary,
  logError,
};
