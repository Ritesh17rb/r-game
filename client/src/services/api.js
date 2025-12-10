
// API Service calling our Express Backend
const API_BASE = '/api';

export const db = {
  // Sessions
  async createSession(sessionData) {
    const res = await fetch(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sessionData)
    });
    if (!res.ok) throw new Error('Failed to create session');
    return res.json();
  },

  async getSession(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}`);
    if (!res.ok) return null;
    return res.json();
  },

  // Conversations
  async getConversation(sessionId, npcId) {
    const res = await fetch(`${API_BASE}/conversations/${sessionId}/${npcId}`);
    if (!res.ok) return null; // Returns null if not found
    const data = await res.json();
    return data.document || data; // Handle wrapper if present
  },

  async saveConversation(sessionId, npcId, messages, context = {}) {
    const res = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, npcId, messages, context })
    });
    return res.json();
  },

  async addMessage(sessionId, npcId, message) {
    const res = await fetch(`${API_BASE}/conversations/${sessionId}/${npcId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    return res.json();
  },

  // NPC States
  async getNPCState(sessionId, npcId) {
    const res = await fetch(`${API_BASE}/npc-states/${sessionId}/${npcId}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.document || data;
  },

  async saveNPCState(sessionId, npcId, state) {
    const res = await fetch(`${API_BASE}/npc-states`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, npcId, ...state })
    });
    return res.json();
  },

  async updateNPCMood(sessionId, npcId, moodChange, reason) {
    const res = await fetch(`${API_BASE}/npc-states/${sessionId}/${npcId}/mood`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moodChange, reason })
    });
    return res.json();
  },

  // Storylines
  async getStoryline(industry) {
    const res = await fetch(`${API_BASE}/storylines/${industry}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.document || data;
  },

  async saveStoryline(industry, storylineData) {
    const res = await fetch(`${API_BASE}/storylines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ industry, ...storylineData })
    });
    return res.json();
  },

  // Decisions
  async saveDecision(sessionId, decision) {
    const res = await fetch(`${API_BASE}/decisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, ...decision })
    });
    return res.json();
  },

  async getRecentDecisions(sessionId, limit = 5) {
    const res = await fetch(`${API_BASE}/decisions/${sessionId}?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.documents || data;
  }
};

export const auth = {
  async signup(email, password, name) {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Signup failed');
    }
    return res.json();
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    return res.json();
  },

  async getUserSessions(userId) {
     const res = await fetch(`${API_BASE}/sessions/user/${userId}`);
     if (!res.ok) return [];
     const data = await res.json();
     return data.documents || [];
  }
};
