FROM node:20.19.0-slim-bookworm

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
    git \
    ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY . .

RUN npm install \
    next@16.2.1 \
    react@19.2.4 \
    react-dom@19.2.4 \
    accepts@1.3.8 \
    groq-sdk@1.1.2 \
    mammoth@1.12.0 \
    openai@6.33.0 \
    pdf-parse@2.4.5 \
    react-dropzone@15.0.0 \
    uuid@13.0.0 \
    wavesurfer.js@7.12.5 \
    xlsx@0.18.5 \
    @elevenlabs/elevenlabs-js@2.41.1 \
    @supabase/ssr@0.10.0 \
    @anthropic-ai/sdk@0.80.0 \
    @supabase/supabase-js@2.102.1 \
    @tailwindcss/postcss@4.2.2 \
    @next/bundle-analyzer@16.2.2 \
    @hookform/resolvers@5.2.2 \
    @types/accepts@1.3.7 \
    @types/node@20.19.37 \
    @types/pdf-parse@1.1.5 \
    @types/react@19.1.8 \
    @types/react-dom@19.1.6 \
    @types/uuid@10.0.0 \
    class-variance-authority@0.7.1 \
    clsx@2.1.1 \
    eslint@9.39.4 \
    eslint-config-next@16.2.1 \
    framer-motion@12.38.0 \
    lucide-react@0.577.0 \
    prettier@3.8.1 \
    prettier-plugin-tailwindcss@0.7.2 \
    react-hook-form@7.72.0 \
    tailwind-merge@3.5.0 \
    tailwindcss@4.2.2 \
    typescript@5.9.3 \
    zod@4.3.6 \
    zustand@5.0.12

RUN mkdir -p /logs/verifier