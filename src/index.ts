/**
 * Main entry point for the Startup India data scraper
 */

import { StartupIndiaScraper } from './scraper/StartupIndiaScraper';
import { ExcelExporter } from './export/ExcelExporter';
import { Logger } from './utils/logger';
import { config } from './config/config';
import * as path from 'path';
import * as fs from 'fs';

async function main() {
  try {
    Logger.info('=== Startup India Data Scraper ===');
    Logger.info(`Target API: ${config.targetUrl}`);
    Logger.info(`Output File: ${config.outputFilename}`);
    
    // Check for command line arguments for resume
    const args = process.argv.slice(2);
    let startPage = 0;
    let appendMode = false;
    
    // Parse command line arguments
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--start-page' && args[i + 1]) {
        startPage = parseInt(args[i + 1], 10);
        appendMode = true;
        Logger.info(`Resuming from page ${startPage}`);
        i++;
      }
    }
    
    if (!appendMode) {
      Logger.info('This will scrape ALL pages until the API returns no more data...');
    }
    
    // Ensure output directory exists
    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
      Logger.info(`Created output directory: ${config.outputDir}`);
    }

    // Initialize scraper
    const scraper = new StartupIndiaScraper({
      url: config.targetUrl,
      requestDelay: config.requestDelay,
    });

    // Scrape pages
    Logger.info(`Starting data scraping from page ${startPage}...`);
    const scrapedData = await scraper.scrapeAllPages(startPage);

    if (scrapedData.length === 0) {
      Logger.warn('No data was scraped. Please check the API or network connection.');
      return;
    }

    // Export to Excel
    const outputPath = path.join(config.outputDir, config.outputFilename);
    await ExcelExporter.exportToExcel(scrapedData, {
      filename: outputPath,
      sheetName: 'Startup India Data',
      autoWidth: true,
      append: appendMode,
    });

    Logger.success('Scraping completed successfully!');
    Logger.info(`Total startups scraped in this session: ${scrapedData.length}`);
    Logger.info(`Excel file saved at: ${outputPath}`);
    
  } catch (error) {
    Logger.error('An error occurred:', error);
    process.exit(1);
  }
}

// Run the scraper
if (require.main === module) {
  main();
}

export { StartupIndiaScraper, ExcelExporter };
