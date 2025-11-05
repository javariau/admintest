const { createClient } = require('@supabase/supabase-js');

// NOTE: This backup/test script should NOT contain real credentials.
// Replace the values below with environment-driven variables when running locally.
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://your-project.supabase.co',
  process.env.SUPABASE_KEY || '',
  {
    db: {
      schema: 'public'
    }
  }
);

// Test direct table access
async function testTables() {
  try {
    // Test categories
    const categories = await supabase.from('categories').select('*');
    console.log('Categories:', categories.error || categories.data);

    // Test profiles 
    const profiles = await supabase.from('profiles').select('*');
    console.log('Profiles:', profiles.error || profiles.data);

  } catch (err) {
    console.error('Test failed:', err);
  }
}

testTables();