
import React, { useState } from 'react';
import { askLLM } from '../services/llm';
import { parseRelaxedJSON } from '../utils/jsonUtils';

const IndustrySelection = ({ config, onSelectIndustry, onBack }) => {
    const [view, setView] = useState('list'); // 'list' or 'custom_form'
    const [customName, setCustomName] = useState('');
    const [customDesc, setCustomDesc] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState(null);

    const handleCustomSubmit = async () => {
        if (!customName.trim()) {
            setError('Please enter an industry name');
            return;
        }

        setIsGenerating(true);
        setError(null);

        const prompt = `You are a game designer creating a Strategy Game simulator for the industry: "${customName}".
${customDesc ? `Industry context: ${customDesc}` : ''}

Generate a complete industry configuration with:
1. 5-7 relevant KPIs (Key Performance Indicators) specific to this industry
2. 2-3 management roles
3. 5-7 NPCs (team members, stakeholders) with personalities
4. Starting values for each KPI per role

CRITICAL RULES:
- Output ONLY valid JSON
- NO markdown, NO code blocks, NO explanations  
- Use single-line strings (no newlines in values)
- No control characters or special formatting

Format:
{
  "id": "industry-id-lowercase-hyphenated",
  "name": "${customName}",
  "icon": "bi-building-gear",
  "description": "One-line description",
  "kpis": {
    "kpi1": {"name": "KPI Name", "icon": "bi-icon", "description": "What it measures", "unit": "$|%|number"},
    "kpi2": {"name": "KPI Name", "icon": "bi-icon", "description": "What it measures", "unit": "$|%|number"}
  },
  "roles": [
    {
      "id": "role-id",
      "name": "Role Name",
      "description": "What this role does",
      "startingKPIs": {"kpi1": 50000, "kpi2": 75}
    }
  ],
  "npcs": [
    {
      "id": "npc-id",
      "name": "First Name",
      "role": "Job Title",
      "personality": "Brief personality description",
      "avatar": "👤"
    }
  ]
}`;

        try {
            const generator = askLLM([{ role: 'user', content: prompt }]);
            let fullText = "";
            for await (const chunk of generator) {
                fullText += chunk;
            }

            console.log("Generated Industry Raw:", fullText);
            const industryData = parseRelaxedJSON(fullText);

            if (!industryData.kpis || !industryData.roles || !industryData.npcs) {
                throw new Error("Invalid industry structure generated");
            }

            // Flag as custom
            industryData.isCustom = true;
            onSelectIndustry(industryData);

        } catch (e) {
            console.error("Generation failed:", e);
            setError(e.message || "Failed to generate industry. Please try again.");
            setIsGenerating(false);
        }
    };

    if (view === 'custom_form') {
        if (isGenerating) {
            return (
                <div className="min-vh-100 d-flex align-items-center justify-content-center p-4 text-white"
                    style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
                    <div className="text-center">
                        <div className="spinner-border text-warning mb-4" style={{ width: '4rem', height: '4rem' }}></div>
                        <h3 className="mb-3">AI is Creating Your Industry...</h3>
                        <p className="text-white-50">Generating KPIs, roles, NPCs, and scenarios for "{customName}"</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center p-4 text-white"
                style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
                <div className="card bg-dark border-warning shadow-lg" style={{ maxWidth: '600px', width: '100%' }}>
                    <div className="card-body p-5">
                        <h3 className="card-title text-center mb-4 text-warning">
                            <i className="bi bi-stars me-2"></i>
                            Create Custom Industry
                        </h3>

                        {error && <div className="alert alert-danger">{error}</div>}

                        <div className="alert alert-info mb-4">
                            <small>
                                <i className="bi bi-lightbulb-fill me-2"></i>
                                <strong>AI will generate:</strong> Relevant KPIs, management roles, team members (NPCs),
                                and realistic scenarios for your industry.
                            </small>
                        </div>

                        <div className="mb-4">
                            <label className="form-label text-warning">Industry Name</label>
                            <input
                                type="text"
                                className="form-control form-control-lg bg-dark text-white border-secondary"
                                placeholder="e.g., E-commerce Startup, Hospital, Construction Company"
                                value={customName}
                                onChange={e => setCustomName(e.target.value)}
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label text-warning">Brief Description (Optional)</label>
                            <textarea
                                className="form-control bg-dark text-white border-secondary"
                                rows="3"
                                placeholder="e.g., A fast-growing online retail platform..."
                                value={customDesc}
                                onChange={e => setCustomDesc(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="d-grid gap-2">
                            <button className="btn btn-warning btn-lg" onClick={handleCustomSubmit}>
                                <i className="bi bi-cpu-fill me-2"></i>
                                Generate Industry with AI
                            </button>
                            <button className="btn btn-outline-light" onClick={() => setView('list')}>
                                <i className="bi bi-arrow-left me-2"></i>
                                Back to Selection
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-vh-100 p-4 text-white" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            <div className="container" style={{ maxWidth: '900px' }}>
                <div className="text-center mb-5">
                    <h2 className="display-5 mb-3">
                        <i className="bi bi-building me-2"></i>
                        Choose Your Industry
                    </h2>
                    <p className="text-white-50">Select a pre-built industry or create your own</p>
                </div>

                <div className="row">
                    {config.industries.map(industry => (
                        <div className="col-md-6 mb-3" key={industry.id}>
                            <div className="card bg-dark border-secondary h-100 industry-card"
                                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                                onClick={() => onSelectIndustry(industry)}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                    e.currentTarget.style.borderColor = '#0d6efd';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.borderColor = '#6c757d'; // border-secondary color roughly
                                }}>
                                <div className="card-body text-center p-4">
                                    <i className={`bi ${industry.icon} display-1 text-primary mb-3`}></i>
                                    <h5 className="card-title text-white mb-3">{industry.name}</h5>
                                    <p className="card-text text-white-50 small">{industry.description}</p>
                                    <div className="mt-3">
                                        <span className="badge bg-secondary me-1">{industry.roles.length} Roles</span>
                                        <span className="badge bg-secondary">{industry.npcs.length} NPCs</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Custom Industry Card */}
                    <div className="col-md-6 mb-3">
                        <div className="card bg-dark border-warning h-100"
                            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                            onClick={() => setView('custom_form')}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 5px 20px rgba(255,193,7,0.3)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '';
                            }}>
                            <div className="card-body text-center p-4">
                                <i className="bi bi-stars display-1 text-warning mb-3"></i>
                                <h5 className="card-title text-warning mb-3">Create Custom Industry</h5>
                                <p className="card-text text-white-50 small">
                                    Define your own industry and let AI generate KPIs, roles, and NPCs
                                </p>
                                <div className="mt-3">
                                    <span className="badge bg-warning text-dark">AI-Powered</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center mt-4">
                    <button className="btn btn-outline-light" onClick={onBack}>
                        <i className="bi bi-arrow-left me-2"></i>Back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IndustrySelection;
