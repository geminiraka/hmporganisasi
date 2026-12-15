import { runSupabaseCheck } from '../src/index.js'

const result = await runSupabaseCheck({
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_KEY: process.env.SUPABASE_KEY,
  SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  SUPABASE_TABLE: process.env.SUPABASE_TABLE,
  APP_HEALTH_URL: process.env.APP_HEALTH_URL,
})

console.log(JSON.stringify(result, null, 2))
process.exit(result.ok ? 0 : 1)
