import React from 'react';

const GameSummary = ({ industry, role, difficulty, onStart, onBack, kpiDefinitions }) => {
    // Determine KPI Definitions (handle custom industry if needed)
    const availableKpiConfigs = industry.isCustom && industry.customKPIs
        ? industry.customKPIs
        : kpiDefinitions;

    // Determine NPCs (handle custom vs pre-built)
    // Legacy logic: if custom, use industry.npcs. If pre-built, they might be dynamically generated or static in config.
    // Assuming pre-built industries have `npcs` array in config as well.
    const npcs = industry.npcs || [];

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center p-4 text-white"
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            <div className="card bg-dark border-light shadow-lg" style={{ maxWidth: '700px', width: '100%' }}>
                <div className="card-body p-5">
                    <h3 className="card-title text-center mb-4 text-success">
                        <i className="bi bi-check-circle-fill me-2"></i>
                        Ready to Start!
                    </h3>

                    <div className="alert alert-dark border-secondary mb-4">
                        <h5 className="text-primary mb-3">Your Training Setup:</h5>
                        <div className="row g-3">
                            <div className="col-6">
                                <div className="small text-white-50">Industry</div>
                                <div className="fw-bold">{industry.name}</div>
                            </div>
                            <div className="col-6">
                                <div className="small text-white-50">Role</div>
                                <div className="fw-bold">{role.name}</div>
                            </div>
                            <div className="col-6">
                                <div className="small text-white-50">Difficulty</div>
                                <div className="fw-bold">{difficulty.name}</div>
                            </div>
                            <div className="col-6">
                                <div className="small text-white-50">Duration</div>
                                <div className="fw-bold">{difficulty.daysToComplete} Days</div>
                            </div>
                        </div>
                    </div>

                    <div className="alert alert-info mb-4">
                        <h6 className="mb-2"><i className="bi bi-people-fill me-2"></i>Your Team:</h6>
                        <div className="d-flex flex-wrap gap-2">
                            {npcs.length > 0 ? (
                                npcs.map(npc => (
                                    <span key={npc.id} className="badge bg-secondary" title={npc.personality}>
                                        {npc.avatar} {npc.name} - {npc.role}
                                    </span>
                                ))
                            ) : (
                                <span className="text-white-50 small">Team members will be recruited...</span>
                            )}
                        </div>
                    </div>

                    <div className="alert alert-warning mb-4">
                        <h6 className="mb-2"><i className="bi bi-graph-up me-2"></i>Starting KPIs:</h6>
                        <div className="row g-2 small">
                            {Object.entries(role.startingKPIs).map(([key, value]) => {
                                const kpiInfo = availableKpiConfigs[key];
                                if (!kpiInfo) return null;
                                const displayValue = kpiInfo.unit === '$'
                                    ? '$' + value.toLocaleString()
                                    : value + kpiInfo.unit;

                                return (
                                    <div key={key} className="col-6">
                                        <i className={`bi ${kpiInfo.icon} me-1`}></i>
                                        {kpiInfo.name}: <strong>{displayValue}</strong>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="d-grid gap-2">
                        <button onClick={onStart} className="btn btn-success btn-lg">
                            <i className="bi bi-play-fill me-2"></i>
                            Start Training
                        </button>
                        <button onClick={onBack} className="btn btn-outline-light">
                            <i className="bi bi-arrow-left me-2"></i>
                            Change Settings
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameSummary;
