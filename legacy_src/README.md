# 🎭 Strategy Game Simulator - Story-Driven Edition

A complex, narrative-driven management simulation game powered by AI, featuring dynamic storylines, intelligent NPCs with memory, and persistent game state through MongoDB.

## 🌟 New Features

### 1. **Story-Driven Gameplay**
- **Dynamic Narratives**: Each industry gets a unique, AI-generated storyline with plot twists, character arcs, and multiple endings
- **Chapter-Based Progression**: Story unfolds across chapters with dramatic beats and climactic moments
- **Thematic Depth**: Stories explore themes like loyalty vs. profit, innovation vs. tradition, and moral dilemmas

### 2. **Intelligent NPCs with Memory**
- **Persistent Personalities**: NPCs remember all interactions and develop relationships over time
- **Mood & Trust System**: Every decision affects NPC mood (0-100) and trust levels
- **Proactive Conversations**: NPCs initiate conversations when upset, concerned, or celebrating
- **Context-Aware Dialogue**: NPCs reference past decisions, current KPIs, and story events
- **Personal Goals & Conflicts**: Each NPC has their own agenda and internal struggles

### 3. **MongoDB Integration**
- **Persistent Game State**: All progress saved to MongoDB Atlas
- **Conversation History**: Every dialogue stored with full context
- **Decision Tracking**: Complete history of choices and consequences
- **NPC State Management**: Mood changes, grievances, and achievements tracked
- **Story Caching**: Generated storylines saved for consistency

### 4. **Enhanced Decision System**
- **Story-Integrated Scenarios**: Every scenario advances the narrative
- **NPC Reactions**: Decisions trigger emotional responses from affected NPCs
- **Ripple Effects**: Consequences cascade through relationships and story
- **Multiple Scenario Types**: Multiple-choice, true/false, matching, priority-ranking, and open-ended questions

## 🚀 Getting Started

### Prerequisites
1. **LLM API Access** (Required)
   - OpenAI, Anthropic, or compatible API
   - Click "LLM" button in navbar to configure

2. **MongoDB Atlas** (Optional but Recommended for Story Mode)
   - Free tier available at https://cloud.mongodb.com/
   - Enables story features, NPC memory, and persistence

3. **Supabase Account** (Optional for Authentication)
   - Free tier available at https://supabase.com/
   - Enables user profiles and cloud saves

### Quick Setup

#### Step 1: Configure LLM
1. Click the **"LLM"** button in the navbar
2. Enter your API endpoint and key
3. Test the connection

