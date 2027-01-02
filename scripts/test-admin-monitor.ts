import { estimateImageCostUsd, estimateMappingCostUsd, AI_PRICE_MODEL } from '../lib/ai-prices.ts'
import { deviceFromUserAgent, isBotUserAgent, shouldSkipPageView } from '../lib/page-view.ts'
import { DB_LIMIT_FREE_BYTES, DB_LIMIT_PRO_BYTES, DB_WARN_RATIO, ERROR_SPIKE_TODAY } from '../lib/admin-monitor.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(AI_PRICE_MODEL === 'grok-4.7', 'AI price model changed')
assert(estimateMappingCostUsd(1_000_000, 0) === 2, 'Grok 4.7 input price must be $2 per 1M tokens')
assert(estimateMappingCostUsd(0, 1_000_000) === 6, 'Grok 4.7 output price must be $6 per 1M tokens')
assert(estimateMappingCostUsd() > 0, 'Mapping estimate must be positive')
assert(estimateImageCostUsd() > 0, 'Image estimate must be positive')
assert(deviceFromUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)') === 'phone', 'iPhone should be phone')
assert(deviceFromUserAgent('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)') === 'tablet', 'iPad should be tablet')
assert(deviceFromUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)') === 'desktop', 'Windows should be desktop')
assert(isBotUserAgent('Googlebot/2.1'), 'Googlebot should be skipped')
assert(shouldSkipPageView('/admin') && shouldSkipPageView('/owner/testimonies'), 'Owner paths must be skipped')
assert(!shouldSkipPageView('/about'), 'Public paths should be counted')
assert(DB_LIMIT_FREE_BYTES === 500 * 1024 * 1024, 'Free database limit must be 500 MB')
assert(DB_LIMIT_PRO_BYTES === 8 * 1024 * 1024 * 1024, 'Pro database limit must be 8 GB')
assert(DB_WARN_RATIO === 0.8, 'Database warning must be 80%')
assert(ERROR_SPIKE_TODAY === 10, 'Error spike threshold must stay named')

console.log('Admin monitor prices, devices, and limits passed')
