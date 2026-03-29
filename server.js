import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error('\n⚠️  ANTHROPIC_API_KEY environment variable is not set.');
  console.error('   Set it with: export ANTHROPIC_API_KEY=your_key_here\n');
}

const client = ANTHROPIC_API_KEY ? new Anthropic({ apiKey: ANTHROPIC_API_KEY }) : null;

app.post('/api/claude', async (req, res) => {
  if (!client) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured on the server.' });
  }

  const { systemPrompt, userMessage, model = 'claude-sonnet-4-20250514', max_tokens = 1000 } = req.body;

  if (!userMessage) {
    return res.status(400).json({ error: 'userMessage is required' });
  }

  try {
    const params = {
      model,
      max_tokens,
      messages: [{ role: 'user', content: userMessage }],
    };

    if (systemPrompt) {
      params.system = systemPrompt;
    }

    const message = await client.messages.create(params);
    const text = message.content.find(b => b.type === 'text')?.text ?? '';
    res.json({ content: text });
  } catch (error) {
    console.error('Anthropic API error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Serve built React app in production
const distPath = join(__dirname, 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Thesis Deployment Planner server running on http://localhost:${PORT}`);
  if (!ANTHROPIC_API_KEY) {
    console.log('⚠️  API calls will fail until ANTHROPIC_API_KEY is set\n');
  } else {
    console.log('✅ Anthropic API key configured\n');
  }
});
