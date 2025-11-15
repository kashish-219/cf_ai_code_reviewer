import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';

// Add this interface definition
interface Env {
  AI: any;
  DB: D1Database;
  CODE_MEMORY: VectorizeIndex;
}

interface ReviewParams {
  code: string;
  language: string;
  sessionId: string;
  userId: string;
}

export class CodeReviewWorkflow extends WorkflowEntrypoint<Env, ReviewParams> {
  async run(event: WorkflowEvent<ReviewParams>, step: WorkflowStep) {
    const { code, language, sessionId, userId } = event.payload;

    // Step 1: Analyze code structure
    const structureAnalysis = await step.do('analyze-structure', async () => {
      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          {
            role: 'system',
            content: 'You are a code structure analyzer. Analyze the code structure and identify key components, functions, and patterns.',
          },
          {
            role: 'user',
            content: `Analyze this ${language} code:\n\n${code}`,
          },
        ],
      });
      return response;
    });

    // Step 2: Check for bugs and issues
    const bugAnalysis = await step.do('check-bugs', async () => {
      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          {
            role: 'system',
            content: 'You are a bug detection expert. Find potential bugs, edge cases, and runtime errors in the code.',
          },
          {
            role: 'user',
            content: `Review this ${language} code for bugs:\n\n${code}`,
          },
        ],
      });
      return response;
    });

    // Step 3: Suggest improvements
    const improvements = await step.do('suggest-improvements', async () => {
      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          {
            role: 'system',
            content: 'You are a senior software engineer. Suggest code improvements for readability, performance, and best practices.',
          },
          {
            role: 'user',
            content: `Suggest improvements for this ${language} code:\n\n${code}\n\nContext from structure analysis: ${structureAnalysis.response}`,
          },
        ],
      });
      return response;
    });

    // Step 4: Store review in D1
    await step.do('store-review', async () => {
      await this.env.DB.prepare(
        'INSERT INTO reviews (session_id, user_id, code, language, structure_analysis, bug_analysis, improvements, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
        .bind(
          sessionId,
          userId,
          code,
          language,
          structureAnalysis.response,
          bugAnalysis.response,
          improvements.response,
          new Date().toISOString()
        )
        .run();
    });

    // Step 5: Generate embeddings for future reference (optional)
    await step.do('store-embeddings', async () => {
      const embeddings = await this.env.AI.run('@cf/baai/bge-base-en-v1.5', {
        text: [code],
      });

      await this.env.CODE_MEMORY.insert([
        {
          id: `${sessionId}-${Date.now()}`,
          values: embeddings.data[0],
          metadata: {
            sessionId,
            userId,
            language,
            timestamp: new Date().toISOString(),
          },
        },
      ]);
    });

    return {
      structureAnalysis: structureAnalysis.response,
      bugAnalysis: bugAnalysis.response,
      improvements: improvements.response,
      sessionId,
    };
  }
}