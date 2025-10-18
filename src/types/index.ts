/**
 * Type definitions for the scraper
 */

export interface ScraperConfig {
  url: string;
  requestDelay?: number;
  headers?: Record<string, string>;
}

export interface ScrapedData {
  [key: string]: any;
}

export interface ExcelExportOptions {
  filename: string;
  sheetName?: string;
  autoWidth?: boolean;
  append?: boolean;
}
