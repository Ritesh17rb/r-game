
import React, { useState, useEffect } from 'react';
import { getLLMConfig, saveLLMConfig } from '../services/llm';

const SettingsModal = ({ show, onClose }) => {
    const [config, setConfig] = useState({ baseUrl: '', apiKey: '', model: '' });

    useEffect(() => {
        if (show) {
            const current = getLLMConfig();
            setConfig({
                baseUrl: current.baseUrl || 'https://api.openai.com/v1',
                apiKey: current.apiKey || '',
                model: current.model || 'gpt-4o-mini'
            });
        }
    }, [show]);

    const handleSave = () => {
        saveLLMConfig(config);
        onClose();
    };

    if (!show) return null;

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
            <div className="modal-dialog">
                <div className="modal-content bg-dark text-white border-secondary">
                    <div className="modal-header border-secondary">
                        <h5 className="modal-title">Settings</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <div className="mb-3">
                            <label className="form-label">Base URL</label>
                            <input
                                type="text"
                                className="form-control bg-dark text-white border-secondary"
                                value={config.baseUrl}
                                onChange={e => setConfig({ ...config, baseUrl: e.target.value })}
                                placeholder="https://api.openai.com/v1"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">API Key</label>
                            <input
                                type="password"
                                className="form-control bg-dark text-white border-secondary"
                                value={config.apiKey}
                                onChange={e => setConfig({ ...config, apiKey: e.target.value })}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Model</label>
                            <input
                                type="text"
                                className="form-control bg-dark text-white border-secondary"
                                value={config.model}
                                onChange={e => setConfig({ ...config, model: e.target.value })}
                                placeholder="gpt-4o-mini"
                            />
                        </div>
                    </div>
                    <div className="modal-footer border-secondary">
                        <button className="btn btn-secondary" onClick={onClose}>Close</button>
                        <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
