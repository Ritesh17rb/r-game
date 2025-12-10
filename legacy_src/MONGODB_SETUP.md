# MongoDB Atlas Setup Guide

## Step 1: Enable Data API

1. Go to MongoDB Atlas: https://cloud.mongodb.com/
2. Select your cluster: `strategy-game`
3. Click "Data API" in the left sidebar
4. Click "Enable the Data API"
5. Create an API Key:
   - Name: `game-api-key`
   - Copy the API key (you'll need this)

## Step 2: Configure Data API

1. In Data API settings:
   - App ID: Copy this (looks like: `data-xxxxx`)
   - Endpoint: Should be `https://data.mongodb-api.com/app/<app-id>/endpoint/data/v1`

2. Set permissions:
   - Database: `game_db`
   - Collections: Allow all operations for:
     - `game_sessions`
     - `conversations`
     - `storylines`
     - `npc_states`
     - `player_decisions`

## Step 3: Update Code

In `script.js`, add MongoDB configuration:

```javascript
const MONGODB_CONFIG = {
  apiKey: 'YOUR_DATA_API_KEY_HERE',
  appId: 'YOUR_APP_ID_HERE'
};
```

## Alternative: Use MongoDB Realm/Atlas App Services

If Data API doesn't work, we can use:
1. Atlas App Services (formerly Realm)
2. Create a simple backend API
3. Use Supabase as database instead

## Current Credentials

- Username: `ritesh17rb`
- Password: `yyYTXAV7EATg7UND`
- Cluster: `strategy-game.jyijh3x.mongodb.net`
- Connection String: `mongodb+srv://ritesh17rb:yyYTXAV7EATg7UND@strategy-game.jyijh3x.mongodb.net/`

## Testing Connection

Once configured, the game will automatically test the connection on startup.
Check browser console for connection status.
