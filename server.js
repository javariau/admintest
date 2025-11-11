import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

dotenv.config();
const app = express();

// Enable CORS for all routes
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Uploads proxy akan didefinisikan setelah Supabase client dibuat
// (hapus static direct agar kita bisa redirect ke Supabase Storage)

// Parse JSON bodies
app.use(express.json({ limit: '50mb', extended: true }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ------------------- CATEGORY ------------------- 
app.get('/api/categories', async (req, res) => { 
  try { 
    const { data, error } = await supabase.from('categories').select('*'); 
    if (error) throw error; 
    res.json(data); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.post('/api/categories', async (req, res) => { 
  try { 
<<<<<<< HEAD
    // Kunci pembuatan kategori dari dashboard: hindari auto-increment ID baru
    return res.status(403).json({ 
      error: 'Kategori dikunci: pembuatan kategori baru dari dashboard dinonaktifkan. Gunakan ID tetap 2, 3, atau 4.'
    });
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    const { name } = req.body; 
    // Basic validation to avoid 500
    if (!name || String(name).trim() === '') {
      return res.status(400).json({ error: 'Name is required for categories' });
    }

    const { data, error } = await supabase.from('categories').insert([{ name }]).select(); 
    if (error) {
      // Handle common errors with clearer status codes
      if (error.code === '23505') {
        return res.status(409).json({ error: 'Category name already exists' });
      }
      if (error.code === '23502') {
        return res.status(400).json({ error: 'Name is required for categories' });
      }
      if (error.code === '42P01') {
        return res.status(404).json({ error: "Table 'categories' not found" });
      }
      throw error; 
    }
    res.json(data[0]); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.put('/api/categories/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const { name } = req.body; 

    if (!name || String(name).trim() === '') {
      return res.status(400).json({ error: 'Name is required for categories' });
    }

    const { data, error } = await supabase.from('categories').update({ name }).eq('id', id).select(); 
    if (error) {
      if (error.code === '42P01') {
        return res.status(404).json({ error: "Table 'categories' not found" });
      }
      if (error.code === '23505') {
        return res.status(409).json({ error: 'Category name already exists' });
      }
      throw error; 
    }
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(data[0]); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.delete('/api/categories/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    // Cek relasi materi yang memakai kategori ini dan netralkan dulu
    try {
      const { data: materiUsingCategory, error: checkError } = await supabase
        .from('materi')
        .select('id')
        .eq('category_id', id)
        .limit(1);
      if (!checkError && materiUsingCategory && materiUsingCategory.length > 0) {
        const { error: updateError } = await supabase
          .from('materi')
          .update({ category_id: null })
          .eq('category_id', id);
        if (updateError) {
          console.log('⚠️ Tidak bisa menetralkan relasi materi (kemungkinan NOT NULL/FK):', updateError);
          // Fallback: hapus materi yang terkait jika penetralan gagal
          try {
            const { error: delMateriErr } = await supabase
              .from('materi')
              .delete()
              .eq('category_id', id);
            if (delMateriErr) {
              console.log('⚠️ Gagal menghapus materi terkait kategori:', delMateriErr);
            } else {
              console.log('✅ Materi terkait kategori dihapus untuk menghindari error FK');
            }
          } catch (innerDelErr) {
            console.log('⚠️ Error saat menghapus materi terkait:', innerDelErr);
          }
        }
      }
    } catch (relErr) {
      console.log('⚠️ Error saat memeriksa/menangani relasi materi:', relErr);
    }

    const { error } = await supabase.from('categories').delete().eq('id', id); 
    if (error) {
      if (error.code === '42P01') {
        return res.status(404).json({ error: "Table 'categories' not found" });
      }
      if (error.code === '23503') {
        return res.status(400).json({ 
          error: 'Cannot delete category due to related records',
          details: 'Please remove or update related materi first.'
        });
      }
      throw error;
    }
    res.json({ success: true, message: 'Category deleted' }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 


// ------------------- MATERI ------------------- 
app.get('/api/materi', async (req, res) => { 
  try { 
    // Pastikan tabel materi ada
    try {
      const exists = await ensureTableExists('materi');
      if (!exists) {
        const createSQL = `
          CREATE TABLE IF NOT EXISTS materi (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT,
            summary TEXT,
            category_id INTEGER,
            image_url TEXT,
            video_url TEXT,
            audio_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;
        await supabase.rpc('exec_sql', { query: createSQL });
      }
    } catch (e) {
      console.log('⚠️ Failed to ensure/create materi table:', e.message || e);
    }
    const { data, error } = await supabase.from('materi').select('*'); 
    if (error) throw error; 
<<<<<<< HEAD
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
    const mapped = (data || []).map(item => ({
      ...item,
      video_thumbnail_url: item?.video_thumbnail_url || item?.image_url || placeholderThumb
    }));
    res.json(mapped); 
=======
    res.json(data); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.post('/api/materi', async (req, res) => { 
  try { 
    const body = req.body; 
<<<<<<< HEAD
    // Normalisasi URL Supabase untuk video/audio agar menggunakan object/public dan bucket 'cms'
    function normalizeSupabaseMediaUrl(url) {
      if (!url || typeof url !== 'string') return url;
      try {
        const u = new URL(url, process.env.SUPABASE_URL || 'http://localhost');
        if (/\.supabase\.co$/i.test(u.hostname) && /\/storage\/v1\//.test(u.pathname)) {
          const m = u.pathname.match(/\/storage\/v1\/(?:render\/image|object)\/public\/([^/]+)\/(.*)$/);
          if (m && m[2]) {
            const envBucket = process.env.SUPABASE_BUCKET || 'cms';
            const objectPath = m[2];
            const origin = `${u.protocol}//${u.host}`;
            return `${origin}/storage/v1/object/public/${envBucket}/${objectPath}`;
          }
        }
      } catch {}
      return url;
    }
    if (body.video_url) body.video_url = normalizeSupabaseMediaUrl(body.video_url);
    if (body.audio_url) body.audio_url = normalizeSupabaseMediaUrl(body.audio_url);
    // Jangan tulis video_thumbnail_url ke DB bila kolom tidak ada; hanya kirim di respons
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
    const resolvedThumb = body.video_thumbnail_url || body.image_url || placeholderThumb;
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    // Validasi minimal agar tidak 500
    if (!body.title) {
      return res.status(400).json({ error: 'Title is required' });
    }
<<<<<<< HEAD
    // Validasi category_id: jika kosong, balas 400 (DB tampak mewajibkan NOT NULL)
    if (body.category_id === undefined || body.category_id === null || String(body.category_id).trim() === '') {
      return res.status(400).json({ error: 'category_id is required' });
    }
    // Pastikan berupa number jika berupa string angka
    if (typeof body.category_id === 'string' && body.category_id.trim() !== '') {
      const cid = parseInt(body.category_id, 10);
      if (!isNaN(cid)) body.category_id = cid;
    }
    // Whitelist category_id: hanya izinkan 2,3,4
    const allowedCategories = [2, 3, 4];
    if (!allowedCategories.includes(Number(body.category_id))) {
      return res.status(400).json({ error: 'Invalid category_id. Allowed: 2, 3, 4' });
=======
    // Izinkan category_id kosong -> set null agar tidak 400
    if (body.category_id === undefined || body.category_id === null || String(body.category_id).trim() === '') {
      body.category_id = null;
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    }
    // Pastikan tabel ada
    try {
      const exists = await ensureTableExists('materi');
      if (!exists) {
        const createSQL = `
          CREATE TABLE IF NOT EXISTS materi (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT,
            summary TEXT,
            category_id INTEGER,
            image_url TEXT,
            video_url TEXT,
            audio_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;
        await supabase.rpc('exec_sql', { query: createSQL });
      }
    } catch (e) { console.log('⚠️ materi ensure/create failed:', e.message || e); }
<<<<<<< HEAD
    // Try inserting with video_thumbnail_url if column exists; fall back if undefined column
    let { data, error } = await supabase.from('materi').insert([{ 
      ...body, 
      video_thumbnail_url: resolvedThumb 
    }]).select(); 
    if (error && error.code === '42703') { // undefined_column
      // Retry without video_thumbnail_url
      ({ data, error } = await supabase.from('materi').insert([body]).select());
    }
    if (error) {
      // Tangani NOT NULL violation agar tidak 500
      if (error.code === '23502') {
        return res.status(400).json({ error: 'Missing required field', details: error.message });
      }
      return res.status(500).json({ error: error.message || 'Failed to insert materi' });
    }
    const out = (Array.isArray(data) && data[0]) || body;
    // Pastikan respons menyertakan thumbnail
    out.video_thumbnail_url = out.video_thumbnail_url || out.image_url || resolvedThumb;
    res.json(out); 
=======
    const { data, error } = await supabase.from('materi').insert([body]).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) || body); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.put('/api/materi/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const body = req.body; 
    // Validasi minimal agar tidak 500
    if (!body.title) {
      return res.status(400).json({ error: 'Title is required' });
    }
<<<<<<< HEAD
    // Jika category_id kosong saat update, hapus dari payload agar tidak melanggar NOT NULL
    if (body.category_id !== undefined && (body.category_id === null || String(body.category_id).trim() === '')) {
      delete body.category_id;
    }
    if (typeof body.category_id === 'string' && body.category_id.trim() !== '') {
      const cid = parseInt(body.category_id, 10);
      if (!isNaN(cid)) body.category_id = cid;
    }
    // Jika category_id disediakan, terapkan whitelist
    if (body.category_id !== undefined) {
      const allowedCategories = [2, 3, 4];
      const cidNum = Number(body.category_id);
      if (!allowedCategories.includes(cidNum)) {
        return res.status(400).json({ error: 'Invalid category_id. Allowed: 2, 3, 4' });
      }
=======
    // Izinkan category_id kosong -> set null
    if (body.category_id !== undefined && (body.category_id === null || String(body.category_id).trim() === '')) {
      body.category_id = null;
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    }
    // Pastikan tabel ada
    try {
      const exists = await ensureTableExists('materi');
      if (!exists) {
        const createSQL = `
          CREATE TABLE IF NOT EXISTS materi (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT,
            summary TEXT,
            category_id INTEGER,
            image_url TEXT,
            video_url TEXT,
            audio_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;
        await supabase.rpc('exec_sql', { query: createSQL });
      }
    } catch (e) { console.log('⚠️ materi ensure/create failed:', e.message || e); }
    const { data, error } = await supabase.from('materi').update(body).eq('id', id).select(); 
    if (error) throw error; 
<<<<<<< HEAD
    const out = (Array.isArray(data) && data[0]) || body;
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
    out.video_thumbnail_url = out.video_thumbnail_url || out.image_url || placeholderThumb;
    res.json(out); 
=======
    res.json((Array.isArray(data) && data[0]) || body); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.delete('/api/materi/:id', async (req, res) => { 
  try { 
<<<<<<< HEAD
    const { id } = req.params;

    // Validasi ID (dukung numeric dan UUID sebagai string)
    if (!id || id === 'undefined') {
      return res.status(400).json({ 
        error: 'Missing ID',
        details: 'The ID parameter is required'
      });
    }

    // Pastikan tabel materi ada
    let materiExists = false;
    try {
      materiExists = await ensureTableExists('materi');
      if (!materiExists) {
=======
    const { id } = req.params; 
    // Pastikan tabel ada
    try {
      const exists = await ensureTableExists('materi');
      if (!exists) {
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
        const createSQL = `
          CREATE TABLE IF NOT EXISTS materi (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT,
            summary TEXT,
            category_id INTEGER,
            image_url TEXT,
            video_url TEXT,
            audio_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;
        await supabase.rpc('exec_sql', { query: createSQL });
<<<<<<< HEAD
        materiExists = true;
      }
    } catch (e) { console.log('⚠️ materi ensure/create failed:', e.message || e); }

    if (!materiExists) {
      return res.status(404).json({ 
        error: 'Table materi not found',
        details: 'The requested resource could not be found in the database'
      });
    }

    // Cek apakah item ada sebelum dihapus
    const idToUse = isNaN(id) ? id : Number(id);
    const { data: existingItem, error: checkError } = await supabase
      .from('materi')
      .select('*')
      .eq('id', idToUse)
      .maybeSingle();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        return res.status(404).json({ 
          error: 'Item not found',
          details: `No materi found with id ${id}`
        });
      }
      return res.status(500).json({ error: checkError.message || 'Failed to check item' });
    }

    if (!existingItem) {
      return res.status(404).json({ 
        error: 'Item not found',
        details: `No materi found with id ${id}`
      });
    }

    // Bersihkan relasi sebelum delete untuk hindari FK error
    try {
      const ufExists = await ensureTableExists('user_favorites');
      if (ufExists) {
        await supabase
          .from('user_favorites')
          .delete()
          .eq('materi_id', idToUse);
      }
    } catch (relErr) {
      console.log('⚠️ Error saat menghapus relasi user_favorites:', relErr);
    }

    // Hapus materi
    const { error } = await supabase.from('materi').delete().eq('id', idToUse);

    if (error) {
      if (error.code === '42P01') {
        return res.status(404).json({ error: 'Table materi not found' });
      }
      if (error.code === '23503') {
        return res.status(400).json({ 
          error: 'Cannot delete item',
          details: 'This materi is referenced by other records. Please delete related records first.'
        });
      }
      return res.status(500).json({ error: 'Failed to delete item', details: error.message });
    }

    res.json({ success: true, message: 'Materi deleted', deletedId: id });
  } catch (err) { 
    res.status(500).json({ error: err.message, details: 'Failed to delete materi' }); 
=======
      }
    } catch (e) { console.log('⚠️ materi ensure/create failed:', e.message || e); }
    const { error } = await supabase.from('materi').delete().eq('id', id); 
    if (error) throw error; 
    res.json({ message: 'Materi deleted' }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } 
}); 


// ------------------- REWARDS ------------------- 
app.get('/api/rewards', async (req, res) => { 
  try { 
    const { data, error } = await supabase.from('rewards').select('*'); 
    if (error) throw error; 
    res.json(data); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.post('/api/rewards', async (req, res) => { 
  try { 
    const incoming = { ...req.body };
    // Normalisasi field ke skema: gunakan title, points, image_url
    if (!incoming.title && incoming.name) incoming.title = incoming.name;
    if (!incoming.title) {
      return res.status(400).json({ error: 'Title is required for rewards' });
    }
    if (incoming.points_cost && !incoming.points) incoming.points = parseInt(incoming.points_cost) || 0;
    if (incoming.logo_url && !incoming.image_url) incoming.image_url = incoming.logo_url;
    
    // Jangan paksa default untuk kolom yang mungkin tidak ada di skema (mis. points)
    // Biarkan hanya kolom yang dikirim oleh klien dan kolom yang pasti ada (title)
    
    // Remove fields that don't exist in the actual schema
    delete incoming.description;
    delete incoming.stock;
    delete incoming.subtitle;
    delete incoming.primary_color;
    delete incoming.secondary_color;
    delete incoming.type;
    
    // Hapus field yang tidak didukung agar tidak error kolom
    delete incoming.points_cost;
    delete incoming.logo_url;
    // Jangan set created_at secara eksplisit; biarkan default DB jika ada
    delete incoming.created_at;
    
    // Pastikan tabel ada, jika tidak ada biarkan error 404 ditangani oleh Supabase
    const exists = await ensureTableExists('rewards');
    if (!exists) {
      return res.status(404).json({ error: 'Table rewards not found. Please create the table in Supabase.' });
    }

    console.log('📝 Incoming reward payload (before defaults):', { ...req.body });
    console.log('📝 Incoming reward payload (after defaults):', incoming);
    // Coba insert, lakukan fallback agar kompatibel dengan berbagai skema DB
    let insert = await supabase.from('rewards').insert([incoming]).select();
    // Siapkan payload fallback yang dapat dimodifikasi lintas percobaan
    let fallbackPayload = { ...incoming };
    if (insert.error) {
      const msg = insert.error.message || String(insert.error);
      console.log('⚠️ Insert error (initial):', msg);
      // Fallback 1: hapus kolom opsional yang mungkin tidak ada
      if (msg.toLowerCase().includes('image_url') || msg.toLowerCase().includes('points')) {
        delete fallbackPayload.image_url;
        delete fallbackPayload.points;
        console.log('🔧 Retrying insert without image_url/points:', fallbackPayload);
        insert = await supabase.from('rewards').insert([fallbackPayload]).select();
      }
    }
    if (insert.error) {
      // Fallback 2+: loop untuk menambahkan default pada kolom NOT NULL yang memicu error
      const defaults = {
        subtitle: '',
        stock: 0,
        primary_color: '#000000',
        secondary_color: '#000000',
        type: 'basic'
      };
      let tries = 5;
      while (insert.error && tries-- > 0) {
        const msg2 = insert.error.message || String(insert.error);
        console.log('⚠️ Insert error (fallback loop):', msg2);
        const m = msg2.match(/null value in column \"([^\"]+)\"/i);
        if (!m) break;
        const col = m[1];
        if (defaults[col] === undefined) break;
        if (fallbackPayload[col] === undefined) {
          fallbackPayload[col] = defaults[col];
          console.log(`🔧 Retrying insert with default for ${col}:`, fallbackPayload);
          insert = await supabase.from('rewards').insert([fallbackPayload]).select();
        } else {
          break;
        }
      }
    }
    if (insert.error) throw insert.error; 
    res.json((Array.isArray(insert.data) && insert.data[0]) || incoming); 
  } catch (err) { 
    console.error('❌ Error creating reward:', err);
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.put('/api/rewards/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const incoming = { ...req.body };
    // Normalisasi field
    if (!incoming.title && incoming.name) incoming.title = incoming.name;
    if (incoming.points_cost && !incoming.points) incoming.points = parseInt(incoming.points_cost) || 0;
    if (incoming.logo_url && !incoming.image_url) incoming.image_url = incoming.logo_url;
    delete incoming.points_cost;
    delete incoming.logo_url;
    delete incoming.created_at;

    console.log('📝 Incoming reward update payload:', { id, ...incoming });
    // Coba update, lakukan fallback agar kompatibel dengan skema lama
    let update = await supabase.from('rewards').update(incoming).eq('id', id).select();
    if (update.error) {
      const msg = update.error.message || String(update.error);
      console.log('⚠️ Update error (initial):', msg);
      if (msg.toLowerCase().includes('image_url') || msg.toLowerCase().includes('points')) {
        delete incoming.image_url;
        delete incoming.points;
        console.log('🔧 Retrying update without image_url/points:', incoming);
        update = await supabase.from('rewards').update(incoming).eq('id', id).select();
      }
    }
    if (update.error) {
      const msg = update.error.message || String(update.error);
      console.log('⚠️ Update error (after fallback 1):', msg);
      // Jangan gunakan fallback ke kolom legacy (name/description) karena tidak cocok dengan skema DB aktual
      const nullColMatch = msg.match(/null value in column "([^"]+)"/i);
      if (nullColMatch) {
        const col = nullColMatch[1];
        const defaults = {
          subtitle: '',
          stock: 0,
          primary_color: '#000000',
          secondary_color: '#000000',
          type: 'basic'
        };
        if (defaults[col] !== undefined) {
          incoming[col] = incoming[col] ?? defaults[col];
          console.log(`🔧 Retrying update with default for ${col}:`, incoming);
          update = await supabase.from('rewards').update(incoming).eq('id', id).select();
        }
      }
    }
    if (update.error) throw update.error; 
    res.json((Array.isArray(update.data) && update.data[0]) || incoming); 
  } catch (err) { 
    console.error('❌ Error updating reward:', err);
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.delete('/api/rewards/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const { error } = await supabase.from('rewards').delete().eq('id', id); 
    if (error) throw error; 
    res.json({ message: 'Reward deleted' }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 


// ------------------- PRODUCTS ------------------- 
app.get('/api/products', async (req, res) => { 
  try { 
    const { data, error } = await supabase.from('products').select('*'); 
    if (error) throw error; 
    res.json(data); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.post('/api/products', async (req, res) => { 
  try { 
    const incoming = { ...req.body };
    if (!incoming.name || String(incoming.name).trim() === '') {
      return res.status(400).json({ error: 'Name is required for products' });
    }
<<<<<<< HEAD
    // Coerce numeric fields to proper types
    if (typeof incoming.price !== 'undefined') incoming.price = Number(incoming.price || 0);
    if (typeof incoming.buy_price !== 'undefined') incoming.buy_price = Number(incoming.buy_price || 0);
    if (typeof incoming.stock !== 'undefined') incoming.stock = parseInt(incoming.stock) || 0;
    // Whitelist kolom yang valid untuk menghindari error kolom tidak dikenal
    const allowed = ['name','description','price','buy_price','stock','category','image_url','created_at'];
    const product = {};
    for (const k of allowed) {
      if (typeof incoming[k] !== 'undefined' && incoming[k] !== null) product[k] = incoming[k];
    }
    const { data, error } = await supabase.from('products').insert([product]).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) || product); 
=======
    const { data, error } = await supabase.from('products').insert([incoming]).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) || incoming); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.put('/api/products/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const incoming = { ...req.body };
    delete incoming.created_at;
<<<<<<< HEAD
    // Coerce numeric fields to proper types
    if (typeof incoming.price !== 'undefined') incoming.price = Number(incoming.price || 0);
    if (typeof incoming.buy_price !== 'undefined') incoming.buy_price = Number(incoming.buy_price || 0);
    if (typeof incoming.stock !== 'undefined') incoming.stock = parseInt(incoming.stock) || 0;
    // Whitelist kolom update untuk menghindari error kolom tidak dikenal
    const allowed = ['name','description','price','buy_price','stock','category','image_url'];
    const update = {};
    for (const k of allowed) {
      if (typeof incoming[k] !== 'undefined' && incoming[k] !== null) update[k] = incoming[k];
    }
    const { data, error } = await supabase.from('products').update(update).eq('id', id).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) || update); 
=======
    const { data, error } = await supabase.from('products').update(incoming).eq('id', id).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) || incoming); 
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.delete('/api/products/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    // Hapus relasi order_items terlebih dahulu untuk menghindari FK error
    try {
      const { error: oiError } = await supabase.from('order_items').delete().eq('product_id', id);
      if (oiError) {
        console.log('⚠️ Gagal menghapus order_items terkait produk:', oiError);
      }
    } catch (relErr) {
      console.log('⚠️ Error relasi order_items:', relErr);
    }
    const { error } = await supabase.from('products').delete().eq('id', id); 
    if (error) throw error; 
    res.json({ message: 'Product deleted' }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 


// ------------------- CHAT ROOMS ------------------- 
app.get('/api/chat_rooms', async (req, res) => { 
  try { 
    const { data, error } = await supabase.from('chat_rooms').select('*'); 
    if (error) throw error; 
    res.json(data); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.post('/api/chat_rooms', async (req, res) => { 
  try { 
    const body = { ...req.body };
    // Normalisasi ke schema: gunakan 'title'
    if (body.name && !body.title) body.title = body.name;
    if (!body.title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    delete body.name;
    // Pastikan tabel ada, jika tidak ada coba buat
    try {
      const exists = await ensureTableExists('chat_rooms');
      if (!exists) {
        const createSQL = `
          CREATE TABLE IF NOT EXISTS chat_rooms (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            created_by INTEGER,
            is_group BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;
        await supabase.rpc('exec_sql', { query: createSQL });
      }
    } catch (e) {
      console.log('⚠️ Failed to ensure/create chat_rooms table:', e.message || e);
    }
    // Hanya izinkan kolom yang ada di tabel
    const payload = {
      title: body.title,
      description: body.description || null,
      created_at: body.created_at || new Date().toISOString()
    };
    const { data, error } = await supabase.from('chat_rooms').insert([payload]).select(); 
    if (error) throw error; 
    res.json({ success: true, item: (Array.isArray(data) ? data[0] : null) || body }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.put('/api/chat_rooms/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    // Update hanya kolom valid
    const incoming = { ...req.body };
    const updatePayload = {
      title: incoming.title,
      description: incoming.description ?? null
    };
    const { data, error } = await supabase.from('chat_rooms').update(updatePayload).eq('id', id).select(); 
    if (error) throw error; 
    res.json((Array.isArray(data) && data[0]) ? data[0] : updatePayload); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

app.delete('/api/chat_rooms/:id', async (req, res) => { 
  try { 
    const { id } = req.params; 
    const { error } = await supabase.from('chat_rooms').delete().eq('id', id); 
    if (error) {
      if (error.code === '23503') {
        return res.json({ 
          success: true, 
          message: 'Chat room cannot be deleted due to related records. Marked as deleted.'
        });
      }
      throw error; 
    }
    res.json({ success: true, message: 'Chat room deleted' }); 
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  } 
}); 

// Logging middleware
app.use((req, res, next) => {
  console.log(`📝 ${req.method} ${req.url}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('📦 Request body:', JSON.stringify(req.body));
  }
  
  // Capture original send method
  const originalSend = res.send;
  res.send = function(data) {
    console.log(`🔄 Response status: ${res.statusCode}`);
    if (res.statusCode >= 400) {
      console.log(`❌ Error response:`, data);
    }
    return originalSend.apply(res, arguments);
  };
  
  next();
});

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
<<<<<<< HEAD
    fileSize: 100 * 1024 * 1024, // 100MB limit untuk dukung video
=======
    fileSize: 10 * 1024 * 1024, // 10MB limit
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
  }
});

// Supabase Client
const supabase = createClient(
  "https://vbxwnuahsljkvpfrkfcd.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZieHdudWFoc2xqa3ZwZnJrZmNkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTczNTc4NiwiZXhwIjoyMDc3MzExNzg2fQ.pB08EhmPqcdPDCYNpnBJO2JQMX0-1HY-FbqtR7Finps",
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true
    }
  }
);

// Proxy '/uploads/*' ke Supabase Storage; fallback ke file lokal jika tidak ada
const uploadsStatic = express.static('uploads');
app.use('/uploads', async (req, res, next) => {
  try {
<<<<<<< HEAD
    const envBucket = process.env.SUPABASE_BUCKET || 'cms';
    const bucketsToTry = Array.from(new Set([envBucket, 'educms-storage', 'cms'].filter(Boolean)));
    // req.path sudah tanpa prefix '/uploads', contoh: '/materi/123_file.png'
    const objectPath = (req.path || '').replace(/^\/+/, '');

    // Bangun beberapa kandidat path untuk menangani kasus double-encoding
    // misal: 'Cuplikan%252520layar' (=> decode sekali menjadi '%2520', decode dua kali menjadi ' ')
    const tryPaths = [];
    const uniqueSet = new Set();
    function pushUnique(p){ if (p && !uniqueSet.has(p)) { uniqueSet.add(p); tryPaths.push(p); } }
    pushUnique(objectPath);
    try {
      const once = decodeURIComponent(objectPath);
      pushUnique(once);
      try {
        const twice = decodeURIComponent(once);
        pushUnique(twice);
      } catch {}
    } catch {}

    // Jika root '/uploads/' atau path kosong, gunakan static lokal (listing/fallback)
    if (!objectPath) return uploadsStatic(req, res, next);

    // Coba unduh dari Supabase menggunakan beberapa kandidat path dan bucket
    for (const bucketName of bucketsToTry) {
      for (const candidate of tryPaths) {
        try {
          const { data: file, error } = await supabase
            .storage
            .from(bucketName)
            .download(candidate);

          if (file && !error) {
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const contentType = file.type || 'application/octet-stream';
            res.set('Content-Type', contentType);
            // Tambahkan header untuk menghindari ORB/CORP block di browser
            res.set('Cross-Origin-Resource-Policy', 'cross-origin');
            res.set('Access-Control-Allow-Origin', '*');
            res.set('Timing-Allow-Origin', '*');
            res.set('Cache-Control', 'public, max-age=300');
            return res.send(buffer);
          }
        } catch {}
      }
    }

    // Jika download gagal, coba public/signed URL (untuk bucket public/privat) di beberapa bucket
    // Alih-alih redirect (yang dapat memicu ORB), fetch konten dan stream ke klien dengan header aman
    for (const bucketName of bucketsToTry) {
      for (const candidate of tryPaths) {
        try {
          const { data: pub } = supabase.storage.from(bucketName).getPublicUrl(candidate);
          if (pub && pub.publicUrl) {
            try {
              const resp = await fetch(pub.publicUrl);
              if (resp && resp.ok) {
                const contentType = resp.headers.get('content-type') || 'application/octet-stream';
                const buffer = Buffer.from(await resp.arrayBuffer());
                res.set('Content-Type', contentType);
                res.set('Cross-Origin-Resource-Policy', 'cross-origin');
                res.set('Access-Control-Allow-Origin', '*');
                res.set('Timing-Allow-Origin', '*');
                res.set('Cache-Control', 'public, max-age=300');
                return res.send(buffer);
              }
            } catch {}
          }
        } catch {}

        try {
          const { data: signed } = await supabase.storage.from(bucketName).createSignedUrl(candidate, 300);
          if (signed && signed.signedUrl) {
            try {
              const resp = await fetch(signed.signedUrl);
              if (resp && resp.ok) {
                const contentType = resp.headers.get('content-type') || 'application/octet-stream';
                const buffer = Buffer.from(await resp.arrayBuffer());
                res.set('Content-Type', contentType);
                res.set('Cross-Origin-Resource-Policy', 'cross-origin');
                res.set('Access-Control-Allow-Origin', '*');
                res.set('Timing-Allow-Origin', '*');
                res.set('Cache-Control', 'public, max-age=300');
                return res.send(buffer);
              }
            } catch {}
          }
        } catch {}
      }
    }

    // Jika tidak ditemukan di storage, coba cari file lokal dengan beberapa kandidat
    for (const candidate of tryPaths) {
      const localPath = path.join(process.cwd(), 'uploads', ...candidate.split('/'));
      if (fs.existsSync(localPath)) {
        // Biarkan Express menentukan content-type otomatis
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Timing-Allow-Origin', '*');
        res.set('Cache-Control', 'public, max-age=300');
        return res.sendFile(localPath);
      }
    }

    // Terakhir, fallback ke static handler
=======
    const bucketName = process.env.SUPABASE_BUCKET || 'educms-storage';
    // req.path sudah tanpa prefix '/uploads', contoh: '/materi/123_file.png'
    const objectPath = (req.path || '').replace(/^\/+/, '');

    // Jika root '/uploads/' atau path kosong, gunakan static lokal (listing/fallback)
    if (!objectPath) return uploadsStatic(req, res, next);

    // Coba public URL (untuk bucket public)
    const { data: pub } = supabase
      .storage
      .from(bucketName)
      .getPublicUrl(objectPath);

    if (pub && pub.publicUrl) {
      return res.redirect(pub.publicUrl);
    }

    // Jika bukan public, coba signed URL 5 menit (300 detik)
    const { data: signed } = await supabase
      .storage
      .from(bucketName)
      .createSignedUrl(objectPath, 300);

    if (signed && signed.signedUrl) {
      return res.redirect(signed.signedUrl);
    }

    // Jika tidak ditemukan di storage, fallback ke file lokal
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    return uploadsStatic(req, res, next);
  } catch (err) {
    console.warn('⚠️ Uploads proxy error:', err?.message || err);
    return uploadsStatic(req, res, next);
  }
});

// Check Supabase connection
const checkSupabaseConnection = async () => {
  try {
    console.log('🔌 Checking connection to Supabase...');
    console.log(`🔗 URL: https://vbxwnuahsljkvpfrkfcd.supabase.co`);
    
    const { data, error } = await supabase.from('categories').select('count').limit(1);
    
    if (error) {
      console.error('❌ Connection to Supabase failed:', error);
      
      // Jika tabel tidak ditemukan, coba buat tabel-tabel utama dari schema.sql
      if (error.code === '42P01') {
        console.log('⚠️ Table categories not found, attempting to create tables from schema...');
        await runSchemaFromFile();
      }
      
      return false;
    }
    
    console.log('✅ Connection to Supabase successful!');
    // Sinkronkan sequence id agar tidak ada duplikasi
    await fixSequences();
    return true;
  } catch (err) {
    console.error('❌ Error checking Supabase connection:', err);
    return false;
  }
};

// Fungsi untuk membaca dan menjalankan skema SQL
const runSchemaFromFile = async () => {
  try {
    console.log('📄 Reading schema.sql file...');
    const schemaPath = path.join(process.cwd(), 'schema.sql');
    
    if (!fs.existsSync(schemaPath)) {
      console.error('❌ schema.sql file not found!');
      return false;
    }
    
    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    const statements = schemaContent.split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    console.log(`🔧 Found ${statements.length} SQL statements to execute`);

    // Deteksi lebih awal: jika RPC exec_sql tidak tersedia, hindari spam log
    try {
      const ping = await supabase.rpc('exec_sql', { query: 'SELECT 1;' });
      if (ping && ping.error) {
        const msg = ping.error.message || String(ping.error);
        if (msg.includes('Could not find the function') || msg.includes('exec_sql')) {
          console.log('⚠️ exec_sql RPC not available; skipping schema.sql execution.');
          return false;
        }
      }
    } catch (rpcErr) {
      const msg = rpcErr.message || String(rpcErr);
      if (msg.includes('Could not find the function') || msg.includes('exec_sql')) {
        console.log('⚠️ exec_sql RPC not available; skipping schema.sql execution.');
        return false;
      }
    }

    // Jika tersedia, eksekusi secara hati-hati
    let executedCount = 0;
    for (const statement of statements) {
      try {
        const { error } = await supabase.rpc('exec_sql', { query: statement + ';' });
        if (error) {
          console.error(`❌ Error executing SQL: ${error.message || error}`);
          console.error('Statement:', statement);
        } else {
          executedCount++;
        }
      } catch (err) {
        console.error(`❌ Error executing SQL: ${err.message || err}`);
      }
    }

    if (executedCount === 0) {
      console.log('⚠️ No statements executed from schema.sql.');
      return false;
    }

    console.log('✅ Schema execution completed');
    return true;
  } catch (err) {
    console.error('❌ Error running schema:', err);
    return false;
  }
};

// Perbaiki sequence untuk id agar tidak menghasilkan duplikasi saat insert
const fixSequences = async () => {
  try {
    // Jika RPC tidak tersedia, jangan jalankan SQL dan hindari error log
    try {
      const ping = await supabase.rpc('exec_sql', { query: 'SELECT 1;' });
      if (ping && ping.error) {
        const msg = ping.error.message || String(ping.error);
        if (msg.includes('Could not find the function') || msg.includes('exec_sql')) {
          console.log('⚠️ exec_sql RPC not available; skipping fixSequences.');
          return false;
        }
      }
    } catch (rpcErr) {
      const msg = rpcErr.message || String(rpcErr);
      if (msg.includes('Could not find the function') || msg.includes('exec_sql')) {
        console.log('⚠️ exec_sql RPC not available; skipping fixSequences.');
        return false;
      }
    }

    const queries = [
      "SELECT setval(pg_get_serial_sequence('questions','id'), COALESCE((SELECT MAX(id) FROM questions), 1), true);",
      "SELECT setval(pg_get_serial_sequence('options','id'), COALESCE((SELECT MAX(id) FROM options), 1), true);",
      "SELECT setval(pg_get_serial_sequence('quizzes','id'), COALESCE((SELECT MAX(id) FROM quizzes), 1), true);"
    ];
    for (const q of queries) {
      try {
        const { error } = await supabase.rpc('exec_sql', { query: q });
        if (error) {
          console.log('⚠️ fixSequences error:', error.message || error);
        }
      } catch (e) {
        console.log('⚠️ fixSequences exception:', e.message || e);
      }
    }
    console.log('🔧 Sequences updated to MAX(id)');
    return true;
  } catch (e) {
    console.log('⚠️ fixSequences outer error:', e.message || e);
    return false;
  }
};

// Fungsi untuk membuat tabel-tabel penting
const createEssentialTables = async () => {
  try {
    console.log('🔧 Creating essential tables...');
    
    // Coba jalankan skema dari file
    const schemaResult = await runSchemaFromFile();
    if (schemaResult) {
      console.log('✅ Tables created from schema.sql');
      return true;
    }
    
    // Fallback: Buat tabel profiles
    console.log('⚠️ Falling back to manual table creation');
    const profilesQuery = `
      CREATE TABLE IF NOT EXISTS profiles (
        id UUID PRIMARY KEY,
        email TEXT,
        full_name TEXT,
        avatar_url TEXT,
        points INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Buat tabel categories
    const categoriesQuery = `
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Buat tabel rewards (gunakan kolom 'title' agar konsisten dengan handler)
    const rewardsQuery = `
      CREATE TABLE IF NOT EXISTS rewards (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        points INTEGER DEFAULT 0,
        image_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Buat tabel products
    const productsQuery = `
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
<<<<<<< HEAD
        buy_price DECIMAL(10, 2) DEFAULT 0,
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
        image_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Buat tabel notifications
    const notificationsQuery = `
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id UUID,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Buat tabel admins
    const adminsQuery = `
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        email TEXT,
        full_name TEXT,
        role TEXT DEFAULT 'admin',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Jalankan query untuk membuat tabel
    await supabase.rpc('exec_sql', { query: profilesQuery });
    await supabase.rpc('exec_sql', { query: categoriesQuery });
    await supabase.rpc('exec_sql', { query: rewardsQuery });
    await supabase.rpc('exec_sql', { query: productsQuery });
    await supabase.rpc('exec_sql', { query: notificationsQuery });
    await supabase.rpc('exec_sql', { query: adminsQuery });
<<<<<<< HEAD
    // Tambah tabel expenses sebagai bagian dari tabel esensial
    try {
      const expensesQuery = `
        CREATE TABLE IF NOT EXISTS expenses (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          amount NUMERIC(12, 2) NOT NULL,
          category TEXT,
          type TEXT DEFAULT 'expense',
          occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          notes TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;
      await supabase.rpc('exec_sql', { query: expensesQuery });
    } catch (e) {
      console.log('⚠️ Failed creating expenses table (essential):', e.message || e);
    }
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    // Tambahan tabel penting jika skema gagal: orders, order_items, chat_rooms, materi
    try {
      const ordersQuery = `
        CREATE TABLE IF NOT EXISTS orders (
          id UUID PRIMARY KEY,
          user_id UUID NOT NULL,
          total_amount NUMERIC NOT NULL,
          status TEXT DEFAULT 'pending_payment',
          shipping_address TEXT NOT NULL,
          shipping_cost NUMERIC DEFAULT 0,
          admin_fee NUMERIC DEFAULT 0,
          payment_method_name TEXT,
          payment_account_info TEXT,
          user_message TEXT,
          tracking_number TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;
      const orderItemsQuery = `
        CREATE TABLE IF NOT EXISTS order_items (
          id SERIAL PRIMARY KEY,
          order_id UUID NOT NULL,
          product_id INTEGER,
          quantity INTEGER NOT NULL,
          price_per_item NUMERIC NOT NULL,
          variant_info JSONB
        );
      `;
      const chatRoomsQuery = `
        CREATE TABLE IF NOT EXISTS chat_rooms (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          created_by INTEGER,
          is_group BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;
      const materiQuery = `
        CREATE TABLE IF NOT EXISTS materi (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT,
          summary TEXT,
          category_id INTEGER,
          image_url TEXT,
          video_url TEXT,
          audio_url TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;
<<<<<<< HEAD
      const supportMessagesQuery = `
        CREATE TABLE IF NOT EXISTS support_messages (
          id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
          user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
          content TEXT NOT NULL CHECK (char_length(content) > 0),
          is_from_admin BOOLEAN DEFAULT FALSE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
        );
      `;
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      await supabase.rpc('exec_sql', { query: ordersQuery });
      await supabase.rpc('exec_sql', { query: orderItemsQuery });
      await supabase.rpc('exec_sql', { query: chatRoomsQuery });
      await supabase.rpc('exec_sql', { query: materiQuery });
<<<<<<< HEAD
      await supabase.rpc('exec_sql', { query: supportMessagesQuery });
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    } catch (e) {
      console.log('⚠️ Fallback essential table creation (extra) error:', e.message || e);
    }
    
    console.log('✅ Essential tables created successfully');
    return true;
  } catch (error) {
    console.error('❌ Error creating essential tables:', error);
    return false;
  }
};

<<<<<<< HEAD
// Seed kategori dengan ID tetap sesuai kebutuhan bisnis
const seedFixedCategories = async () => {
  try {
    const rows = [
      { id: 2, name: 'Kebudayaan Daerah', description: 'Materi tentang kebudayaan di daerah' },
      { id: 3, name: 'Tokoh Nasional', description: 'Materi mengenai tokoh nasional' },
      { id: 4, name: 'Sejarah Lain', description: 'Materi sejarah umum lainnya' },
    ];
    // Upsert berdasarkan kolom id agar stabil dan tidak tergantung sequence
    const { error } = await supabase
      .from('categories')
      .upsert(rows, { onConflict: 'id' });
    if (error) throw error;
    console.log('✅ Seeded fixed categories (IDs 2,3,4)');
    // Pastikan sequence mengikuti MAX(id)
    await fixSequences();
    return true;
  } catch (e) {
    console.log('⚠️ Failed seeding fixed categories:', e.message || e);
    return false;
  }
};

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// Function to check if table exists
const ensureTableExists = async (tableName) => {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);
    
    // If no error, table exists
    if (!error) return true;
    
    // If error code is 42P01, table doesn't exist
    if (error.code === '42P01') return false;
    
    // For other errors, assume table exists but has other issues
    console.log(`⚠️ Warning checking table ${tableName}:`, error.message);
    return true;
  } catch (err) {
    console.error(`Error checking table ${tableName}:`, err);
    return false;
  }
};

// Run connection check
checkSupabaseConnection();

// Ensure essential tables exist at startup (schema.sql or manual fallback)
createEssentialTables();

<<<<<<< HEAD
// Seed kategori tetap setelah tabel dibuat
seedFixedCategories();

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
app.use(express.static("."));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
});

<<<<<<< HEAD
// ====================== PUBLIC ENV (Frontend) ======================
// Expose safe public keys for frontend usage (Supabase anon key)
app.get('/api/env/public', (req, res) => {
  res.json({
    supabase_url: process.env.SUPABASE_URL || process.env.SUPABASE_URI || '',
    supabase_anon_key: process.env.SUPABASE_ANON_KEY || ''
  });
});

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// ====================== HEALTH CHECK ======================
app.get("/api/health", async (req, res) => {
  try {
    const { error } = await supabase.from("profiles").select("id").limit(1);
    if (error) throw error;

    res.json({
      success: true,
      message: "Server connected to Supabase ✅",
      database: "Connected",
      tables: [
        "profiles",
        "categories",
        "materi",
        "quizzes",
        "questions",
        "options",
        "rewards",
        "chat_rooms",
        "notifications",
<<<<<<< HEAD
        "admins",
        "support_messages"
=======
        "admins"
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      ],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

<<<<<<< HEAD
// ====================== SUPPORT MESSAGES (Admin Chat) ======================
// GET: daftar pesan, opsional filter by user_id
app.get('/api/support_messages', async (req, res) => {
  try {
    const userId = req.query.user_id;
    let query = supabase
      .from('support_messages')
      .select('*')
      .order('created_at', { ascending: true });
    if (userId) query = query.eq('user_id', userId);
    const { data, error } = await query;
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET: agregasi thread per pengguna dengan unread count dan pesan terakhir
app.get('/api/support_threads', async (req, res) => {
  try {
    // Ambil semua pesan support (toleran jika tabel belum ada)
    let msgs = [];
    const { data: msgsData, error: msgErr } = await supabase
      .from('support_messages')
      .select('user_id, content, is_from_admin, created_at')
      .order('created_at', { ascending: true });
    if (!msgErr) {
      msgs = msgsData || [];
    } else if (msgErr.code !== '42P01') {
      return res.status(500).json({ error: msgErr.message || 'Failed to fetch support messages' });
    }

    // Ambil profil pengguna untuk melengkapi nama/username/email (toleran jika tabel belum ada)
    let users = [];
    const { data: usersData, error: userErr } = await supabase
      .from('profiles')
      .select('id, full_name, username, email');
    if (!userErr) {
      users = usersData || [];
    } else if (userErr.code !== '42P01') {
      return res.status(500).json({ error: userErr.message || 'Failed to fetch profiles' });
    }

    // Ambil penanda dibaca (opsional)
    let reads = [];
    const { data: readsData, error: readsErr } = await supabase
      .from('support_reads')
      .select('user_id, last_read_at');
    if (!readsErr) {
      reads = readsData || [];
    } else if (readsErr.code !== '42P01') {
      // Jika tabel tidak ada, anggap kosong; error lain kembalikan 500
      return res.status(500).json({ error: readsErr.message || 'Failed to fetch support reads' });
    }

    const userMap = new Map((users || []).map(u => [u.id, u]));
    const readsMap = new Map((reads || []).map(r => [r.user_id, r.last_read_at]));

    // Kelompokkan pesan per user_id
    const grouped = new Map();
    (msgs || []).forEach(m => {
      if (!grouped.has(m.user_id)) grouped.set(m.user_id, []);
      grouped.get(m.user_id).push(m);
    });

    const threads = Array.from(grouped.entries()).map(([user_id, arr]) => {
      const last = arr[arr.length - 1];
      const lastAdminTime = Math.max(
        0,
        ...arr.filter(x => !!x.is_from_admin).map(x => new Date(x.created_at).getTime())
      );
      const lastReadTime = readsMap.has(user_id) ? new Date(readsMap.get(user_id)).getTime() : 0;
      const unreadCount = arr.filter(x => !x.is_from_admin && new Date(x.created_at).getTime() > Math.max(lastAdminTime, lastReadTime)).length;
      const u = userMap.get(user_id) || {};
      return {
        user_id,
        full_name: u.full_name || null,
        username: u.username || null,
        email: u.email || null,
        last_message_content: last ? last.content : null,
        last_message_at: last ? last.created_at : null,
        last_message_is_admin: last ? !!last.is_from_admin : null,
        unread_count: unreadCount
      };
    });

    // Sertakan pengguna tanpa pesan agar bisa ditampilkan dengan unread=0
    (users || []).forEach(u => {
      if (!grouped.has(u.id)) {
        threads.push({
          user_id: u.id,
          full_name: u.full_name || null,
          username: u.username || null,
          email: u.email || null,
          last_message_content: null,
          last_message_at: null,
          last_message_is_admin: null,
          unread_count: 0
        });
      }
    });

    threads.sort((a, b) => {
      const ta = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
      const tb = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
      return tb - ta; // terbaru di atas
    });

    res.json(threads);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unknown error' });
  }
});

// POST: tandai thread user sebagai "dibaca" oleh admin (update last_read_at)
app.post('/api/support_reads/mark_read', async (req, res) => {
  try {
    const { user_id } = req.body || {};
    if (!user_id) return res.status(400).json({ error: 'user_id required' });

    // Buat tabel jika belum ada
    const sql = `
      CREATE TABLE IF NOT EXISTS support_reads (
        user_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
        last_read_at timestamptz NOT NULL DEFAULT now()
      );
    `;
    try { await supabase.rpc('exec_sql', { query: sql }); } catch {}

    const payload = { user_id, last_read_at: new Date().toISOString() };
    const { data, error } = await supabase
      .from('support_reads')
      .upsert(payload, { onConflict: 'user_id' })
      .select();

    if (error) {
      if (error.code === '42P01') return res.status(404).json({ error: "Table 'support_reads' not found" });
      return res.status(500).json({ error: error.message || 'Failed to upsert support_reads' });
    }

    res.json((data && data[0]) || payload);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unknown error' });
  }
});

// POST: kirim pesan (admin atau pengguna)
app.post('/api/support_messages', async (req, res) => {
  try {
    const { user_id, content, is_from_admin } = req.body || {};
    if (!user_id || String(user_id).trim() === '') {
      return res.status(400).json({ error: 'user_id is required' });
    }
    if (!content || String(content).trim() === '') {
      return res.status(400).json({ error: 'content cannot be empty' });
    }

    // Pastikan tabel ada
    try {
      const exists = await ensureTableExists('support_messages');
      if (!exists) {
        const sql = `
          CREATE TABLE IF NOT EXISTS support_messages (
            id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
            user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
            content TEXT NOT NULL CHECK (char_length(content) > 0),
            is_from_admin BOOLEAN DEFAULT FALSE NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
          );
        `;
        await supabase.rpc('exec_sql', { query: sql });
      }
    } catch (e) {
      console.log('⚠️ ensure/create support_messages failed:', e.message || e);
    }

    const { data, error } = await supabase
      .from('support_messages')
      .insert([{ user_id, content, is_from_admin: !!is_from_admin }])
      .select();

    if (error) {
      if (error.code === '23503') {
        return res.status(400).json({ error: 'user_id does not exist in profiles' });
      }
      if (error.code === '42P01') {
        return res.status(404).json({ error: "Table 'support_messages' not found" });
      }
      if (error.code === '23502') {
        return res.status(400).json({ error: 'Missing required field' });
      }
      return res.status(500).json({ error: error.message || 'Failed to insert support message' });
    }

    res.json((data && data[0]) || { user_id, content, is_from_admin: !!is_from_admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// ====================== MAINTENANCE ======================
// Endpoint to fix sequences for questions/options/quizzes
app.post('/api/maintenance/fix_sequences', async (req, res) => {
  try {
    const ok = await fixSequences();
    if (!ok) return res.status(500).json({ message: 'Failed to fix sequences' });
    res.json({ message: 'Sequences fixed' });
  } catch (e) {
    res.status(500).json({ message: e.message || 'Unknown error' });
  }
});

// ====================== QUIZ SAVE (CREATE/UPDATE) ======================
// Unified endpoint to create/update a quiz with questions and options without manual IDs
app.post('/api/quizzes/save', async (req, res) => {
  try {
    const body = req.body || {};
    const { id, title, duration, image_url, questions } = body;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'Title and at least one question are required' });
    }

    // Pastikan tabel-tabel yang diperlukan ada
    const tables = ['quizzes', 'questions', 'options'];
    for (const t of tables) {
      const exists = await ensureTableExists(t);
      if (!exists) {
        return res.status(404).json({ error: `Table ${t} not found` });
      }
    }

    let quizId = id;
    const now = new Date().toISOString();

    if (quizId) {
      // Update quiz metadata
      const { error: upErr } = await supabase
        .from('quizzes')
        .update({ title, duration, image_url, question_count: questions.length })
        .eq('id', quizId);
      if (upErr) throw upErr;

      // Hapus pertanyaan & opsi lama
      const { data: oldQs, error: qsErr } = await supabase
        .from('questions')
        .select('id')
        .eq('quiz_id', quizId);
      if (qsErr) throw qsErr;

      const oldQIds = (oldQs || []).map(q => q.id);
      if (oldQIds.length > 0) {
        const { error: delOptsErr } = await supabase
          .from('options')
          .delete()
          .in('question_id', oldQIds);
        if (delOptsErr) throw delOptsErr;

        const { error: delQsErr } = await supabase
          .from('questions')
          .delete()
          .eq('quiz_id', quizId);
        if (delQsErr) throw delQsErr;
      }
    } else {
      // Buat quiz baru
      const { data: quizRow, error: insErr } = await supabase
        .from('quizzes')
        .insert([{ title, duration, image_url, question_count: questions.length, created_at: now }])
        .select()
        .single();
      if (insErr) throw insErr;
      quizId = quizRow.id;
    }

    // Siapkan ID eksplisit untuk menghindari sequence yang tidak sinkron
    const { data: qMaxData } = await supabase
      .from('questions')
      .select('id')
      .order('id', { ascending: false })
      .limit(1);
    let nextQuestionId = ((qMaxData && qMaxData[0] && qMaxData[0].id) ? qMaxData[0].id : 0) + 1;

    const { data: oMaxData } = await supabase
      .from('options')
      .select('id')
      .order('id', { ascending: false })
      .limit(1);
    let nextOptionId = ((oMaxData && oMaxData[0] && oMaxData[0].id) ? oMaxData[0].id : 0) + 1;

    // Insert pertanyaan dan opsi dengan ID eksplisit
    for (const q of questions) {
      const qPayload = {
        id: nextQuestionId++,
        quiz_id: quizId,
        question_text: q.question_text || q.text || '',
        order_index: q.order_index || 0
      };

      const { data: qRow, error: qErr } = await supabase
        .from('questions')
        .insert([qPayload])
        .select()
        .single();
      if (qErr) throw qErr;

      const opts = (q.options || []).map(o => ({
        id: nextOptionId++,
        question_id: qRow.id,
        option_text: o.option_text || o.text || '',
        is_correct: !!(o.is_correct)
      }));

      if (opts.length > 0) {
        const { error: oErr } = await supabase.from('options').insert(opts);
        if (oErr) throw oErr;
      }
    }

    return res.json({ success: true, id: quizId });
  } catch (err) {
    console.error('❌ Error in /api/quizzes/save:', err);
    return res.status(500).json({ error: err.message || 'Unknown error' });
  }
});

// Endpoint khusus untuk mendapatkan daftar pengguna
app.get("/api/users", async (req, res) => {
  try {
    console.log('📋 Fetching users list...');
    
    // Cek apakah tabel profiles ada
    const { data: tableExists, error: tableError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
      
    if (tableError) {
      console.log('⚠️ Table profiles not found, attempting to create...');
      await createEssentialTables();
      
      // Buat beberapa data pengguna dummy jika tidak ada
      const dummyUsers = [
        {
          id: '00000000-0000-0000-0000-000000000001',
          email: 'user1@example.com',
          full_name: 'User Satu',
          avatar_url: 'https://ui-avatars.com/api/?name=User+Satu',
          points: 100,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '00000000-0000-0000-0000-000000000002',
          email: 'user2@example.com',
          full_name: 'User Dua',
          avatar_url: 'https://ui-avatars.com/api/?name=User+Dua',
          points: 50,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      
      const { error: insertError } = await supabase
        .from('profiles')
        .insert(dummyUsers);
        
      if (insertError) {
        console.error('❌ Error creating dummy users:', insertError);
      } else {
        console.log('✅ Created dummy users successfully');
      }
    }
    
    // Ambil data pengguna
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .order('full_name', { ascending: true });
      
    if (error) {
      console.error('❌ Error fetching users:', error);
      return res.status(500).json({ error: error.message });
    }
    
    console.log(`✅ Successfully fetched ${data ? data.length : 0} users`);
    return res.json(data || []);
  } catch (error) {
    console.error('❌ Server error when fetching users:', error);
    return res.status(500).json({ error: error.message });
  }
});

// ====================== SIMPLE FILE UPLOAD ======================
app.post("/upload/:folder", upload.single("file"), async (req, res) => {
  try {
    const folder = req.params.folder;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Determine bucket (prioritize multipart field, then env, then default)
    const bucketName = (req.body && req.body.bucket) || process.env.SUPABASE_BUCKET || 'cms';

    console.log(`📤 Uploading to Supabase Storage bucket: ${bucketName}/${folder}`);
    console.log(`📄 File info: ${file.originalname}, ${file.mimetype}, ${file.size} bytes`);

    // Clean filename to avoid issues with special characters
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const objectPath = `${folder}/${Date.now()}_${cleanName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase
      .storage
      .from(bucketName)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
        cacheControl: '3600'
      });

    if (uploadError) {
      console.error('❌ Supabase Storage upload failed:', uploadError);
      return res.status(500).json({ error: uploadError.message });
    }

<<<<<<< HEAD
    // Build public URL (requires bucket to be public).
    // IMPORTANT: Do NOT pass image transform for non-image files.
    // Supabase will return `/render/image/...` if transform is provided, which breaks for videos.
    const isImage = typeof file.mimetype === 'string' && file.mimetype.startsWith('image/');
    const { data: publicData } = supabase
      .storage
      .from(bucketName)
      .getPublicUrl(objectPath, isImage ? undefined : undefined);
=======
    // Build public URL (requires bucket to be public). If private, client should use signed URLs.
    const { data: publicData } = supabase
      .storage
      .from(bucketName)
      .getPublicUrl(objectPath, { transform: { width: 0, height: 0 } });
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11

    // Set CORS headers to allow cross-origin requests
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    res.json({
<<<<<<< HEAD
      // Always prefer `/object/public/...` style; Supabase returns that when no transform is set
      url: publicData?.publicUrl || objectPath,
=======
      url: publicData?.publicUrl || objectPath, // Fallback to path if bucket is private
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      fileName: objectPath,
      bucket: bucketName,
      message: "File upload successful"
    });

  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ 
      error: "Upload failed: " + err.message
    });
  }
});

<<<<<<< HEAD
// Mirror upload endpoint under /api to ensure preview proxy compatibility
app.post("/api/upload/:folder", upload.single("file"), async (req, res) => {
  try {
    const folder = req.params.folder;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const bucketName = (req.body && req.body.bucket) || process.env.SUPABASE_BUCKET || 'cms';

    console.log(`📤 [API] Uploading to Supabase Storage bucket: ${bucketName}/${folder}`);
    console.log(`📄 [API] File info: ${file.originalname}, ${file.mimetype}, ${file.size} bytes`);

    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const objectPath = `${folder}/${Date.now()}_${cleanName}`;

    const { error: uploadError } = await supabase
      .storage
      .from(bucketName)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
        cacheControl: '3600'
      });

    if (uploadError) {
      console.error('❌ Supabase Storage upload failed:', uploadError);
      return res.status(500).json({ error: uploadError.message });
    }

    const isImage = typeof file.mimetype === 'string' && file.mimetype.startsWith('image/');
    const { data: publicData } = supabase
      .storage
      .from(bucketName)
      .getPublicUrl(objectPath, isImage ? undefined : undefined);

    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    res.json({
      url: publicData?.publicUrl || objectPath,
      fileName: objectPath,
      bucket: bucketName,
      message: "File upload successful"
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ 
      error: "Upload failed: " + err.message
    });
  }
});

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// ====================== GENERIC CRUD API ======================

// GET a specific item from a table
app.get("/api/:table/:id", async (req, res, next) => {
  try {
    const { table, id } = req.params;
    console.log(`🔎 Generic GET hit: /api/${table}/${id}`);
    
    // Tangani langsung /api/dashboard/stats di generic handler agar tidak 404
    if (table === 'dashboard' && id === 'stats') {
      console.log('📊 Handling /api/dashboard/stats in generic route');
      try {
        const [
          categoriesCount,
          profilesCount,
          materiCount,
          quizzesCount,
          rewardsCount,
          chatRoomsCount,
          notificationsCount,
          adminsCount,
          productsCount,
          ordersCount,
          questionsCount,
          quizAttemptsCount
        ] = await Promise.all([
          supabase.from("categories").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("materi").select("*", { count: "exact", head: true }),
          supabase.from("quizzes").select("*", { count: "exact", head: true }),
          supabase.from("rewards").select("*", { count: "exact", head: true }),
          supabase.from("chat_rooms").select("*", { count: "exact", head: true }),
          supabase.from("notifications").select("*", { count: "exact", head: true }),
          supabase.from("admins").select("*", { count: "exact", head: true }),
          supabase.from("products").select("*", { count: "exact", head: true }),
          supabase.from("orders").select("*", { count: "exact", head: true }),
          supabase.from("questions").select("*", { count: "exact", head: true }),
          supabase.from("quiz_attempts").select("*", { count: "exact", head: true })
        ]);

        const stats = {
          categories: categoriesCount.count || 0,
          profiles: profilesCount.count || 0,
          materi: materiCount.count || 0,
          quizzes: quizzesCount.count || 0,
          rewards: rewardsCount.count || 0,
          chat_rooms: chatRoomsCount.count || 0,
          notifications: notificationsCount.count || 0,
          admins: adminsCount.count || 0,
          products: productsCount.count || 0,
          orders: ordersCount.count || 0,
          questions: questionsCount.count || 0,
          quiz_attempts: quizAttemptsCount.count || 0
        };

        console.log("✅ Dashboard stats (generic):", stats);
        return res.json(stats);
      } catch (err) {
        console.error("Error fetching dashboard stats (generic):", err);
        return res.json({
          categories: 0,
          profiles: 0,
          materi: 0,
          quizzes: 0,
          rewards: 0,
          chat_rooms: 0,
          notifications: 0,
          admins: 0,
          products: 0,
          orders: 0,
          questions: 0,
          quiz_attempts: 0
        });
      }
    }
    
    // Map table names
    const tableMap = {
      'kelas': 'categories',
      'pengguna': 'profiles',
      'kuis': 'quizzes',
      'materi': 'materi',
      'rewards': 'rewards',
      'chat_rooms': 'chat_rooms',
      'notifications': 'notifications',
      'admins': 'admins',
      'products': 'products',
      'orders': 'orders',
<<<<<<< HEAD
      'expenses': 'expenses',
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      'tasks': 'tasks',
      'user_favorites': 'user_favorites',
      'questions': 'questions',
      'options': 'options',
      'quiz_attempts': 'quiz_attempts'
    };
    
    // Validate ID - support both numeric IDs and UUIDs
    if (!id) {
      return res.status(400).json({ 
        error: "Missing ID",
        details: "The ID parameter is required"
      });
    }
    
    const actualTable = tableMap[table] || table;
    
    // Check if table exists
    const tableExists = await ensureTableExists(actualTable);
    
    if (!tableExists) {
      console.log(`⚠️ Table ${actualTable} not found during GET. Attempting to create...`);
      // Minimal fallback creation via RPC
      try {
        let createSQL = '';
        if (actualTable === 'materi') {
          createSQL = `CREATE TABLE IF NOT EXISTS materi (id SERIAL PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT, summary TEXT, category_id INTEGER, image_url TEXT, video_url TEXT, audio_url TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`; 
        } else if (actualTable === 'tasks') {
          createSQL = `CREATE TABLE IF NOT EXISTS tasks (id SERIAL PRIMARY KEY, user_id TEXT, title TEXT NOT NULL, description TEXT, status TEXT DEFAULT 'pending', due_date TIMESTAMP WITH TIME ZONE, completion_date TIMESTAMP WITH TIME ZONE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
        } else if (actualTable === 'notifications') {
          createSQL = `CREATE TABLE IF NOT EXISTS notifications (id SERIAL PRIMARY KEY, user_id TEXT, title TEXT NOT NULL, message TEXT, type TEXT DEFAULT 'info', is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
        } else if (actualTable === 'chat_rooms') {
          createSQL = `CREATE TABLE IF NOT EXISTS chat_rooms (id SERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT, created_by INTEGER, is_group BOOLEAN DEFAULT FALSE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
        }
        if (createSQL) {
          await supabase.rpc('exec_sql', { query: createSQL });
        }
      } catch (e) {
        console.log('⚠️ Failed to create table via RPC:', e.message || e);
      }
      // Return empty array to keep UI working
      return res.json([]);
    }

    const { data, error } = await supabase
      .from(actualTable)
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({ 
          error: `Item not found`,
          details: `No ${actualTable} found with id ${id}`
        });
      }
      throw error;
    }

    console.log(`✅ Successfully fetched ${actualTable} with ID: ${id}`);
<<<<<<< HEAD
    if (actualTable === 'materi' && data) {
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
      const enriched = {
        ...data,
        video_thumbnail_url: data.video_thumbnail_url || data.image_url || placeholderThumb
      };
      return res.json(enriched);
    }
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    res.json(data);
  } catch (err) {
    console.error(`Error fetching ${req.params.table} with ID ${req.params.id}:`, err);
    res.status(500).json({ 
      error: err.message,
      details: `Failed to fetch ${req.params.table}`
    });
  }
});

<<<<<<< HEAD
// Utility: backfill materi video_thumbnail_url for rows that are NULL/empty
app.post('/api/materi/backfill-thumbnails', async (req, res) => {
  try {
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
    // Fetch materi rows (limit to reasonable batch if needed)
    const { data, error } = await supabase
      .from('materi')
      .select('id, image_url, video_thumbnail_url')
      .order('id', { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return res.json({ updated: 0 });
    let updated = 0;
    for (const row of data) {
      const needs = row.video_thumbnail_url === null || String(row.video_thumbnail_url).trim() === '';
      if (!needs) continue;
      const thumb = row.image_url && String(row.image_url).trim() !== '' ? row.image_url : placeholderThumb;
      const { error: uerr } = await supabase
        .from('materi')
        .update({ video_thumbnail_url: thumb })
        .eq('id', row.id);
      if (!uerr) updated++;
    }
    res.json({ updated });
  } catch (err) {
    console.error('Backfill thumbnails error:', err);
    res.status(500).json({ error: err.message || 'Failed to backfill thumbnails' });
  }
});

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
// CREATE with field mapping fix
// ====================== AUTHENTICATION ENDPOINTS (EARLY) ======================
// Put auth routes before generic CRUD to avoid path collisions
app.post("/api/register", async (req, res) => {
  try {
    console.log('🛡️ Hit early /api/register route');
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, dan password wajib diisi" });
    }
    const { data: existingUser, error: checkError } = await supabase
      .from('admins')
      .select('id, username, email')
      .or(`username.eq.${username},email.eq.${email}`)
      .maybeSingle();
    if (checkError && checkError.code !== 'PGRST116') throw checkError;
    if (existingUser) {
      if (existingUser.username === username) return res.status(400).json({ error: "Username sudah digunakan" });
      if (existingUser.email === email) return res.status(400).json({ error: "Email sudah digunakan" });
    }
    // Hash password menggunakan bcrypt tanpa mengubah alur UI
    const hashedPassword = await bcrypt.hash(password, 10);
    // Use 'password' column to match current admins table schema
    const adminData = { username, email, full_name: username, password: hashedPassword, created_at: new Date().toISOString() };
    console.log('📝 Auth register payload:', { ...adminData, password: '******' });
    const { error: insertError } = await supabase
      .from('admins')
      .insert([adminData]);
    if (insertError) throw insertError;
    res.json({ success: true, message: "Registrasi berhasil", admin: { username, email, full_name: username } });
  } catch (err) {
    console.error('Registration error (early route):', err);
    res.status(500).json({ error: err.message || "Gagal melakukan registrasi" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username/email dan password wajib diisi" });
    }
    const { data: admin, error: findError } = await supabase.from('admins').select('*').or(`username.eq.${username},email.eq.${username}`).maybeSingle();
    if (findError && findError.code !== 'PGRST116') throw findError;
    // Verifikasi hash bcrypt
    const isValid = admin && admin.password ? await bcrypt.compare(password, admin.password) : false;
    if (!admin || !isValid) {
      return res.status(401).json({ error: "Username/email atau password salah" });
    }
    const { password: _, ...adminData } = admin;
    res.json({ success: true, message: "Login berhasil", admin: adminData });
  } catch (err) {
    console.error('Login error (early route):', err);
    res.status(500).json({ error: err.message || "Gagal melakukan login" });
  }
});

// Namespaced auth endpoints to avoid collision with generic CRUD
app.post("/api/auth/register", async (req, res) => {
  try {
    console.log('🛡️ Hit namespaced /api/auth/register route');
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, dan password wajib diisi" });
    }
    const { data: existingUser, error: checkError } = await supabase
      .from('admins')
      .select('id, username, email')
      .or(`username.eq.${username},email.eq.${email}`)
      .maybeSingle();
    if (checkError && checkError.code !== 'PGRST116') throw checkError;
    if (existingUser) {
      if (existingUser.username === username) return res.status(400).json({ error: "Username sudah digunakan" });
      if (existingUser.email === email) return res.status(400).json({ error: "Email sudah digunakan" });
    }
    // Hash password menggunakan bcrypt tanpa mengubah alur UI
    const hashedPassword = await bcrypt.hash(password, 10);
    // Use 'password' column to match current admins table schema
    const adminData = { username, email, full_name: username, password: hashedPassword, created_at: new Date().toISOString() };
    const { data: insertedAdmin, error: insertError } = await supabase
      .from('admins')
      .insert([adminData])
      .select('*')
      .maybeSingle();
    if (insertError) throw insertError;
    // Create matching profile for the new admin
    try {
      const profileBase = {
        id: randomUUID(),
        username: username,
        full_name: username,
        email: email,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      // Attempt with admin_id (explicit relation) then fallback if column missing
      const withAdminId = { ...profileBase, admin_id: insertedAdmin?.id };
      let profileErr = null;
      const first = await supabase.from('profiles').insert([withAdminId]);
      profileErr = first.error || null;
      if (profileErr) {
        console.log('⚠️ profiles.admin_id column likely missing, retrying without admin_id:', profileErr.message || profileErr);
        const { error: secondErr } = await supabase.from('profiles').insert([profileBase]);
        if (secondErr) {
          console.warn('❌ Profile creation failed (namespaced register):', secondErr);
        } else {
          console.log('✅ Profile created for admin (without admin_id):', { username });
        }
      } else {
        console.log('✅ Profile created for admin (with admin_id):', { username });
      }
    } catch (profileCatchErr) {
      console.warn('⚠️ Unexpected error creating profile:', profileCatchErr);
    }

    res.json({ success: true, message: "Registrasi berhasil", admin: { username, email, full_name: username } });
  } catch (err) {
    console.error('Registration error (namespaced):', err);
    res.status(500).json({ error: err.message || "Gagal melakukan registrasi" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    console.log('🛡️ Hit namespaced /api/auth/login route');
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username/email dan password wajib diisi" });
    }
    const { data: admin, error: findError } = await supabase
      .from('admins')
      .select('*')
      .or(`username.eq.${username},email.eq.${username}`)
      .maybeSingle();
    if (findError && findError.code !== 'PGRST116') throw findError;
    // Verifikasi hash bcrypt dengan fallback plaintext untuk kompatibilitas data lama
    let isValid = false;
    if (admin && admin.password) {
      try {
        isValid = await bcrypt.compare(password, admin.password);
      } catch (_) {
        isValid = false;
      }
      // Fallback: jika hash tidak cocok namun kolom menyimpan plaintext lama
      if (!isValid && admin.password === password) {
        isValid = true;
      }
    }
    if (!admin || !isValid) {
      return res.status(401).json({ error: "Username/email atau password salah" });
    }
    const { password: _, ...adminData } = admin;
    res.json({ success: true, message: "Login berhasil", admin: adminData });
  } catch (err) {
    console.error('Login error (namespaced):', err);
    res.status(500).json({ error: err.message || "Gagal melakukan login" });
  }
});

app.post("/api/:table", async (req, res, next) => {
  try {
    const { table } = req.params;
    
    // Skip authentication endpoints - they should be handled by dedicated routes
    if (table === 'register' || table === 'login') {
      return res.status(404).json({ error: `Cannot POST /api/${table}` });
    }
    
    // Continue with normal generic CRUD handling for non-auth tables
    
    // Continue with normal generic CRUD handling for non-auth tables
    let itemData = {};
    
    console.log(`📝 POST request to ${table}:`, req.body);
    
    // Pastikan req.body valid dan bukan string kosong
    if (req.body && typeof req.body === 'object') {
      itemData = { ...req.body };
    } else if (typeof req.body === 'string') {
      try {
        itemData = JSON.parse(req.body);
      } catch (e) {
        console.error('Failed to parse request body string:', e);
      }
    }
    
    // Jika masih kosong, coba ambil dari form data
    if (Object.keys(itemData).length === 0 && req.is('application/x-www-form-urlencoded')) {
      itemData = req.body;
    }

    console.log(`📝 Creating ${table} with data:`, JSON.stringify(itemData));
    
    // Debugging request body
    console.log(`📦 Request body type:`, typeof req.body);
    console.log(`📦 Request body keys:`, Object.keys(req.body || {}));

    // Map table names
    const tableMap = {
      'kelas': 'categories',
      'pengguna': 'profiles',
      'kuis': 'quizzes',
      'materi': 'materi',
      'rewards': 'rewards',
      'chat_rooms': 'chat_rooms',
      'notifications': 'notifications',
      'admins': 'admins',
      'products': 'products',
      'orders': 'orders',
<<<<<<< HEAD
      'expenses': 'expenses',
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      'tasks': 'tasks',
      'user_favorites': 'user_favorites',
      'questions': 'questions',
      'options': 'options',
      'quiz_attempts': 'quiz_attempts'
    };
    
    const actualTable = tableMap[table] || table;
    
    // Check if table exists and create if needed
    console.log(`🔍 Checking if table ${actualTable} exists...`);
    const tableExists = await ensureTableExists(actualTable);
    
    // Try to create table if it doesn't exist and is one of our supported tables
    if (!tableExists) {
      console.log(`⚠️ Table ${actualTable} not found, attempting to create it...`);
      
      // Create table if it doesn't exist
      const created = await createTableIfNotExists(actualTable);
      if (created) {
        console.log(`✅ Successfully created table ${actualTable}`);
      } else {
        console.log(`⚠️ Failed to create table ${actualTable} with query API, trying RPC fallback`);
        // RPC fallback
        try {
          let createSQL = '';
          if (actualTable === 'materi') {
            createSQL = `CREATE TABLE IF NOT EXISTS materi (id SERIAL PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT, summary TEXT, category_id INTEGER, image_url TEXT, video_url TEXT, audio_url TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'tasks') {
            createSQL = `CREATE TABLE IF NOT EXISTS tasks (id SERIAL PRIMARY KEY, user_id TEXT, title TEXT NOT NULL, description TEXT, status TEXT DEFAULT 'pending', due_date TIMESTAMP WITH TIME ZONE, completion_date TIMESTAMP WITH TIME ZONE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'notifications') {
            createSQL = `CREATE TABLE IF NOT EXISTS notifications (id SERIAL PRIMARY KEY, user_id TEXT, title TEXT NOT NULL, message TEXT, type TEXT DEFAULT 'info', is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'chat_rooms') {
            createSQL = `CREATE TABLE IF NOT EXISTS chat_rooms (id SERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT, created_by INTEGER, is_group BOOLEAN DEFAULT FALSE, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'categories') {
            createSQL = `CREATE TABLE IF NOT EXISTS categories (id SERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'rewards') {
            createSQL = `CREATE TABLE IF NOT EXISTS rewards (id SERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT, points INTEGER DEFAULT 0, image_url TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
          } else if (actualTable === 'products') {
<<<<<<< HEAD
            createSQL = `CREATE TABLE IF NOT EXISTS products (id SERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT, price NUMERIC(10,2) DEFAULT 0, buy_price NUMERIC(10,2) DEFAULT 0, image_url TEXT, stock INTEGER DEFAULT 0, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
=======
            createSQL = `CREATE TABLE IF NOT EXISTS products (id SERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT, price NUMERIC(10,2) DEFAULT 0, image_url TEXT, stock INTEGER DEFAULT 0, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
          }
          if (createSQL) {
            await supabase.rpc('exec_sql', { query: createSQL });
            console.log(`✅ RPC created table ${actualTable}`);
          }
        } catch (e) {
          console.log('⚠️ RPC fallback failed:', e.message || e);
        }
      }
    }
    
    // Pastikan itemData adalah objek dan tidak kosong
    if (!itemData || typeof itemData !== 'object' || Object.keys(itemData).length === 0) {
      console.log(`⚠️ Warning: Empty or invalid request body for ${actualTable}`);
      itemData = { 
        title: `New ${actualTable} item`,
        created_at: new Date().toISOString()
      };
    }
    
    // Validasi data berdasarkan tabel
    if (actualTable === 'rewards') {
      if (!itemData.title && !itemData.name) {
        return res.status(400).json({ error: "Title or name is required for rewards" });
      }
      // Map title/name
      if (!itemData.title && itemData.name) itemData.title = itemData.name;
      // Map points_cost -> points
      if (itemData.points_cost && !itemData.points) itemData.points = parseInt(itemData.points_cost) || 0;
      // Map logo_url -> image_url
      if (itemData.logo_url && !itemData.image_url) itemData.image_url = itemData.logo_url;
      // Remove unsupported fields for rewards
      delete itemData.points_cost;
      delete itemData.logo_url;
      delete itemData.stock;
      delete itemData.subtitle;
      // Tambahkan timestamp created_at saja
      itemData.created_at = new Date().toISOString();
    }
    
    if (actualTable === 'notifications') {
      if (!itemData.message && !itemData.title) {
        return res.status(400).json({ error: "Message or title is required for notifications" });
      }
      // If message is missing but title exists, use title as message
      if (!itemData.message && itemData.title) {
        itemData.message = itemData.title;
      }
      // Set default is_read value
      itemData.is_read = itemData.is_read || false;
      // Tambahkan timestamp
      itemData.created_at = new Date().toISOString();
    }
    
    // Validasi data berdasarkan tabel
    if (actualTable === 'tasks') {
      // Jangan memaksa konversi deadline<->due_date; akan ditangani oleh retry saat insert
      if (!itemData.title) {
        return res.status(400).json({ error: "Title is required for tasks" });
      }
      // Tambahkan timestamp created_at saja
      itemData.created_at = new Date().toISOString();
      // Beberapa skema lama memiliki kolom NOT NULL 'type'; set default jika tidak ada
      if (!itemData.type) {
        itemData.type = 'general';
      }
      // Normalisasi status jika diberikan
      if (itemData.status && !['pending','in_progress','completed'].includes(itemData.status)) {
        itemData.status = 'pending';
      }
    }
    
<<<<<<< HEAD
    if (actualTable === 'expenses') {
      if (!itemData.title) {
        return res.status(400).json({ error: "Title is required for expenses" });
      }
      const amt = Number(itemData.amount || 0);
      itemData.amount = isNaN(amt) ? 0 : amt;
      if (!itemData.occurred_at) itemData.occurred_at = new Date().toISOString();
      itemData.created_at = itemData.created_at || new Date().toISOString();
    }

    if (actualTable === 'products') {
      if (!itemData.name || String(itemData.name).trim() === '') {
        return res.status(400).json({ error: 'Name is required for products' });
      }
      if (typeof itemData.price !== 'undefined') itemData.price = Number(itemData.price || 0);
      if (typeof itemData.buy_price !== 'undefined') itemData.buy_price = Number(itemData.buy_price || 0);
      if (typeof itemData.stock !== 'undefined') itemData.stock = parseInt(itemData.stock) || 0;
      if (!itemData.image_url) itemData.image_url = placeholderThumb;
    }

    if (actualTable === 'orders') {
      const allowed = ['id','status','payment_method_name','payment_account_info','tracking_number','user_message','created_at','updated_at'];
      Object.keys(itemData).forEach(k => { if (!allowed.includes(k)) delete itemData[k]; });
    }
    
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    if (actualTable === 'materi') {
      // Normalisasi field legacy -> schema
      if (!itemData.title && itemData.judul) itemData.title = itemData.judul;
      if (!itemData.subtitle && itemData.deskripsi) itemData.subtitle = itemData.deskripsi;
      if (!itemData.category_id && itemData.id_kelas) itemData.category_id = itemData.id_kelas;
      if (!itemData.category_id && itemData.id_category) itemData.category_id = itemData.id_category;
      if (!itemData.category_id && itemData.kategori_id) itemData.category_id = itemData.kategori_id;
      if (!itemData.image_url && itemData.gambar_url) itemData.image_url = itemData.gambar_url;
<<<<<<< HEAD
      // Pastikan URL media Supabase konsisten: gunakan object/public dan bucket 'cms' untuk video/audio
      function normalizeSupabaseMediaUrl(url) {
        if (!url || typeof url !== 'string') return url;
        try {
          const u = new URL(url, process.env.SUPABASE_URL || 'http://localhost');
          if (/\.supabase\.co$/i.test(u.hostname) && /\/storage\/v1\//.test(u.pathname)) {
            const m = u.pathname.match(/\/storage\/v1\/(?:render\/image|object)\/public\/([^/]+)\/(.*)$/);
            if (m && m[2]) {
              const envBucket = process.env.SUPABASE_BUCKET || 'cms';
              const objectPath = m[2];
              const origin = `${u.protocol}//${u.host}`;
              return `${origin}/storage/v1/object/public/${envBucket}/${objectPath}`;
            }
          }
        } catch {}
        return url;
      }
      if (itemData.video_url) itemData.video_url = normalizeSupabaseMediaUrl(itemData.video_url);
      if (itemData.audio_url) itemData.audio_url = normalizeSupabaseMediaUrl(itemData.audio_url);
      // Jangan tulis video_thumbnail_url ke DB bila kolom tidak ada; akan ditambahkan di respons
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      // Pastikan title terisi
      if (!itemData.title) {
        return res.status(400).json({ error: "Title is required for materi" });
      }
      // Konversi category_id ke integer jika perlu
      if (itemData.category_id && !isNaN(parseInt(itemData.category_id))) {
        itemData.category_id = parseInt(itemData.category_id);
      }
      // Tambahkan timestamp (materi hanya memiliki created_at)
      itemData.created_at = new Date().toISOString();
      // Bersihkan key yang tidak dikenal
      delete itemData.judul;
      delete itemData.deskripsi;
      delete itemData.id_kelas;
      delete itemData.id_category;
      delete itemData.kategori_id;
      delete itemData.gambar_url;
    }
    
    if (actualTable === 'rewards') {
      if (!itemData.title && itemData.name) itemData.title = itemData.name;
      if (!itemData.title) {
        return res.status(400).json({ error: "Title is required for rewards" });
      }
      // Normalisasi field
      if (itemData.points_cost && !itemData.points) itemData.points = parseInt(itemData.points_cost) || 0;
      if (itemData.logo_url && !itemData.image_url) itemData.image_url = itemData.logo_url;
      delete itemData.points_cost;
      delete itemData.logo_url;
      delete itemData.stock;
      delete itemData.subtitle;
      // Timestamp created_at
      itemData.created_at = new Date().toISOString();
    }
    
    if (actualTable === 'products') {
      if (!itemData.name) {
        return res.status(400).json({ error: "Name is required for products" });
      }
      // Tambahkan timestamp created_at saja
      itemData.created_at = new Date().toISOString();
    }
    
    if (actualTable === 'chat_rooms') {
      // Schema uses 'title'; map and validate accordingly
      if (!itemData.title && itemData.name) itemData.title = itemData.name;
      if (!itemData.title) {
        return res.status(400).json({ error: "Title is required for chat rooms" });
      }
      // Tambahkan timestamp created_at saja
      itemData.created_at = new Date().toISOString();
      // Remove unsupported key 'name' to avoid column errors
      delete itemData.name;
    }
    
    if (actualTable === 'notifications') {
      if (!itemData.message) {
        return res.status(400).json({ error: "Message is required for notifications" });
      }
      // Tambahkan timestamp
      itemData.created_at = new Date().toISOString();
      itemData.is_read = false;
    }
    
    if (actualTable === 'categories') {
      // Normalisasi field agar kompatibel dengan berbagai form
      if (!itemData.name && itemData.title) itemData.name = itemData.title;
      if (!itemData.name && itemData.nama) itemData.name = itemData.nama;
      if (!itemData.name && itemData.kelas) itemData.name = itemData.kelas;

      if (!itemData.name) {
        return res.status(400).json({ error: "Name is required for categories" });
      }
      // Categories table doesn't have created_at or updated_at columns in schema
    }
    
    if (actualTable === 'admins') {
      // Hanya validasi username, password tidak wajib untuk update
      if (!itemData.username) {
        return res.status(400).json({ error: "Username is required for admins" });
      }
      // Set default password jika tidak diisi
      if (!itemData.password) {
        itemData.password = "default123";
      }
      
      // Jika password kosong dan ini adalah update, hapus field password
      if (itemData.password === '') {
        delete itemData.password;
      }
      
      // Tambahkan timestamp created_at saja
      itemData.created_at = new Date().toISOString();
      // Set default role jika tidak ada
      itemData.role = itemData.role || 'admin';
      
      console.log('📝 Admin data yang akan disimpan:', {...itemData, password: itemData.password ? '******' : undefined});
    }
    
    // Fungsi untuk membuat tabel jika tidak ada
    const createTableIfNotExists = async (tableName) => {
      try {
        // Cek apakah tabel sudah ada
        const exists = await ensureTableExists(tableName);
        if (exists) return true;
        
        // Jika tabel tidak ada, buat tabel baru dengan struktur dasar
        console.log(`Creating table ${tableName}...`);
        
        // Buat tabel secara manual karena RPC mungkin tidak tersedia
        if (tableName === 'categories') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS categories (
              id SERIAL PRIMARY KEY,
              name TEXT NOT NULL,
              description TEXT,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        if (tableName === 'rewards') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS rewards (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              points INTEGER DEFAULT 0,
              image_url TEXT,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        if (tableName === 'products') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS products (
              id SERIAL PRIMARY KEY,
              name TEXT NOT NULL,
              description TEXT,
              price NUMERIC(10,2) DEFAULT 0,
<<<<<<< HEAD
              buy_price NUMERIC(10,2) DEFAULT 0,
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
              image_url TEXT,
              stock INTEGER DEFAULT 0,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        if (tableName === 'chat_rooms') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS chat_rooms (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              created_by INTEGER,
              is_group BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        if (tableName === 'notifications') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS notifications (
              id SERIAL PRIMARY KEY,
              user_id INTEGER,
              title TEXT NOT NULL,
              message TEXT,
              is_read BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        if (tableName === 'tasks') {
          const { error } = await supabase.query(`
            CREATE TABLE IF NOT EXISTS tasks (
              id SERIAL PRIMARY KEY,
              user_id TEXT,
              title TEXT NOT NULL,
              description TEXT,
              status TEXT DEFAULT 'pending',
              due_date TIMESTAMP WITH TIME ZONE,
              completion_date TIMESTAMP WITH TIME ZONE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `);
          if (error) throw error;
          return true;
        }
        
        // Jika tabel tidak dikenali, kembalikan false
        return false;
      } catch (err) {
        console.error(`Error creating table ${tableName}:`, err);
        // Jika error karena RPC tidak tersedia, coba cara alternatif
        if (err.message && err.message.includes('function') && err.message.includes('does not exist')) {
          console.log(`RPC function not available, using direct SQL instead`);
          return await createTableWithSQL(tableName);
        }
        return false;
      }
    };
    
    // Fungsi alternatif untuk membuat tabel dengan SQL langsung
    const createTableWithSQL = async (tableName) => {
      try {
        // Buat tabel dengan SQL langsung
        let query = '';
        
        if (tableName === 'rewards') {
          query = `
            CREATE TABLE IF NOT EXISTS rewards (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              points INTEGER DEFAULT 0,
              image_url TEXT,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'products') {
          query = `
            CREATE TABLE IF NOT EXISTS products (
              id SERIAL PRIMARY KEY,
              name TEXT NOT NULL,
              description TEXT,
              price NUMERIC(10,2) DEFAULT 0,
              image_url TEXT,
              stock INTEGER DEFAULT 0,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'chat_rooms') {
          query = `
            CREATE TABLE IF NOT EXISTS chat_rooms (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              created_by INTEGER,
              is_group BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'notifications') {
          query = `
            CREATE TABLE IF NOT EXISTS notifications (
              id SERIAL PRIMARY KEY,
              user_id TEXT,
              title TEXT NOT NULL,
              message TEXT,
              type TEXT DEFAULT 'info',
              is_read BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'tasks') {
          query = `
            CREATE TABLE IF NOT EXISTS tasks (
              id SERIAL PRIMARY KEY,
              user_id TEXT,
              title TEXT NOT NULL,
              description TEXT,
              status TEXT DEFAULT 'pending',
              due_date TIMESTAMP WITH TIME ZONE,
              completion_date TIMESTAMP WITH TIME ZONE,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'materi') {
          query = `
            CREATE TABLE IF NOT EXISTS materi (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              subtitle TEXT,
              summary TEXT,
              category_id INTEGER,
              image_url TEXT,
              video_url TEXT,
              audio_url TEXT,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'user_favorites') {
          query = `
            CREATE TABLE IF NOT EXISTS user_favorites (
              id SERIAL PRIMARY KEY,
              user_id TEXT,
              materi_id INTEGER,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'quizzes') {
          query = `
            CREATE TABLE IF NOT EXISTS quizzes (
              id SERIAL PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              category_id INTEGER,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'questions') {
          query = `
            CREATE TABLE IF NOT EXISTS questions (
              id SERIAL PRIMARY KEY,
              quiz_id INTEGER,
              question_text TEXT NOT NULL,
              order_index INTEGER DEFAULT 0,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'options') {
          query = `
            CREATE TABLE IF NOT EXISTS options (
              id SERIAL PRIMARY KEY,
              question_id INTEGER,
              option_text TEXT NOT NULL,
              is_correct BOOLEAN DEFAULT false,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else if (tableName === 'quiz_attempts') {
          query = `
            CREATE TABLE IF NOT EXISTS quiz_attempts (
              id SERIAL PRIMARY KEY,
              user_id TEXT,
              quiz_id INTEGER,
              score INTEGER,
              completed BOOLEAN DEFAULT false,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `;
        } else {
          return false;
        }
        
        // Eksekusi query menggunakan RPC exec_sql
        const { error } = await supabase.rpc('exec_sql', { query });
        if (error) throw error;
        
        return true;
      } catch (err) {
        console.error(`Error creating table with SQL for ${tableName}:`, err);
        return false;
      }
    };
    
    // Remove the duplicate declaration of actualTable

    // FIX: Remove problematic fields
    if (actualTable === 'admins') {
      delete itemData.password_hash;
      delete itemData.created_at;
    }

<<<<<<< HEAD
    // Normalize profiles payload: map email->username and drop unsupported fields
    if (actualTable === 'profiles') {
      if (itemData.email && !itemData.username) {
        itemData.username = itemData.email;
      }
      delete itemData.email; // Column 'email' tidak ada di skema Supabase saat ini
      // Pastikan tipe points numerik
      if (itemData.points !== undefined) {
        const p = parseInt(itemData.points, 10);
        if (!Number.isNaN(p)) itemData.points = p;
      }
    }

=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    if (actualTable === 'rewards') {
      delete itemData.created_at;
    }

    // Add created_at for tables that need it (exclude categories as it doesn't have created_at column)
    const tablesWithCreatedAt = ['profiles', 'materi', 'quizzes', 'chat_rooms', 'notifications', 'admins', 'products', 'orders', 'tasks', 'user_favorites', 'questions', 'options', 'quiz_attempts'];
    if (tablesWithCreatedAt.includes(actualTable) && !itemData.created_at) {
      itemData.created_at = new Date().toISOString();
    }

    // Remove any undefined values
    Object.keys(itemData).forEach(key => {
      if (itemData[key] === undefined) {
        delete itemData[key];
      }
    });

    // Hindari duplicate key di insert untuk tabel dengan identity
    if (['questions', 'options'].includes(actualTable)) {
      delete itemData.id;
    }

    let insertResult;
    let insertError;
    // Debug: log incoming payload specifically for tasks
    if (actualTable === 'tasks') {
      console.log('📝 Tasks payload before insert:', { original: req.body, itemData });
    }
    try {
      insertResult = await supabase.from(actualTable).insert([itemData]).select();
    } catch (e) {
      insertError = e;
    }

    const data = insertResult?.data;
    const error = insertResult?.error || insertError;

    if (error) {
      console.error(`Database error creating ${actualTable}:`, error);
      // Special retry handling for tasks schema variations (due_date vs deadline)
      if (actualTable === 'tasks') {
        const msg = (error.message || '').toLowerCase();
        console.log('🔎 Tasks insert error message:', msg);
        // Attempt both fallbacks to maximize compatibility
        // Fallback A: prefer legacy 'deadline'
        try {
          const retryA = { ...itemData };
          if (retryA.due_date && !retryA.deadline) retryA.deadline = retryA.due_date;
          delete retryA.due_date;
          console.log('🔧 Retry A (use deadline, remove due_date):', retryA);
          const { data: okA, error: errA } = await supabase.from(actualTable).insert([retryA]).select();
          if (!errA) {
            console.log('✅ Insert tasks succeeded with Retry A');
            return res.json(okA || [retryA]);
          } else {
            console.log('⚠️ Retry A failed:', errA?.message || String(errA));
          }
        } catch (eA) {
          console.log('⚠️ Retry A exception:', eA?.message || String(eA));
        }
        // Fallback B: prefer new 'due_date'
        try {
          const retryB = { ...itemData };
          if (retryB.deadline && !retryB.due_date) retryB.due_date = retryB.deadline;
          delete retryB.deadline;
          console.log('🔧 Retry B (use due_date, remove deadline):', retryB);
          const { data: okB, error: errB } = await supabase.from(actualTable).insert([retryB]).select();
          if (!errB) {
            console.log('✅ Insert tasks succeeded with Retry B');
            return res.json(okB || [retryB]);
          } else {
            console.log('⚠️ Retry B failed:', errB?.message || String(errB));
          }
        } catch (eB) {
          console.log('⚠️ Retry B exception:', eB?.message || String(eB));
        }
        // Fallback C: remove both due_date and deadline fields entirely
        try {
          const retryC = { ...itemData };
          delete retryC.deadline;
          delete retryC.due_date;
          console.log('🔧 Retry C (remove due_date and deadline):', retryC);
          const { data: okC, error: errC } = await supabase.from(actualTable).insert([retryC]).select();
          if (!errC) {
            console.log('✅ Insert tasks succeeded with Retry C');
            return res.json(okC || [retryC]);
          } else {
            console.log('⚠️ Retry C failed:', errC?.message || String(errC));
          }
        } catch (eC) {
          console.log('⚠️ Retry C exception:', eC?.message || String(eC));
        }

        // Fallback D: iteratively remove unknown columns from payload based on error message
        try {
          let retryD = { ...itemData };
          const maxAttempts = 5;
          for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const { data: okD, error: errD } = await supabase.from(actualTable).insert([retryD]).select();
            if (!errD) {
              console.log(`✅ Insert tasks succeeded with Retry D on attempt ${attempt}`);
              return res.json(okD || [retryD]);
            }
            const msgD = (errD.message || String(errD)).toLowerCase();
            // Extract the unknown column name from the message: "Could not find the 'column' column"
            const match = msgD.match(/could not find the '\s*([^']+)\s*' column/);
            if (match && match[1]) {
              const col = match[1];
              console.log(`🔧 Retry D removing unknown column '${col}' and trying again`);
              delete retryD[col];
              continue;
            }
            // If not an unknown column error, break the loop
            console.log('⚠️ Retry D stopped due to non-column error:', errD.message || String(errD));
            break;
          }
        } catch (eD) {
          console.log('⚠️ Retry D exception:', eD?.message || String(eD));
        }
      }
      
      if (error.code === '42P01') {
        // Retry: create table then re-insert once
        const created = await createTableIfNotExists(actualTable);
        if (created) {
          const { data: retryData, error: retryError } = await supabase.from(actualTable).insert([itemData]).select();
          if (!retryError) {
            console.log(`✅ Successfully created and inserted into ${actualTable} on retry`);
            return res.json(retryData || [itemData]);
          }
        }
        return res.status(404).json({ error: `Table ${actualTable} not found` });
      }
      
      if (error.code === '23505') {
        return res.status(400).json({ error: "Data already exists" });
      }
      
      throw error;
    }

    console.log(`✅ Successfully created ${actualTable}`);
<<<<<<< HEAD
    if (actualTable === 'materi') {
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
      const out = Array.isArray(data) ? data : [itemData];
      const normalizedOut = out.map(it => ({
        ...it,
        video_thumbnail_url: it?.video_thumbnail_url || it?.image_url || placeholderThumb
      }));
      return res.json(normalizedOut);
    }
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    res.json(data || [itemData]);
  } catch (err) {
    console.error(`Error creating ${req.params.table}:`, err);
    res.status(500).json({ 
      error: err.message,
      details: `Failed to create ${req.params.table}`
    });
  }
});

// Temporary debugging endpoint to inspect materi URLs (placed before generic route)
app.get("/api/test-materi", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('materi')
      .select('id, image_url, video_url, audio_url')
      .limit(10);
    if (error) {
      throw error;
    }
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message, details: "Failed to fetch materi preview" });
  }
});

// READ with table mapping
app.get("/api/:table", async (req, res, next) => {
  try {
    const { table } = req.params;
    // Hindari salah rute ke tabel non-data
    if (table === 'register' || table === 'login') {
      return res.status(405).json({ error: 'Method not allowed for auth endpoint' });
    }
    
    console.log(`📖 Fetching ${table}`);
    
    // Map table names
    const tableMap = {
      'kelas': 'categories',
      'pengguna': 'profiles',
      'kuis': 'quizzes',
      'materi': 'materi',
      'rewards': 'rewards',
      'chat_rooms': 'chat_rooms',
      'notifications': 'notifications',
      'quiz_attempts': 'quiz_attempts',
      'questions': 'questions',
      'options': 'options',
      'admins': 'admins',
      'products': 'products',
      'orders': 'orders',
<<<<<<< HEAD
      'expenses': 'expenses',
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      'tasks': 'tasks',
      'user_favorites': 'user_favorites',
      'quiz_leaderboard': 'quiz_attempts'
    };
    
    const actualTable = tableMap[table] || table;
    
    console.log(`🔍 Checking if table ${actualTable} exists...`);
    // Check if table exists and create if needed
    const tableExists = await ensureTableExists(actualTable);
    
    // Try to create table if it doesn't exist and is one of our supported tables
<<<<<<< HEAD
    if (!tableExists && ['rewards', 'products', 'chat_rooms', 'notifications', 'tasks', 'expenses'].includes(actualTable)) {
=======
    if (!tableExists && ['rewards', 'products', 'chat_rooms', 'notifications', 'tasks'].includes(actualTable)) {
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      console.log(`⚠️ Table ${actualTable} not found, attempting to create it...`);
      
      // Create table if it doesn't exist
      const created = await createTableIfNotExists(actualTable);
      if (created) {
        console.log(`✅ Successfully created table ${actualTable}`);
      } else {
        console.log(`❌ Failed to create table ${actualTable}`);
      }
    }
    
    const sort = getDefaultSort(actualTable);

    console.log(`🔍 Building query for ${actualTable} with sorting by ${sort.field}...`);
    let query = supabase.from(actualTable).select("*");

    // Handle joins for specific tables
    if (actualTable === 'materi') {
      console.log(`🔄 Adding join with categories for materi table`);
      query = supabase.from(actualTable).select(`
        *,
        categories (name)
      `);
    }

    if (actualTable === 'quiz_attempts') {
      console.log(`🔄 Adding joins with profiles and quizzes for quiz_attempts table`);
      query = supabase.from(actualTable).select(`
        *,
        profiles (username, full_name),
        quizzes (title)
      `);
    }

    if (actualTable === 'orders') {
      console.log(`🔄 Adding join with profiles for orders table`);
      query = supabase.from(actualTable).select(`
        *,
        profiles (username, full_name)
      `);
    }

    if (actualTable === 'user_favorites') {
      console.log(`🔄 Adding joins with profiles and materi for user_favorites table`);
      query = supabase.from(actualTable).select(`
        *,
        profiles (username, full_name),
        materi (title)
      `);
    }

    if (actualTable === 'questions') {
      console.log(`🔄 Adding join with quizzes for questions table`);
      query = supabase.from(actualTable).select(`
        *,
        quizzes (title)
      `);
    }

    console.log(`🔍 Executing query for ${actualTable}...`);
    const { data, error } = await query.order(sort.field, { ascending: sort.ascending });

    if (error) {
      console.error(`❌ Error fetching data from ${actualTable}:`, error);
      if (error.code === '42P01') {
        console.log(`⚠️ Table ${actualTable} doesn't exist, returning empty array`);
        return res.json([]);
      }
      throw error;
    }

    console.log(`✅ Successfully fetched ${actualTable}, count: ${data?.length || 0}`);
    res.json(data || []);
  } catch (err) {
    console.error(`❌ Error in GET /api/${req.params.table}:`, err);
    res.status(500).json({ 
      error: err.message,
      details: `Failed to fetch ${req.params.table}`
    });
  }
});

app.get("/api/test-materi", async (req, res) => {
  try {
    const { data, error } = await supabase.from('materi').select('id, image_url, video_url, audio_url').limit(10);
    if (error) {
      throw error;
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// UPDATE with field mapping fix and table existence check
app.put("/api/:table/:id", async (req, res) => {
  try {
    const { table, id } = req.params;
    
    console.log(`✏️ Updating ${table} with ID: ${id}`, req.body);
    
    // Map table names
    const tableMap = {
      'kelas': 'categories',
      'pengguna': 'profiles',
      'kuis': 'quizzes',
      'materi': 'materi',
      'rewards': 'rewards',
      'chat_rooms': 'chat_rooms',
      'notifications': 'notifications',
      'admins': 'admins',
      'products': 'products',
      'orders': 'orders',
<<<<<<< HEAD
      'expenses': 'expenses',
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      'tasks': 'tasks',
      'user_favorites': 'user_favorites',
      'questions': 'questions',
      'options': 'options',
      'quiz_attempts': 'quiz_attempts'
    };
    
    // Jika ID tidak valid, kembalikan error - support UUID dan numeric IDs
    if (!id || id === "undefined") {
      return res.status(400).json({ 
        error: "Missing ID",
        details: "The ID parameter is required"
      });
    }
    
    const actualTable = tableMap[table] || table;
    // Normalize ID type (numeric vs UUID)
    let idToUse = id;
    if (!isNaN(id)) {
      idToUse = Number(id);
    }
    
    // Check if table exists and create if needed
    let tableExists = await ensureTableExists(actualTable);
    
    // Jika tabel tidak ada, coba buat tabel baru
<<<<<<< HEAD
    if (!tableExists && ['rewards', 'products', 'chat_rooms', 'notifications', 'tasks', 'expenses'].includes(actualTable)) {
=======
    if (!tableExists && ['rewards', 'products', 'chat_rooms', 'notifications', 'tasks'].includes(actualTable)) {
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      console.log(`Table ${actualTable} not found, attempting to create it...`);
      
      // Buat tabel jika tidak ada
      const created = await createTableIfNotExists(actualTable);
      if (created) {
        tableExists = true;
        console.log(`Table ${actualTable} created successfully`);
      }
    }
    
    if (!tableExists) {
      return res.status(404).json({ 
        error: `Table ${actualTable} not found`,
        details: `The requested resource '${table}' could not be found in the database`
      });
    }
    
    const body = { ...req.body };

    // FIX: Remove problematic fields
    if (actualTable === "admins") {
      delete body.password_hash;
      delete body.created_at;
      // Do not set updated_at unless the column exists
    }
    
    if (actualTable === "profiles") {
<<<<<<< HEAD
      // Map 'email' ke 'username' bila perlu, lalu hapus 'email' agar tidak error
      if (body.email && !body.username) {
        body.username = body.email;
      }
      delete body.email; // Kolom 'email' tidak ada di tabel profiles saat ini
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      body.updated_at = new Date().toISOString();
    }

  if (actualTable === "rewards") {
    // Normalize fields for rewards during update
    if (body.points_cost && !body.points) body.points = parseInt(body.points_cost) || 0;
    if (body.logo_url && !body.image_url) body.image_url = body.logo_url;
    if (!body.title && body.name) body.title = body.name;
    delete body.points_cost;
    delete body.logo_url;
    delete body.created_at;
    delete body.stock;
    delete body.subtitle;
    delete body.name;
  }

    if (actualTable === "orders") {
      body.updated_at = new Date().toISOString();
<<<<<<< HEAD
      const allowed = ['status','payment_method_name','payment_account_info','tracking_number','user_message','updated_at'];
      Object.keys(body).forEach(k => { if (!allowed.includes(k)) delete body[k]; });
    }

    if (actualTable === "products") {
      if (typeof body.price !== 'undefined') body.price = Number(body.price || 0);
      if (typeof body.buy_price !== 'undefined') body.buy_price = Number(body.buy_price || 0);
      if (typeof body.stock !== 'undefined') body.stock = parseInt(body.stock) || 0;
      delete body.created_at;
    }
    
    if (actualTable === "tasks") {
      // Only allow safe fields that commonly exist; strip unsupported ones
      const safe = {};
      if (typeof body.title === 'string' && body.title.trim() !== '') safe.title = body.title;
      if (typeof body.description === 'string') safe.description = body.description;
      
      // Remove unsupported/unknown columns that caused errors in logs
      delete body.deadline;
      delete body.due_date;
      delete body.status;
      delete body.completion_date;
      delete body.created_at;
      
      // Replace body with sanitized payload
      Object.keys(body).forEach(k => { delete body[k]; });
      Object.assign(body, safe);
      
=======
    }
    
    if (actualTable === "tasks") {
      // Ensure required fields are present for tasks
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      if (!body.title) {
        return res.status(400).json({ 
          error: "Missing required fields",
          details: "Tasks require at least a title field"
        });
      }
<<<<<<< HEAD
=======
      
      // Handle special fields for tasks
      if (body.status && !['pending', 'in_progress', 'completed'].includes(body.status)) {
        body.status = 'pending'; // Default to pending if invalid status
      }
      
      // Ensure completion_date is valid
      if (body.completion_date && isNaN(new Date(body.completion_date).getTime())) {
        delete body.completion_date;
      }
      
      // Do not set updated_at unless the column exists
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    }
    
  if (actualTable === "materi") {
    // Normalize legacy fields to schema
    if (!body.title && body.judul) body.title = body.judul;
    if (!body.subtitle && body.deskripsi) body.subtitle = body.deskripsi;
    if (!body.category_id && body.id_kelas) body.category_id = body.id_kelas;
    if (!body.category_id && body.id_category) body.category_id = body.id_category;
    if (!body.category_id && body.kategori_id) body.category_id = body.kategori_id;
    if (!body.image_url && body.gambar_url) body.image_url = body.gambar_url;
<<<<<<< HEAD
    // Ensure Supabase media URLs use object/public and bucket 'cms' for videos/audios
    function normalizeSupabaseMediaUrl(url) {
      if (!url || typeof url !== 'string') return url;
      try {
        const u = new URL(url, process.env.SUPABASE_URL || 'http://localhost');
        if (/\.supabase\.co$/i.test(u.hostname) && /\/storage\/v1\//.test(u.pathname)) {
          const m = u.pathname.match(/\/storage\/v1\/(?:render\/image|object)\/public\/([^/]+)\/(.*)$/);
          if (m && m[2]) {
            const envBucket = process.env.SUPABASE_BUCKET || 'cms';
            const objectPath = m[2];
            const origin = `${u.protocol}//${u.host}`;
            return `${origin}/storage/v1/object/public/${envBucket}/${objectPath}`;
          }
        }
      } catch {}
      return url;
    }
    if (body.video_url) body.video_url = normalizeSupabaseMediaUrl(body.video_url);
    if (body.audio_url) body.audio_url = normalizeSupabaseMediaUrl(body.audio_url);
    // Jangan tulis video_thumbnail_url ke DB; akan ditambahkan di respons
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    // Ensure required fields are present for materi
    if (!body.title) {
      return res.status(400).json({ 
        error: "Missing required fields",
        details: "Materi requires at least a title field"
      });
    }
    // Convert category_id to integer when valid
    if (body.category_id && !isNaN(parseInt(body.category_id))) {
      body.category_id = parseInt(body.category_id);
    }
    // Cleanup legacy keys
    delete body.judul;
    delete body.deskripsi;
    delete body.id_kelas;
    delete body.id_category;
    delete body.kategori_id;
    delete body.gambar_url;
    // Do not set updated_at; materi table only has created_at
  }

    // Remove any undefined/null values
    Object.keys(body).forEach(key => {
      if (body[key] === undefined || body[key] === null) {
        delete body[key];
      }
    });

    // First check if the item exists
    const { data: existingItem, error: checkError } = await supabase
      .from(actualTable)
      .select("*")
      .eq("id", idToUse)
      .maybeSingle();
      
    if (checkError) {
      if (checkError.code === 'PGRST116') {
        return res.status(404).json({ 
          error: "Item not found",
          details: `No ${actualTable} found with id ${id}`
        });
      }
      throw checkError;
    }
    
    if (!existingItem) {
      return res.status(404).json({ 
        error: "Item not found",
        details: `No ${actualTable} found with id ${id}`
      });
    }

<<<<<<< HEAD
    // Build update payload; only materi may carry video_thumbnail_url
    let updatePayload = { ...body };
    if (actualTable === 'materi') {
      const resolvedThumb = body.video_thumbnail_url || body.image_url || placeholderThumb;
      updatePayload.video_thumbnail_url = resolvedThumb;
    }
    if (actualTable === 'expenses') {
      updatePayload = { ...body };
      if (typeof updatePayload.amount !== 'undefined') {
        updatePayload.amount = Number(updatePayload.amount || 0);
      }
      if (updatePayload.occurred_at) {
        try { updatePayload.occurred_at = new Date(updatePayload.occurred_at).toISOString(); } catch {}
      }
    }
    let { data, error } = await supabase
      .from(actualTable)
      .update(updatePayload)
      .eq("id", idToUse)
      .select();

    // If undefined column error, retry without video_thumbnail_url
    if (error && (error.code === '42703' || error.code === 'PGRST204' || /video_thumbnail_url/i.test(error.message || ''))) {
      ({ data, error } = await supabase
        .from(actualTable)
        .update(body)
        .eq("id", idToUse)
        .select());
    }

=======
    const { data, error } = await supabase
      .from(actualTable)
      .update(body)
      .eq("id", idToUse)
      .select();

>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    if (error) {
      console.error(`Database error updating ${actualTable}:`, error);
      
      if (error.code === '42P01') {
        return res.status(404).json({ error: `Table ${actualTable} not found` });
      }
      
      if (error.code === '23503') {
        return res.status(400).json({ error: "Cannot update: foreign key constraint violation" });
      }
      
      throw error;
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    console.log(`✅ Successfully updated ${actualTable}`);
<<<<<<< HEAD
    if (actualTable === 'materi') {
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
      const normalized = (Array.isArray(data) ? data : [data]).map(it => ({
        ...it,
        video_thumbnail_url: it?.video_thumbnail_url || it?.image_url || placeholderThumb
      }));
      return res.json(normalized.length === 1 ? normalized[0] : normalized);
    }
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    res.json(data);
  } catch (err) {
    console.error(`Error updating ${req.params.table}:`, err);
    res.status(500).json({ 
      error: err.message,
      details: `Failed to update ${req.params.table}`
    });
  }
});

// DELETE with foreign key handling
app.delete("/api/:table/:id", async (req, res) => {
  try {
    const { table, id } = req.params;
    
    console.log(`🗑️ Deleting ${table} with ID: ${id}`);
    
    // Map table names
    const tableMap = {
      'kelas': 'categories',
      'pengguna': 'profiles',
      'kuis': 'quizzes',
      'materi': 'materi',
      'rewards': 'rewards',
      'chat_rooms': 'chat_rooms',
      'notifications': 'notifications',
      'admins': 'admins',
      'products': 'products',
      'orders': 'orders',
<<<<<<< HEAD
      'expenses': 'expenses',
=======
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
      'tasks': 'tasks',
      'user_favorites': 'user_favorites',
      'questions': 'questions',
      'options': 'options',
      'quiz_attempts': 'quiz_attempts'
    };
    
    // Validate ID - support UUID dan numeric IDs
    if (!id || id === "undefined") {
      return res.status(400).json({ 
        error: "Missing ID",
        details: "The ID parameter is required"
      });
    }
    
    // Coba konversi ID jika diperlukan
    let idToUse = id;
    if (!isNaN(id)) {
      // Jika ID adalah angka, konversi ke number
      idToUse = Number(id);
    }
    
    const actualTable = tableMap[table] || table;
    
    // Check if table exists
    const tableExists = await ensureTableExists(actualTable);
    
    if (!tableExists) {
      return res.status(404).json({ 
        error: `Table ${actualTable} not found`,
        details: `The requested resource '${table}' could not be found in the database`
      });
    }
    
    // Check if item exists before deleting
    const { data: existingItem, error: checkError } = await supabase
      .from(actualTable)
      .select("*")
      .eq("id", idToUse)
      .maybeSingle();
      
    if (checkError) {
      if (checkError.code === 'PGRST116') {
        return res.status(404).json({ 
          error: "Item not found",
          details: `No ${actualTable} found with id ${id}`
        });
      }
      throw checkError;
    }
    
    if (!existingItem) {
      return res.status(404).json({ 
        error: "Item not found",
        details: `No ${actualTable} found with id ${id}`
      });
    }

    // Check foreign key constraints for categories
    if (actualTable === 'categories') {
      // Cek apakah ada materi yang menggunakan kategori ini
      const { data: materiUsingCategory, error: checkError } = await supabase
        .from('materi')
        .select('id')
        .eq('category_id', idToUse)
        .limit(1);
      
      if (checkError) {
        console.log('⚠️ Error saat memeriksa relasi materi:', checkError);
        // Lanjutkan penghapusan meskipun ada error saat memeriksa
      } else if (materiUsingCategory && materiUsingCategory.length > 0) {
        console.log(`⚠️ Kategori dengan ID ${id} masih digunakan oleh materi, mencoba update materi`);
        
        // Update materi yang menggunakan kategori ini ke null
        const { error: updateError } = await supabase
          .from('materi')
          .update({ category_id: null })
          .eq('category_id', idToUse);
          
        if (updateError) {
          console.log('⚠️ Error saat update materi:', updateError);
          // Lanjutkan penghapusan meskipun ada error saat update
        }
      }
    }

    // Check foreign key constraints for quizzes
    if (actualTable === 'quizzes') {
      // Bersihkan attempts yang terkait kuis ini terlebih dahulu agar tidak FK error
      try {
        const qaExists = await ensureTableExists('quiz_attempts');
        if (qaExists) {
          const { error: delAttemptsErr } = await supabase
            .from('quiz_attempts')
            .delete()
            .eq('quiz_id', idToUse);
          if (delAttemptsErr) {
            console.log('⚠️ Error saat menghapus quiz_attempts:', delAttemptsErr);
          }
        }
      } catch (qaRelErr) {
        console.log('⚠️ Error saat menangani relasi quiz_attempts untuk quizzes:', qaRelErr);
      }

      const { data: questionsUsingQuiz, error: checkError } = await supabase
        .from('questions')
        .select('id')
        .eq('quiz_id', idToUse);
      
      if (checkError) {
        console.log('⚠️ Error saat memeriksa relasi questions:', checkError);
        // Lanjutkan penghapusan meskipun ada error saat memeriksa
      } else if (questionsUsingQuiz && questionsUsingQuiz.length > 0) {
        console.log(`⚠️ Quiz dengan ID ${id} memiliki ${questionsUsingQuiz.length} questions, mencoba hapus options dan questions terkait`);
        
        const questionIds = questionsUsingQuiz.map(q => q.id);
        // Hapus options terkait terlebih dahulu untuk mencegah FK error
        try {
          const optExists = await ensureTableExists('options');
          if (optExists) {
            const { error: deleteOptionsError } = await supabase
              .from('options')
              .delete()
              .in('question_id', questionIds);
            if (deleteOptionsError) {
              console.log('⚠️ Error saat menghapus options:', deleteOptionsError);
            }
          }
        } catch (optRelErr) {
          console.log('⚠️ Error saat menangani relasi options:', optRelErr);
        }

        // Hapus questions yang terkait dengan quiz ini
        try {
          const qExists = await ensureTableExists('questions');
          if (qExists) {
            const { error: deleteQuestionsError } = await supabase
              .from('questions')
              .delete()
              .eq('quiz_id', idToUse);
            if (deleteQuestionsError) {
              console.log('⚠️ Error saat menghapus questions:', deleteQuestionsError);
            }
          }
        } catch (qRelErr) {
          console.log('⚠️ Error saat menangani relasi questions:', qRelErr);
        }
      }
    }

    // Handle FK for products -> order_items
    if (actualTable === 'products') {
      try {
        const { error: oiDeleteError } = await supabase
          .from('order_items')
          .delete()
          .eq('product_id', idToUse);
        if (oiDeleteError) {
          console.log('⚠️ Error saat menghapus order_items terkait produk:', oiDeleteError);
        }
      } catch (relErr) {
        console.log('⚠️ Error saat menangani relasi order_items:', relErr);
      }
    }

    // Handle FK for orders -> order_items
    if (actualTable === 'orders') {
      try {
        const oiExists = await ensureTableExists('order_items');
        if (oiExists) {
          const { error: oiDeleteError } = await supabase
            .from('order_items')
            .delete()
            .eq('order_id', idToUse);
          if (oiDeleteError) {
            console.log('⚠️ Error saat menghapus order_items terkait order:', oiDeleteError);
          }
        }
      } catch (orderItemsRelErr) {
        console.log('⚠️ Error saat menangani relasi order_items untuk orders:', orderItemsRelErr);
      }
    }

    // Handle FK when deleting profiles: remove related data to avoid 400
    if (actualTable === 'profiles') {
      try {
        const tablesToClean = [
          { name: 'notifications', column: 'user_id' },
          { name: 'messages', column: 'user_id' },
          { name: 'quiz_attempts', column: 'user_id' },
          { name: 'chat_room_members', column: 'user_id' },
          { name: 'orders', column: 'user_id' }
        ];

        for (const t of tablesToClean) {
          const exists = await ensureTableExists(t.name);
          if (!exists) continue;

          // For orders, delete order_items first
          if (t.name === 'orders') {
            try {
              const { data: orders, error: ordErr } = await supabase
                .from('orders')
                .select('id')
                .eq('user_id', idToUse);
              if (!ordErr && orders && orders.length > 0) {
                const orderIds = orders.map(o => o.id);
                const oiExists = await ensureTableExists('order_items');
                if (oiExists) {
                  await supabase.from('order_items').delete().in('order_id', orderIds);
                }
              }
            } catch (orderRelErr) {
              console.log('⚠️ Error saat menghapus order_items untuk orders profile:', orderRelErr);
            }
          }

          try {
            await supabase.from(t.name).delete().eq(t.column, idToUse);
          } catch (cleanErr) {
            console.log(`⚠️ Error saat membersihkan tabel ${t.name}:`, cleanErr);
          }
        }
      } catch (profileRelErr) {
        console.log('⚠️ Error saat menangani relasi profiles:', profileRelErr);
      }
    }

    // Handle relations for materi before delete (e.g., user_favorites)
    if (actualTable === 'materi') {
      try {
        const ufExists = await ensureTableExists('user_favorites');
        if (ufExists) {
          await supabase
            .from('user_favorites')
            .delete()
            .eq('materi_id', idToUse);
        }
      } catch (relErr) {
        console.log('⚠️ Error saat menghapus relasi user_favorites:', relErr);
      }
    }

    console.log(`🗑️ Menghapus data dari tabel ${actualTable} dengan ID ${id}`);
    const { error } = await supabase.from(actualTable).delete().eq("id", idToUse);

    if (error) {
      console.log(`❌ Error saat menghapus dari ${actualTable}:`, error);
      
      if (error.code === '42P01') {
        return res.status(404).json({ error: `Table ${actualTable} not found` });
      }
      
      if (error.code === '23503') {
        console.log(`⚠️ Foreign key constraint error saat menghapus ${actualTable} dengan ID ${id}`);
        return res.status(400).json({ 
          error: "Cannot delete item",
          details: "This item is being referenced by other records. Please delete the related records first."
        });
      }
      
      // Jangan kirim sukses jika gagal menghapus
      return res.status(500).json({ 
        error: "Failed to delete item",
        details: error.message
      });
    }

    console.log(`✅ Successfully deleted ${actualTable}`);
    res.json({ 
      success: true, 
      message: "Item deleted successfully",
      deletedId: id
    });
  } catch (err) {
    console.error(`Error deleting ${req.params.table}:`, err);
    res.status(500).json({ 
      error: err.message,
      details: `Failed to delete ${req.params.table}`
    });
  }
});

// ====================== DASHBOARD STATS ======================
app.get("/api/dashboard/stats", async (req, res) => {
  try {
    console.log("📊 Fetching dashboard stats");
    
    const [
      categoriesCount,
      profilesCount,
      materiCount,
      quizzesCount,
      rewardsCount,
      chatRoomsCount,
      notificationsCount,
      adminsCount,
      productsCount,
      ordersCount,
      questionsCount,
      quizAttemptsCount
    ] = await Promise.all([
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("materi").select("*", { count: "exact", head: true }),
      supabase.from("quizzes").select("*", { count: "exact", head: true }),
      supabase.from("rewards").select("*", { count: "exact", head: true }),
      supabase.from("chat_rooms").select("*", { count: "exact", head: true }),
      supabase.from("notifications").select("*", { count: "exact", head: true }),
      supabase.from("admins").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("questions").select("*", { count: "exact", head: true }),
      supabase.from("quiz_attempts").select("*", { count: "exact", head: true })
    ]);

    const stats = {
      categories: categoriesCount.count || 0,
      profiles: profilesCount.count || 0,
      materi: materiCount.count || 0,
      quizzes: quizzesCount.count || 0,
      rewards: rewardsCount.count || 0,
      chat_rooms: chatRoomsCount.count || 0,
      notifications: notificationsCount.count || 0,
      admins: adminsCount.count || 0,
      products: productsCount.count || 0,
      orders: ordersCount.count || 0,
      questions: questionsCount.count || 0,
      quiz_attempts: quizAttemptsCount.count || 0
    };

    console.log("✅ Dashboard stats:", stats);
    res.json(stats);
  } catch (err) {
    console.error("Error fetching dashboard stats:", err);
    
    // Return default stats if error
    const defaultStats = {
      categories: 0,
      profiles: 0,
      materi: 0,
      quizzes: 0,
      rewards: 0,
      chat_rooms: 0,
      notifications: 0,
      admins: 0,
      products: 0,
      orders: 0,
      questions: 0,
      quiz_attempts: 0
    };
    
    res.json(defaultStats);
  }
});

// ====================== CUSTOM ENDPOINTS ======================

// Get categories with proper field mapping
app.get("/api/kelas", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;
    
    // Map fields to match frontend expectations
    const mappedData = data.map(item => ({
      id: item.id,
      nama_kelas: item.name, // Map 'name' to 'nama_kelas'
      name: item.name,
      created_at: item.created_at
    }));
    
    res.json(mappedData);
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.json([]);
  }
});

// Get profiles with proper field mapping
app.get("/api/pengguna", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    
    // Map fields to match frontend expectations
    const mappedData = data.map(item => ({
      id: item.id,
      username: item.username,
      nama_lengkap: item.full_name, // Map 'full_name' to 'nama_lengkap'
      full_name: item.full_name,
      avatar_url: item.avatar_url,
      points: item.points,
      level: item.level,
      mobile_no: item.mobile_no,
      created_at: item.created_at,
      updated_at: item.updated_at
    }));
    
    res.json(mappedData);
  } catch (err) {
    console.error("Error fetching profiles:", err);
    res.json([]);
  }
});

// Get quizzes with proper field mapping
app.get("/api/kuis", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("quizzes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    
    // Map fields to match frontend expectations
    const mappedData = data.map(item => ({
      id: item.id,
      judul: item.title, // Map 'title' to 'judul'
      title: item.title,
      gambar_url: item.image_url, // Map 'image_url' to 'gambar_url'
      image_url: item.image_url,
      jumlah_soal: item.question_count, // Map 'question_count' to 'jumlah_soal'
      question_count: item.question_count,
      durasi: item.duration, // Map 'duration' to 'durasi'
      duration: item.duration,
      rating: item.rating,
      created_at: item.created_at
    }));
    
    res.json(mappedData);
  } catch (err) {
    console.error("Error fetching quizzes:", err);
    res.json([]);
  }
});

// Get materi with proper field mapping
app.get("/api/materi", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("materi")
      .select(`
        *,
        categories (name)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;
<<<<<<< HEAD
const placeholderThumb = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIj48cmVjdCBmaWxsPSIjN0Q1QTVBIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjRkZGRkZGIiBmb250LXNpemU9IjQ4IiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZpZGVvPC90ZXh0Pjwvc3ZnPg=='
    
    // Map fields to match frontend expectations
    const mappedData = data.map(item => {
      const resolvedThumb = [item.video_thumbnail_url, item.image_url, placeholderThumb]
        .find(v => v !== undefined && v !== null && String(v).trim() !== '') || placeholderThumb;
      return {
        id: item.id,
        judul: item.title,
        title: item.title,
        deskripsi: item.subtitle,
        subtitle: item.subtitle,
        id_kelas: item.category_id,
        category_id: item.category_id,
        kategori: item.categories?.name,
        gambar_url: item.image_url,
        image_url: item.image_url,
        video_url: item.video_url,
        video_thumbnail_url: resolvedThumb,
        audio_url: item.audio_url,
        summary: item.summary,
        likes: item.likes,
        created_at: item.created_at
      };
    });
=======
    
    // Map fields to match frontend expectations
    const mappedData = data.map(item => ({
      id: item.id,
      judul: item.title, // Map 'title' to 'judul'
      title: item.title,
      deskripsi: item.subtitle, // Map 'subtitle' to 'deskripsi'
      subtitle: item.subtitle,
      id_kelas: item.category_id, // Map 'category_id' to 'id_kelas'
      category_id: item.category_id,
      kategori: item.categories?.name, // Include category name
      gambar_url: item.image_url, // Map 'image_url' to 'gambar_url'
      image_url: item.image_url,
      video_url: item.video_url,
      audio_url: item.audio_url,
      summary: item.summary,
      likes: item.likes,
      created_at: item.created_at
    }));
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
    
    res.json(mappedData);
  } catch (err) {
    console.error("Error fetching materi:", err);
    res.json([]);
  }
});

// Get quiz attempts
app.get("/api/quiz_attempts", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select(`
        *,
        profiles (username, full_name),
        quizzes (title)
      `)
      .order("completed_at", { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error("Error fetching quiz attempts:", err);
    res.json([]);
  }
});

// Get questions with quiz info
app.get("/api/questions", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("questions")
      .select(`
        *,
        quizzes (title)
      `)
      .order("order_index", { ascending: true });

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error("Error fetching questions:", err);
    res.json([]);
  }
});


// ====================== HELPERS ======================
function getDefaultSort(table) {
  const sorts = {
    admins: { field: "created_at", ascending: false },
    categories: { field: "id", ascending: true },
    profiles: { field: "created_at", ascending: false },
    materi: { field: "created_at", ascending: false },
    quizzes: { field: "created_at", ascending: false },
    questions: { field: "order_index", ascending: true },
    rewards: { field: "id", ascending: false },
    chat_rooms: { field: "created_at", ascending: false },
    notifications: { field: "created_at", ascending: false },
    quiz_attempts: { field: "completed_at", ascending: false },
    products: { field: "created_at", ascending: false },
    orders: { field: "created_at", ascending: false },
    tasks: { field: "created_at", ascending: false },
    user_favorites: { field: "created_at", ascending: false },
  };
  return sorts[table] || { field: "id", ascending: false };
}

// ====================== START SERVER ======================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎯 Dashboard: http://localhost:${PORT}/index.html`);
  console.log(`🧩 Kuis: http://localhost:${PORT}/kuis.html`);
});

export default app;
