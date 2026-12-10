import {once} from 'node:events';

import {captureFromTrace} from './chromium/trace-capture.js';

const url = process.argv[2];
const features = await captureFromTrace(url, async () => {
  console.log('When finished, hit enter to stop tracing and close the browser...');
  await once(process.stdin, 'data');
});

if (!features.length) {
  console.log('No use counters were incremented??');
} else {
  console.log('The following features were encountered:');
  for (const feature of features) {
    console.log('  - ', feature);
  }
}

process.exit();
