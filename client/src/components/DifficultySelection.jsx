import React from 'react';

const DifficultySelection = ({ config, industry, role, onSelectDifficulty, onBack }) => {
    return (
        <div className="min-vh-100 p-4 text-white"
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            <div className="container" style={{ maxWidth: '900px' }}>
                <div className="text-center mb-5">
                    <h2 className="display-5 mb-3">
                        <i className="bi bi-sliders me-2"></i>
                        Choose Difficulty
                    </h2>
                    <p className="text-white-50">
                        Industry: <strong className="text-primary">{industry.name}</strong> |
                        Role: <strong className="text-primary">{role.name}</strong>
                    </p>
                </div>

                <div className="row">
                    {config.difficulties.map((diff, index) => (
                        <div className="col-md-6 mb-3" key={diff.id}>
                            <div
                                className="card bg-dark border-secondary h-100"
                                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                                onClick={() => onSelectDifficulty(diff)}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                    e.currentTarget.style.borderColor = '#ffc107';
                                    e.currentTarget.style.boxShadow = '0 5px 20px rgba(255,193,7,0.3)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.borderColor = '#6c757d';
                                    e.currentTarget.style.boxShadow = '';
                                }}
                            >
                                <div className="card-body p-4">
                                    <h5 className="card-title text-warning mb-3">
                                        <i className="bi bi-speedometer2 me-2"></i>
                                        {diff.name}
                                    </h5>
                                    <p className="card-text text-white-50 mb-3">{diff.description}</p>

                                    <div className="small">
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-white-50">Duration:</span>
                                            <span className="text-white"><strong>{diff.daysToComplete} days</strong></span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-white-50">Event Frequency:</span>
                                            <span className="text-white"><strong>{diff.eventFrequency}</strong></span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="text-white-50">Challenge Level:</span>
                                            <span className="text-white"><strong>{'⭐'.repeat(index + 1)}</strong></span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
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

export default DifficultySelection;
