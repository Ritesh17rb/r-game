
import React, { useState } from 'react';
import SettingsModal from './SettingsModal';

const WelcomeScreen = ({ onStart }) => {
    const [showSettings, setShowSettings] = useState(false);

    return (
        <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center text-white p-4"
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>

            <div className="position-absolute top-0 end-0 p-4" style={{ zIndex: 1000 }}>
                <button className="btn btn-light shadow-sm" onClick={() => setShowSettings(true)}>
                    <i className="bi bi-gear-fill me-2"></i> Settings
                </button>
            </div>

            <SettingsModal show={showSettings} onClose={() => setShowSettings(false)} />

            <div className="text-center mb-5">
                <h1 className="display-3 mb-3 fw-bold" style={{ textShadow: '0 0 20px rgba(13,110,253,0.5)' }}>
                    <i className="bi bi-briefcase-fill me-3"></i>
                    Strategy Game Simulator
                </h1>
                <p className="lead text-white-50 mb-4">
                    Learn real-world management skills through interactive scenarios
                </p>
            </div>

            <div className="card bg-dark border-light shadow-lg" style={{ maxWidth: '600px', width: '100%' }}>
                <div className="card-body p-5">
                    <h4 className="card-title text-center mb-4 text-primary">
                        <i className="bi bi-play-circle-fill me-2"></i>
                        Ready to Begin?
                    </h4>
                    <p className="text-white-50 text-center mb-4">
                        You'll be placed in realistic management scenarios where your decisions matter.
                        Work with your team, manage resources, and handle unexpected challenges.
                    </p>

                    <div className="alert alert-info mb-4">
                        <i className="bi bi-info-circle-fill me-2"></i>
                        <strong>What to expect:</strong>
                        <ul className="mb-0 mt-2 small">
                            <li>Choose your industry and role</li>
                            <li>Interact with AI-powered team members</li>
                            <li>Make decisions that affect multiple KPIs</li>
                            <li>Learn from consequences in a safe environment</li>
                        </ul>
                    </div>

                    <div className="d-grid gap-2">
                        <button className="btn btn-primary btn-lg" onClick={onStart}>
                            <i className="bi bi-arrow-right-circle-fill me-2"></i>
                            Start Setup
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-4 text-white-50 small text-center">
                <i className="bi bi-cpu me-1"></i>
                Powered by AI | Realistic Scenarios | Safe Learning Environment
            </div>
        </div>
    );
};

export default WelcomeScreen;
