# Resume Scraping Guide

## If Scraping Failed at Page 2181

To resume scraping from where it stopped:

```bash
npm run dev -- --start-page 2181
```

## What Happens

1. **Loads Existing Data**: Reads the existing Excel file
2. **Resumes Scraping**: Starts from page 2181
3. **Prevents Duplicates**: Checks IDs and skips any duplicates
4. **Appends New Data**: Adds only new records to the Excel file
5. **Saves Combined File**: Overwrites the Excel with all data (old + new)

## Features

- ✅ **Duplicate Prevention**: Uses startup ID to detect duplicates
- ✅ **Data Preservation**: Keeps all existing data intact
- ✅ **Automatic Merge**: Combines old and new data seamlessly
- ✅ **Progress Tracking**: Shows how many records were added vs skipped

## Example Output

```
[INFO] Loading existing data from: output/startupindia_data.xlsx
[INFO] Loaded 43620 existing records
[INFO] Resuming from page 2181
[INFO] Processing page 2181...
[INFO] Scraped 20 items from page 2181
[INFO] Total items collected so far: 20
...
[INFO] Found 43620 existing records
[INFO] Adding 1500 new records (0 duplicates skipped)
[SUCCESS] Data exported to: output/startupindia_data.xlsx
[INFO] Total rows: 45120
```

## Tips

1. **Always use the same output filename** when resuming
2. **Note the page number** where it failed from the logs
3. **Check the logs** to see how many duplicates were skipped
4. **Backup your Excel file** before resuming (optional but recommended)

## Command Line Options

- `--start-page <number>`: Resume from specific page number
  - Example: `npm run dev -- --start-page 2181`
  - Automatically enables append mode

## Without Resume (Fresh Start)

To start from scratch (page 0):

```bash
npm run dev
```

This will create a new Excel file, overwriting any existing one.
