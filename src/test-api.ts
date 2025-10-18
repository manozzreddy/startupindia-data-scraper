/**
 * Test script to check API response format
 * Run this to test fetching a few pages from the API
 */

import { StartupIndiaScraper } from './scraper/StartupIndiaScraper';
import { ExcelExporter } from './export/ExcelExporter';
import { Logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function testAPI() {
  try {
    Logger.info('=== Testing Startup India API ===');
    
    const scraper = new StartupIndiaScraper({
      url: 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles',
      requestDelay: 1000,
    });

    // Test fetching first page
    Logger.info('Testing page 0...');
    const page0Data = await scraper.scrape(0);
    Logger.info(`Page 0 returned ${page0Data.length} items`);
    
    // Test fetching second page
    Logger.info('Testing page 1...');
    const page1Data = await scraper.scrape(1);
    Logger.info(`Page 1 returned ${page1Data.length} items`);
    
    const allData = [...page0Data, ...page1Data];
    
    // Save response to file for inspection
    const outputDir = path.resolve(process.cwd(), 'output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Save as JSON
    const responsePath = path.join(outputDir, 'api-test-sample.json');
    fs.writeFileSync(responsePath, JSON.stringify(allData, null, 2));
    Logger.success(`Test data saved to: ${responsePath}`);
    
    // Save as Excel
    const excelPath = path.join(outputDir, 'api-test-sample.xlsx');
    await ExcelExporter.exportToExcel(allData, {
      filename: excelPath,
      sheetName: 'Test Data',
      autoWidth: true,
    });
    Logger.success(`Test Excel saved to: ${excelPath}`);
    
  } catch (error) {
    Logger.error('Error testing API:', error);
  }
}

// Run the test
testAPI();
