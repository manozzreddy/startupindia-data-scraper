/**
 * Base scraper class with common functionality
 */

import axios, { AxiosInstance } from 'axios';
import { ScraperConfig, ScrapedData } from '../types';
import { Logger } from '../utils/logger';
import { delay } from '../utils/delay';

export abstract class BaseScraper {
  protected config: ScraperConfig;
  protected axiosInstance: AxiosInstance;

  constructor(config: ScraperConfig) {
    this.config = {
      requestDelay: 1000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      ...config,
    };

    this.axiosInstance = axios.create({
      headers: this.config.headers,
      timeout: 30000,
    });
  }

  /**
   * Fetch JSON data from an API endpoint using POST
   */
  protected async fetchAPI<T = any>(url: string, payload?: any): Promise<T | null> {
    try {
      Logger.info(`Fetching API: ${url}`);
      const response = await this.axiosInstance.post(url, payload);
      
      if (response.status === 200) {
        return response.data as T;
      } else {
        Logger.error(`Failed to fetch API ${url}. Status: ${response.status}`);
        return null;
      }
    } catch (error) {
      Logger.error(`Error fetching API ${url}:`, error);
      return null;
    }
  }

  /**
   * Fetch JSON data from an API endpoint using GET with query params
   */
  protected async fetchAPIGet<T = any>(url: string, params?: any): Promise<T | null> {
    try {
      Logger.info(`Fetching API (GET): ${url}`);
      const response = await this.axiosInstance.get(url, { params });
      
      if (response.status === 200) {
        return response.data as T;
      } else {
        Logger.error(`Failed to fetch API ${url}. Status: ${response.status}`);
        return null;
      }
    } catch (error) {
      Logger.error(`Error fetching API ${url}:`, error);
      return null;
    }
  }

  /**
   * Add delay between requests to avoid rate limiting
   */
  protected async addDelay(): Promise<void> {
    if (this.config.requestDelay) {
      await delay(this.config.requestDelay);
    }
  }

  /**
   * Abstract method to be implemented by child classes
   * This method should contain the scraping logic
   */
  abstract scrape(): Promise<ScrapedData[]>;
}
