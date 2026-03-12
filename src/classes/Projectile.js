import Phaser from 'phaser';
import { moveData } from '../data/moveData';

// 通用弹道类 - 用于招式弹道和精灵球
export default class Projectile extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type, data) {
        // 使用 graphics 生成纹理
        const textureKey = `proj_${type}_${Date.now()}`;
        const size = type === 'ball' ? 10 : 12;

        // 检查是否已有同类纹理
        if (!scene.textures.exists(`proj_${type}`)) {
            const g = scene.add.graphics();
            const color = data.color || 0xffffff;
            g.fillStyle(color, 1);
            g.fillCircle(size, size, size);
            if (type === 'ball') {
                // 精灵球样式：上半红色，下半白色，中间线
                g.clear();
                g.fillStyle(data.color || 0xff0000, 1);
                g.fillCircle(size, size, size);
                g.fillStyle(0xffffff, 1);
                g.fillRect(0, size, size * 2, size);
                g.fillStyle(0x333333, 1);
                g.fillRect(0, size - 1, size * 2, 2);
                g.fillStyle(0xffffff, 1);
                g.fillCircle(size, size, 3);
            }
            g.generateTexture(`proj_${type}`, size * 2, size * 2);
            g.destroy();
        }

        super(scene, x, y, `proj_${type}`);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.projectileType = type; // 'move' or 'ball'
        this.data_extra = data;
        this.setDepth(8);
        this.setDisplaySize(size * 2, size * 2);

        // 存活时间
        this.lifespan = 3000;
        this.spawnTime = Date.now();
    }

    // 发射到某个方向
    fire(targetX, targetY, speed) {
        const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        this.body.setVelocity(vx, vy);
        this.rotation = angle;

        // 精灵球旋转
        if (this.projectileType === 'ball') {
            this.scene.tweens.add({
                targets: this,
                angle: 720,
                duration: 1000,
                repeat: -1
            });
        }
    }

    update() {
        // 超时自动销毁
        if (Date.now() - this.spawnTime > this.lifespan) {
            this.destroy();
        }
    }
}

// 创建招式弹道（不自动发射，调用方需要在加入物理组后手动调用 fire）
export function createMoveProjectile(scene, x, y, moveKey, targetX, targetY, autoFire = false) {
    const move = moveData[moveKey];
    if (!move || !move.projectile) return null;

    const proj = new Projectile(scene, x, y, 'move', {
        moveKey,
        color: move.color,
        power: move.power
    });

    // 存储发射参数，供后续调用
    proj._fireTarget = { x: targetX, y: targetY, speed: move.speed };

    if (autoFire) {
        proj.fire(targetX, targetY, move.speed);
    }
    return proj;
}

// 创建精灵球弹道（不自动发射）
export function createBallProjectile(scene, x, y, ballKey, targetX, targetY, ballData, autoFire = false) {
    const proj = new Projectile(scene, x, y, 'ball', {
        ballKey,
        color: ballData.color,
        catchRate: ballData.catchRate
    });

    proj._fireTarget = { x: targetX, y: targetY, speed: 300 };

    if (autoFire) {
        proj.fire(targetX, targetY, 300);
    }
    return proj;
}
