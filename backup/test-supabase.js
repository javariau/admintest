import { supabase } from './src/lib/supabase.js';

console.log('🔍 Testing Supabase connection...');

async function testSupabase() {
  // Try to list all tables (requires pg_tables read permission)
  try {
    const { data, error } = await supabase.from('categories').select('*').limit(1);
    console.log('Categories test:', error ? '❌ Error:' + error.message : '✅ Success');
    if (data) console.log('Sample data:', data);
    
    // Check profiles too
    const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*').limit(1);
    console.log('Profiles test:', profilesError ? '❌ Error:' + profilesError.message : '✅ Success');
    if (profiles) console.log('Sample profiles:', profiles);
    
    // Check materi
    const { data: materi, error: materiError } = await supabase.from('materi').select('*').limit(1);
    console.log('Materi test:', materiError ? '❌ Error:' + materiError.message : '✅ Success');
    if (materi) console.log('Sample materi:', materi);
  } catch (err) {
    console.error('❌ Test failed:', err.message);
  }
}

testSupabase();