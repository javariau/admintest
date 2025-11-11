import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY; // service role recommended
<<<<<<< HEAD
const BUCKET = process.env.SUPABASE_BUCKET || 'cms';
=======
const BUCKET = process.env.SUPABASE_BUCKET || 'educms-storage';
>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
const UPLOADS_DIR = path.resolve('uploads');

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ SUPABASE_URL atau SUPABASE_KEY tidak ditemukan di .env');
  console.error('Tambahkan ke .env lalu jalankan ulang:');
  console.error('SUPABASE_URL=...');
  console.error('SUPABASE_KEY=... (service role)');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function guessContentType(filename) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.gif': return 'image/gif';
    case '.webp': return 'image/webp';
    case '.mp4': return 'video/mp4';
    case '.m4a': return 'audio/m4a';
    case '.mp3': return 'audio/mpeg';
    case '.wav': return 'audio/wav';
    case '.txt': return 'text/plain';
    case '.json': return 'application/json';
    default: return 'application/octet-stream';
  }
}

async function uploadFile(relPath) {
  const fullPath = path.join(UPLOADS_DIR, relPath);
  const stat = await fs.promises.stat(fullPath);
  if (!stat.isFile()) return { skipped: true };

  const buffer = await fs.promises.readFile(fullPath);
  const contentType = guessContentType(fullPath);

  const { error } = await supabase
    .storage
    .from(BUCKET)
    .upload(relPath.replace(/\\/g, '/'), buffer, { contentType, upsert: true });

  if (error) {
    return { error };
  }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(relPath.replace(/\\/g, '/'));
  return { ok: true, publicUrl: pub?.publicUrl };
}

async function walkAndUpload(base = '') {
  const dirPath = path.join(UPLOADS_DIR, base);
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  let summary = { uploaded: 0, errors: 0, skipped: 0, items: [] };

  for (const entry of entries) {
    const rel = path.join(base, entry.name);
    if (entry.isDirectory()) {
      const sub = await walkAndUpload(rel);
      summary.uploaded += sub.uploaded;
      summary.errors += sub.errors;
      summary.skipped += sub.skipped;
      summary.items.push(...sub.items);
      continue;
    }
    const result = await uploadFile(rel);
    if (result.ok) {
      summary.uploaded++;
      summary.items.push({ path: rel.replace(/\\/g, '/'), url: result.publicUrl || null });
      console.log(`✅ ${rel}`);
    } else if (result.skipped) {
      summary.skipped++;
    } else {
      summary.errors++;
      console.error(`❌ ${rel}:`, result.error?.message || result.error);
    }
  }

  return summary;
}

async function main() {
  try {
    await fs.promises.access(UPLOADS_DIR);
  } catch {
    console.error(`❌ Folder '${UPLOADS_DIR}' tidak ditemukan.`);
    process.exit(1);
  }

  console.log(`🚚 Migrasi dari '${UPLOADS_DIR}' ke bucket '${BUCKET}' pada ${SUPABASE_URL}`);
  const summary = await walkAndUpload('');
  console.log('\n==== Ringkasan Migrasi ====');
  console.log(`Uploaded: ${summary.uploaded}`);
  console.log(`Errors:   ${summary.errors}`);
  console.log(`Skipped:  ${summary.skipped}`);

  // Simpan mapping ke file JSON untuk referensi/cek
  const outFile = path.resolve('migration-result.json');
  await fs.promises.writeFile(outFile, JSON.stringify(summary, null, 2));
  console.log(`📄 Mapping disimpan: ${outFile}`);
}

main().catch(err => {
  console.error('❌ Migrasi gagal:', err);
  process.exit(1);
});
<<<<<<< HEAD
=======

>>>>>>> 849f71ebd52ccf74d89e81d612a61c9f6f7e8f11
