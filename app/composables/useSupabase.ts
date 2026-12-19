// Singleton Supabase client reading from public runtimeConfig
// Singleton client Supabase yang membaca dari public runtimeConfig
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cachedClient: SupabaseClient | null = null

export function useSupabase(): SupabaseClient {
  if (cachedClient) return cachedClient

  const config = useRuntimeConfig()
  const url = String(config.public.supabaseUrl || '')
  const key = String(config.public.supabaseAnonKey || '')

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  return cachedClient
}
