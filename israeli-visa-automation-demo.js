const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class IsraeliVisaAutomationDemo {
  constructor() {
    this.browser = null;
    this.page = null;
    this.recordingPath = './recordings/';
    this.screenshotsPath = './screenshots/';
    this.logsPath = './logs/';
    
    // Create directories
    this.createDirectories();
  }

  createDirectories() {
    [this.recordingPath, this.screenshotsPath, this.logsPath].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async initialize() {
    console.log('🚀 Initializing Israeli Visa Automation Demo...');
    
    // Launch browser with stealth configuration
    this.browser = await chromium.launch({
      headless: false, // VISIBLE - you can watch it!
      slowMo: 1500, // Slower for visibility
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });

    this.page = await this.browser.newPage();
    
    // Set realistic viewport
    await this.page.setViewportSize({ width: 1920, height: 1080 });
    
    // Set realistic user agent
    await this.page.setExtraHTTPHeaders({
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    // Remove automation indicators
    await this.page.addInitScript(() => {
      delete navigator.__proto__.webdriver;
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });

    console.log('✅ Browser initialized with stealth mode');
  }

  // Israeli Visa Form Field Mappings (based on typical government forms)
  getFormSelectors() {
    return {
      // Personal Information
      firstName: [
        '#firstName', '#first_name', '[name="firstName"]', 
        '[name="first_name"]', '.first-name input', '#given_name'
      ],
      lastName: [
        '#lastName', '#last_name', '[name="lastName"]', 
        '[name="last_name"]', '.last-name input', '#family_name'
      ],
      passportNumber: [
        '#passportNumber', '#passport_number', '[name="passportNumber"]',
        '[name="passport_number"]', '.passport-number input', '#passport'
      ],
      dateOfBirth: [
        '#dateOfBirth', '#birth_date', '[name="dateOfBirth"]',
        '[name="birth_date"]', '.birth-date input', '#dob'
      ],
      nationality: [
        '#nationality', '#citizenship', '[name="nationality"]',
        '[name="citizenship"]', '.nationality select', '#country_of_citizenship'
      ],
      email: [
        '#email', '#email_address', '[name="email"]',
        '[name="email_address"]', '.email input', '#contact_email'
      ],
      phone: [
        '#phone', '#phone_number', '[name="phone"]',
        '[name="phone_number"]', '.phone input', '#contact_phone'
      ],

      // Address Information
      streetAddress: [
        '#streetAddress', '#address', '[name="streetAddress"]',
        '[name="address"]', '.address input', '#street_address'
      ],
      city: [
        '#city', '#city_name', '[name="city"]',
        '[name="city_name"]', '.city input', '#residence_city'
      ],
      postalCode: [
        '#postalCode', '#zip_code', '[name="postalCode"]',
        '[name="zip_code"]', '.postal-code input', '#postal_code'
      ],
      country: [
        '#country', '#country_of_residence', '[name="country"]',
        '[name="country_of_residence"]', '.country select', '#residence_country'
      ],

      // Travel Information
      purposeOfVisit: [
        '#purposeOfVisit', '#visit_purpose', '[name="purposeOfVisit"]',
        '[name="visit_purpose"]', '.purpose select', '#travel_purpose'
      ],
      arrivalDate: [
        '#arrivalDate', '#entry_date', '[name="arrivalDate"]',
        '[name="entry_date"]', '.arrival-date input', '#planned_entry'
      ],
      departureDate: [
        '#departureDate', '#exit_date', '[name="departureDate"]',
        '[name="exit_date"]', '.departure-date input', '#planned_exit'
      ],
      accommodationAddress: [
        '#accommodationAddress', '#hotel_address', '[name="accommodationAddress"]',
        '[name="hotel_address"]', '.accommodation input', '#stay_address'
      ],

      // Document Upload
      passportUpload: [
        '#passportUpload', '#passport_file', '[name="passportUpload"]',
        '[name="passport_file"]', '.passport-upload input', '#passport_scan'
      ],
      photoUpload: [
        '#photoUpload', '#photo_file', '[name="photoUpload"]',
        '[name="photo_file"]', '.photo-upload input', '#applicant_photo'
      ],

      // Payment Information
      cardNumber: [
        '#cardNumber', '#credit_card', '[name="cardNumber"]',
        '[name="credit_card"]', '.card-number input', '#payment_card'
      ],
      expiryDate: [
        '#expiryDate', '#expiry', '[name="expiryDate"]',
        '[name="expiry"]', '.expiry input', '#card_expiry'
      ],
      cvv: [
        '#cvv', '#security_code', '[name="cvv"]',
        '[name="security_code"]', '.cvv input', '#card_cvv'
      ],
      cardholderName: [
        '#cardholderName', '#card_holder', '[name="cardholderName"]',
        '[name="card_holder"]', '.cardholder input', '#payment_name'
      ]
    };
  }

  async fillFormWithFallbacks(data) {
    const selectors = this.getFormSelectors();
    const results = {};

    console.log('📝 Starting form filling with fallback selectors...');

    for (const [field, possibleSelectors] of Object.entries(selectors)) {
      if (!data[field]) continue;

      let filled = false;
      let usedSelector = null;

      for (const selector of possibleSelectors) {
        try {
          const element = await this.page.$(selector);
          if (element) {
            // Add human-like delay
            await this.randomDelay(500, 1500);
            
            // Clear field first
            await element.clear();
            
            // Fill with realistic typing speed
            await element.type(data[field], { delay: 100 });
            
            filled = true;
            usedSelector = selector;
            console.log(`✅ Filled ${field} using selector: ${selector}`);
            break;
          }
        } catch (error) {
          console.log(`❌ Failed selector ${selector} for ${field}: ${error.message}`);
          continue;
        }
      }

      if (!filled) {
        console.log(`⚠️ Could not find field: ${field}`);
        results[field] = { success: false, error: 'Field not found' };
      } else {
        results[field] = { success: true, selector: usedSelector };
      }
    }

    return results;
  }

  async randomDelay(min = 500, max = 2000) {
    const delay = Math.random() * (max - min) + min;
    await this.page.waitForTimeout(delay);
  }

  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}_${timestamp}.png`;
    const filepath = path.join(this.screenshotsPath, filename);
    
    await this.page.screenshot({ 
      path: filepath, 
      fullPage: true 
    });
    
    console.log(`📸 Screenshot saved: ${filepath}`);
    return filepath;
  }

  async logAction(action, details = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      action,
      details,
      url: this.page.url()
    };

    const logFile = path.join(this.logsPath, `automation_${new Date().toISOString().split('T')[0]}.json`);
    
    let logs = [];
    if (fs.existsSync(logFile)) {
      logs = JSON.parse(fs.readFileSync(logFile, 'utf8'));
    }
    
    logs.push(logEntry);
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
    
    console.log(`📝 Logged: ${action}`);
  }

  async demoIsraeliVisaForm() {
    try {
      console.log('🎯 Starting Israeli Visa Form Demo...');
      
      // Navigate to a demo form (we'll use a mock Israeli visa form)
      await this.page.goto('https://example.com/israeli-visa-form');
      await this.logAction('navigated_to_form');
      await this.takeScreenshot('form_loaded');

      // Sample application data
      const sampleData = {
        firstName: 'John',
        lastName: 'Doe',
        passportNumber: 'AB1234567',
        dateOfBirth: '1990-05-15',
        nationality: 'United States',
        email: 'john.doe@example.com',
        phone: '+1-555-123-4567',
        streetAddress: '123 Main Street',
        city: 'New York',
        postalCode: '10001',
        country: 'United States',
        purposeOfVisit: 'Tourism',
        arrivalDate: '2024-06-15',
        departureDate: '2024-06-30',
        accommodationAddress: 'Hotel Tel Aviv, 123 Beach Road, Tel Aviv',
        cardNumber: '4111111111111111',
        expiryDate: '12/25',
        cvv: '123',
        cardholderName: 'John Doe'
      };

      // Fill the form
      console.log('🔄 Filling form with sample data...');
      const results = await this.fillFormWithFallbacks(sampleData);
      await this.logAction('form_filled', { results });
      await this.takeScreenshot('form_filled');

      // Simulate form submission
      console.log('📤 Submitting form...');
      await this.randomDelay(1000, 3000);
      
      // Look for submit button with multiple possible selectors
      const submitSelectors = [
        '#submit', '#submit-button', '[type="submit"]',
        '.submit-btn', '.submit-button', '#send-application'
      ];

      let submitted = false;
      for (const selector of submitSelectors) {
        try {
          const submitButton = await this.page.$(selector);
          if (submitButton) {
            await submitButton.click();
            submitted = true;
            console.log(`✅ Form submitted using selector: ${selector}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }

      if (!submitted) {
        console.log('⚠️ Could not find submit button');
      }

      await this.logAction('form_submitted');
      await this.takeScreenshot('form_submitted');

      // Wait for confirmation
      await this.page.waitForTimeout(5000);
      await this.takeScreenshot('final_state');

      console.log('🎉 Demo completed successfully!');
      return {
        success: true,
        results,
        screenshots: await this.getScreenshots(),
        logs: await this.getLogs()
      };

    } catch (error) {
      console.error('❌ Demo failed:', error);
      await this.takeScreenshot('error_state');
      await this.logAction('error', { error: error.message });
      throw error;
    }
  }

  async getScreenshots() {
    const files = fs.readdirSync(this.screenshotsPath);
    return files.filter(file => file.endsWith('.png'));
  }

  async getLogs() {
    const logFile = path.join(this.logsPath, `automation_${new Date().toISOString().split('T')[0]}.json`);
    if (fs.existsSync(logFile)) {
      return JSON.parse(fs.readFileSync(logFile, 'utf8'));
    }
    return [];
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
    console.log('🧹 Cleanup completed');
  }
}

// Demo execution
async function runDemo() {
  const demo = new IsraeliVisaAutomationDemo();
  
  try {
    await demo.initialize();
    const result = await demo.demoIsraeliVisaForm();
    
    console.log('\n📊 Demo Results:');
    console.log('Screenshots taken:', result.screenshots.length);
    console.log('Log entries:', result.logs.length);
    console.log('Form fields filled:', Object.keys(result.results).length);
    
  } catch (error) {
    console.error('Demo failed:', error);
  } finally {
    await demo.cleanup();
  }
}

// Export for use in other files
module.exports = { IsraeliVisaAutomationDemo, runDemo };

// Run demo if this file is executed directly
if (require.main === module) {
  runDemo();
}