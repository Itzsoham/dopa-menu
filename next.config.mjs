import { createRequire } from 'node:module';
import { dirname } from 'node:path';

if (!process.env.NEXT_TEST_WASM_DIR) {
  const require = createRequire(import.meta.url);
  try {
    require('@next/swc-win32-x64-msvc');
  } catch {
    try {
      process.env.NEXT_TEST_WASM_DIR = dirname(require.resolve('@next/swc-wasm-nodejs/package.json'));
    } catch {}
  }
}

const nextConfig = {};
export default nextConfig;
