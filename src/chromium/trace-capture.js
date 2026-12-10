import {chromium} from 'playwright';
import {getFeaturesFromTrace} from './parse-trace.js';

export async function captureFromTrace(url, waitForStop) {
  let encodedTrace;
  {
    await using browser = await chromium.launch({headless: false});
    const page = await browser.newPage({viewport: {width: 800, height: 600}});

    await browser.startTracing(page, {
      screenshots: false,
      categories: [
        // Exclude everything except blink.feature_usage.
        '-*',
        'disabled-by-default-blink.feature_usage',
      ],
    });

    if (url) {
      await page.goto(url);
    }

    await waitForStop();

    encodedTrace = await browser.stopTracing();
  }

  return getFeaturesFromTrace(encodedTrace);
}
