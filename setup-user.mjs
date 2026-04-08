import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://egeakmmrgoboteqpqgkx.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVnZWFrbW1yZ29ib3RlcXBxZ2t4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0OTUwMzMsImV4cCI6MjA5MTA3MTAzM30.oOcAzNWmRSgCAcHQL7tVXR0rpH5USqE-pjlzPadsfGk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function setup() {
  const { data, error } = await supabase.auth.signUp({
    email: 'admin@skillswap.app',
    password: 'password123',
    options: {
      data: {
        name: 'Admin Tester'
      }
    }
  })
  
  if (error) {
    if (error.message.includes('already registered')) {
        console.log('Success: User admin@skillswap.app already exists. Password is password123')
    } else {
        console.error('Error:', error)
    }
  } else {
    console.log('Success: Created user admin@skillswap.app with password: password123')
  }
}

setup()
