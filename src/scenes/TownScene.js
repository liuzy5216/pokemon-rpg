import Phaser from 'phaser';
import DialogBox from '../ui/DialogBox';
import { storyData } from '../data/storyData';
import { itemData, shopInventory } from '../data/itemData';

export default class TownScene extends Phaser.Scene {
    constructor() {
        super('TownScene');
    }

    create() {
        const { width, height } = this.cameras.main;
        const player = this.registry.get('player');

        // === 绘制镇子地图 ===
        // 草地背景
        // === 草地背景 ===
        this.add.rectangle(width / 2, height / 2, width, height, 0x6ab859);
        // 草地纹理
        for (let i = 0; i < 30; i++) {
            const gx = Phaser.Math.Between(0, width);
            const gy = Phaser.Math.Between(0, height);
            this.add.rectangle(gx, gy, Phaser.Math.Between(30, 80), Phaser.Math.Between(30, 80),
                Phaser.Math.Between(0x5aa849, 0x7ac869), 0.3);
        }

        // === 道路（砖石路面）===
        // 纵向主路
        this.add.rectangle(width / 2, height / 2, 90, height, 0xc8b07a);
        this.add.rectangle(width / 2, height / 2, 86, height, 0xd4bc86);
        // 横向路
        this.add.rectangle(width / 2, height / 2, width, 65, 0xc8b07a);
        this.add.rectangle(width / 2, height / 2, width, 61, 0xd4bc86);
        // 路面砖纹
        for (let y = 0; y < height; y += 20) {
            this.add.rectangle(width / 2, y, 86, 1, 0xb8a06a, 0.3);
        }
        for (let x = 0; x < width; x += 20) {
            this.add.rectangle(x, height / 2, 1, 61, 0xb8a06a, 0.3);
        }

        // === 装饰 - 栅栏 ===
        for (let x = 20; x < width; x += 30) {
            if (Math.abs(x - width / 2) < 50) continue;
            this.add.rectangle(x, 12, 4, 20, 0x886644);
            this.add.rectangle(x, 5, 8, 3, 0x997755);
        }

        // === 装饰 - 花丛 ===
        const flowerColors = [0xff6688, 0xffaa44, 0xff44aa, 0xffff44, 0x44aaff];
        for (let i = 0; i < 20; i++) {
            const fx = Phaser.Math.Between(20, width - 20);
            const fy = Phaser.Math.Between(height - 60, height - 30);
            const fc = Phaser.Math.RND.pick(flowerColors);
            this.add.circle(fx, fy, 4, fc);
            this.add.circle(fx, fy, 2, 0xffff88);
        }

        // 建筑物
        this.buildings = [];

        // 宝可梦中心
        const pokecenter = this.createFancyBuilding(200, 180, 130, 90, {
            wallColor: 0xffeeee, roofColor: 0xcc3333, doorColor: 0x884422,
            name: '宝可梦中心', icon: '❤️'
        });
        pokecenter.npcType = 'nurse';

        // 商店
        const shop = this.createFancyBuilding(600, 180, 130, 90, {
            wallColor: 0xeeeeff, roofColor: 0x3366cc, doorColor: 0x884422,
            name: '友好商店', icon: '🛒'
        });
        shop.npcType = 'shop';

        // 博士研究所
        const lab = this.createFancyBuilding(400, 460, 150, 100, {
            wallColor: 0xeeddcc, roofColor: 0x886644, doorColor: 0x664422,
            name: '大木研究所', icon: '🔬'
        });
        lab.npcType = 'guide';

        // NPC们
        this.createFancyNPC(150, 340, { hair: 0xaa6633, shirt: 0xff8866, pants: 0x4466aa, name: '镇民', dialogKey: 'villager1' });
        this.createFancyNPC(650, 370, { hair: 0x333333, shirt: 0x4488ff, pants: 0x333355, name: '训练师', dialogKey: 'villager2' });

        // === 玩家角色（训练师）===
        this.createTrainerTexture();
        this.player_sprite = this.physics.add.sprite(width / 2, height / 2, 'trainer');
        this.player_sprite.setCollideWorldBounds(true);
        this.player_sprite.setDepth(10);
        this.player_sprite.setDisplaySize(28, 44);

        // === 出口标志（必须在player_sprite之后创建，overlap才能生效）===
        this.createExit(width / 2, 10, 'route1', '→ 1号道路');

        // 物理碰撞
        this.buildings.forEach(b => {
            this.physics.add.collider(this.player_sprite, b);
        });

        // === 键盘（使用原生DOM事件，避免Phaser按键状态卡住）===
        this.keysDown = {};
        this._onKeyDown = (e) => {
            this.keysDown[e.code] = true;
            // 阻止方向键和空格滚动页面
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        };
        this._onKeyUp = (e) => {
            this.keysDown[e.code] = false;
        };
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);

