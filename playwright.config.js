// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  use: {
    browserName: 'chromium', 
    headless: false,         
    launchOptions: {
      slowMo: 100,           
    },
  },
  workers: 1,                
  reporter: [
    ['list'],                
    ['json', { outputFile: 'test-results/results.json' }], 
  ],
});
