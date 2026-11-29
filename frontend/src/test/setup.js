import '@testing-library/jest-dom/vitest';
import { expect } from 'vitest';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);
if (typeof globalThis.expect?.extend === 'function' && globalThis.expect !== expect) {
  globalThis.expect.extend(matchers);
}
