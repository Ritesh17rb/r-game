# 🚀 Quick Start Guide - MongoDB Story Mode

## What You Need

Your MongoDB cluster is already set up! You just need to enable the Data API.

**Cluster Details:**
- Name: `strategy-game`
- Username: `ritesh17rb`
- Password: `yyYTXAV7EATg7UND`
- Connection: `strategy-game.jyijh3x.mongodb.net`

## Enable Story Mode (5 Minutes)

### Step 1: Go to MongoDB Atlas
Visit: https://cloud.mongodb.com/

### Step 2: Find Your Cluster
- You should see your `strategy-game` cluster
- Click on it to open

### Step 3: Enable Data API
1. Look for **"Data API"** in the left sidebar
2. Click on it
3. Click the **"Enable the Data API"** button
4. You'll see a screen with your App ID

### Step 4: Create API Key
1. On the Data API page, find **"API Keys"** section
2. Click **"Create API Key"**
3. Give it a name (e.g., "game-api-key")
4. **IMPORTANT**: Copy the API key immediately!
   - It looks like: `abcd1234efgh5678ijkl9012mnop3456`
   - You won't be able to see it again!

### Step 5: Configure the Game
1. In the game, click the green **"MongoDB"** button in the navbar
2. Paste your API key
3. Click OK
4. **Reload the page** (F5 or Ctrl+R)

### Step 6: Verify
You should see:
- ✅ "🎭 Story Mode Enabled!" message
- Console log: "✅ MongoDB enabled - Story features active"

## What Story Mode Gives You

### ✨ Before (Basic Mode)
- Generic scenarios
- NPCs forget conversations
- No story continuity
- Progress lost on refresh

### 🎭 After (Story Mode)
- **Unique storylines** for each industry
- **NPCs remember everything** you say
- **Persistent game state** across sessions
- **Character development** and relationships
- **Plot twists** and dramatic moments
- **Multiple endings** based on your choices

## Example Story Experience

```
Day 1: "New Management"
Marcus (Head Chef) approaches you:
"Welcome boss! I heard corporate is making changes. 
 I hope we can maintain our quality standards."
[Mood: 50/100, Trust: 50/100]

Day 3: You decide to cut ingredient costs
Marcus: "Boss, remember when I said quality matters? 
        Now customers are complaining about the taste!"
[Mood: 30/100, Trust: 35/100] 😠

Day 5: Marcus initiates conversation
"We need to talk. I can't work like this anymore. 
 Either we fix this or I'm looking for another job."
[Mood: 20/100, Trust: 25/100] 😡

Your choice affects the ending!
```

## Troubleshooting

### "MongoDB not configured"
- You haven't entered the API key yet
- Click the MongoDB button and add it

### "MongoDB API error"
- Check if the API key is correct
- Make sure Data API is enabled
- Verify your cluster is running

### "Connection failed"
- Check your internet connection
- Try refreshing the page
- Verify the API key hasn't expired

### Still not working?
1. Open browser console (F12)
2. Look for MongoDB-related errors
3. Check if the Data API endpoint is correct
4. Try creating a new API key

## Alternative: Play Without MongoDB

The game works fine in Basic Mode:
- All core features available
- LLM-generated scenarios
- NPC interactions
- Just no persistence or memory

Story Mode is optional but highly recommended for the full experience!

## Security Note

Your API key is stored in your browser's localStorage. It's only used to connect to YOUR MongoDB cluster. Keep it secret and don't share it publicly.

## Need Help?

Check the main README.md for detailed documentation, or open the browser console (F12) to see detailed error messages.

---

**Ready to experience the story?** 🎭

Configure MongoDB and start your adventure!
