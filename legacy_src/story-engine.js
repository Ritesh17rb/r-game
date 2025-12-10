// Story Generation and Narrative Engine
// Generates dynamic storylines for each industry using LLM

class StoryEngine {
  constructor(askLLMFn, mongoService) {
    this.askLLM = askLLMFn;
    this.mongo = mongoService;
    this.currentStoryline = null;
    this.currentChapter = 0;
  }

  // Generate complete storyline for an industry
  async generateStoryline(industry, role, difficulty, npcs) {
    console.log(`🎭 Generating storyline for ${industry.name}...`);

    // Check if we have a cached storyline
    const cached = await this.mongo.getStoryline(industry.id);
    if (cached && Date.now() - new Date(cached.generatedAt).getTime() < 7 * 24 * 60 * 60 * 1000) {
      console.log('📖 Using cached storyline');
      this.currentStoryline = cached;
      return cached;
    }

    const prompt = `You are a master storyteller creating an engaging narrative for a management simulation game.

Industry: ${industry.name}
Description: ${industry.description}
Role: ${role.name} - ${role.description}
Difficulty: ${difficulty.name}
Duration: ${difficulty.daysToComplete} days

NPCs (Characters):
${npcs.map(npc => `- ${npc.name} (${npc.role}): ${npc.personality}`).join('\n')}

Create a compelling story arc with:
1. **Main Plot**: An overarching challenge/conflict that unfolds over ${difficulty.daysToComplete} days
2. **Character Arcs**: How NPCs evolve and their personal goals/conflicts
3. **Plot Beats**: ${Math.ceil(difficulty.daysToComplete / 2)} major story events
4. **Themes**: Core themes relevant to the industry (e.g., loyalty vs profit, innovation vs tradition)
5. **Twists**: 2-3 unexpected developments
6. **Climax**: A critical decision point near the end
7. **Resolution Options**: Multiple possible endings based on player choices

The story should feel like a proper game narrative with:
- Character development and relationships
- Moral dilemmas and tough choices
- Consequences that ripple through the story
- NPCs who react emotionally to player decisions
- Setbacks that create dramatic tension

CRITICAL RULES:
- Output ONLY valid JSON
- No markdown, no code blocks
- Use single-line strings (no newlines in values)
- Make it dramatic and engaging!

JSON Structure:
{
  "title": "Story Title",
  "mainPlot": "The central conflict/challenge",
  "themes": ["theme1", "theme2"],
  "characterArcs": [
    {
      "npcId": "${npcs[0]?.id}",
      "arc": "How this character evolves",
      "personalGoal": "What they want",
      "conflict": "Their internal/external struggle"
    }
  ],
  "chapters": [
    {
      "day": 1,
      "title": "Chapter Title",
      "description": "What happens",
      "involvedNPCs": ["${npcs[0]?.id}"],
      "mood": "tense|hopeful|urgent|celebratory",
      "keyEvent": "Major event description"
    }
  ],
  "twists": [
    {
      "day": 3,
      "description": "Unexpected development",
      "impact": "How it changes things"
    }
  ],
  "climax": {
    "day": ${difficulty.daysToComplete - 1},
    "description": "The critical moment",
    "stakes": "What's at risk"
  },
  "possibleEndings": [
    {
      "condition": "High morale and budget",
      "ending": "Success description"
    }
  ]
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

      console.log("Storyline generation response:", fullText.substring(0, 300) + "...");
      const storyline = parseRelaxedJSON(fullText);

      // Validate
      if (!storyline.title || !storyline.chapters || !storyline.characterArcs) {
        throw new Error("Invalid storyline structure");
      }

      // Save to MongoDB
      await this.mongo.saveStoryline(industry.id, storyline);
      this.currentStoryline = storyline;
      
      console.log(`✅ Storyline generated: "${storyline.title}"`);
      return storyline;

    } catch (error) {
      console.error("Storyline generation failed:", error);
      // Return a basic fallback storyline
      return this.getFallbackStoryline(industry, difficulty);
    }
  }

  // Get current chapter based on day
  getCurrentChapter(day) {
    if (!this.currentStoryline) return null;
    
    // Find the most recent chapter at or before this day
    const chapters = this.currentStoryline.chapters.filter(ch => ch.day <= day);
    return chapters.length > 0 ? chapters[chapters.length - 1] : null;
  }

  // Get upcoming twist
  getUpcomingTwist(day) {
    if (!this.currentStoryline?.twists) return null;
    return this.currentStoryline.twists.find(twist => twist.day === day);
  }

  // Check if we're at the climax
  isClimaxDay(day) {
    return this.currentStoryline?.climax?.day === day;
  }

  // Generate a scenario that fits the current narrative
  async generateNarrativeScenario(sessionId, day, kpis, npcs, recentDecisions) {
    const chapter = this.getCurrentChapter(day);
    const twist = this.getUpcomingTwist(day);
    const isClimax = this.isClimaxDay(day);

    // Get NPC states for context
    const npcStates = await this.mongo.getAllNPCStates(sessionId);
    const npcContext = npcStates.map(state => 
      `${state.npcId}: mood ${state.mood}/100, trust ${state.trustLevel || 50}/100`
    ).join(', ');

    const prompt = `You are creating a scenario for day ${day} of an ongoing story-driven management game.

STORY CONTEXT:
Title: "${this.currentStoryline?.title || 'Management Challenge'}"
Main Plot: ${this.currentStoryline?.mainPlot || 'Navigate business challenges'}

CURRENT CHAPTER (Day ${chapter?.day || day}):
${chapter?.title || 'Daily Operations'}
${chapter?.description || 'Handle day-to-day challenges'}
Mood: ${chapter?.mood || 'normal'}
Key Event: ${chapter?.keyEvent || 'Routine operations'}

${twist ? `🎭 PLOT TWIST TODAY: ${twist.description}\nImpact: ${twist.impact}` : ''}
${isClimax ? `⚡ CLIMAX: ${this.currentStoryline.climax.description}\nStakes: ${this.currentStoryline.climax.stakes}` : ''}

CURRENT GAME STATE:
Day: ${day}
KPIs: ${Object.entries(kpis).map(([k, v]) => `${k}=${Math.floor(v)}`).join(', ')}
NPC States: ${npcContext || 'All neutral'}

RECENT DECISIONS:
${recentDecisions.map((d, i) => `${i + 1}. ${d.title}: chose "${d.choice}"`).join('\n') || 'None yet'}

INVOLVED NPCs:
${chapter?.involvedNPCs?.map(id => {
  const npc = npcs.find(n => n.id === id);
  return npc ? `- ${npc.name} (${npc.role}): ${npc.personality}` : '';
}).join('\n') || npcs.slice(0, 2).map(npc => `- ${npc.name} (${npc.role})`).join('\n')}

CREATE A SCENARIO that:
1. Advances the current chapter's narrative
2. Involves the specified NPCs emotionally
3. ${twist ? 'Incorporates the plot twist naturally' : 'Builds tension toward upcoming events'}
4. ${isClimax ? 'Presents the critical climactic decision' : 'Sets up future story beats'}
5. References recent player decisions if relevant
6. Shows NPC reactions based on their current mood/trust

The scenario should feel like a story moment, not just a business problem.
Include dialogue, emotions, and character motivations.

CRITICAL RULES:
- Output ONLY valid JSON
- No markdown, no code blocks
- Use single-line strings
- Make it dramatic and story-driven!

JSON Structure:
{
  "title": "Scenario Title",
  "storyContext": "How this fits the narrative",
  "description": "Detailed situation with NPC dialogue and emotions",
  "involvedNPCs": ["npc-id"],
  "urgency": "low|medium|high|critical",
  "emotionalTone": "tense|hopeful|dramatic|conflicted",
  "questionType": "multiple-choice",
  "data": {
    "options": [
      {
        "text": "Option with character focus",
        "outcome": "Story consequence with NPC reactions",
        "consequences": {"kpi": value},
        "npcReactions": [
          {"npcId": "id", "moodChange": -10, "reaction": "How they feel"}
        ]
      }
    ]
  }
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

      const scenario = parseRelaxedJSON(fullText);
      
      // Ensure it has required fields
      if (!scenario.title || !scenario.data) {
        throw new Error("Invalid scenario structure");
      }

      return scenario;

    } catch (error) {
      console.error("Narrative scenario generation failed:", error);
      throw error;
    }
  }

