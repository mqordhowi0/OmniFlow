import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://tvzesowjqahtufimtwld.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2emVzb3dqcWFodHVmaW10d2xkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3OTc0NTgsImV4cCI6MjA4ODM3MzQ1OH0.3jVbdjIktpmVh9bV4Ex2nj52Hg5idtCpLi48gHTpnV8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)