/**
 * Example usage of the scraper
 */

import { StartupIndiaScraper } from '../scraper/StartupIndiaScraper';
import { ExcelExporter } from '../export/ExcelExporter';
import { Logger } from '../utils/logger';

/**
 * Example 1: Scrape a single page
 */
async function scrapeSinglePage() {
  Logger.info('Example 1: Scrape Single Page');
  
  const scraper = new StartupIndiaScraper({
    url: 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles',
    requestDelay: 1000,
  });

  const data = await scraper.scrape(0); // Fetch page 0
  
  await ExcelExporter.exportToExcel(data, {
    filename: 'output/single_page.xlsx',
    sheetName: 'Startups',
  });
  
  Logger.info(`Scraped ${data.length} startups from page 0`);
}

/**
 * Example 2: Scrape all pages automatically
 */
async function scrapeAllPages() {
  Logger.info('Example 2: Scrape All Pages');
  
  const scraper = new StartupIndiaScraper({
    url: 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles',
    requestDelay: 1000,
  });

  const data = await scraper.scrapeAllPages();
  
  await ExcelExporter.exportToExcel(data, {
    filename: 'output/all_startups.xlsx',
    sheetName: 'All Startups',
  });
  
  Logger.info(`Total startups scraped: ${data.length}`);
}

/**
 * Example 3: Scrape specific pages and combine
 */
async function scrapeSpecificPages() {
  Logger.info('Example 3: Scrape Specific Pages');
  
  const scraper = new StartupIndiaScraper({
    url: 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles',
    requestDelay: 1000,
  });

  const allData = [];
  
  // Scrape pages 0 to 4
  for (let page = 0; page < 5; page++) {
    const pageData = await scraper.scrape(page);
    allData.push(...pageData);
    Logger.info(`Page ${page}: ${pageData.length} items`);
  }
  
  await ExcelExporter.exportToExcel(allData, {
    filename: 'output/first_5_pages.xlsx',
    sheetName: 'Startups',
  });
  
  Logger.info(`Total items: ${allData.length}`);
}

// Uncomment to run examples
// scrapeSinglePage();
// scrapeAllPages();
// scrapeSpecificPages();