        // 场景关闭时清理监听器
        this.events.on('shutdown', () => {
            window.removeEventListener('keydown', this._onKeyDown);
            window.removeEventListener('keyup', this._onKeyUp);
        });

        // === 对话框 ===
        this.dialog = new DialogBox(this);

        // === UI ===
        this.moneyText = this.add.text(width - 10, 10, `💰 ${player.money}`, {
            font: '16px Arial', fill: '#ffdd00',
            stroke: '#000000', strokeThickness: 2
        });
        this.moneyText.setOrigin(1, 0).setDepth(90);

        this.hintText = this.add.text(width / 2, height - 15,
            'WASD移动 | 靠近建筑按Enter互动 | 走到顶部出口离开镇子', {
            font: '12px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 2
        });
        this.hintText.setOrigin(0.5, 0.5).setDepth(90);

        // 队伍信息
        this.partyText = this.add.text(10, 10, '', {
            font: '12px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 2
        });
        this.partyText.setDepth(90);

        this.shopOpen = false;
        // Enter键互动（追踪上一帧状态实现JustDown）
        this._enterWasDown = false;
    }

    createFancyBuilding(x, y, w, h, options) {
        const { wallColor, roofColor, doorColor, name, icon } = options;
        const container = this.add.container(x, y);

        // 阴影
        this.add.rectangle(x + 4, y + 4, w, h, 0x000000, 0.2);

        // 墙壁主体
        const wall = this.add.rectangle(x, y, w, h, wallColor);
        wall.setStrokeStyle(2, 0x555555);

        // 屋顶（三角形 + 横条）
        const roofY = y - h / 2;
        const roofGraphics = this.add.graphics();
        roofGraphics.fillStyle(roofColor, 1);
        roofGraphics.fillTriangle(
            x - w / 2 - 10, roofY,
            x + w / 2 + 10, roofY,
            x, roofY - 35
        );
        roofGraphics.lineStyle(2, 0x333333, 1);
        roofGraphics.strokeTriangle(
            x - w / 2 - 10, roofY,
            x + w / 2 + 10, roofY,
            x, roofY - 35
        );
        // 屋顶横梁
        this.add.rectangle(x, roofY, w + 24, 6, roofColor).setStrokeStyle(1, 0x333333);

        // 门
        const doorW = 18, doorH = 28;
        this.add.rectangle(x, y + h / 2 - doorH / 2, doorW, doorH, doorColor).setStrokeStyle(1, 0x333333);
        // 门把手
        this.add.circle(x + 5, y + h / 2 - doorH / 2, 2, 0xffcc00);

        // 窗户（左右各一个）
        const winOffsetX = w / 4;
        for (const side of [-1, 1]) {
            const wx = x + side * winOffsetX;
            const wy = y - 5;
            this.add.rectangle(wx, wy, 20, 18, 0x88ccff).setStrokeStyle(1, 0x555555);
            // 窗格
            this.add.rectangle(wx, wy, 1, 18, 0x555555);
            this.add.rectangle(wx, wy, 20, 1, 0x555555);
            // 窗帘效果
            this.add.rectangle(wx, wy - 7, 20, 4, roofColor, 0.6);
        }

        // 标签
        const label = this.add.text(x, roofY - 42, `${icon} ${name}`, {
            font: 'bold 13px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        });
        label.setOrigin(0.5, 0.5);

        // 物理碰撞体
        this.physics.add.existing(wall, true);
        this.buildings = this.buildings || [];
        this.buildings.push(wall);
        wall.label = name;
        return wall;
    }

    createFancyNPC(x, y, options) {
        const { hair, shirt, pants, name, dialogKey } = options;

        // 身体（躯干）
        const body = this.add.rectangle(x, y, 16, 20, shirt);
        body.setStrokeStyle(1, 0x333333);

        // 裤子
        this.add.rectangle(x, y + 14, 16, 10, pants).setStrokeStyle(1, 0x333333);

        // 头
        this.add.circle(x, y - 16, 10, 0xffddbb).setStrokeStyle(1, 0xccaa88);

        // 头发
        const hairGfx = this.add.graphics();
        hairGfx.fillStyle(hair, 1);
        hairGfx.fillEllipse(x, y - 22, 22, 12);

        // 眼睛
        this.add.circle(x - 3, y - 17, 1.5, 0x222222);
        this.add.circle(x + 3, y - 17, 1.5, 0x222222);

        // 脚
        this.add.rectangle(x - 4, y + 22, 6, 4, 0x664422).setStrokeStyle(1, 0x333333);
        this.add.rectangle(x + 4, y + 22, 6, 4, 0x664422).setStrokeStyle(1, 0x333333);

        // 名字标签
        const label = this.add.text(x, y - 34, name, {
            font: 'bold 10px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 2
        });
        label.setOrigin(0.5, 0.5);

        // NPC呼吸动画
        this.tweens.add({
            targets: body,
            scaleY: 1.05,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 物理和交互
        body.dialogKey = dialogKey;
        body.npcName = name;
        this.buildings.push(body);
        this.physics.add.existing(body, true);
        return body;
    }

    createTrainerTexture() {
        if (this.textures.exists('trainer')) return;

        const gfx = this.add.graphics();
        // 帽子
        gfx.fillStyle(0xcc2222, 1);
        gfx.fillRect(6, 0, 16, 6);
        gfx.fillRect(4, 4, 20, 4);
        // 帽檐
        gfx.fillStyle(0x222222, 1);
        gfx.fillRect(2, 8, 24, 3);
        // 头发
        gfx.fillStyle(0x333333, 1);
        gfx.fillRect(6, 8, 4, 6);
        gfx.fillRect(18, 8, 4, 6);
        // 脸
        gfx.fillStyle(0xffddbb, 1);
        gfx.fillRect(8, 8, 12, 10);
        // 眼睛
        gfx.fillStyle(0x222222, 1);
        gfx.fillRect(10, 12, 3, 3);
        gfx.fillRect(16, 12, 3, 3);
        // 身体（夹克）
        gfx.fillStyle(0x3366cc, 1);
        gfx.fillRect(6, 18, 16, 14);
        // 夹克细节
        gfx.fillStyle(0x2255aa, 1);
        gfx.fillRect(12, 18, 4, 14);
        // 手臂
        gfx.fillStyle(0x3366cc, 1);
        gfx.fillRect(2, 20, 4, 10);
        gfx.fillRect(22, 20, 4, 10);
        // 手
        gfx.fillStyle(0xffddbb, 1);
        gfx.fillRect(2, 30, 4, 3);
        gfx.fillRect(22, 30, 4, 3);
        // 裤子
        gfx.fillStyle(0x444466, 1);
        gfx.fillRect(7, 32, 6, 10);
        gfx.fillRect(15, 32, 6, 10);
        // 鞋子
        gfx.fillStyle(0xcc2222, 1);
        gfx.fillRect(6, 42, 7, 3);
        gfx.fillRect(15, 42, 7, 3);

        gfx.generateTexture('trainer', 28, 45);
        gfx.destroy();
    }

    createExit(x, y, targetRoute, label) {
        const exit = this.add.rectangle(x, y, 100, 20, 0xffaa00, 0.5);
        exit.targetRoute = targetRoute;
        this.physics.add.existing(exit, true);

        const exitLabel = this.add.text(x, y, label, {
            font: '12px Arial', fill: '#ffff00',
            stroke: '#000000', strokeThickness: 2
        });
        exitLabel.setOrigin(0.5, 0.5);

        // 检测重叠
        this.physics.add.overlap(this.player_sprite, exit, () => {
            this.exitOverlap = targetRoute;
        });
    }

    update() {
        // 金钱始终更新（商店内也要能看到变化）
        const player = this.registry.get('player');
        this.moneyText.setText(`💰 ${player.money}`);

        if (this.dialog.isVisible || this.shopOpen) {
            this.player_sprite.body.setVelocity(0, 0);
            return;
        }

        const speed = 200;
        let vx = 0, vy = 0;

        if (this.keysDown['KeyA']) vx = -speed;
        else if (this.keysDown['KeyD']) vx = speed;
        if (this.keysDown['KeyW']) vy = -speed;
        else if (this.keysDown['KeyS']) vy = speed;

        this.player_sprite.body.setVelocity(vx, vy);
        if (vx !== 0 && vy !== 0) {
            this.player_sprite.body.velocity.normalize().scale(speed);
        }

        let partyStr = '队伍：';
        player.party.forEach((p, i) => {
            partyStr += `[${i + 1}]${p.nickname} Lv${p.level} `;
        });
        this.partyText.setText(partyStr);

        // Enter互动（手动实现JustDown）
        const enterDown = this.keysDown['Enter'];
        if (enterDown && !this._enterWasDown) {
            this.checkInteraction();
        }
        this._enterWasDown = enterDown;

        // 检查出口
        if (this.exitOverlap && this.keysDown['KeyW']) {
            this.goToWild(this.exitOverlap);
        }
        this.exitOverlap = null;
    }

    checkInteraction() {
        const px = this.player_sprite.x;
        const py = this.player_sprite.y;
        const player = this.registry.get('player');

        for (const b of this.buildings) {
            const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
            if (dist < 80) {
                if (b.npcType === 'nurse') {
                    player.healAll();
                    this.dialog.show(storyData.townNPC.nurse);
                    return;
                }
                if (b.npcType === 'shop') {
                    this.openShop();
                    return;
                }
                if (b.npcType === 'guide') {
                    this.dialog.show(storyData.townNPC.guide);
                    return;
                }
                if (b.dialogKey) {
                    this.dialog.show(storyData.townNPC[b.dialogKey]);
                    return;
                }
            }
        }
    }

    openShop() {
        this.shopOpen = true;
        const { width, height } = this.cameras.main;
        const player = this.registry.get('player');

        // 商店背景
        const bg = this.add.rectangle(width / 2, height / 2, 500, 400, 0x222222, 0.95);
        bg.setStrokeStyle(3, 0xffaa00);
        bg.setDepth(95);

        const title = this.add.text(width / 2, height / 2 - 170, '友好商店', {
            font: '24px Arial', fill: '#ffaa00'
        });
        title.setOrigin(0.5, 0.5).setDepth(96);

        const shopElements = [bg, title];

        // 所有可购买物品
        const allItems = [...shopInventory.balls, ...shopInventory.medicine, ...shopInventory.special];
        let yPos = height / 2 - 130;

        allItems.forEach((key) => {
            const item = itemData[key];
            if (item.price <= 0) return; // 不出售的

            const row = this.add.rectangle(width / 2, yPos, 450, 28, 0x333333, 0.8);
            row.setStrokeStyle(1, 0x555555);
            row.setDepth(96);
            row.setInteractive();

            const nameText = this.add.text(width / 2 - 200, yPos, `${item.name}`, {
                font: '13px Arial', fill: '#ffffff'
            });
            nameText.setOrigin(0, 0.5).setDepth(97);

            const descText = this.add.text(width / 2 - 30, yPos, item.description, {
                font: '11px Arial', fill: '#aaaaaa'
            });
            descText.setOrigin(0, 0.5).setDepth(97);

            const priceText = this.add.text(width / 2 + 200, yPos, `💰${item.price}`, {
                font: '13px Arial', fill: '#ffdd00'
            });
            priceText.setOrigin(1, 0.5).setDepth(97);

            row.on('pointerover', () => row.setFillStyle(0x555555, 0.9));
            row.on('pointerout', () => row.setFillStyle(0x333333, 0.8));
            row.on('pointerdown', () => {
                if (player.buyItem(key, item.price)) {
                    this.showFloatText(width / 2, yPos - 15, `购买了 ${item.name}!`, '#00ff00');
                } else {
                    this.showFloatText(width / 2, yPos - 15, '金钱不足！', '#ff4444');
                }
            });

            shopElements.push(row, nameText, descText, priceText);
            yPos += 32;
        });

        // 关闭按钮
        const closeBtn = this.add.text(width / 2, height / 2 + 170, '[ 关闭商店 ]', {
            font: '18px Arial', fill: '#ff6666'
        });
        closeBtn.setOrigin(0.5, 0.5).setDepth(96);
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', () => {
            shopElements.forEach(e => e.destroy());
            closeBtn.destroy();
            this.shopOpen = false;
        });
        shopElements.push(closeBtn);
    }

    showFloatText(x, y, text, color) {
        const ft = this.add.text(x, y, text, {
            font: '14px Arial', fill: color,
            stroke: '#000000', strokeThickness: 2
        });
        ft.setOrigin(0.5, 0.5).setDepth(100);
        this.tweens.add({
            targets: ft, y: y - 30, alpha: 0,
            duration: 1000,
            onComplete: () => ft.destroy()
        });
    }

    goToWild(routeKey) {
        this.registry.set('currentRoute', routeKey);
        this.scene.start('WildScene');
    }
}
