# Ollama ChatOps Dashboard
Local dev assistant that summarizes logs and explains stack traces using on-device LLMs (Ollama).
ollama pull llama3 && ollama pull phi3
ollama serve


echo -e "node_modules\n.next\n.env" >> .gitignore

cat > README.md << 'EOF'
# Ollama ChatOps Dashboard
Local dev assistant that summarizes logs and explains stack traces using on-device LLMs (Ollama).

## Run
# Terminal A
ollama pull llama3 && ollama pull phi3
ollama serve

# Terminal B
npm install
npm run dev   # http://localhost:3000

## How it works
- Next.js UI → API route → Ollama (http://localhost:11434/api/generate)
- Structured output: Summary • Root causes • Next steps
- Model switcher: llama3 / phi3
