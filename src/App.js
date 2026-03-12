import React, { useState } from 'react';
import CharacterCard from './components/CharacterCard';
import { characters } from './data/characters';
import './App.css';

function App() {
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [showDialogue, setShowDialogue] = useState(false);
  const [currentDialogue, setCurrentDialogue] = useState('');

  const handleCharacterClick = (character) => {
    setSelectedCharacter(character);
    
    if (character.dialogue && character.dialogue.length > 0) {
      const randomDialogue = character.dialogue[Math.floor(Math.random() * character.dialogue.length)];
      setCurrentDialogue(randomDialogue);
      setShowDialogue(true);
      setTimeout(() => setShowDialogue(false), 3000);
    }
  };

  const characterCategories = [
    { title: '主角', characters: [characters.hero] },
    { title: '劲敌', characters: [characters.rival] },
    { title: 'Boss', characters: [characters.boss] },
    { title: 'NPC', characters: [characters.mechanic, characters.villagerMale, characters.villagerFemale] }
  ];

  return (
    <div className="App">
      <header className="app-header">
        <h1 className="game-title">⚡ 宝可梦风格 RPG ⚡</h1>
        <p className="game-subtitle">角色展示系统</p>
      </header>

      <main className="main-content">
        {selectedCharacter && (
          <div className="selected-character-info">
            <h2>当前选中：{selectedCharacter.name}</h2>
            <p>{selectedCharacter.title} - 等级 {selectedCharacter.level}</p>
            {selectedCharacter.skills && (
              <div className="skill-details">
                <h3>技能详情：</h3>
                {selectedCharacter.skills.map(skill => (
                  <div key={skill.id} className="skill-detail">
                    <strong>{skill.name}：</strong>
                    <span>{skill.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showDialogue && (
          <div className="dialogue-box">
            <div className="dialogue-content">
              <span className="dialogue-speaker">{selectedCharacter?.name}：</span>
              <span className="dialogue-text">{currentDialogue}</span>
            </div>
          </div>
        )}

        <div className="character-sections">
          {characterCategories.map(category => (
            <section key={category.title} className="character-section">
              <h2 className="section-title">{category.title}</h2>
              <div className="character-grid">
                {category.characters.map(character => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    onClick={handleCharacterClick}
                    isSelected={selectedCharacter?.id === character.id}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {selectedCharacter?.shop && (
          <div className="shop-panel">
            <h3>🛍️ {selectedCharacter.name}的商店</h3>
            <div className="shop-items">
              {selectedCharacter.shop.items.map(item => (
                <div key={item.id} className="shop-item">
                  <span className="item-name">{item.name}</span>
                  <span className="item-price">💰 {item.price}G</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="game-footer">
        <p>点击角色卡片查看详细信息</p>
        <p className="version">v0.1.0 - 角色设计展示版</p>
      </footer>
    </div>
  );
}

export default App;