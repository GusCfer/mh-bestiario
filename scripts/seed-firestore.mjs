import fs from 'node:fs/promises';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, writeBatch } from 'firebase/firestore';

async function loadEnvFile(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // file optional
  }
}

await loadEnvFile(path.resolve('.env.local'));
await loadEnvFile(path.resolve('.env'));

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId || firebaseConfig.apiKey.startsWith('SUA_')) {
  console.error(
    'Erro: configure suas credenciais do Firebase no arquivo .env.local (veja .env.example) antes de rodar o seed.'
  );
  process.exit(1);
}

const monstersPath = path.resolve('src/data/monsters.json');
const monsters = JSON.parse(await fs.readFile(monstersPath, 'utf8'));

console.log(`Conectando ao projeto Firebase "${firebaseConfig.projectId}"...`);
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const BATCH_SIZE = 400;
let uploaded = 0;

for (let i = 0; i < monsters.length; i += BATCH_SIZE) {
  const slice = monsters.slice(i, i + BATCH_SIZE);
  const batch = writeBatch(db);
  for (const monster of slice) {
    const ref = doc(db, 'monsters', monster.id);
    batch.set(ref, monster, { merge: true });
  }
  await batch.commit();
  uploaded += slice.length;
  console.log(`Enviados ${uploaded} / ${monsters.length} monstros para a coleção "monsters"...`);
}

console.log('Seed concluído com sucesso! Lembre-se de aplicar firestore.rules (allow write: if false) para produção.');
process.exit(0);
