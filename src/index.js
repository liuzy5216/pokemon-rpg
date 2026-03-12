import Phaser from 'phaser';
import PreloadScene from './scenes/PreloadScene';
import StarterSelectScene from './scenes/StarterSelectScene';
import TownScene from './scenes/TownScene';
import WildScene from './scenes/WildScene';

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [PreloadScene, StarterSelectScene, TownScene, WildScene]
};

const game = new Phaser.Game(config);
