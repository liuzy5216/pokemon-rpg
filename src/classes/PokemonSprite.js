import Phaser from 'phaser';
import { pokemonData, getGameSize } from '../data/pokemonData';

export default class PokemonSprite extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, pokemonInstance, isPlayerControlled = false) {
        const speciesKey = pokemonInstance.speciesKey;
        super(scene, x, y, speciesKey);

        this.pokemonInstance = pokemonInstance;
        this.speciesKey = speciesKey;
        this.speciesData = pokemonData[speciesKey];
        this.isPlayerControlled = isPlayerControlled;

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // 设置大小
        const displaySize = getGameSize(speciesKey, 100);
        this.displaySize = Math.max(displaySize, 24);
        this.setDisplaySize(this.displaySize, this.displaySize);

        this.body.setCollideWorldBounds(true);
        this.setDepth(5);

        // 移动
        this.moveSpeed = 80 + pokemonInstance.speed * 1.5;
        this.isMoving = false;
        this.walkTween = null;

        // 冷却时间追踪
        this.moveCooldowns = {};

        // 状态效果
        this.statusEffect = null;
        this.dizzyIcon = null;
        this.faintedTimer = null;

        // 血条
        this.createHpBar();
    }

    createHpBar() {
        const barWidth = Math.max(this.displaySize, 30);
        this.hpBarBg = this.scene.add.rectangle(this.x, this.y - this.displaySize / 2 - 10, barWidth, 5, 0x333333);
        this.hpBarFg = this.scene.add.rectangle(this.x, this.y - this.displaySize / 2 - 10, barWidth, 5, 0x00ff00);
        this.hpBarBg.setDepth(10);
        this.hpBarFg.setDepth(11);

        // 等级标签
        this.levelText = this.scene.add.text(this.x, this.y - this.displaySize / 2 - 20,
            `Lv.${this.pokemonInstance.level}`, {
            font: '10px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 2
        });
        this.levelText.setOrigin(0.5, 0.5);
        this.levelText.setDepth(11);
    }

    updateHpBar() {
        if (!this.hpBarBg || !this.hpBarFg) return;
        const barWidth = Math.max(this.displaySize, 30);
        const hpPercent = this.pokemonInstance.currentHp / this.pokemonInstance.maxHp;

        this.hpBarBg.setPosition(this.x, this.y - this.displaySize / 2 - 10);
        this.hpBarFg.setPosition(
            this.x - barWidth * (1 - hpPercent) / 2,
            this.y - this.displaySize / 2 - 10
        );
        this.hpBarFg.setSize(barWidth * hpPercent, 5);

        // 颜色
        if (hpPercent > 0.5) this.hpBarFg.setFillStyle(0x00ff00);
        else if (hpPercent > 0.2) this.hpBarFg.setFillStyle(0xffff00);
        else this.hpBarFg.setFillStyle(0xff0000);

        this.levelText.setPosition(this.x, this.y - this.displaySize / 2 - 20);
        this.levelText.setText(`Lv.${this.pokemonInstance.level}`);
    }

    // 移动控制
    moveInDirection(dx, dy) {
        if (!this.body) return;
        if (this.pokemonInstance.fainted) return;
        if (this.pokemonInstance.status === 'sleep' || this.pokemonInstance.status === 'freeze') {
            this.stopMoving();
            return;
        }

        if (dx === 0 && dy === 0) {
            this.stopMoving();
            return;
        }

        let speed = this.moveSpeed;
        if (this.pokemonInstance.status === 'paralyze') speed *= 0.5;

        this.body.setVelocity(dx * speed, dy * speed);
        if (dx < 0) this.flipX = true;
        else if (dx > 0) this.flipX = false;
        if (!this.isMoving) {
            this.isMoving = true;
            this.startWalkEffect();
        }
    }

    stopMoving() {
        if (this.body) this.body.setVelocity(0, 0);
        if (this.isMoving) {
            this.isMoving = false;
            this.stopWalkEffect();
        }
    }

    startWalkEffect() {
        if (this.walkTween) this.walkTween.stop();
        const baseScaleX = this.displaySize / this.width;
        const baseScaleY = this.displaySize / this.height;
        this.walkTween = this.scene.tweens.add({
            targets: this,
            scaleX: baseScaleX * 1.06,
            scaleY: baseScaleY * 0.94,
            duration: 180,
            yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    stopWalkEffect() {
        if (this.walkTween) {
            this.walkTween.stop();
            const s = this.displaySize / this.width;
            this.setScale(s, s);
        }
    }

    // 检查招式是否可用（冷却完毕）
    canUseMove(moveKey) {
        const now = Date.now();
        return !this.moveCooldowns[moveKey] || now >= this.moveCooldowns[moveKey];
    }

    // 设置招式冷却
    setMoveCooldown(moveKey, cooldownMs) {
        this.moveCooldowns[moveKey] = Date.now() + cooldownMs;
    }

    // 获取招式冷却剩余百分比
    getMoveCooldownPercent(moveKey) {
        const now = Date.now();
        if (!this.moveCooldowns[moveKey] || now >= this.moveCooldowns[moveKey]) return 0;
        const move = require('../data/moveData').moveData[moveKey];
        const remaining = this.moveCooldowns[moveKey] - now;
        return remaining / move.cooldown;
    }

    // 受到伤害的视觉效果
    flashDamage() {
        this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 80,
            yoyo: true,
            repeat: 2,
            onComplete: () => { this.alpha = 1; }
        });
    }

    // 击倒效果
    showFainted() {
        this.pokemonInstance.fainted = true;
        this.stopMoving();
        this.body.setVelocity(0, 0);

        // 晕头转向标志
        if (!this.dizzyIcon) {
            this.dizzyIcon = this.scene.add.text(this.x, this.y - this.displaySize / 2 - 30, '💫', {
                font: '20px Arial'
            });
            this.dizzyIcon.setOrigin(0.5, 0.5);
            this.dizzyIcon.setDepth(15);

            // 旋转动画
            this.scene.tweens.add({
                targets: this.dizzyIcon,
                angle: 360,
                duration: 1500,
                repeat: -1
            });
        }

        // 精灵变灰
        this.setTint(0x666666);
        this.alpha = 0.8;

        // 30秒后消失
        this.faintedTimer = this.scene.time.delayedCall(30000, () => {
            this.destroyCompletely();
        });
    }

    // 完全销毁
    destroyCompletely() {
        if (this.hpBarBg) this.hpBarBg.destroy();
        if (this.hpBarFg) this.hpBarFg.destroy();
        if (this.levelText) this.levelText.destroy();
        if (this.dizzyIcon) this.dizzyIcon.destroy();
        if (this.faintedTimer) this.faintedTimer.remove();
        if (this.walkTween) this.walkTween.stop();
        this.destroy();
    }

    // 每帧更新
    update() {
        this.updateHpBar();
        if (this.dizzyIcon) {
            this.dizzyIcon.setPosition(this.x, this.y - this.displaySize / 2 - 30);
        }
    }
}
