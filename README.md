# Nimbus Nest Support: AI Support Chatbot

A retrieval-augmented (RAG) support assistant that answers customer questions using *only* a company's own documentation, and honestly says "I don't have that information" when a question falls outside its knowledge base.

**Live demo:** [nimbus-nest-support.vercel.app](https://nimbus-nest-support.vercel.app/)

**Video walkthrough:** [Watch the 60-second demo](https://youtu.be/O61BAD5ng0k)

[![Watch the demo](https://img.youtube.com/vi/O61BAD5ng0k/maxresdefault.jpg)](https://youtu.be/O61BAD5ng0k)

## The problem it solves

Generic chatbots hallucinate. For customer support, that's a liability: a bot that invents a refund policy or makes up shipping details creates real business risk. This project demonstrates a grounded approach. The assistant retrieves relevant passages from a controlled set of company documents and answers strictly from them, refusing to speculate when the answer isn't there.

## How it works

1. **Document ingestion:** Company docs (FAQ, returns policy, how-it-works) are split into semantically coherent chunks.
2. **Embedding:** Each chunk is converted into a vector using OpenAI's `text-embedding-3-small` model, capturing its meaning numerically.
3. **Retrieval:** When a user asks a question, it's embedded with the same model and compared against every chunk using cosine similarity. The most relevant chunks are selected.
4. **Grounding guardrail:** A similarity threshold filters out irrelevant matches. If nothing clears the bar, the bot declines rather than guessing. The retrieved context is injected into the system prompt with instructions to answer only from it.
5. **Generation:** The model composes a natural-language answer from the retrieved context and streams it to the user.

This means the bot understands *intent*, not just keywords. Asking "what happens if my order shows up broken?" correctly matches documentation about damaged items, even though the word "broken" never appears in the docs.

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Vercel AI SDK** for embeddings and streaming
- **OpenAI**: `text-embedding-3-small` (retrieval), GPT-class model (generation)
- **Tailwind CSS** for the interface
- Deployed on **Vercel**

## Running locally

```bash
npm install
# Add your OpenAI API key to .env.local:
# OPENAI_API_KEY=your_key_here
npx tsx scripts/embed-docs.ts   # generate embeddings
npm run dev
```