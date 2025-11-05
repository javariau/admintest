import http from 'http';

const BASE = 'http://localhost:3000';

// Helper to make requests with error handling
function req(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {}
    };

    console.log(`\n🔍 ${method} ${path}`);
    
    const req = http.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          console.log('Response:', json);
          resolve(json);
        } catch (err) {
          console.error('Parse error:', err.message);
          resolve(null);
        }
      });
    });

    req.on('error', error => {
      console.error('Request error:', error.message);
      resolve(null);
    });

    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  console.log('🧪 Testing /api/kelas -> categories mapping');
  await req('GET', '/api/kelas');
  
  console.log('\n🧪 Testing category creation');
  await req('POST', '/api/kelas', { nama_kelas: 'Test Kelas' });
  
  console.log('\n🧪 Testing /api/profiles');
  await req('GET', '/api/profiles');
  
  console.log('\n🧪 Testing profile creation with legacy fields');
  await req('POST', '/api/profiles', { 
    nama_lengkap: 'Test User',
    username: 'testuser',
    nomor_hp: '123456789',
    tanggal_lahir: '2000-01-01',
    points: 100,
    level: 1
  });
  
  console.log('\n🧪 Testing /api/profiles after create');
  await req('GET', '/api/profiles');
  
  console.log('\n✨ Tests complete');
}

test();