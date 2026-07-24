# Nexus AI - Local Engineering Assistant

Nexus AI is a powerful, fully local AI chat application designed specifically for engineering students. It uses WebLLM to run language models directly inside your browser using WebGPU, meaning **everything runs 100% locally on your machine**—no API keys, no subscriptions, and complete privacy!

It also includes a local **Retrieval-Augmented Generation (RAG) System** that allows you to upload your PDF textbooks, lecture notes, or lab manuals, and chat directly with them.

## Features
- **100% Local Inference:** Models run entirely in your browser using your local GPU hardware.
- **RAG Knowledge Base:** Upload PDF textbooks and query them instantly.
- **Beautiful UI:** A premium, modern, glassmorphic design built with Tailwind CSS v4.
- **Math & Code Rendering:** Fully supports syntax highlighting for code blocks and LaTeX math formulas (via KaTeX).
- **Chat History:** Seamlessly organizes your chats into tabs and saves them to your browser's local storage.

## How to Run the Project Locally

### Prerequisites
1. **Node.js**: Make sure you have [Node.js](https://nodejs.org/) installed on your computer (v20.19+ or v22.12+ recommended).
2. **Modern Browser**: You must use a modern browser that supports **WebGPU** (e.g., Google Chrome or Microsoft Edge).

### Installation & Setup

1. **Open your terminal** and navigate to the project folder.
2. **Install all dependencies** by running:
   ```bash
   npm install
   ```
3. **Start the development server** by running:
   ```bash
   npm run dev
   ```
4. **Open your browser** and navigate to the URL provided in the terminal (usually `http://localhost:5173`).

### First Time Setup
The first time you load the web app, it will download the AI model directly from Hugging Face into your browser's cache (IndexedDB). Depending on your internet speed, this might take a few minutes. 

Once downloaded, the model stays permanently cached on your hard drive. The next time you refresh the page or restart your computer, it will load instantly in a few seconds without using the internet!
