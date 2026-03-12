import Phaser from 'phaser';
import { pokemonData } from '../data/pokemonData';

export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(240, 270, 320, 50);

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        const loadingText = this.make.text({
            x: width / 2, y: height / 2 - 80,
            text: '宝可梦 冒险之旅',
            style: { font: 'bold 32px Arial', fill: '#ffdd00', stroke: '#000000', strokeThickness: 3 }
        });
        loadingText.setOrigin(0.5, 0.5);

        const subText = this.make.text({
            x: width / 2, y: height / 2 - 50,
            text: 'Loading...',
            style: { font: '16px Arial', fill: '#ffffff' }
        });
        subText.setOrigin(0.5, 0.5);

        const percentText = this.make.text({
            x: width / 2, y: height / 2 - 5,
            text: '0%',
            style: { font: '18px monospace', fill: '#ffffff' }
        });
        percentText.setOrigin(0.5, 0.5);

        this.load.on('progress', function (value) {
            percentText.setText(parseInt(value * 100) + '%');
            progressBar.clear();
            progressBar.fillStyle(0xffdd00, 1);
            progressBar.fillRect(250, 280, 300 * value, 30);
        });

        this.load.on('complete', function () {
            progressBar.destroy();
            progressBox.destroy();
            subText.destroy();
            percentText.destroy();
        });

        // 加载所有宝可梦精灵图
        for (const [key, data] of Object.entries(pokemonData)) {
            this.load.image(key, `assets/sprites/characters/pokemon/${data.sprite}`);
        }
    }

    create() {
        this.scene.start('StarterSelectScene');
    }
}
