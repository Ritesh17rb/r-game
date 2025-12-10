
import React from 'react';

const ScenarioModal = ({ scenario, onOptionSelected }) => {
    if (!scenario) return null;

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content bg-dark text-white border-warning shadow-lg">
                    <div className="modal-header border-secondary">
                        <h4 className="modal-title text-warning">
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            {scenario.title}
                        </h4>
                    </div>

                    <div className="modal-body p-4">
                        {/* Context Badge */}
                        <div className="mb-3">
                            <span className={`badge bg-${scenario.urgency === 'critical' ? 'danger' : 'info'} me-2`}>
                                {scenario.urgency?.toUpperCase() || 'UPDATE'}
                            </span>
                            <span className="text-white-50 small">{scenario.storyContext}</span>
                        </div>

                        {/* Scenario Description */}
                        <p className="lead border-start border-3 border-warning ps-3 mb-4">
                            {scenario.description}
                        </p>

                        {/* NPC Feedback (if any) */}
                        {scenario.involvedNPCs && scenario.involvedNPCs.length > 0 && (
                            <div className="mb-4 d-flex gap-2">
                                {scenario.involvedNPCs.map(npcId => (
                                    <span key={npcId} className="badge bg-secondary">
                                        <i className="bi bi-person me-1"></i> {npcId}
                                    </span>
                                ))}
                            </div>
                        )}

                        <hr className="border-secondary my-4" />

                        {/* Options */}
                        <h5 className="mb-3">What will you do?</h5>
                        <div className="d-grid gap-3">
                            {scenario.data?.options?.map((option, idx) => (
                                <button
                                    key={idx}
                                    className="btn btn-outline-light text-start p-3 position-relative option-btn"
                                    onClick={() => onOptionSelected(option)}
                                    style={{ transition: 'all 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.classList.add('bg-secondary', 'bg-opacity-25')}
                                    onMouseLeave={e => e.currentTarget.classList.remove('bg-secondary', 'bg-opacity-25')}
                                >
                                    <div className="fw-bold mb-1">{option.text}</div>
                                    <small className="text-white-50">
                                        Action: {option.outcome ? 'Has consequences' : 'Standard procedure'}
                                    </small>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScenarioModal;
