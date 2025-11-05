// test-api.js
const API_BASE_URL = 'http://localhost:3000';

async function testAPI() {
    console.log('🧪 Testing API Endpoints...\n');

    try {
        // Test Health Check
        console.log('1. Testing Health Check...');
        const healthRes = await fetch(`${API_BASE_URL}/health`);
        const healthData = await healthRes.json();
        console.log('✅ Health:', healthData);

        // Test GET Kelas
        console.log('\n2. Testing GET Kelas...');
        const kelasRes = await fetch(`${API_BASE_URL}/api/kelas`);
        const kelasData = await kelasRes.json();
        console.log('✅ GET Kelas:', kelasData.success ? 'Success' : 'Failed');
        if (kelasData.data && kelasData.data.length > 0) {
            console.log('   Data available:', kelasData.data.length, 'items');
        }

        // Test POST Kelas
        console.log('\n3. Testing POST Kelas...');
        const newKelas = {
            nama_kelas: "Kelas Test API",
            deskripsi: "Kelas untuk testing API",
            id_guru: 1
        };

        const postRes = await fetch(`${API_BASE_URL}/api/kelas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newKelas)
        });
        const postData = await postRes.json();
        console.log('✅ POST Kelas:', postData.success ? 'Success' : 'Failed');
        
        if (postData.success) {
            const newId = postData.data.id;
            console.log('   Created ID:', newId);

            // Test PUT dengan ID baru
            console.log('\n4. Testing PUT Kelas...');
            const updateData = {
                nama_kelas: "Kelas Test API - Updated",
                deskripsi: "Deskripsi updated"
            };

            const putRes = await fetch(`${API_BASE_URL}/api/kelas/${newId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
            const putResult = await putRes.json();
            console.log('✅ PUT Kelas:', putResult.success ? 'Success' : 'Failed');

            // Test DELETE dengan ID baru
            console.log('\n5. Testing DELETE Kelas...');
            const deleteRes = await fetch(`${API_BASE_URL}/api/kelas/${newId}`, {
                method: 'DELETE'
            });
            const deleteResult = await deleteRes.json();
            console.log('✅ DELETE Kelas:', deleteResult.success ? 'Success' : 'Failed');
        }

        // Test other endpoints
        console.log('\n6. Testing Other GET Endpoints...');
        const endpoints = ['pengguna', 'materi', 'tugas', 'kuis', 'forum_diskusi', 'dashboard/stats'];
        
        for (const endpoint of endpoints) {
            try {
                const res = await fetch(`${API_BASE_URL}/api/${endpoint}`);
                const data = await res.json();
                console.log(`   ✅ GET /api/${endpoint}:`, data.success ? 'Success' : 'Failed');
            } catch (error) {
                console.log(`   ❌ GET /api/${endpoint}:`, error.message);
            }
        }

    } catch (error) {
        console.log('❌ Test Failed:', error.message);
    }
}

testAPI();