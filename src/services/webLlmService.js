import { CreateMLCEngine } from '@mlc-ai/web-llm';

class WebLlmService {
  constructor() {
    this.engine = null;
    this.modelLoadingProgress = 0;
    this.statusMessage = '';
    this.onProgressUpdate = null;
  }

  async initEngine(modelId = 'Phi-3-mini-4k-instruct-q4f16_1-MLC', progressCallback) {
    if (this.engine) return; // Already initialized
    this.onProgressUpdate = progressCallback;

    const initProgressCallback = (progress) => {
      this.statusMessage = progress.text;
      this.modelLoadingProgress = progress.progress;
      if (this.onProgressUpdate) {
        this.onProgressUpdate(progress);
      }
    };

    try {
      this.engine = await CreateMLCEngine(modelId, {
        initProgressCallback: initProgressCallback
      });
      return true;
    } catch (error) {
      console.error("Failed to initialize WebLLM:", error);
      throw error;
    }
  }

  async generateResponse(messages, onUpdate) {
    if (!this.engine) {
      throw new Error("Engine not initialized. Please load a model first.");
    }

    try {
      const chunks = await this.engine.chat.completions.create({
        messages,
        temperature: 0.7,
        stream: true,
      });

      let fullResponse = '';
      for await (const chunk of chunks) {
        const content = chunk.choices[0]?.delta?.content || '';
        fullResponse += content;
        if (onUpdate) {
          onUpdate(fullResponse);
        }
      }
      return fullResponse;
    } catch (error) {
      console.error("Inference error:", error);
      throw error;
    }
  }
}

export const webLlmService = new WebLlmService();
