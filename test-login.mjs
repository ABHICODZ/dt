import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://egeakmmrgoboteqpqgkx.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVnZWFrbW1yZ29ib3RlcXBxZ2t4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0OTUwMzMsImV4cCI6MjA5MTA3MTAzM30.oOcAzNWmRSgCAcHQL7tVXR0rpH5USqE-pjlzPadsfGk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
  console.log('Starting login attempt...')
  const start = Date.now()
  const { data, error } = await supabase.auth.signInWithPassword({
        email: 'admin@skillswap.app',
        password: 'password123'
  })
  
  const duration = Date.now() - start
  if (!error) {
      console.log(`SUCCESS: Logged in! Took ${duration}ms. ID: ${data.user.id}`)
  } else {
      console.log(`FAILED: ${error.message}. Took ${duration}ms`)
  }
}
check()
