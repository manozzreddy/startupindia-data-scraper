/**
 * Startup India specific scraper implementation
 */

import { BaseScraper } from './BaseScraper';
import { ScraperConfig, ScrapedData } from '../types';
import { Logger } from '../utils/logger';

interface StartupProfile {
  id: string;
  name: string;
  title: string | null;
  pic: string;
  companyLogo: boolean;
  role: string;
  dippNumber: string;
  dippRecognitionStatus: string;
  dippCertified: boolean;
  form56Applied: boolean;
  form56Status: string | null;
  form80IacApplied: boolean;
  form80IacStatus: string | null;
  country: string;
  state: string;
  city: string;
  industries: string[];
  sectors: string[];
  level: number;
  stages: string[];
  rating: string;
  published: boolean;
  disabled: boolean;
  publishedOn: number;
  registeredOn: number;
  department: string | null;
  ministry: string | null;
  score: number;
  badges: any;
  badgeDetails: any;
}

interface StartupAPIResponse {
  content: StartupProfile[];
  pageable?: any;
  totalElements?: number;
  totalPages?: number;
  last?: boolean;
  size?: number;
  number?: number;
}

export class StartupIndiaScraper extends BaseScraper {
  private apiUrl = 'https://api.startupindia.gov.in/sih/api/noauth/search/profiles';

  constructor(config: ScraperConfig) {
    super(config);
    // Set Content-Type header for API requests
    this.config.headers = {
      ...this.config.headers,
      'Content-Type': 'application/json;charset=UTF-8',
    };
    // Update axios instance with new headers
    this.axiosInstance.defaults.headers.common['Content-Type'] = 'application/json;charset=UTF-8';
  }

  /**
   * Main scraping method - fetches data from API using POST request
   */
  async scrape(page: number = 0): Promise<ScrapedData[]> {
    Logger.info(`Fetching page ${page}...`);
    const data: ScrapedData[] = [];

    try {
      // Build POST request body
      const payload = {
        query: "",
        focusSector: false,
        industries: [],
        sectors: [],
        states: [],
        cities: [],
        stages: [],
        badges: [],
        roles: ["Startup"],
        page: page,
        sort: {
          orders: [
            {
              field: "registeredOn",
              direction: "DESC"
            }
          ]
        },
        dpiitRecogniseUser: true,
        internationalUser: false
      };

      const response = await this.fetchAPI<StartupAPIResponse>(this.apiUrl, payload);

      if (!response || !response.content) {
        Logger.error('Failed to fetch data from API or no content found');
        return data;
      }

      // Parse the response and extract startup data
      response.content.forEach((startup) => {
        try {
          // Build logo URL if pic exists
          const logoUrl = startup.pic && startup.companyLogo
            ? `https://api.startupindia.gov.in/sih/api/file/user/image/Startup?fileName=${startup.pic}`
            : '';

          const item: ScrapedData = {
            id: startup.id,
            name: startup.name,
            dippNumber: startup.dippNumber,
            dippRecognitionStatus: startup.dippRecognitionStatus,
            dippCertified: startup.dippCertified ? 'Yes' : 'No',
            country: startup.country,
            state: startup.state,
            city: startup.city,
            industries: startup.industries?.join(', '),
            sectors: startup.sectors?.join(', '),
            stages: startup.stages?.join(', '),
            rating: startup.rating,
            registeredOn: new Date(startup.registeredOn).toISOString(),
            publishedOn: new Date(startup.publishedOn).toISOString(),
            form56Applied: startup.form56Applied ? 'Yes' : 'No',
            form56Status: startup.form56Status || 'N/A',
            form80IacApplied: startup.form80IacApplied ? 'Yes' : 'No',
            form80IacStatus: startup.form80IacStatus || 'N/A',
            logo: logoUrl,
          };

          data.push(item);
        } catch (error) {
          Logger.error('Error processing startup:', error);
        }

      });

      Logger.success(`Scraped ${data.length} items from page ${page}`);

    } catch (error) {
      Logger.error('Error during scraping:', error);
    }

    return data;
  }

  /**
   * Scrape all pages from API until it fails or returns empty
   */
  async scrapeAllPages(startPage: number = 0): Promise<ScrapedData[]> {
    Logger.info(`Starting to scrape from page ${startPage}...`);
    const allData: ScrapedData[] = [];
    let page = startPage;
    let hasMoreData = true;

    while (hasMoreData) {
      try {
        Logger.info(`Processing page ${page}...`);

        const pageData = await this.scrape(page);

        // If no data returned or API failed, stop
        if (pageData.length === 0) {
          Logger.info(`No more data found at page ${page}. Stopping.`);
          hasMoreData = false;
          break;
        }

        allData.push(...pageData);
        Logger.info(`Total items collected so far: ${allData.length}`);

        page++;

        // Add delay between pages to avoid rate limiting
        await this.addDelay();

      } catch (error) {
        Logger.error(`Error at page ${page}:`, error);
        Logger.info(`Stopping pagination due to error. Resume from page ${page}`);
        hasMoreData = false;
      }
    }

    Logger.success(`Total items scraped: ${allData.length}`);
    Logger.info(`Last successful page: ${page - 1}`);
    return allData;
  }

  /**
   * Get API URL
   */
  getApiUrl(): string {
    return this.apiUrl;
  }
}
