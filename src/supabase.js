import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dbafalmqthqtxdsaiizf.supabase.co'
const supabaseKey = 'sb_publishable_cc6QFZIC_JT5SwWrd-qkRw_6ZmQvFPu'

export const supabase = createClient(supabaseUrl, supabaseKey)