require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://ritesh17rb:yyYTXAV7EATg7UND@strategy-game.jyijh3x.mongodb.net/game_db?retryWrites=true&w=majority";

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected (Express Backend)'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Schemas
const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  userId: String,
  createdAt: Date,
  lastPlayed: Date,
  data: mongoose.Schema.Types.Mixed // Flexible for other fields
}, { strict: false });

const ConversationSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  npcId: { type: String, required: true },
  messages: [mongoose.Schema.Types.Mixed],
  context: mongoose.Schema.Types.Mixed,
  updatedAt: Date
});
// Compound index for unique conversation per session+npc
ConversationSchema.index({ sessionId: 1, npcId: 1 }, { unique: true });

const NPCStateSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  npcId: { type: String, required: true },
  mood: Number,
  trustLevel: Number,
  relationship: String,
  personalGoal: String,
  conflict: String,
  recentInteractions: [mongoose.Schema.Types.Mixed],
  grievances: [mongoose.Schema.Types.Mixed],
  achievements: [mongoose.Schema.Types.Mixed],
  conversationCount: Number,
  updatedAt: Date
});
NPCStateSchema.index({ sessionId: 1, npcId: 1 }, { unique: true });

const StorylineSchema = new mongoose.Schema({
  industry: { type: String, required: true, unique: true },
  data: mongoose.Schema.Types.Mixed,
  generatedAt: Date
}, { strict: false });

const DecisionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  timestamp: Date,
  title: String,
  choice: String,
  consequences: mongoose.Schema.Types.Mixed,
  data: mongoose.Schema.Types.Mixed
});

// Models
const Session = mongoose.model('Session', SessionSchema);
const Conversation = mongoose.model('Conversation', ConversationSchema);
const NPCState = mongoose.model('NPCState', NPCStateSchema);
const Storyline = mongoose.model('Storyline', StorylineSchema);
const Decision = mongoose.model('Decision', DecisionSchema);

// Routes

// --- Sessions ---
app.post('/api/sessions', async (req, res) => {
  try {
    const { sessionId, ...data } = req.body;
    let finalSessionId = sessionId;
    if (!finalSessionId) {
      finalSessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // Check if exists, if so update/upsert? The legacy code used 'insertOne'.
    // We'll use upsert for safety.
    const session = await Session.findOneAndUpdate(
      { sessionId: finalSessionId },
      { 
        sessionId: finalSessionId, 
        ...data, 
        createdAt: new Date(), 
        lastPlayed: new Date() 
      },
      { new: true, upsert: true }
    );
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sessions/:sessionId', async (req, res) => {
  try {
    const session = await Session.findOne({ sessionId: req.params.sessionId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/sessions/:sessionId', async (req, res) => {
  try {
    const session = await Session.findOneAndUpdate(
      { sessionId: req.params.sessionId },
      { ...req.body, lastPlayed: new Date() },
      { new: true }
    );
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Conversations ---
app.get('/api/conversations/:sessionId/:npcId', async (req, res) => {
  try {
    const { sessionId, npcId } = req.params;
    const conversation = await Conversation.findOne({ sessionId, npcId });
    // Legacy behavior returns null (or creating new one is client responsibility)
    // Client wrapper will handle null.
    res.json({ document: conversation }); // Wrap in document to match Data API structure? 
    // Legacy Data API response structure: { document: ... } or { documents: ... }
    // We should simplify the API but the Client currently expects Data API format structure.
    // OPTION: We rewrite the Client Service to expect standard JSON. 
    // I will write standard JSON responses here and update the Client Service to consume them.
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/conversations', async (req, res) => {
  try {
    const { sessionId, npcId, messages, context } = req.body;
    const conversation = await Conversation.findOneAndUpdate(
      { sessionId, npcId },
      { sessionId, npcId, messages, context, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(conversation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/conversations/:sessionId/:npcId/message', async (req, res) => {
  try {
    const { sessionId, npcId } = req.params;
    const { message } = req.body; // Expect single message object
    
    const conversation = await Conversation.findOneAndUpdate(
      { sessionId, npcId },
      { 
        $push: { messages: { ...message, timestamp: new Date() } },
        $set: { updatedAt: new Date() }
      },
      { new: true, upsert: true }
    );
    res.json(conversation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- NPC States ---
app.get('/api/npc-states/:sessionId/:npcId', async (req, res) => {
  try {
    const { sessionId, npcId } = req.params;
    const state = await NPCState.findOne({ sessionId, npcId });
    res.json({ document: state }); // Maintaining simple wrapper for consistency? No, let's just return object.
    // Actually, I'll return the object directly. The Client Service will adapt.
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/npc-states', async (req, res) => {
  try {
    const { sessionId, npcId, ...stateData } = req.body;
    const state = await NPCState.findOneAndUpdate(
      { sessionId, npcId },
      { sessionId, npcId, ...stateData, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/npc-states/:sessionId/:npcId/mood', async (req, res) => {
  try {
    const { sessionId, npcId } = req.params;
    const { moodChange, reason } = req.body;
    
    const state = await NPCState.findOne({ sessionId, npcId });
    if (!state) return res.status(404).json({ error: "NPC State not found" });

    const currentMood = state.mood || 50;
    const newMood = Math.max(0, Math.min(100, currentMood + moodChange));

    const updated = await NPCState.findOneAndUpdate(
      { sessionId, npcId },
      {
        $set: { mood: newMood, updatedAt: new Date() },
        $push: {
          moodHistory: {
            change: moodChange,
            reason,
            timestamp: new Date(),
            newMood
          }
        }
      },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Storylines ---
app.get('/api/storylines/:industry', async (req, res) => {
  try {
    const storyline = await Storyline.findOne({ industry: req.params.industry });
    res.json({ document: storyline });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/storylines', async (req, res) => {
  try {
    const { industry, ...data } = req.body;
    const storyline = await Storyline.findOneAndUpdate(
      { industry },
      { industry, ...data, generatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(storyline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Decisions ---
app.post('/api/decisions', async (req, res) => {
  try {
    const decision = new Decision({
      ...req.body,
      timestamp: new Date()
    });
    await decision.save();
    res.json(decision);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/decisions/:sessionId', async (req, res) => {
  try {
    const { limit } = req.query;
    const query = Decision.find({ sessionId: req.params.sessionId }).sort({ timestamp: -1 });
    if (limit) query.limit(parseInt(limit));
    const decisions = await query.exec();
    res.json({ documents: decisions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- Users & Auth ---
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // In production, use bcrypt!
  name: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });

    const user = new User({ email, password, name });
    await user.save();
    res.json({ user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    res.json({ user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Session to link to User
app.get('/api/sessions/user/:userId', async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.params.userId }).sort({ lastPlayed: -1 });
    res.json({ documents: sessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
