import { pipeline, env } from '@xenova/transformers';
import * as pdfjsLib from 'pdfjs-dist';

// Configure transformers.js to avoid local file checks if needed, but in browser it fetches from HF Hub by default.
env.allowLocalModels = false;

// Configure pdfjs worker for Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

class RagService {
  constructor() {
    this.extractor = null;
    this.documents = []; // In-memory vector store for demo purposes
  }

  async initExtractor(onProgress) {
    if (this.extractor) return;
    this.extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
      progress_callback: onProgress
    });
  }

  async extractTextFromPdf(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + ' \n';
    }
    
    return fullText;
  }

  chunkText(text, chunkSize = 500) {
    const words = text.split(/\s+/);
    const chunks = [];
    let currentChunk = [];
    let currentLength = 0;

    for (const word of words) {
      currentChunk.push(word);
      currentLength += word.length + 1;
      
      if (currentLength >= chunkSize) {
        chunks.push(currentChunk.join(' '));
        currentChunk = [];
        currentLength = 0;
      }
    }
    
    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(' '));
    }
    return chunks;
  }

  async processDocument(file, onProgress) {
    await this.initExtractor(onProgress);
    
    const text = await this.extractTextFromPdf(file);
    const chunks = this.chunkText(text, 1000); // 1000 chars per chunk
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const output = await this.extractor(chunk, { pooling: 'mean', normalize: true });
      
      this.documents.push({
        text: chunk,
        embedding: Array.from(output.data),
        source: file.name
      });
    }
  }

  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async search(query, topK = 3) {
    if (!this.extractor || this.documents.length === 0) return [];
    
    const queryOutput = await this.extractor(query, { pooling: 'mean', normalize: true });
    const queryEmbedding = Array.from(queryOutput.data);

    const scoredDocs = this.documents.map(doc => ({
      ...doc,
      score: this.cosineSimilarity(queryEmbedding, doc.embedding)
    }));

    scoredDocs.sort((a, b) => b.score - a.score);
    return scoredDocs.slice(0, topK);
  }
}

export const ragService = new RagService();
