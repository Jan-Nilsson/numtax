import { PROPERTY_REGISTRY } from '../registry.js';

const PROPERTIES = new Map(
  PROPERTY_REGISTRY.map(property => [property.key, property])
);

const PROGRESS_INTERVAL_MS = 150;
const PROGRESS_CHECK_MASK = 0x3ff;

function collectMembers(predicate, scanLimit, onProgress) {
  const members = [];
  let lastReport = performance.now();

  for (let n = 1; n <= scanLimit; n++) {
    if (predicate(n)) members.push(n);

    // Only look at the clock every 1024 integers, to keep the loop tight.
    if (onProgress && (n & PROGRESS_CHECK_MASK) === 0) {
      const now = performance.now();

      if (now - lastReport >= PROGRESS_INTERVAL_MS) {
        lastReport = now;
        onProgress(n / scanLimit);
      }
    }
  }

  return members;
}

self.addEventListener('message', ({ data }) => {
  const { key, scanLimit, requestId, reportProgress } = data;
  const property = PROPERTIES.get(key);

  if (!property) {
    self.postMessage({
      requestId,
      key,
      members: [],
      error: `Unknown key: ${key}`
    });
    return;
  }

  if (
    !Number.isInteger(scanLimit) ||
    scanLimit < 1 ||
    scanLimit > property.maxCount
  ) {
    self.postMessage({
      requestId,
      key,
      members: [],
      error:
        `Range must be a whole number between 1 and ` +
        `${property.maxCount.toLocaleString('en-US')} for this set.`
    });
    return;
  }

  try {
    const members = collectMembers(
      property.predicate,
      scanLimit,
      reportProgress
        ? progress => self.postMessage({ requestId, key, progress })
        : null
    );

    self.postMessage({
      requestId,
      key,
      members
    });
  } catch (error) {
    self.postMessage({
      requestId,
      key,
      members: [],
      error: error.message
    });
  }
});