  // Fallback storyline if generation fails
  getFallbackStoryline(industry, difficulty) {
    return {
      title: `${industry.name} Challenge`,
      mainPlot: `Navigate the challenges of managing a ${industry.name.toLowerCase()} while maintaining team morale and profitability.`,
      themes: ["leadership", "decision-making"],
      characterArcs: [],
      chapters: Array.from({ length: Math.ceil(difficulty.daysToComplete / 2) }, (_, i) => ({
        day: (i * 2) + 1,
        title: `Chapter ${i + 1}`,
        description: "Face new challenges",
        involvedNPCs: [],
        mood: "normal",
        keyEvent: "Daily operations"
      })),
      twists: [],
      climax: {
        day: difficulty.daysToComplete - 1,
        description: "Final challenge",
        stakes: "Your reputation and team's future"
      },
      possibleEndings: [
        { condition: "Success", ending: "You've proven yourself as a capable leader" }
      ]
    };
  }

  // Get story summary for UI display
  getStorySummary() {
    if (!this.currentStoryline) return null;
    
    return {
      title: this.currentStoryline.title,
      plot: this.currentStoryline.mainPlot,
      currentChapter: this.getCurrentChapter(this.currentDay),
      progress: this.currentChapter / (this.currentStoryline.chapters.length || 1)
    };
  }
}

export default StoryEngine;
