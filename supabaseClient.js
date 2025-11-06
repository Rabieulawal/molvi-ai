require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("❌ Critical Error: Supabase URL or Service Key is missing from .env file.");
    console.error("Please ensure VITE_SUPABASE_URL and SUPABASE_SERVICE_KEY are set.");
    process.exit(1);
}

// We use the service_role key on the server to bypass RLS for admin operations.
// The API endpoints themselves are protected by our JWT middleware.
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    // In service-role mode, we can act as a user by setting the Authorization header
    // This is not needed for our current setup but is good to know.
    // We are bypassing RLS entirely with the service key.
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log('✅ Supabase client initialized for server-side operations.');

module.exports = supabase;
