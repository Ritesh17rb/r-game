// MongoDB Atlas Service Layer
// Using MongoDB Data API (REST) for browser compatibility

class MongoDBService {
  constructor() {
    this.baseUrl = 'https://data.mongodb-api.com/app/data-wkfmb/endpoint/data/v1';
    this.dataSource = 'strategy-game';
    this.database = 'game_db';
    this.apiKey = null; // Will be set from user config or environment
    this.clusterName = 'strategy-game';
    
    // Collection names
    this.collections = {
      sessions: 'game_sessions',
      conversations: 'conversations',
      storylines: 'storylines',
      npcStates: 'npc_states',
      decisions: 'player_decisions'
    };
  }

  // Initialize with API key (we'll use MongoDB Data API)
  async init(apiKey) {
    this.apiKey = apiKey;
    try {
      // Test connection
      await this.testConnection();
      console.log('✅ MongoDB connected successfully');
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      return false;
    }
  }

  // Test connection
  async testConnection() {
    const response = await this.makeRequest('action/findOne', {
      collection: this.collections.sessions,
      database: this.database,
      dataSource: this.dataSource,
      filter: { _id: 'test' }
    });
    return response;
  }

  // Generic request method
  async makeRequest(endpoint, body) {
    const url = `${this.baseUrl}/${endpoint}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': this.apiKey
      },
      body: JSON.stringify({
        ...body,
        dataSource: this.dataSource,
        database: this.database
      })
    });

    if (!response.ok) {
      throw new Error(`MongoDB API error: ${response.statusText}`);
    }

    return await response.json();
  }

  // ===== GAME SESSIONS =====
  
  async createSession(sessionData) {
    const session = {
      ...sessionData,
      sessionId: this.generateId(),
      createdAt: new Date().toISOString(),
      lastPlayed: new Date().toISOString()
    };

    const result = await this.makeRequest('action/insertOne', {
      collection: this.collections.sessions,
      document: session
    });

    return { ...session, _id: result.insertedId };
  }

  async updateSession(sessionId, updates) {
    return await this.makeRequest('action/updateOne', {
      collection: this.collections.sessions,
      filter: { sessionId },
      update: {
        $set: {
          ...updates,
          lastPlayed: new Date().toISOString()
        }
      }
    });
  }

  async getSession(sessionId) {
    const result = await this.makeRequest('action/findOne', {
      collection: this.collections.sessions,
      filter: { sessionId }
    });
    return result.document;
  }

  async getUserSessions(userId, limit = 10) {
    const result = await this.makeRequest('action/find', {
      collection: this.collections.sessions,
      filter: { userId },
      sort: { lastPlayed: -1 },
      limit
    });
    return result.documents || [];
  }

  // ===== CONVERSATIONS =====
  
  async saveConversation(sessionId, npcId, messages, context = {}) {
    const conversation = {
      sessionId,
      npcId,
      messages,
      context,
      updatedAt: new Date().toISOString()
    };

    return await this.makeRequest('action/updateOne', {
      collection: this.collections.conversations,
      filter: { sessionId, npcId },
      update: { $set: conversation },
      upsert: true
    });
  }

  async getConversation(sessionId, npcId) {
    const result = await this.makeRequest('action/findOne', {
      collection: this.collections.conversations,
      filter: { sessionId, npcId }
    });
    return result.document;
  }

  async getAllConversations(sessionId) {
    const result = await this.makeRequest('action/find', {
      collection: this.collections.conversations,
      filter: { sessionId }
    });
    return result.documents || [];
  }

  async addMessageToConversation(sessionId, npcId, message) {
    return await this.makeRequest('action/updateOne', {
      collection: this.collections.conversations,
      filter: { sessionId, npcId },
      update: {
        $push: {
          messages: {
            ...message,
            timestamp: new Date().toISOString()
          }
        },
        $set: { updatedAt: new Date().toISOString() }
      },
      upsert: true
    });
  }

  // ===== STORYLINES =====
  
  async saveStoryline(industry, storylineData) {
    const storyline = {
      industry,
      ...storylineData,
      generatedAt: new Date().toISOString()
    };

    return await this.makeRequest('action/updateOne', {
      collection: this.collections.storylines,
      filter: { industry },
      update: { $set: storyline },
      upsert: true
    });
  }

  async getStoryline(industry) {
    const result = await this.makeRequest('action/findOne', {
      collection: this.collections.storylines,
      filter: { industry }
    });
    return result.document;
  }

  // ===== NPC STATES =====
  
  async saveNPCState(sessionId, npcId, state) {
    const npcState = {
      sessionId,
      npcId,
      ...state,
      updatedAt: new Date().toISOString()
    };

    return await this.makeRequest('action/updateOne', {
      collection: this.collections.npcStates,
      filter: { sessionId, npcId },
      update: { $set: npcState },
      upsert: true
    });
  }

  async getNPCState(sessionId, npcId) {
    const result = await this.makeRequest('action/findOne', {
      collection: this.collections.npcStates,
      filter: { sessionId, npcId }
    });
    return result.document;
  }

  async getAllNPCStates(sessionId) {
    const result = await this.makeRequest('action/find', {
      collection: this.collections.npcStates,
      filter: { sessionId }
    });
    return result.documents || [];
  }

  async updateNPCMood(sessionId, npcId, moodChange, reason) {
    const state = await this.getNPCState(sessionId, npcId);
    const currentMood = state?.mood || 50;
    const newMood = Math.max(0, Math.min(100, currentMood + moodChange));

    return await this.makeRequest('action/updateOne', {
      collection: this.collections.npcStates,
      filter: { sessionId, npcId },
      update: {
        $set: { mood: newMood, updatedAt: new Date().toISOString() },
        $push: {
          moodHistory: {
            change: moodChange,
            reason,
            timestamp: new Date().toISOString(),
            newMood
          }
        }
      },
      upsert: true
    });
  }

  // ===== DECISIONS =====
  
  async saveDecision(sessionId, decision) {
    const decisionRecord = {
      sessionId,
      ...decision,
      timestamp: new Date().toISOString()
    };

    const result = await this.makeRequest('action/insertOne', {
      collection: this.collections.decisions,
      document: decisionRecord
    });

    return { ...decisionRecord, _id: result.insertedId };
  }

  async getRecentDecisions(sessionId, limit = 5) {
    const result = await this.makeRequest('action/find', {
      collection: this.collections.decisions,
      filter: { sessionId },
      sort: { timestamp: -1 },
      limit
    });
    return result.documents || [];
  }

  async getAllDecisions(sessionId) {
    const result = await this.makeRequest('action/find', {
      collection: this.collections.decisions,
      filter: { sessionId },
      sort: { timestamp: 1 }
    });
    return result.documents || [];
  }

  // ===== UTILITIES =====
  
  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Clear all data for a session (for testing/reset)
  async clearSession(sessionId) {
    await Promise.all([
      this.makeRequest('action/deleteMany', {
        collection: this.collections.conversations,
        filter: { sessionId }
      }),
      this.makeRequest('action/deleteMany', {
        collection: this.collections.npcStates,
        filter: { sessionId }
      }),
      this.makeRequest('action/deleteMany', {
        collection: this.collections.decisions,
        filter: { sessionId }
      }),
      this.makeRequest('action/deleteOne', {
        collection: this.collections.sessions,
        filter: { sessionId }
      })
    ]);
  }
}

// For direct MongoDB driver approach (alternative - requires bundler)
class MongoDBDirectService {
  constructor() {
    this.connectionString = 'mongodb+srv://ritesh17rb:yyYTXAV7EATg7UND@strategy-game.jyijh3x.mongodb.net/';
    this.dbName = 'game_db';
    this.client = null;
    this.db = null;
  }

  async connect() {
    // This would require the MongoDB driver which isn't browser-compatible
    // Keeping this as reference for potential Node.js backend
    console.warn('Direct MongoDB connection requires a backend server');
    throw new Error('Use MongoDBService (Data API) for browser compatibility');
  }
}

// Export singleton instance
const mongoService = new MongoDBService();
export default mongoService;
