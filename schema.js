// Schema mappings for legacy table names to actual Supabase tables
export const tableMapping = {
    kelas: 'categories',
    pengguna: 'profiles',
    forum: 'messages',
    kuis: 'quizzes',
    pengumpulan: 'quiz_attempts',
    materi: 'materi'  // This one keeps its name
};

// Field mappings for each table
export const fieldMapping = {
    categories: {
        // Map legacy field names to actual column names
        nama_kelas: 'name',
        deskripsi: 'description'
    },
    profiles: {
        nama_lengkap: 'full_name',
        email: 'username',  // Using username as email
        foto_profil: 'avatar_url',
        level: 'level',
        poin: 'points'
    },
    messages: {
        id_pengguna: 'user_id',
        pesan: 'content',
        dibuat_pada: 'created_at',
        id_room: 'room_id'
    },
    materi: {
        judul: 'title',
        deskripsi: 'subtitle',
        id_kategori: 'category_id',
        tautan_gambar: 'image_url',
        tautan_video: 'video_url',
        tautan_audio: 'audio_url',
        ringkasan: 'summary',
        suka: 'likes',
        dibuat_pada: 'created_at'
    },
    quizzes: {
        judul: 'title',
        tautan_gambar: 'image_url',
        jumlah_soal: 'question_count',
        durasi: 'duration',
        rating: 'rating',
        dibuat_pada: 'created_at'
    },
    quiz_attempts: {
        id_pengguna: 'user_id',
        id_kuis: 'quiz_id',
        nilai: 'score',
        total_soal: 'total_questions',
        poin_diperoleh: 'points_earned',
        selesai_pada: 'completed_at'
    }
};

// Helper function to map request body fields to actual column names
export function mapRequestBody(table, body) {
    const mapping = fieldMapping[tableMapping[table] || table];
    if (!mapping) return body; // If no mapping exists, return original
    
    const mappedBody = {};
    for (const [legacyField, value] of Object.entries(body)) {
        const actualField = mapping[legacyField] || legacyField;
        mappedBody[actualField] = value;
    }
    return mappedBody;
}

// Helper function to map response fields back to legacy names
export function mapResponseBody(table, data) {
    const mapping = fieldMapping[tableMapping[table] || table];
    if (!mapping) return data; // If no mapping exists, return original
    
    const reverseMapping = Object.entries(mapping).reduce((acc, [legacy, actual]) => {
        acc[actual] = legacy;
        return acc;
    }, {});
    
    if (Array.isArray(data)) {
        return data.map(item => mapSingleResponse(item, reverseMapping));
    }
    return mapSingleResponse(data, reverseMapping);
}

function mapSingleResponse(item, reverseMapping) {
    const mappedItem = {};
    for (const [field, value] of Object.entries(item)) {
        const legacyField = reverseMapping[field] || field;
        mappedItem[legacyField] = value;
    }
    return mappedItem;
}