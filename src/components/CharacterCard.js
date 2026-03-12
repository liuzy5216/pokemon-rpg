import React from 'react';
import './CharacterCard.css';

const CharacterCard = ({ character, onClick, isSelected }) => {
  const getHealthBarColor = (hp, maxHp) => {
    const percentage = (hp / maxHp) * 100;
    if (percentage > 60) return '#10B981';
    if (percentage > 30) return '#F59E0B';
    return '#EF4444';
  };

  const getManaBarColor = () => '#3B82F6';

  return (
    <div 
      className={`character-card ${isSelected ? 'selected' : ''} ${character.type}`}
      onClick={() => onClick && onClick(character)}
      style={{ borderColor: character.appearance.color }}
    >
      <div className="character-header">
        <div className="character-avatar" style={{ backgroundColor: character.appearance.color }}>
          <span className="avatar-text">{character.name[0]}</span>
        </div>
        <div className="character-info">
          <h3 className="character-name">{character.name}</h3>
          <p className="character-title">{character.title}</p>
          <span className="character-level">Lv.{character.level}</span>
        </div>
      </div>

      <div className="character-stats">
        <div className="stat-bar">
          <label>HP</label>
          <div className="bar-container">
            <div 
              className="bar-fill hp-bar" 
              style={{ 
                width: `${(character.hp / character.maxHp) * 100}%`,
                backgroundColor: getHealthBarColor(character.hp, character.maxHp)
              }}
            />
            <span className="bar-text">{character.hp}/{character.maxHp}</span>
          </div>
        </div>

        {character.mp !== undefined && (
          <div className="stat-bar">
            <label>MP</label>
            <div className="bar-container">
              <div 
                className="bar-fill mp-bar" 
                style={{ 
                  width: `${(character.mp / character.maxMp) * 100}%`,
                  backgroundColor: getManaBarColor()
                }}
              />
              <span className="bar-text">{character.mp}/{character.maxMp}</span>
            </div>
          </div>
        )}

        <div className="basic-stats">
          <div className="stat">
            <span className="stat-icon">⚔️</span>
            <span className="stat-value">{character.attack}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">🛡️</span>
            <span className="stat-value">{character.defense}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">💨</span>
            <span className="stat-value">{character.speed}</span>
          </div>
        </div>
      </div>

      {character.skills && character.skills.length > 0 && (
        <div className="character-skills">
          <h4>技能</h4>
          <div className="skills-list">
            {character.skills.map(skill => (
              <div key={skill.id} className="skill-item">
                <span className="skill-name">{skill.name}</span>
                {skill.mpCost > 0 && <span className="skill-cost">MP: {skill.mpCost}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {character.personality && (
        <div className="character-personality">
          <p><strong>性格：</strong>{character.personality}</p>
        </div>
      )}

      {character.shop && (
        <div className="shop-indicator">
          <span>🛍️ 商店</span>
        </div>
      )}
    </div>
  );
};

export default CharacterCard;