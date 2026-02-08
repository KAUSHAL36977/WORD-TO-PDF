#!/usr/bin/env node

const path = require('path');
const fs = require('fs-extra');
const { program } = require('commander');
const fileScanner = require('./fileScanner');
const converter = require('./converter');
const logger = require('./logger');

program
  .name('docx2pdf')
  .description('Convert DOCX files to PDF using LibreOffice headless mode')
  .argument('<input>', 'Input file or directory containing .docx files')
  .argument('<output>', 'Output directory for generated PDFs')
  .option('-r, --recursive', 'Recursively scan directories for .docx files')
  .option('-f, --force', 'Overwrite existing PDF files')
  .option('-v, --verbose', 'Show status for every file (converted/skipped)')
  .action(async (input, output, options) => {
    const inputResolved = path.resolve(input);
    const outputResolved = path.resolve(output);

    if (!fs.existsSync(inputResolved)) {
      logger.logError(`Error: Input path does not exist: ${inputResolved}`);
      process.exit(1);
    }

    const stat = fs.statSync(inputResolved);
    if (!stat.isFile() && !stat.isDirectory()) {
      logger.logError(`Error: Input must be a file or directory: ${inputResolved}`);
      process.exit(1);
    }

    logger.setVerbose(options.verbose);

    try {
      fs.ensureDirSync(outputResolved);
    } catch (err) {
      logger.logError(`Error: Could not create output directory: ${outputResolved}\n${err.message}`);
      process.exit(1);
    }

    const docxPaths = fileScanner.scanDocxFiles(inputResolved, {
      recursive: options.recursive,
    });

    if (docxPaths.length === 0) {
      logger.logError('No DOCX files found.');
      process.exit(0);
    }

    let stats;
    try {
      stats = await converter.convertAll(docxPaths, outputResolved, {
        force: options.force,
        verbose: options.verbose,
      });
    } catch (err) {
      logger.logError(err.message || String(err));
      process.exit(1);
    }

    logger.logSummary(stats);
    process.exit(stats.failed.length > 0 ? 1 : 0);
  });

program.parse();
