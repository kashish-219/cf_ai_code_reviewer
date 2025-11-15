interface SessionData {
  sessionId: string;
  userId: string;
  conversationHistory: Array<{
    role: string;
    content: string;
    timestamp: string;
  }>;
  codeSnippets: Array<{
    code: string;
    language: string;
  }>;
  createdAt: string;
}

// Add type definitions for request bodies
interface CreateSessionRequest {
  sessionId: string;
  userId: string;
}

interface UpdateSessionRequest {
  sessionId: string;
  message: string;
  codeSnippet?: {
    code: string;
    language: string;
  };
}

export class ReviewSession {
  state: DurableObjectState;
  
  constructor(state: DurableObjectState) {
    this.state = state;
  }
  
  async fetch(request: Request) {
    const url = new URL(request.url);
    
    if (url.pathname === '/session/create') {
      return this.createSession(request);
    }
    
    if (url.pathname === '/session/update') {
      return this.updateSession(request);
    }
    
    if (url.pathname === '/session/get') {
      return this.getSession(request);
    }
    
    return new Response('Not found', { status: 404 });
  }
  
  async createSession(request: Request) {
    const body = await request.json() as CreateSessionRequest;
    const { sessionId, userId } = body;
    
    const sessionData: SessionData = {
      sessionId,
      userId,
      conversationHistory: [],
      codeSnippets: [],
      createdAt: new Date().toISOString(),
    };
    
    await this.state.storage.put(sessionId, sessionData);
    
    return Response.json({ success: true, sessionId });
  }
  
  async updateSession(request: Request) {
    const body = await request.json() as UpdateSessionRequest;
    const { sessionId, message, codeSnippet } = body;
    
    const session = await this.state.storage.get<SessionData>(sessionId);
    
    if (!session) {
      return Response.json({ error: 'Session not found' }, { status: 404 });
    }
    
    session.conversationHistory.push({
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    });
    
    if (codeSnippet) {
      session.codeSnippets.push(codeSnippet);
    }
    
    await this.state.storage.put(sessionId, session);
    
    return Response.json({ success: true, session });
  }
  
  async getSession(request: Request) {
    const url = new URL(request.url);
    const sessionId = url.searchParams.get('sessionId');
    
    const session = await this.state.storage.get<SessionData>(sessionId!);
    
    return Response.json({ session });
  }
}