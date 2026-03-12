import Phaser from 'phaser';
import { SPRITE_CONFIG, ANIMATIONS } from '../../assets/sprites/characters/sprite-config.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.player = null;
        this.cursors = null;
        this.playerSpeed = 160;
        this.isMoving = false;
        this.currentDirection = 'down';
    }

    create() {
        // 背景
        this.add.rectangle(400, 300, 800, 600, 0x228b22);
        
        // 创建动画
        this.createPlayerAnimations();
        
        // 创建玩家精灵
        this.player = this.add.sprite(400, 300, 'player-spritesheet');
        this.player.setFrame(1); // 默认向下静止帧
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.body.setSize(24, 24, true); // 设置碰撞体积
        
        // 输入控制
        this.cursors = this.input.keyboard.createCursorKeys();
        
        const escKey = this.input.keyboard.addKey('ESC');
        escKey.on('down', () => {
            this.scene.start('MainMenuScene');
        });
        
        const infoText = this.add.text(10, 10, 'ESC: Return to Menu\nArrow Keys: Move', {
            font: '16px Arial',
            fill: '#ffffff',
            lineSpacing: 5
        });
    }
    
    createPlayerAnimations() {
        // 创建所有动画
        Object.entries(ANIMATIONS).forEach(([key, config]) => {
            // 检查动画是否已存在，避免重复创建
            if (!this.anims.exists(key)) {
                this.anims.create({
                    key: key,
                    frames: this.anims.generateFrameNumbers('player-spritesheet', { 
                        frames: config.frames 
                    }),
                    frameRate: config.frameRate,
                    repeat: key.startsWith('walk') ? -1 : 0
                });
            }
        });
    }

    update() {
        const { left, right, up, down } = this.cursors;
        let velocityX = 0;
        let velocityY = 0;
        let newDirection = this.currentDirection;
        
        // 处理输入和移动
        if (left.isDown) {
            velocityX = -this.playerSpeed;
            newDirection = 'left';
        } else if (right.isDown) {
            velocityX = this.playerSpeed;
            newDirection = 'right';
        }
        
        if (up.isDown) {
            velocityY = -this.playerSpeed;
            newDirection = 'up';
        } else if (down.isDown) {
            velocityY = this.playerSpeed;
            newDirection = 'down';
        }
        
        // 设置速度
        this.player.body.setVelocity(velocityX, velocityY);
        
        // 对角线移动时规范化速度
        if (velocityX !== 0 && velocityY !== 0) {
            this.player.body.velocity.normalize().scale(this.playerSpeed);
        }
        
        // 处理动画
        const wasMoving = this.isMoving;
        this.isMoving = velocityX !== 0 || velocityY !== 0;
        
        if (this.isMoving) {
            // 更新方向和播放行走动画
            if (newDirection !== this.currentDirection || !wasMoving) {
                this.currentDirection = newDirection;
                this.player.anims.play(`walk_${newDirection}`, true);
            }
        } else {
            // 停止移动，播放静止动画
            if (wasMoving) {
                this.player.anims.play(`idle_${this.currentDirection}`, true);
            }
        }
    }
}