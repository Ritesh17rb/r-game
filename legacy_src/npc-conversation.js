// NPC Conversation System with Context and Memory
// NPCs can initiate conversations and remember past interactions

class NPCConversationSystem {
  constructor(askLLMFn, mongoService) {
    this.askLLM = askLLMFn;
    this.mongo = mongoService;
    this.activeConversation = null;
  }

  // Initialize NPC states for a new session
  async initializeNPCs(sessionId, npcs, storyline) {
    for (const npc of npcs) {
      const characterArc = storyline?.characterArcs?.find(arc => arc.npcId === npc.id);
      
      await this.mongo.saveNPCState(sessionId, npc.id, {
        mood: 50, // Neutral
        trustLevel: 50,
        relationship: 'neutral',
        personalGoal: characterArc?.personalGoal || 'Do their job well',
        conflict: characterArc?.conflict || 'None',
        recentInteractions: [],
        grievances: [],
        achievements: [],
        conversationCount: 0
      });
    }
  }

  // Check if an NPC wants to initiate a conversation
  async checkProactiveConversation(sessionId, npc, kpis, recentDecisions) {
    const state = await this.mongo.getNPCState(sessionId, npc.id);
    if (!state) return null;

    // Conditions for proactive conversation:
    // 1. Low mood (< 30)
    // 2. Recent decision affected them negatively
    // 3. KPI changes relevant to their role
    // 4. Random chance based on personality

    const shouldInitiate = 
      state.mood < 30 ||
      state.grievances?.length > 0 ||
      (Math.random() < 0.15 && state.conversationCount < 3);

    if (!shouldInitiate) return null;

    // Generate conversation trigger
    return await this.generateProactiveMessage(sessionId, npc, state, kpis, recentDecisions);
  }

