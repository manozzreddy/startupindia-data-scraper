/**
 * Excel export utility using ExcelJS
 */

import ExcelJS from 'exceljs';
import { ScrapedData, ExcelExportOptions } from '../types';
import { Logger } from '../utils/logger';
import * as path from 'path';
import * as fs from 'fs';

export class ExcelExporter {
  /**
   * Load existing data from Excel file
   */
  static async loadExistingData(filePath: string): Promise<ScrapedData[]> {
    try {
      if (!fs.existsSync(filePath)) {
        return [];
      }

      Logger.info(`Loading existing data from: ${filePath}`);
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        return [];
      }

      const data: ScrapedData[] = [];
      const headers: string[] = [];
      
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) {
          // First row is headers
          row.eachCell((cell) => {
            headers.push(cell.value?.toString() || '');
          });
        } else {
          // Data rows
          const item: ScrapedData = {};
          row.eachCell((cell, colNumber) => {
            const header = headers[colNumber - 1];
            if (header) {
              item[header] = cell.value?.toString() || '';
            }
          });
          data.push(item);
        }
      });

      Logger.info(`Loaded ${data.length} existing records`);
      return data;
    } catch (error) {
      Logger.error('Error loading existing data:', error);
      return [];
    }
  }

  /**
   * Export data to Excel file (with append support)
   */
  static async exportToExcel(
    data: ScrapedData[],
    options: ExcelExportOptions
  ): Promise<void> {
    try {
      if (!data || data.length === 0) {
        Logger.warn('No data to export');
        return;
      }

      const outputPath = path.resolve(options.filename);
      let allData = data;

      // If append mode and file exists, load existing data
      if (options.append && fs.existsSync(outputPath)) {
        const existingData = await this.loadExistingData(outputPath);
        
        // Remove duplicates based on ID
        const existingIds = new Set(existingData.map(item => item.id));
        const newData = data.filter(item => !existingIds.has(item.id));
        
        Logger.info(`Found ${existingData.length} existing records`);
        Logger.info(`Adding ${newData.length} new records (${data.length - newData.length} duplicates skipped)`);
        
        allData = [...existingData, ...newData];
      }

      Logger.info('Creating Excel workbook...');
      const workbook = new ExcelJS.Workbook();
      const sheetName = options.sheetName || 'Sheet1';
      const worksheet = workbook.addWorksheet(sheetName);

      // Extract column headers from the first data object
      const headers = Object.keys(allData[0]);
      
      // Add header row with styling
      worksheet.addRow(headers);
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, size: 12 };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

      // Add data rows
      allData.forEach((item) => {
        const row = headers.map((header) => item[header] || '');
        worksheet.addRow(row);
      });

      // Auto-fit columns if enabled
      if (options.autoWidth !== false) {
        worksheet.columns.forEach((column) => {
          if (column && column.eachCell) {
            let maxLength = 0;
            column.eachCell({ includeEmpty: true }, (cell) => {
              const cellValue = cell.value ? cell.value.toString() : '';
              maxLength = Math.max(maxLength, cellValue.length);
            });
            column.width = Math.min(maxLength + 2, 50); // Max width of 50
          }
        });
      }

      // Add filters to header row
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: headers.length },
      };

      // Freeze the header row
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];
      
      // Write to file
      await workbook.xlsx.writeFile(outputPath);
      Logger.success(`Data exported to: ${outputPath}`);
      Logger.info(`Total rows: ${allData.length}`);
      
    } catch (error) {
      Logger.error('Error exporting to Excel:', error);
      throw error;
    }
  }

  /**
   * Export data to Excel with multiple sheets
   */
  static async exportToExcelMultiSheet(
    dataSheets: { sheetName: string; data: ScrapedData[] }[],
    filename: string
  ): Promise<void> {
    try {
      Logger.info('Creating Excel workbook with multiple sheets...');
      const workbook = new ExcelJS.Workbook();

      for (const { sheetName, data } of dataSheets) {
        if (!data || data.length === 0) {
          Logger.warn(`No data for sheet: ${sheetName}`);
          continue;
        }

        const worksheet = workbook.addWorksheet(sheetName);
        const headers = Object.keys(data[0]);

        // Add header row
        worksheet.addRow(headers);
        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, size: 12 };
        headerRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF4472C4' },
        };

        // Add data rows
        data.forEach((item) => {
          const row = headers.map((header) => item[header] || '');
          worksheet.addRow(row);
        });

        // Auto-fit columns
        worksheet.columns.forEach((column) => {
          if (column && column.eachCell) {
            let maxLength = 0;
            column.eachCell({ includeEmpty: true }, (cell) => {
              const cellValue = cell.value ? cell.value.toString() : '';
              maxLength = Math.max(maxLength, cellValue.length);
            });
            column.width = Math.min(maxLength + 2, 50);
          }
        });

        // Add filters
        worksheet.autoFilter = {
          from: { row: 1, column: 1 },
          to: { row: 1, column: headers.length },
        };

        worksheet.views = [{ state: 'frozen', ySplit: 1 }];
      }

      const outputPath = path.resolve(filename);
      await workbook.xlsx.writeFile(outputPath);
      Logger.success(`Multi-sheet Excel exported to: ${outputPath}`);
      
    } catch (error) {
      Logger.error('Error exporting multi-sheet Excel:', error);
      throw error;
    }
  }
}
