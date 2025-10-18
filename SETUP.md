# Quick Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- npm

## Installation Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Test the API (optional):**
   ```bash
   npm run test-api
   ```
   This will fetch the first 2 pages and create test files in the `output` folder.

3. **Run the full scraper:**
   ```bash
   npm run dev
   ```
   This will scrape ALL pages from the Startup India API and generate an Excel file.

## Output

The scraper will create:
- `output/startupindia_data.xlsx` - Excel file with all startup data
- Formatted with headers, filters, and auto-width columns

## Configuration

Edit `.env` file to customize:
- `REQUEST_DELAY` - Delay between API requests (milliseconds)
- `OUTPUT_FILENAME` - Name of the output Excel file

## API Details

- **Endpoint:** `https://api.startupindia.gov.in/sih/api/noauth/search/profiles`
- **Method:** GET
- **Parameters:** `?roles=Startup&page=0`
- **Pagination:** Automatic (increments page until no data)

## Troubleshooting

### TypeScript errors about missing modules
Run `npm install` to install all dependencies.

### No data scraped
- Check your internet connection
- Verify the API is accessible
- Check the console logs for error messages

### Excel file not created
- Ensure the `output` directory has write permissions
- Check if there's sufficient disk space
