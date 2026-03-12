import Phaser from 'phaser';

export default class MainMenuScene extends Phaser.Scene {
    constructor() {
        super('MainMenuScene');
    }

    create() {
        const { width, height } = this.cameras.main;
        
        const titleText = this.add.text(width / 2, height / 3, 'Pokemon Game', {
            font: '48px Arial',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });
        titleText.setOrigin(0.5, 0.5);
        
        const startButton = this.add.text(width / 2, height / 2, 'Start Game', {
            font: '32px Arial',
            fill: '#00ff00',
            stroke: '#000000',
            strokeThickness: 2
        });
        startButton.setOrigin(0.5, 0.5);
        startButton.setInteractive();
        
        startButton.on('pointerover', () => {
            startButton.setStyle({ fill: '#ffff00' });
        });
        
        startButton.on('pointerout', () => {
            startButton.setStyle({ fill: '#00ff00' });
        });
        
        startButton.on('pointerdown', () => {
            this.scene.start('GameScene');
        });
        
        // 添加宝可梦测试按钮
        const pokemonTestButton = this.add.text(width / 2, height / 2 + 60, 'Pokemon Test', {
            font: '24px Arial',
            fill: '#00aaff',
            stroke: '#000000',
            strokeThickness: 2
        });
        pokemonTestButton.setOrigin(0.5, 0.5);
        pokemonTestButton.setInteractive();
        
        pokemonTestButton.on('pointerover', () => {
            pokemonTestButton.setStyle({ fill: '#ffff00' });
        });
        
        pokemonTestButton.on('pointerout', () => {
            pokemonTestButton.setStyle({ fill: '#00aaff' });
        });
        
        pokemonTestButton.on('pointerdown', () => {
            this.scene.start('PokemonTestScene');
        });
        
        const instructionText = this.add.text(width / 2, height * 0.75, 
            'Use Arrow Keys to Move', {
            font: '18px Arial',
            fill: '#ffffff'
        });
        instructionText.setOrigin(0.5, 0.5);
    }
}