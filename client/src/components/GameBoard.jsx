import React, { useState } from 'react';
import KPIDisplay from './KPIDisplay';
import ScenarioModal from './ScenarioModal';
import ChatModal from './ChatModal';
import { askLLM } from '../services/llm';
import { parseRelaxedJSON } from '../utils/jsonUtils';

const GameBoard = ({ industry, role, difficulty, sessionId, kpiDefinitions, onExit }) => {
    // Game State
    const [stats, setStats] = useState(role.startingKPIs);
    const [day, setDay] = useState(1);
    const maxDays = difficulty.daysToComplete;
    const timeSlots = ['Morning', 'Afternoon', 'Evening'];
    const [timeIndex, setTimeIndex] = useState(0);
    const [logs, setLogs] = useState([
        { time: `Day 1 - ${timeSlots[0]}`, message: `Started as ${role.name} at ${industry.name}. Good luck!` }
    ]);

    // Scenario Logic
    const [currentScenario, setCurrentScenario] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // Chat Logic
    const [activeChatNPC, setActiveChatNPC] = useState(null);
    const [chatMessages, setChatMessages] = useState({}); // Map npcId -> array of messages
    const [isChatLoading, setIsChatLoading] = useState(false);

    const currentTime = timeSlots[timeIndex];

    const addLog = (message) => {
        setLogs(prev => [{ time: `Day ${day} - ${currentTime}`, message }, ...prev]);
    };

    const handleAdvanceTime = async () => {
        setIsLoading(true);

        try {
            // Higher chance of scenarios based on difficulty
            const scenarioChance = difficulty.id === 'expert' ? 0.7 :
                difficulty.id === 'challenging' ? 0.5 :
                    difficulty.id === 'normal' ? 0.4 : 0.2;

            const shouldTriggerScenario = Math.random() < scenarioChance || timeIndex === 2;

            // Simple "day to day" scenarios can also be generated here if needed
            // The user requested "questions should be based on KPI's based and day to day scenarios"

            if (shouldTriggerScenario) {
                await generateScenario();
            } else {
                addLog("Routine operations completed. Team is working smoothly.");
                advanceClock();
            }
        } catch (e) {
            console.error("Turn error:", e);
            addLog("⚠️ Communication error. Turn skipped.");
            advanceClock();
        } finally {
            setIsLoading(false);
        }
    };

    const advanceClock = () => {
        if (timeIndex < timeSlots.length - 1) {
            setTimeIndex(prev => prev + 1);
        } else {
            setTimeIndex(0);
            const newDay = day + 1;
            setDay(newDay);
            addLog(`📅 Day ${newDay} begins. Current stats updated.`);

            if (newDay > maxDays) {
                endGame();
            }
        }
    };

    const endGame = () => {
        const totalScore = Object.values(stats).reduce((sum, val) => sum + val, 0);
        addLog(`🎉 Game Complete! You survived ${maxDays} days. Final Score: ${Math.round(totalScore)}`);
        setTimeout(() => {
            if (confirm(`Game Over! You completed ${maxDays} days.\n\nFinal Score: ${Math.round(totalScore)}\n\nPlay again?`)) {
                onExit();
            }
        }, 1000);
    };

    const generateScenario = async () => {
        const kpiSummary = Object.entries(stats)
            .map(([k, v]) => `${k}: ${Math.round(v)}`)
            .join(', ');

        const prompt = `Generate a management scenario for a ${role.name} at ${industry.name}.

Day: ${day}/${maxDays}
Time: ${currentTime}
Difficulty: ${difficulty.name}
Current KPIs: ${kpiSummary}

Create a realistic business challenge with:
- title: Brief scenario title
- description: Detailed situation (2-3 sentences)
- urgency: "low", "medium", "high", or "critical"
- data.options: Array of 3 choices, each with:
  - text: The choice description
  - outcome: What happens if chosen
  - consequences: Object with KPI changes (e.g., {"budget": -5000, "staffMorale": 10})

Output ONLY valid JSON. No markdown, no code blocks.`;

        try {
            const stream = askLLM([{ role: 'user', content: prompt }]);
            let full = "";
            for await (const chunk of stream) {
                full += chunk;
            }

            const scenario = parseRelaxedJSON(full);
            setCurrentScenario({
                ...scenario,
                involvedNPCs: industry.npcs.slice(0, Math.min(2, industry.npcs.length)).map(n => n.name)
            });
        } catch (error) {
            console.error("Scenario generation failed:", error);
            addLog("⚠️ Failed to generate scenario. Continuing...");
            advanceClock();
        }
    };

    const handleOptionSelect = (option) => {
        const newStats = { ...stats };
        const changes = option.consequences || option.kpiImpact || {};

        Object.entries(changes).forEach(([key, value]) => {
            if (newStats[key] !== undefined) {
                newStats[key] = Math.max(0, newStats[key] + value);
            }
        });

        setStats(newStats);

        const changesSummary = Object.entries(changes)
            .map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`)
            .join(', ');

        addLog(`✓ ${option.text} → ${option.outcome || 'Handled'} (${changesSummary})`);
        setCurrentScenario(null);
        advanceClock();
    };

    // Chat Functions
    const handleChatOpen = (npc) => {
        setActiveChatNPC(npc);
        if (!chatMessages[npc.id]) {
            setChatMessages(prev => ({
                ...prev,
                [npc.id]: [{ sender: 'npc', text: `Hi, I'm ${npc.name}, the ${npc.role}. How can I help you?` }]
            }));
        }
    };

    const handleChatSend = async (text) => {
        const npc = activeChatNPC;
        const msgs = chatMessages[npc.id] || [];
        const newMsgs = [...msgs, { sender: 'user', text }];

        setChatMessages(prev => ({ ...prev, [npc.id]: newMsgs }));
        setIsChatLoading(true);

        const kpiSummary = Object.entries(stats).map(([k, v]) => `${k}: ${Math.round(v)}`).join(', ');

        const history = newMsgs.map(m => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.text
        }));

        const systemPrompt = `You are ${npc.name}, a ${npc.role} in a ${industry.name} company.
Personality: ${npc.personality}.
Current Date: Day ${day} of ${maxDays}.
Current Business Status (KPIs): ${kpiSummary}.

Respond to the manager (user) realistically. Be concise (max 2 sentences). 
If performance is bad (KPIs low), be worried or demanding.
If performance is good, be happy or suggest improvements.`;

        try {
            const stream = askLLM([{ role: 'system', content: systemPrompt }, ...history]);
            let responseText = "";
            for await (const chunk of stream) {
                responseText += chunk;
            }

            setChatMessages(prev => ({
                ...prev,
                [npc.id]: [...newMsgs, { sender: 'npc', text: responseText }]
            }));
        } catch (e) {
            setChatMessages(prev => ({
                ...prev,
                [npc.id]: [...newMsgs, { sender: 'npc', text: "(Offline) Sorry, I can't talk right now." }]
            }));
        } finally {
            setIsChatLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column text-white" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            {/* Header */}
            <nav className="navbar navbar-dark bg-dark border-bottom border-primary px-4 shadow">
                <div className="d-flex align-items-center flex-grow-1">
                    <span className="navbar-brand mb-0 h4">
                        <i className={`bi ${industry.icon} me-2 text-primary`}></i>
                        {industry.name}
                    </span>
                    <span className="text-white-50 mx-3">|</span>
                    <span className="text-white">{role.name}</span>
                </div>
                <div className="d-flex align-items-center gap-4">
                    <div className="text-center px-3 py-2 bg-dark bg-opacity-50 rounded">
                        <div className="small text-white-50">DAY</div>
                        <div className="fw-bold h5 mb-0 text-primary">{day}/{maxDays}</div>
                    </div>
                    <div className="text-center px-3 py-2 bg-dark bg-opacity-50 rounded">
                        <div className="small text-white-50">TIME</div>
                        <div className="fw-bold h5 mb-0 text-warning">{currentTime}</div>
                    </div>
                    <button className="btn btn-outline-danger" onClick={onExit}>
                        <i className="bi bi-box-arrow-right me-1"></i> Exit
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <div className="flex-grow-1 container-fluid p-4">

                {/* 1. KPIs Row (Full Width) */}
                <div className="mb-4">
                    <KPIDisplay
                        kpis={stats}
                        definitions={kpiDefinitions}
                        isCustom={industry.isCustom}
                        customDefinitions={industry.kpis}
                    />
                </div>

                <div className="row g-4">
                    {/* 2. Left/Center: Main Action & Scenario */}
                    <div className="col-lg-8">
                        <div className="card bg-dark border-primary shadow-lg h-100">
                            <div className="card-body d-flex flex-column justify-content-center align-items-center text-center p-5">
                                {isLoading ? (
                                    <>
                                        <div className="spinner-border text-primary mb-4" style={{ width: '4rem', height: '4rem' }}></div>
                                        <h4 className="text-primary">Generating scenario...</h4>
                                        <p className="text-white-50">AI is thinking...</p>
                                    </>
                                ) : (
                                    <>
                                        <div className="mb-4">
                                            <i className="bi bi-clipboard-check display-1 text-primary opacity-50"></i>
                                        </div>
                                        <h3 className="mb-3">Operations Running</h3>
                                        <p className="text-white-50 mb-4">
                                            Your team is working. Click below to advance time and see what happens next.
                                        </p>
                                        <button
                                            className="btn btn-primary btn-lg px-5 shadow"
                                            onClick={handleAdvanceTime}
                                        >
                                            <i className="bi bi-play-fill me-2"></i>
                                            Advance Time
                                        </button>
                                        <div className="mt-4 text-white-50 small">
                                            <i className="bi bi-info-circle me-1"></i>
                                            Difficulty: {difficulty.name} | Events: {difficulty.eventFrequency}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 3. Right: Team & Log */}
                    <div className="col-lg-4">
                        {/* Team Panel */}
                        <div className="card bg-dark border-secondary mb-4">
                            <div className="card-header border-secondary bg-dark bg-opacity-50">
                                <h6 className="mb-0"><i className="bi bi-people-fill me-2"></i>Your Team</h6>
                            </div>
                            <div className="card-body p-2">
                                {industry.npcs.slice(0, 5).map(npc => (
                                    <div key={npc.id} className="d-flex align-items-center p-2 border-bottom border-secondary border-opacity-25 justify-content-between">
                                        <div className="d-flex align-items-center">
                                            <span className="fs-4 me-2">{npc.avatar}</span>
                                            <div>
                                                <div className="fw-bold small">{npc.name}</div>
                                                <div className="text-white-50" style={{ fontSize: '0.7rem' }}>{npc.role}</div>
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => handleChatOpen(npc)}>
                                            <i className="bi bi-chat-text"></i>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Log Panel */}
                        <div className="card bg-dark border-secondary">
                            <div className="card-header border-secondary bg-dark bg-opacity-50">
                                <h6 className="mb-0"><i className="bi bi-journal-text me-2"></i>Activity Log</h6>
                            </div>
                            <div className="card-body p-3 overflow-auto" style={{ maxHeight: '400px' }}>
                                {logs.map((log, i) => (
                                    <div key={i} className="mb-3 pb-2 border-bottom border-secondary border-opacity-25">
                                        <div className="text-primary small fw-bold mb-1">{log.time}</div>
                                        <div className="small">{log.message}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ScenarioModal
                scenario={currentScenario}
                onOptionSelected={handleOptionSelect}
            />

            {activeChatNPC && (
                <ChatModal
                    npc={activeChatNPC}
                    messages={chatMessages[activeChatNPC.id] || []}
                    onClose={() => setActiveChatNPC(null)}
                    onSendMessage={handleChatSend}
                    isLoading={isChatLoading}
                />
            )}
        </div>
    );
};

export default GameBoard;
