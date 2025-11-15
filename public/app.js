let sessionId = null;
const API_BASE = ''; 

// Initialize
async function init() {
  addMessage('assistant', 'Initializing session...');
  
  try {
    const response = await fetch(`${API_BASE}/api/session/create`, {
      method: 'POST'
    });
    const data = await response.json();
    sessionId = data.sessionId;
    
    updateStatus('Connected to AI');
    document.getElementById('chatMessages').innerHTML = '';
    addMessage('assistant', '<strong>Hi!</strong> I\'m ready to help review your code or answer any programming questions!');
  } catch (error) {
    addMessage('assistant', 'Error connecting. Please refresh the page.');
    updateStatus('Connection failed');
  }
}

// Review code
async function reviewCode() {
  const code = document.getElementById('codeInput').value.trim();
  const language = document.getElementById('language').value;
  
  if (!code) {
    addMessage('assistant', 'Please enter some code to review.');
    return;
  }
  
  addMessage('user', `Review this ${language} code`);
  const loadingMsg = addMessage('assistant', 'Analyzing your code...');
  updateStatus('Reviewing code...');
  
  try {
    const response = await fetch(`${API_BASE}/api/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, language })
    });
    
    const data = await response.json();
    
    if (data.error) {
      loadingMsg.innerHTML = `Error: ${data.error}`;
    } else {
      loadingMsg.innerHTML = formatReview(data.review);
    }
    
    updateStatus('Review complete');
  } catch (error) {
    loadingMsg.innerHTML = `Error: ${error.message}`;
    updateStatus('Review failed');
  }
}

// Send chat message
async function sendMessage() {
  const input = document.getElementById('chatInput');
  const message = input.value.trim();
  
  if (!message) return;
  
  input.value = '';
  addMessage('user', message);
  
  const code = document.getElementById('codeInput').value.trim();
  const language = document.getElementById('language').value;
  
  const loadingMsg = addMessage('assistant', 'Thinking...');
  updateStatus('Processing...');
  
  try {
    const response = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        sessionId,
        code: code || null,
        language: code ? language : null
      })
    });
    
    const data = await response.json();
    
    if (data.error) {
      loadingMsg.innerHTML = `Error: ${data.error}`;
    } else {
      loadingMsg.innerHTML = data.response;
    }
    
    updateStatus('Ready');
  } catch (error) {
    loadingMsg.innerHTML = `Error: ${error.message}`;
    updateStatus('Failed');
  }
}

// Helper functions
function addMessage(role, content) {
  const chatMessages = document.getElementById('chatMessages');
  const div = document.createElement('div');
  
  const bgColor = role === 'user' 
    ? 'bg-gradient-to-r from-purple-900 to-purple-800' 
    : 'bg-gray-700';
  
  div.className = `${bgColor} rounded-lg p-4 shadow animate-fade-in`;
  div.innerHTML = content;
  
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  return div;
}

function formatReview(text) {
  // Basic formatting
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
    .replace(/```(.*?)```/gs, '<code class="block bg-gray-900 p-2 rounded my-2">$1</code>');
}

function updateStatus(text) {
  document.getElementById('statusBar').textContent = text;
}

// Event listeners
document.getElementById('reviewBtn').addEventListener('click', reviewCode);
document.getElementById('sendBtn').addEventListener('click', sendMessage);
document.getElementById('clearBtn').addEventListener('click', () => {
  document.getElementById('codeInput').value = '';
});

// Initialize on load
init();