import Phaser from 'phaser';
import PokemonSprite from '../classes/PokemonSprite';
import { pokemonData } from '../data/pokemonData';

export default class PokemonTestScene extends Phaser.Scene {
    constructor() {
        super('PokemonTestScene');
        this.pokemons = [];
        this.currentPokemonIndex = 0;
        this.activePokemon = null;
    }
    
    preload() {
        // 加载所有宝可梦精灵图
        Object.keys(pokemonData).forEach(pokemonName => {
            const data = pokemonData[pokemonName];
            this.load.image(pokemonName, `assets/sprites/characters/pokemon/${data.sprite}`);
        });
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 设置背景
        this.add.rectangle(width/2, height/2, width, height, 0x4a7c59);
        
        // 添加草地纹理
        for (let i = 0; i < 20; i++) {
            for (let j = 0; j < 15; j++) {
                const grass = this.add.rectangle(
                    i * 40 + 20, 
                    j * 40 + 20, 
                    35, 35, 
                    Phaser.Math.Between(0x5a8c69, 0x6a9c79)
                );
                grass.alpha = 0.3;
            }
        }
        
        // 标题
        const title = this.add.text(width/2, 30, '宝可梦行走动画测试', {
            font: '28px Arial',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });
        title.setOrigin(0.5, 0.5);
        
        // 创建所有宝可梦精灵
        const pokemonNames = Object.keys(pokemonData);
        let xPos = 100;
        let yPos = 150;
        
        pokemonNames.forEach((name, index) => {
            const pokemon = new PokemonSprite(this, xPos, yPos, name);
            this.pokemons.push(pokemon);
            
            // 显示宝可梦名称和实际高度
            const info = pokemonData[name];
            const label = this.add.text(xPos, yPos - 60, 
                `${info.nameEn}\n${info.height}m`, {
                font: '12px Arial',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2,
                align: 'center'
            });
            label.setOrigin(0.5, 0.5);
            
            // 让每个宝可梦随机移动
            this.time.addEvent({
                delay: Phaser.Math.Between(2000, 4000),
                callback: () => this.randomMove(pokemon),
                loop: true
            });
            
            xPos += 120;
            if (xPos > width - 100) {
                xPos = 100;
                yPos += 200;
            }
        });
        
        // 控制说明
        const instructions = this.add.text(width/2, height - 60, 
            '按 Space 键切换控制的宝可梦 | 方向键移动 | J 键跳跃', {
            font: '16px Arial',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        });
        instructions.setOrigin(0.5, 0.5);
        
        // 当前控制的宝可梦指示器
        this.selector = this.add.rectangle(0, 0, 80, 80);
        this.selector.setStroke(0xffff00, 4);
        this.selector.setFillStyle(0xffff00, 0.2);
        
        // 设置默认控制的宝可梦
        this.selectPokemon(0);
        
        // 键盘控制
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey('SPACE');
        this.jumpKey = this.input.keyboard.addKey('J');
        
        // 切换控制的宝可梦
        this.spaceKey.on('down', () => {
            this.currentPokemonIndex = (this.currentPokemonIndex + 1) % this.pokemons.length;
            this.selectPokemon(this.currentPokemonIndex);
        });
        
        // 跳跃
        this.jumpKey.on('down', () => {
            if (this.activePokemon) {
                this.activePokemon.jump();
            }
        });
        
        // ESC 返回主菜单
        const escKey = this.input.keyboard.addKey('ESC');
        escKey.on('down', () => {
            this.scene.start('MainMenuScene');
        });
    }
    
    update() {
        // 更新当前控制的宝可梦
        if (this.activePokemon) {
            this.activePokemon.update(this.cursors);
            
            // 更新选择器位置
            this.selector.x = this.activePokemon.x;
            this.selector.y = this.activePokemon.y;
        }
    }
    
    selectPokemon(index) {
        // 停止之前的宝可梦
        if (this.activePokemon) {
            this.activePokemon.stop();
        }
        
        // 选择新的宝可梦
        this.activePokemon = this.pokemons[index];
        const info = pokemonData[this.activePokemon.pokemonName];
        
        // 显示选中信息
        if (this.selectionText) this.selectionText.destroy();
        this.selectionText = this.add.text(400, 50, 
            `当前控制: ${info.nameEn} (${info.name})`, {
            font: '20px Arial',
            fill: '#ffff00',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.selectionText.setOrigin(0.5, 0.5);
    }
    
    randomMove(pokemon) {
        if (pokemon === this.activePokemon) return;  // 不影响玩家控制的宝可梦
        
        const directions = ['up', 'down', 'left', 'right', 'stop'];
        const direction = Phaser.Math.RND.pick(directions);
        
        if (direction === 'stop') {
            pokemon.stop();
        } else {
            pokemon.move(direction);
            
            // 一段时间后停止
            this.time.delayedCall(Phaser.Math.Between(500, 1500), () => {
                pokemon.stop();
            });
        }
        
        // 偶尔跳跃
        if (Math.random() < 0.2) {
            pokemon.jump();
        }
    }
}