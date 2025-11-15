import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  AI: any;
  REVIEW_SESSION: DurableObjectNamespace;
  DB: D1Database;
  CODE_MEMORY: VectorizeIndex;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// Health check
app.get('/', (c) => {
  return c.text('AI Code Reviewer API is running!');
});

// Create session
app.post('/api/session/create', async (c) => {
  const sessionId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  
  const id = c.env.REVIEW_SESSION.idFromName(sessionId);
  const stub = c.env.REVIEW_SESSION.get(id);
  
  const response = await stub.fetch('https://dummy/session/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, userId }),
  });
  
  return response;
});

// Chat endpoint (non-streaming version for simplicity)
app.post('/api/chat', async (c) => {
  try {
    const { message, sessionId, code, language } = await c.req.json();
    
    // Get session
    const id = c.env.REVIEW_SESSION.idFromName(sessionId);
    const stub = c.env.REVIEW_SESSION.get(id);
    
    // Update session
    await stub.fetch('https://dummy/session/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        sessionId, 
        message, 
        codeSnippet: code ? { code, language } : null 
      }),
    });
    
    // Build prompt
    const systemPrompt = code 
      ? `You are an expert code reviewer. Review this ${language} code and provide constructive feedback.`
      : `You are a helpful coding assistant. Answer the user's question clearly and concisely.`;
    
    const userPrompt = code 
      ? `${message}\n\nCode:\n${code}`
      : message;
    
    // Call AI
    const aiResponse = await c.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    });
    
    return c.json({ 
      response: aiResponse.response,
      sessionId 
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

// Simple code review endpoint
app.post('/api/review', async (c) => {
  try {
    const { code, language } = await c.req.json();
    
    if (!code) {
      return c.json({ error: 'Code is required' }, 400);
    }
    
    // Run review
    const review = await c.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [
        {
          role: 'system',
          content: 'You are an expert code reviewer. Analyze the code for bugs, best practices, and suggest improvements. Format your response with clear sections: 1) Overview 2) Potential Issues 3) Suggestions.'
        },
        {
          role: 'user',
          content: `Review this ${language} code:\n\n${code}`
        }
      ]
    });
    
    return c.json({ 
      review: review.response,
      language 
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

// Save review to database
app.post('/api/review/save', async (c) => {
  try {
    const { sessionId, userId, code, language, review } = await c.req.json();
    
    await c.env.DB.prepare(
      'INSERT INTO reviews (session_id, user_id, code, language, structure_analysis, bug_analysis, improvements, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
      .bind(
        sessionId,
        userId,
        code,
        language,
        review,
        '',
        '',
        new Date().toISOString()
      )
      .run();
    
    return c.json({ success: true });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

// Get review history
app.get('/api/reviews/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    const result = await c.env.DB.prepare(
      'SELECT * FROM reviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 10'
    )
      .bind(userId)
      .all();
    
    return c.json({ reviews: result.results });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

// Store code embedding
app.post('/api/embedding/store', async (c) => {
  try {
    const { code, sessionId, userId, language } = await c.req.json();
    
    // Generate embedding using Workers AI
    const embeddings = await c.env.AI.run('@cf/baai/bge-base-en-v1.5', {
      text: [code]
    });
    
    // Store in Vectorize
    await c.env.CODE_MEMORY.insert([
      {
        id: `${sessionId}-${Date.now()}`,
        values: embeddings.data[0],
        metadata: {
          sessionId,
          userId,
          language,
          timestamp: new Date().toISOString()
        }
      }
    ]);
    
    return c.json({ success: true });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

// Search similar code
app.post('/api/embedding/search', async (c) => {
  try {
    const { code, topK = 5 } = await c.req.json();
    
    // Generate embedding for search query
    const embeddings = await c.env.AI.run('@cf/baai/bge-base-en-v1.5', {
      text: [code]
    });
    
    // Search in Vectorize
    const results = await c.env.CODE_MEMORY.query(embeddings.data[0], {
      topK,
      returnMetadata: true
    });
    
    return c.json({ results: results.matches });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: errorMessage }, 500);
  }
});

export default app;

// Export Durable Object
export { ReviewSession } from './durable-object';