# Startup India Data Scraper

A TypeScript-based web scraper for extracting data from Startup India website and exporting it to Excel files.

## Features

- 🚀 TypeScript-based for type safety
- 📊 Excel export with formatting and auto-width columns
- 🔄 Support for multi-page scraping
- 📑 Multi-sheet Excel export capability
- ⏱️ Configurable request delays to avoid rate limiting
- 📝 Comprehensive logging
- 🎨 Styled Excel output with headers and filters

## Project Structure

```
startupindia-data-scraper/
├── src/
│   ├── config/
│   │   └── config.ts           # Configuration loader
│   ├── scraper/
│   │   ├── BaseScraper.ts      # Base scraper class
│   │   └── StartupIndiaScraper.ts  # Startup India specific scraper
│   ├── export/
│   │   └── ExcelExporter.ts    # Excel export utility
│   ├── utils/
│   │   ├── logger.ts           # Logging utility
│   │   └── delay.ts            # Delay utility
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── examples/
│   │   └── example-usage.ts    # Usage examples
│   └── index.ts                # Main entry point
├── output/                      # Generated Excel files (created automatically)
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Configure your `.env` file:
```env
TARGET_URL=https://www.startupindia.gov.in
OUTPUT_FILENAME=scraped_data.xlsx
REQUEST_DELAY=1000
```

## Usage

### Install dependencies:
```bash
npm install
```

### Test the API (fetch first 2 pages):
```bash
npm run test-api
```

### Run the full scraper (scrapes ALL pages):
```bash
npm run dev
```

### Resume from a specific page (if scraping failed):
```bash
npm run dev -- --start-page 2181
```
This will:
- Start scraping from page 2181
- Load existing Excel file
- Append new data while preventing duplicates (based on ID)

Or build and run:
```bash
npm run build
npm start
npm start -- --start-page 2181
```

## How It Works

The scraper:
1. Fetches data from the Startup India API using GET requests
2. Uses query parameters: `?roles=Startup&page=0`
3. Automatically increments the page number
4. Continues scraping until the API returns no data or fails
5. Exports all collected data to an Excel file with proper formatting

### Data Fields Extracted

- **ID**: Unique startup identifier
- **Name**: Company name
- **DIPP Number**: Recognition number
- **DIPP Recognition Status**: Recognition status
- **DIPP Certified**: Yes/No
- **Country, State, City**: Location details
- **Industries**: Business industries (comma-separated)
- **Sectors**: Business sectors (comma-separated)
- **Stages**: Development stages (comma-separated)
- **Rating**: Startup rating
- **Registered On**: Registration date
- **Published On**: Publication date
- **Form 56 Applied/Status**: Tax exemption form details
- **Form 80IAC Applied/Status**: Tax benefit form details

### Create Custom Scrapers

Extend the `BaseScraper` class to create custom scrapers:

```typescript
import { BaseScraper } from './BaseScraper';

export class MyCustomScraper extends BaseScraper {
  async scrape(): Promise<ScrapedData[]> {
    // Your scraping logic here
  }
}
```

## API Reference

### StartupIndiaScraper

```typescript
const scraper = new StartupIndiaScraper({
  url: 'https://example.com',
  requestDelay: 1000,
  headers: {
    'User-Agent': 'Custom User Agent'
  }
});

// Scrape single page
const data = await scraper.scrape();

// Scrape multiple pages
const allData = await scraper.scrapeMultiplePages(baseUrl, totalPages);
```

### ExcelExporter

```typescript
// Single sheet export
await ExcelExporter.exportToExcel(data, {
  filename: 'output.xlsx',
  sheetName: 'Sheet1',
  autoWidth: true
});

// Multi-sheet export
await ExcelExporter.exportToExcelMultiSheet([
  { sheetName: 'Sheet1', data: data1 },
  { sheetName: 'Sheet2', data: data2 }
], 'output.xlsx');
```

## Dependencies

- **axios**: HTTP client for making requests
- **cheerio**: jQuery-like HTML parsing
- **exceljs**: Excel file creation and manipulation
- **dotenv**: Environment variable management
- **typescript**: TypeScript compiler
- **ts-node**: TypeScript execution environment

## Best Practices

1. **Rate Limiting**: Always use appropriate delays between requests to avoid overwhelming the server
2. **Error Handling**: The scraper includes comprehensive error handling and logging
3. **Respect robots.txt**: Check the website's robots.txt before scraping
4. **Legal Compliance**: Ensure you have permission to scrape the target website

## Troubleshooting

### No data scraped
- Check if the CSS selectors match the actual website structure
- Verify the target URL is accessible
- Check the console logs for error messages

### Excel file not created
- Ensure the output directory has write permissions
- Check if there's sufficient disk space
- Verify the data array is not empty

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
