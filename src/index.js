import {once} from 'node:events';

import {chromium} from 'playwright';
import {getFeaturesFromTrace} from './parse-trace.js';

async function captureTrace(url) {
  const browser = await chromium.launch({headless: false});
  let encodedTrace;
  try {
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

    console.log('When finished, hit enter to stop tracing and close the browser...');
    await once(process.stdin, 'data');

    encodedTrace = await browser.stopTracing();
  } finally {
    await browser.close();
  }

  const features = getFeaturesFromTrace(encodedTrace);
  if (!features.length) {
    console.log('No use counters were incremented??');
    return;
  }

  console.log('The following features were encountered:');
  for (const feature of features) {
    console.log('  - ', feature);
  }
}

const url = process.argv[2]; 
await captureTrace(url);

process.exit(); // Whatever.