#### Step 2: Enable Story Mode (Optional)
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a free cluster (if you haven't already)
3. Enable the **Data API**:
   - Select your cluster
   - Click "Data API" in sidebar
   - Click "Enable the Data API"
   - Create an API Key
   - Copy the key
4. Click the **"MongoDB"** button in the navbar
5. Paste your API key
6. Reload the page

You should see "🎭 Story Mode Enabled!" if successful.

#### Step 3: Sign In (Optional)
- Click **"Sign In"** to enable cloud saves
- Sign in with Google
- Your progress will be linked to your account

### Playing Without MongoDB
The game works in "Basic Mode" without MongoDB:
- ✅ All core gameplay features
- ✅ LLM-generated scenarios
- ✅ NPC interactions
- ❌ No story persistence
- ❌ No conversation memory
- ❌ No long-term NPC relationships

## 🎮 How to Play

### 1. Choose Your Path
- Select an **Industry** (Fast Food, Retail, Hotel, or create custom)
- Pick a **Role** (Store Manager, Regional Manager, etc.)
- Set **Difficulty** (Training, Normal, Challenging, Expert)

### 2. Experience the Story
- Read the generated storyline for your industry
- Meet your team of NPCs with unique personalities
- Navigate through story chapters as days progress

### 3. Make Decisions
- Face realistic management scenarios
- Consider how choices affect NPCs emotionally
- Watch the story unfold based on your decisions

### 4. Interact with NPCs
- Click on any NPC to start a conversation
- NPCs will approach you when they have concerns
- Build trust through empathetic responses
- Manage grievances before they escalate

### 5. Track Progress
- Monitor KPIs (Budget, Sales, Morale, etc.)
- View NPC mood indicators
- Check activity log for recent events
- Follow story chapter progression

## 🎭 Story Mode Features

When MongoDB is enabled, you get:

### Dynamic Storylines
```
Example: Fast Food Chain
Title: "The Franchise Uprising"
Plot: A corporate merger threatens local autonomy while a health 
      inspector investigation looms. Navigate loyalty conflicts 
      between corporate demands and your team's wellbeing.

Chapters:
- Day 1: "New Management" - Corporate announces changes
- Day 3: "The Inspection" - Health department arrives (TWIST!)
- Day 5: "Staff Rebellion" - Team threatens walkout
- Day 7: "The Decision" - Choose between profit and people (CLIMAX)
```

### NPC Character Arcs
```
Marcus (Head Chef)
- Personal Goal: Maintain food quality standards
- Conflict: Corporate wants cheaper ingredients
- Arc: From passionate perfectionist to disillusioned or empowered
- Mood: Starts at 50, can drop to 20 if you cut quality
```

### Conversation Memory
```
You: "We need to cut costs on ingredients"
Marcus: "Boss, we talked about this last week. I told you it would 
         hurt our reputation. Now customers are complaining!"
         [Mood: 35/100, Trust: 40/100]
```

## 📊 MongoDB Data Structure

Your game data is organized in MongoDB:

### Collections
- **game_sessions**: Complete game state snapshots
- **conversations**: Full dialogue history with NPCs
- **storylines**: Generated narratives (cached)
- **npc_states**: Mood, trust, grievances, achievements
- **player_decisions**: Every choice with consequences

### Example NPC State
```json
{
  "sessionId": "1234-5678",
  "npcId": "head-chef",
  "mood": 35,
  "trustLevel": 40,
  "personalGoal": "Maintain food quality",
  "grievances": [
    {
      "reason": "Forced to use cheaper ingredients",
      "decision": "Cost Cutting Measure",
      "timestamp": "2024-12-10T10:30:00Z"
    }
  ],
  "moodHistory": [
    {"change": -15, "reason": "Decision: Cost Cutting", "newMood": 35}
  ]
}
```

## 🛠️ Technical Architecture

### Core Systems
1. **MongoDB Service** (`mongodb-service.js`)
   - REST API integration via MongoDB Data API
   - CRUD operations for all collections
   - Connection management and error handling

2. **Story Engine** (`story-engine.js`)
   - LLM-powered storyline generation
   - Chapter progression logic
   - Narrative-scenario integration

3. **NPC Conversation System** (`npc-conversation.js`)
   - Context-aware dialogue generation
   - Mood and trust calculations
   - Proactive conversation triggers
   - Memory management

4. **Main Game** (`script.js`)
   - Game loop and state management
   - UI rendering
   - Integration of all systems

### Data Flow
```
Player Decision
    ↓
Save to MongoDB (decisions collection)
    ↓
Update NPC States (mood, trust, grievances)
    ↓
Save Conversation Context
    ↓
Generate Next Scenario (with full context)
    ↓
Render with NPC Reactions
```

## 🎨 Customization

### Create Custom Industries
1. Click "Create Custom Industry" during setup
2. Enter industry name and description
3. AI generates:
   - Relevant KPIs
   - Management roles
   - NPCs with personalities
   - Complete storyline

### Example Custom Industries
- **E-commerce Startup**: Scale rapidly while managing burn rate
- **Hospital Emergency Room**: Life-or-death decisions with ethical dilemmas
- **Game Development Studio**: Crunch culture vs. team wellbeing
- **Restaurant Chain**: Expansion vs. quality control

## 🐛 Troubleshooting

### "MongoDB not configured"
- You're in Basic Mode (still playable!)
- To enable Story Mode, configure MongoDB API key

### "Supabase initialization failed"
- Auth is optional
- Game works without sign-in
- Check internet connection if you want to sign in

### NPCs not remembering conversations
- Ensure MongoDB is configured and connected
- Check browser console for connection errors
- Verify API key is correct

### Story not generating
- Check LLM configuration
- Ensure API key has credits/quota
- Try refreshing the page

## 📝 MongoDB Atlas Setup (Detailed)

1. **Create Account**: https://cloud.mongodb.com/
2. **Create Cluster**:
   - Choose FREE tier (M0)
   - Select region closest to you
   - Name it "strategy-game"
3. **Set Up Security**:
   - Add your IP address (already done: 106.76.251.131)
   - Create database user (already done: ritesh17rb)
4. **Enable Data API**:
   - Go to "Data API" in left sidebar
   - Click "Enable the Data API"
   - Create API Key
   - Copy the key (keep it secret!)
5. **Configure Game**:
   - Click MongoDB button in navbar
   - Paste API key
   - Reload page

## 🔐 Security Notes

- **API Keys**: Stored in localStorage (client-side only)
- **MongoDB**: Uses Data API with key-based auth
- **Supabase**: OAuth with Google (secure)
- **No Backend**: All logic runs in browser
- **Data Privacy**: Your game data is in your MongoDB cluster

## 🎯 Future Enhancements

Potential additions:
- [ ] Multi-player co-op mode
- [ ] Achievement system
- [ ] Leaderboards
- [ ] More scenario types
- [ ] Voice-acted NPCs (text-to-speech)
- [ ] Visual novel style presentation
- [ ] Mobile app version
- [ ] Story editor/creator mode

## 📜 License

MIT License - Feel free to modify and extend!

## 🙏 Credits

- **LLM Integration**: asyncLLM, bootstrap-llm-provider
- **Database**: MongoDB Atlas
- **Auth**: Supabase
- **UI**: Bootstrap 5
- **Icons**: Bootstrap Icons

---

**Enjoy your story-driven management adventure!** 🎭✨

For issues or questions, check the browser console for detailed logs.
