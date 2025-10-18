/**
 * Configuration loader
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config();

export const config = {
  targetUrl: process.env.TARGET_URL || 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles',
  outputFilename: process.env.OUTPUT_FILENAME || 'startupindia_data.xlsx',
  requestDelay: parseInt(process.env.REQUEST_DELAY || '200', 10),
  outputDir: path.resolve(process.cwd(), 'output'),
};
