import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { embedMany } from 'ai';
import { openai } from '@ai-sdk/openai';
import { docs } from '../data/docs';
import { chunkText } from '../lib/chunk';
import fs from 'fs';

async function main() {
  const chunks = docs.flatMap((doc) =>
    chunkText(doc.content).map((content) => ({
      title: doc.title,
      content,
    }))
  );

  const { embeddings } = await embedMany({
    model: openai.embedding('text-embedding-3-small'),
    values: chunks.map((c) => `${c.title} — ${c.content}`),
  });

  const records = chunks.map((chunk, i) => ({
    ...chunk,
    embedding: embeddings[i],
  }));

  fs.writeFileSync('data/chunks.json', JSON.stringify(records));
  console.log('Done. Embedded', records.length, 'chunks.');
}

main();