const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// 1. Load test cases
const testCasesPath = path.join(__dirname, '../test-data/test-cases.json');
const testCases = JSON.parse(fs.readFileSync(testCasesPath, 'utf-8'));

// Array to store results
const results = [];

// 2. Loop through each test case
for (const tc of testCases) {
  test(`${tc.tcId} - ${tc.testCaseName}`, async ({ page }) => {
    // Go to the translator page
    await page.goto('https://www.swifttranslator.com/');

    // Input textarea (Singlish)
    const singlishInput = page.locator('textarea').first();

    // Output div (Sinhala translation)
    const sinhalaOutput = page.locator(
      'div.w-full.h-80.p-3.rounded-lg.ring-1.ring-slate-300.whitespace-pre-wrap.overflow-y-auto.flex-grow.bg-slate-50'
    );

    // Fill the input
    await singlishInput.fill(tc.input);

    // Wait for translation text to appear (max 15s)
    await page.waitForFunction(
      (selector) => {
        const el = document.querySelector(selector);
        return el && el.textContent.trim().length > 0;
      },
      'div.w-full.h-80.p-3.rounded-lg.ring-1.ring-slate-300.whitespace-pre-wrap.overflow-y-auto.flex-grow.bg-slate-50',
      { timeout: 15000 }
    );

    // Get the translated text
    const outputText = (await sinhalaOutput.textContent()).trim();

    console.log(`TC ${tc.tcId} output: "${outputText}"`);

    // ✅ Updated logic: pass only if actual matches expected
    let status = outputText === tc.expectedOutput ? 'passed' : 'failed';

    // Push result to results array
    results.push({
      tcId: tc.tcId,
      name: tc.testCaseName,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      type: tc.testType.toLowerCase(),
      actualOutput: outputText,
      status: status
    });
  });
}

// After all tests, save results to JSON
test.afterAll(async () => {
  const resultsPath = path.join(__dirname, '../test-results/custom-results.json');
  fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`\nTest results saved to: ${resultsPath}`);
});
