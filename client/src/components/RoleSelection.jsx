
import React from 'react';

const RoleSelection = ({ industry, kpiDefinitions, onSelectRole, onBack }) => {

    return (
        <div className="min-vh-100 p-4 text-white" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            <div className="container" style={{ maxWidth: '900px' }}>
                <div className="text-center mb-5">
                    <h2 className="display-5 mb-3">
                        <i className="bi bi-person-circle me-2"></i>
                        Choose Your Role
                    </h2>
                    <p className="text-white-50">Industry: <strong className="text-primary">{industry.name}</strong></p>
                </div>

                <div className="row">
                    {industry.roles.map(role => (
                        <div className="col-md-6 mb-3" key={role.id}>
                            <div className="card bg-dark border-secondary h-100 role-card"
                                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                                onClick={() => onSelectRole(role)}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                    e.currentTarget.style.borderColor = '#0d6efd';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.borderColor = '#6c757d';
                                }}>
                                <div className="card-body p-4">
                                    <h5 className="card-title text-primary mb-3">
                                        <i className="bi bi-person-badge me-2"></i>
                                        {role.name}
                                    </h5>
                                    <p className="card-text text-white-50 mb-4">{role.description}</p>

                                    <div className="small">
                                        <div className="text-white-50 mb-2"><strong>Starting Resources:</strong></div>
                                        <div className="d-flex flex-wrap gap-2">
                                            {Object.entries(role.startingKPIs).map(([key, value]) => {
                                                // Handle custom industry KPIs vs standard ones
                                                let kpiInfo = kpiDefinitions[key];

                                                // If not found in standard definitions (custom industry), look in industry.kpis
                                                if (!kpiInfo && industry.kpis && industry.kpis[key]) {
                                                    kpiInfo = industry.kpis[key];
                                                }

                                                // Fallback for missing definitions
                                                if (!kpiInfo) {
                                                    kpiInfo = { icon: 'bi-activity', unit: '', name: key };
                                                }

                                                return (
                                                    <span className="badge bg-secondary" key={key} title={kpiInfo.name}>
                                                        <i className={`bi ${kpiInfo.icon} me-1`}></i>
                                                        {kpiInfo.unit === '$' ? '$' + value.toLocaleString() : value + kpiInfo.unit}
                                                    </span>
                                                );
                                            })}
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

export default RoleSelection;
