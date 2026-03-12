import Phaser from 'phaser';
import { storyData } from '../data/storyData';
import { pokemonData } from '../data/pokemonData';
import DialogBox from '../ui/DialogBox';
import Pokemon from '../classes/Pokemon';
import Player from '../classes/Player';

export default class StarterSelectScene extends Phaser.Scene {
    constructor() {
        super('StarterSelectScene');
    }

    preload() {
        // 加载御三家精灵图
        for (const key of ['bulbasaur', 'charmander', 'squirtle']) {
            this.load.image(key, `assets/sprites/characters/pokemon/${pokemonData[key].sprite}`);
        }
    }

    create() {
        const { width, height } = this.cameras.main;

        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        // 先显示开场剧情
        this.dialog = new DialogBox(this);
        this.dialog.show(storyData.intro, () => {
            this.showStarters();
        });
    }

    showStarters() {
        const { width, height } = this.cameras.main;

        const title = this.add.text(width / 2, 50, '选择你的第一只宝可梦', {
            font: '28px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        });
        title.setOrigin(0.5, 0.5);

        const starters = [
            { key: 'bulbasaur', x: width / 4, color: 0x78c850, label: '草' },
            { key: 'charmander', x: width / 2, color: 0xf08030, label: '火' },
            { key: 'squirtle', x: width * 3 / 4, color: 0x6890f0, label: '水' }
        ];

        starters.forEach(({ key, x, color, label }) => {
            const data = pokemonData[key];

            // 底座
            const base = this.add.rectangle(x, height / 2 + 30, 150, 200, color, 0.2);
            base.setStrokeStyle(3, color);
            base.setInteractive();

            // 精灵
            const sprite = this.add.image(x, height / 2 - 10, key);
            sprite.setDisplaySize(80, 80);

            // 名字
            this.add.text(x, height / 2 + 50, data.name, {
                font: '20px Arial', fill: '#ffffff'
            }).setOrigin(0.5, 0.5);

            // 属性
            this.add.text(x, height / 2 + 75, `${label}属性`, {
                font: '14px Arial', fill: '#aaaaaa'
            }).setOrigin(0.5, 0.5);

            // 基础属性
            this.add.text(x, height / 2 + 100,
                `HP:${data.baseStats.hp} 攻:${data.baseStats.attack}\n防:${data.baseStats.defense} 速:${data.baseStats.speed}`, {
                font: '11px Arial', fill: '#cccccc', align: 'center'
            }).setOrigin(0.5, 0.5);

            // 悬停效果
            base.on('pointerover', () => {
                base.setFillStyle(color, 0.4);
                sprite.setDisplaySize(90, 90);
            });
            base.on('pointerout', () => {
                base.setFillStyle(color, 0.2);
                sprite.setDisplaySize(80, 80);
            });

            // 选择
            base.on('pointerdown', () => {
                this.selectStarter(key);
            });
        });
    }

    selectStarter(key) {
        // 创建玩家
        const player = new Player();
        const starter = new Pokemon(key, 5);
        player.addPokemon(starter);

        // 存储到全局
        this.registry.set('player', player);

        // 显示选择后的对话
        const messages = [
            ...storyData.starterSelect[key],
            ...storyData.afterStarter
        ];
        this.dialog.show(messages, () => {
            this.scene.start('TownScene');
        });
    }
}