  // Generate a proactive message from NPC
  async generateProactiveMessage(sessionId, npc, state, kpis, recentDecisions) {
    const prompt = `An NPC wants to talk to the player. Generate a brief, in-character message.

NPC: ${npc.name} (${npc.role})
Personality: ${npc.personality}
Current Mood: ${state.mood}/100 (${state.mood < 30 ? 'upset' : state.mood < 50 ? 'concerned' : state.mood < 70 ? 'neutral' : 'happy'})
Trust Level: ${state.trustLevel}/100
Personal Goal: ${state.personalGoal}
Grievances: ${state.grievances?.map(g => g.reason).join(', ') || 'None'}

Recent Context:
${recentDecisions.slice(0, 2).map(d => `- ${d.title}: ${d.choice}`).join('\n')}

KPIs: ${Object.entries(kpis).map(([k, v]) => `${k}=${Math.floor(v)}`).join(', ')}

Generate a SHORT message (1-2 sentences) that ${npc.name} would say to get the player's attention.
The message should reflect their mood and personality.

Examples:
- If upset: "Boss, we need to talk. This can't continue."
- If concerned: "Hey, got a minute? Something's been bothering me."
- If happy: "Just wanted to say thanks for the recent changes!"

Output ONLY the message text, no JSON, no quotes.`;

    try {
      const responseStream = await this.askLLM([{ role: 'user', content: prompt }]);
      let message = "";
      for await (const chunk of responseStream) {
        message += chunk;
      }
      return message.trim().replace(/^["']|["']$/g, '');
    } catch (error) {
      console.error("Proactive message generation failed:", error);
      return `${npc.name} wants to talk to you.`;
    }
  }

  // Start a conversation with an NPC
  async startConversation(sessionId, npc, kpis, context = {}) {
    // Load conversation history
    let conversation = await this.mongo.getConversation(sessionId, npc.id);
    if (!conversation) {
      conversation = {
        sessionId,
        npcId: npc.id,
        messages: [],
        context: {}
      };
    }

    // Load NPC state
    const npcState = await this.mongo.getNPCState(sessionId, npc.id);

    this.activeConversation = {
      npc,
      history: conversation.messages || [],
      state: npcState,
      kpis,
      context
    };

    // Update conversation count
    await this.mongo.saveNPCState(sessionId, npc.id, {
      ...npcState,
      conversationCount: (npcState.conversationCount || 0) + 1
    });

    return this.activeConversation;
  }

  // Send a message in the conversation
  async sendMessage(sessionId, userMessage) {
    if (!this.activeConversation) {
      throw new Error("No active conversation");
    }

    const { npc, history, state, kpis, context } = this.activeConversation;

    // Add user message to history
    const userMsg = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    history.push(userMsg);

    // Generate NPC response
    const npcResponse = await this.generateNPCResponse(
      npc,
      state,
      history,
      kpis,
      context
    );

    // Add NPC response to history
    const npcMsg = {
      role: 'assistant',
      content: npcResponse.message,
      timestamp: new Date().toISOString(),
      moodChange: npcResponse.moodChange || 0
    };
    history.push(npcMsg);

    // Update conversation in MongoDB
    await this.mongo.addMessageToConversation(sessionId, npc.id, userMsg);
    await this.mongo.addMessageToConversation(sessionId, npc.id, npcMsg);

    // Update NPC mood if changed
    if (npcResponse.moodChange) {
      await this.mongo.updateNPCMood(
        sessionId,
        npc.id,
        npcResponse.moodChange,
        `Conversation: ${userMessage.substring(0, 50)}`
      );
    }

    return npcResponse;
  }

  // Generate NPC response using LLM
  async generateNPCResponse(npc, state, history, kpis, context) {
    const recentMessages = history.slice(-6); // Last 3 exchanges

    const prompt = `You are roleplaying as an NPC in a management simulation game.

CHARACTER:
Name: ${npc.name}
Role: ${npc.role}
Personality: ${npc.personality}
Current Mood: ${state.mood}/100
Trust Level: ${state.trustLevel}/100
Personal Goal: ${state.personalGoal}
Conflict: ${state.conflict}

CONTEXT:
Current KPIs: ${Object.entries(kpis).map(([k, v]) => `${k}=${Math.floor(v)}`).join(', ')}
Story Context: ${context.storyContext || 'Daily operations'}
Recent Events: ${context.recentEvents || 'Normal day'}

CONVERSATION HISTORY:
${recentMessages.map(msg => `${msg.role === 'user' ? 'Player' : npc.name}: ${msg.content}`).join('\n')}

Player just said: "${history[history.length - 1].content}"

INSTRUCTIONS:
1. Respond in character as ${npc.name}
2. Show emotion based on mood (${state.mood < 30 ? 'frustrated/upset' : state.mood < 50 ? 'concerned' : state.mood < 70 ? 'neutral' : 'positive'})
3. Reference your personal goal and conflicts when relevant
4. Be conversational and human
5. Keep response to 2-3 sentences
6. If player shows empathy/understanding, increase mood slightly
7. If player is dismissive, decrease mood

Output JSON:
{
  "message": "Your response as ${npc.name}",
  "moodChange": 0,
  "emotion": "happy|neutral|concerned|angry|grateful"
}`;

    try {
      const responseStream = await this.askLLM([{ role: 'user', content: prompt }]);
      let fullText = "";
      for await (const chunk of responseStream) {
        if (chunk.startsWith(fullText) && fullText.length > 0) {
          fullText = chunk;
        } else {
          fullText += chunk;
        }
      }

      const response = parseRelaxedJSON(fullText);
      return {
        message: response.message || "...",
        moodChange: response.moodChange || 0,
        emotion: response.emotion || 'neutral'
      };

    } catch (error) {
      console.error("NPC response generation failed:", error);
      return {
        message: "I understand. Let's talk more later.",
        moodChange: 0,
        emotion: 'neutral'
      };
    }
  }

  // End conversation
  async endConversation(sessionId) {
    if (!this.activeConversation) return;

    const { npc, history } = this.activeConversation;

    // Save final conversation state
    await this.mongo.saveConversation(sessionId, npc.id, history, {
      endedAt: new Date().toISOString()
    });

    this.activeConversation = null;
  }

  // Update NPC state based on player decision
  async updateNPCFromDecision(sessionId, decision, npcReactions) {
    if (!npcReactions || npcReactions.length === 0) return;

    for (const reaction of npcReactions) {
      const state = await this.mongo.getNPCState(sessionId, reaction.npcId);
      if (!state) continue;

      // Update mood
      await this.mongo.updateNPCMood(
        sessionId,
        reaction.npcId,
        reaction.moodChange || 0,
        `Decision: ${decision.title}`
      );

      // Add to grievances if negative
      if (reaction.moodChange < -5) {
        const grievances = state.grievances || [];
        grievances.push({
          reason: reaction.reaction,
          decision: decision.title,
          timestamp: new Date().toISOString()
        });

        await this.mongo.saveNPCState(sessionId, reaction.npcId, {
          ...state,
          grievances: grievances.slice(-5) // Keep last 5
        });
      }

      // Add to achievements if positive
      if (reaction.moodChange > 5) {
        const achievements = state.achievements || [];
        achievements.push({
          reason: reaction.reaction,
          decision: decision.title,
          timestamp: new Date().toISOString()
        });

        await this.mongo.saveNPCState(sessionId, reaction.npcId, {
          ...state,
          achievements: achievements.slice(-5)
        });
      }
    }
  }

  // Get NPC status summary for UI
  async getNPCStatusSummary(sessionId, npcId) {
    const state = await this.mongo.getNPCState(sessionId, npcId);
    if (!state) return null;

    return {
      mood: state.mood,
      moodLabel: state.mood < 30 ? 'Upset' : state.mood < 50 ? 'Concerned' : state.mood < 70 ? 'Neutral' : 'Happy',
      trustLevel: state.trustLevel,
      hasGrievances: (state.grievances?.length || 0) > 0,
      recentAchievement: state.achievements?.[state.achievements.length - 1]?.reason
    };
  }
}

export default NPCConversationSystem;
