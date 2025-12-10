
import React from 'react';

const KPIDisplay = ({ kpis, definitions, isCustom, customDefinitions }) => {
    // If custom, merge custom definitions over defaults
    const activeDefinitions = isCustom ? { ...definitions, ...customDefinitions } : definitions;

    return (
        <div className="card bg-dark border-secondary h-100">
            <div className="card-header border-secondary">
                <h5 className="mb-0"><i className="bi bi-graph-up me-2"></i>Performance</h5>
            </div>
            <div className="card-body">
                <div className="row g-3">
                    {Object.entries(kpis).map(([key, value]) => {
                        const def = activeDefinitions[key] || { name: key, icon: 'bi-activity', unit: '' };
                        return (
                            <div className="col-6 col-md-4 col-lg-3" key={key}>
                                <div className="p-3 border border-secondary rounded bg-opacity-10 bg-secondary">
                                    <div className="d-flex align-items-center mb-2 text-white-50 small">
                                        <i className={`bi ${def.icon} me-2`}></i>
                                        {def.name}
                                    </div>
                                    <div className="h4 mb-0 text-white">
                                        {def.unit === '$' ? '$' : ''}
                                        {typeof value === 'number' ? value.toLocaleString() : value}
                                        {def.unit !== '$' ? def.unit : ''}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default KPIDisplay;
