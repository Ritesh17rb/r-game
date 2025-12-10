import React, { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import IndustrySelection from './components/IndustrySelection';
import RoleSelection from './components/RoleSelection';
import DifficultySelection from './components/DifficultySelection';
import GameSummary from './components/GameSummary';
import GameBoard from './components/GameBoard';
import AuthScreen from './components/AuthScreen';
import gameConfigData from './game-config.json';
import { db } from './services/api';

function App() {
  const [gameState, setGameState] = useState('welcome'); // welcome, auth, industry_select, role_select, difficulty_select, game_summary, playing
  const [user, setUser] = useState(null);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  // Welcome -> Auth or Industry
  const handleWelcomeStart = () => {
    if (user) {
      setGameState('industry_select');
    } else {
      setGameState('auth');
    }
  };

  // Auth Handling
  const handleAuthenticated = (userData) => {
    setUser(userData);
    setGameState('industry_select');
  };

  // Industry Selection
  const handleIndustrySelect = (industry) => {
    setSelectedIndustry(industry);
    setGameState('role_select');
  };

  // Role Selection
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setGameState('difficulty_select');
  };

  // Difficulty Selection -> Game Summary
  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
    setGameState('game_summary');
  };

  // Game Summary -> Playing (Session Start)
  const handleStartGame = async () => {
    try {
      const session = await db.createSession({
        userId: user.id, // Store user ID
        industryId: selectedIndustry.id,
        industryName: selectedIndustry.name,
        roleId: selectedRole.id,
        roleName: selectedRole.name,
        difficultyId: selectedDifficulty.id,
        difficultyName: selectedDifficulty.name,
        gameState: 'started'
      });
      setSessionId(session.sessionId);
      setGameState('playing');

      // Save Storyline if custom
      if (selectedIndustry.isCustom) {
        await db.saveStoryline(selectedIndustry.id, selectedIndustry);
      }
    } catch (e) {
      console.error("Failed to start session:", e);
      alert("Failed to start game session. Check console.");
    }
  };

  const handleExit = () => {
    setGameState('welcome');
    // Keep user logged in? Yes.
    setSelectedIndustry(null);
    setSelectedRole(null);
    setSelectedDifficulty(null);
    setSessionId(null);
  };

  return (
    <div className="App" style={{ minHeight: '100vh', background: '#212529' }}>
      {gameState === 'welcome' && (
        <WelcomeScreen onStart={handleWelcomeStart} />
      )}

      {gameState === 'auth' && (
        <AuthScreen
          onAuthenticated={handleAuthenticated}
          onBack={() => setGameState('welcome')}
        />
      )}

      {gameState === 'industry_select' && (
        <IndustrySelection
          config={gameConfigData}
          onSelectIndustry={handleIndustrySelect}
          onBack={() => setGameState('welcome')}
        />
      )}

      {gameState === 'role_select' && selectedIndustry && (
        <RoleSelection
          industry={selectedIndustry}
          kpiDefinitions={gameConfigData.kpiDescriptions}
          onSelectRole={handleRoleSelect}
          onBack={() => setGameState('industry_select')}
        />
      )}

      {gameState === 'difficulty_select' && selectedIndustry && selectedRole && (
        <DifficultySelection
          config={gameConfigData}
          industry={selectedIndustry}
          role={selectedRole}
          onSelectDifficulty={handleDifficultySelect}
          onBack={() => setGameState('role_select')}
        />
      )}

      {gameState === 'game_summary' && selectedIndustry && selectedRole && selectedDifficulty && (
        <GameSummary
          industry={selectedIndustry}
          role={selectedRole}
          difficulty={selectedDifficulty}
          kpiDefinitions={gameConfigData.kpiDescriptions}
          onStart={handleStartGame}
          onBack={() => setGameState('difficulty_select')}
        />
      )}

      {gameState === 'playing' && selectedIndustry && selectedRole && selectedDifficulty && (
        <GameBoard
          industry={selectedIndustry}
          role={selectedRole}
          difficulty={selectedDifficulty}
          sessionId={sessionId}
          user={user}
          kpiDefinitions={gameConfigData.kpiDescriptions}
          onExit={handleExit}
        />
      )}
    </div>
  );
}

export default App;
