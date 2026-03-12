import Phaser from 'phaser';
import PokemonSprite from '../classes/PokemonSprite';
import Pokemon from '../classes/Pokemon';
import { pokemonData, wildAreas, expForLevel } from '../data/pokemonData';
import { moveData } from '../data/moveData';
import { itemData } from '../data/itemData';
import { storyData } from '../data/storyData';
import { createMoveProjectile, createBallProjectile } from '../classes/Projectile';
import HUD from '../ui/HUD';
import DialogBox from '../ui/DialogBox';

// === 区域常量 ===
const ZONE_W = 2400;
const ZONE_H = 1200;
const ROUTES = ['route1', 'route2', 'route3', 'route4', 'route5', 'route6', 'route7', 'route8', 'route9', 'legendary'];
const MAP_W = ZONE_W;
const MAP_H = ZONE_H * ROUTES.length; // 12000

const THEMES = {
    route1: { bg: 0x6aac59, tree: 0x338833, accent: 0x55cc55, name: '1号道路 · 新手森林' },
    route2: { bg: 0x7abb68, tree: 0x44aa44, accent: 0x88dd66, name: '2号道路 · 绿茵草原' },
    route3: { bg: 0x5a8a6a, tree: 0x336655, accent: 0x7799aa, name: '3号道路 · 迷雾山谷' },
    route4: { bg: 0x4a5a5a, tree: 0x334444, accent: 0x556677, name: '4号道路 · 暗影洞窟' },
    route5: { bg: 0x8a6a4a, tree: 0x664433, accent: 0xcc6633, name: '5号道路 · 火山地带' },
    route6: { bg: 0x8a9aaa, tree: 0x667788, accent: 0xaaccee, name: '6号道路 · 冰霜高原' },
    route7: { bg: 0x5a4a7a, tree: 0x443366, accent: 0x8866cc, name: '7号道路 · 龙之巢穴' },
    route8: { bg: 0x6a5a4a, tree: 0x554433, accent: 0xaa8866, name: '8号道路 · 冠军之路' },
    route9: { bg: 0x3a3a4a, tree: 0x222233, accent: 0x6655aa, name: '9号道路 · 终极试炼' },
    legendary: { bg: 0x2a2a3a, tree: 0x1a1a2a, accent: 0xaa88ff, name: '传说秘境' }
};

// 区域 i 的 Y 范围：zone 0(route1) 在最底部，zone 9(legendary) 在最顶部
function zoneYRange(i) {
    const yStart = MAP_H - (i + 1) * ZONE_H;
    const yEnd = MAP_H - i * ZONE_H;
    return { yStart, yEnd };
}

export default class WildScene extends Phaser.Scene {
    constructor() {
        super('WildScene');
    }

    preload() {
        for (const key of Object.keys(pokemonData)) {
            if (!this.textures.exists(key)) {
                this.load.image(key, `assets/sprites/characters/pokemon/${pokemonData[key].sprite}`);
            }
        }
    }

    create() {
        this.player = this.registry.get('player');
        const startRoute = this.registry.get('currentRoute') || 'route1';
        this.currentZoneIndex = Math.max(0, ROUTES.indexOf(startRoute));
        this.menuOpen = false;

        // 清理上一次场景残留引用（场景实例复用）
        this.playerSprite = null;

        // === 地图（所有区域一次性创建）===
        this.physics.world.setBounds(0, 0, MAP_W, MAP_H);
        this.createFullMap();

        // === 宝可梦中心（必须在玩家之前创建，setupPlayerPokemon需要引用）===
        this.pokeCenterWalls = this.physics.add.staticGroup();
        this.pokeCenters = [];
        this.createPokemonCenters();

        // === 玩家宝可梦 ===
        const { yEnd } = zoneYRange(this.currentZoneIndex);
        this.setupPlayerPokemon(MAP_W / 2, yEnd - 100);

        // === 返回镇子出口 ===
        this.createTownExit();

        // === 野生宝可梦 ===
        this.wildPokemons = [];
        this.wildSprites = [];
        this.projectiles = this.physics.add.group();
        this.ballProjectiles = this.physics.add.group();
        this.spawnWildPokemon(5);
        this.spawnTimer = this.time.addEvent({
            delay: 8000, callback: () => this.spawnWildPokemon(1), loop: true
        });

        // === 键盘 ===
        this.keysDown = {};
        this._prevKeysDown = {};
        this._onKeyDown = (e) => {
            this.keysDown[e.code] = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        };
        this._onKeyUp = (e) => { this.keysDown[e.code] = false; };
        this._onBlur = () => {
            this.keysDown = {};
            if (this.playerSprite && this.playerSprite.active) this.playerSprite.stopMoving();
        };
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
        window.addEventListener('blur', this._onBlur);
        this.events.on('shutdown', () => {
            window.removeEventListener('keydown', this._onKeyDown);
            window.removeEventListener('keyup', this._onKeyUp);
            window.removeEventListener('blur', this._onBlur);
        });

        // === HUD & 对话 ===
        this.hud = new HUD(this, this.player);
        this.dialog = new DialogBox(this);
        this.notifications = [];

        // 区域名显示（固定屏幕上方）
        const { width } = this.cameras.main;
        this.zoneLabel = this.add.text(width / 2, 50, '', {
            font: 'bold 18px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        }).setScrollFactor(0).setOrigin(0.5, 0).setDepth(90);
        this.updateZoneLabel();

        // 入场提示
        if (storyData.routeMessages[startRoute]) {
            this.dialog.show([storyData.routeMessages[startRoute]]);
        }

        // === 鼠标 ===
        this.input.on('pointerdown', (pointer) => {
            if (this.dialog.isVisible || this.menuOpen) return;
            if (pointer.leftButtonDown()) this.useCurrentMove(pointer);
            if (pointer.rightButtonDown()) this.useCurrentItem(pointer);
        });
        this.input.mouse.disableContextMenu();

        // === 摄像机 ===
        this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);
        this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
    }

    // ==================== 地图 ====================

    createFullMap() {
        for (let i = 0; i < ROUTES.length; i++) {
            const key = ROUTES[i];
            const t = THEMES[key];
            const { yStart, yEnd } = zoneYRange(i);

            // 背景
            this.add.rectangle(MAP_W / 2, yStart + ZONE_H / 2, MAP_W, ZONE_H, t.bg);

            // 地面纹理
            for (let j = 0; j < 15; j++) {
                const c = Phaser.Display.Color.IntegerToColor(t.bg);
                const s = Phaser.Math.Between(-15, 15);
                const nc = Phaser.Display.Color.GetColor(
                    Phaser.Math.Clamp(c.red + s, 0, 255),
                    Phaser.Math.Clamp(c.green + s, 0, 255),
                    Phaser.Math.Clamp(c.blue + s, 0, 255)
                );
                this.add.rectangle(
                    Phaser.Math.Between(0, MAP_W),
                    Phaser.Math.Between(yStart, yEnd),
                    Phaser.Math.Between(60, 200), Phaser.Math.Between(60, 200), nc, 0.3
                );
            }

            // 树
            for (let j = 0; j < 12; j++) {
                const tx = Phaser.Math.Between(60, MAP_W - 60);
                const ty = Phaser.Math.Between(yStart + 60, yEnd - 60);
                const sz = Phaser.Math.Between(12, 22);
                this.add.ellipse(tx + 3, ty + sz + 5, sz * 2.5, sz * 0.8, 0x000000, 0.15);
                this.add.rectangle(tx, ty + sz * 0.5, 6, sz, 0x664422);
                this.add.circle(tx, ty - sz * 0.3, sz + 4, t.tree);
                this.add.circle(tx - 5, ty - sz * 0.1, sz, t.tree);
                this.add.circle(tx + 5, ty - sz * 0.5, sz - 2, t.accent).setAlpha(0.6);
            }

            // 石头
            for (let j = 0; j < 6; j++) {
                const rx = Phaser.Math.Between(60, MAP_W - 60);
                const ry = Phaser.Math.Between(yStart + 60, yEnd - 60);
                const rs = Phaser.Math.Between(8, 18);
                this.add.ellipse(rx + 2, ry + 2, rs * 2, rs * 1.4, 0x000000, 0.15);
                this.add.ellipse(rx, ry, rs * 2, rs * 1.4, 0x777766);
                this.add.ellipse(rx - 2, ry - 2, rs, rs * 0.6, 0x999988, 0.4);
            }

            // 草丛
            for (let j = 0; j < 10; j++) {
                const gx = Phaser.Math.Between(100, MAP_W - 100);
                const gy = Phaser.Math.Between(yStart + 80, yEnd - 80);
                this.add.rectangle(gx, gy,
                    Phaser.Math.Between(50, 90), Phaser.Math.Between(50, 90),
                    t.accent, 0.25
                ).setStrokeStyle(1, t.accent, 0.4);
            }

            // 特殊装饰
            if (key === 'route5') {
                for (let j = 0; j < 3; j++) {
                    const lx = Phaser.Math.Between(300, MAP_W - 300);
                    const ly = Phaser.Math.Between(yStart + 200, yEnd - 200);
                    this.add.circle(lx, ly, 30, 0xff4400, 0.4);
                    this.add.circle(lx, ly, 20, 0xff6600, 0.5);
                }
            }
            if (key === 'route6') {
                for (let j = 0; j < 4; j++) {
                    const ix = Phaser.Math.Between(300, MAP_W - 300);
                    const iy = Phaser.Math.Between(yStart + 200, yEnd - 200);
                    this.add.rectangle(ix, iy, 40, 30, 0xcceeff, 0.5).setStrokeStyle(1, 0xaaddff);
                }
            }
            if (key === 'legendary') {
                for (let j = 0; j < 3; j++) {
                    const bx = Phaser.Math.Between(400, MAP_W - 400);
                    const by = Phaser.Math.Between(yStart + 200, yEnd - 200);
                    const beam = this.add.rectangle(bx, by - 100, 8, 200, 0xaa88ff, 0.3);
                    this.tweens.add({ targets: beam, alpha: { from: 0.1, to: 0.5 }, duration: 1500, yoyo: true, repeat: -1 });
                }
            }

            // 区域名（世界坐标，在区域顶部）
            this.add.text(MAP_W / 2, yStart + 30, t.name, {
                font: 'bold 22px Arial', fill: '#ffffff',
                stroke: '#000000', strokeThickness: 4
            }).setOrigin(0.5, 0.5).setDepth(2);

            // 区域分界线
            if (i > 0) {
                this.add.rectangle(MAP_W / 2, yEnd, MAP_W, 2, 0xffffff, 0.15);
            }
        }
    }

    // ==================== 宝可梦中心 ====================

    createPokemonCenters() {
        // 在每个区域交界处放一个宝可梦中心
        for (let i = 0; i < ROUTES.length; i++) {
            const { yStart, yEnd } = zoneYRange(i);
            // 放在区域底部（接近入口的地方）
            const pcX = 180;
            const pcY = yEnd - 80;
            this.buildPokeCenter(pcX, pcY, i);
        }
    }

    buildPokeCenter(x, y, zoneIndex) {
        const w = 100, h = 60;
        // 阴影
        this.add.rectangle(x + 3, y + 3, w, h, 0x000000, 0.2);
        // 墙壁
        const wall = this.add.rectangle(x, y, w, h, 0xffeeee);
        wall.setStrokeStyle(2, 0xcc3333);
        // 屋顶
        const gfx = this.add.graphics();
        gfx.fillStyle(0xcc3333, 1);
        gfx.fillTriangle(x - w / 2 - 8, y - h / 2, x + w / 2 + 8, y - h / 2, x, y - h / 2 - 22);
        gfx.lineStyle(2, 0x333333, 1);
        gfx.strokeTriangle(x - w / 2 - 8, y - h / 2, x + w / 2 + 8, y - h / 2, x, y - h / 2 - 22);
        this.add.rectangle(x, y - h / 2, w + 20, 4, 0xcc3333).setStrokeStyle(1, 0x333333);
        // 门
        this.add.rectangle(x, y + h / 2 - 10, 14, 20, 0x884422).setStrokeStyle(1, 0x333333);
        this.add.circle(x + 5, y + h / 2 - 10, 2, 0xffcc00);
        // 十字标志
        this.add.rectangle(x, y - 6, 4, 16, 0xcc3333);
        this.add.rectangle(x, y - 6, 16, 4, 0xcc3333);
        // 标签
        this.add.text(x, y - h / 2 - 28, '❤️ 宝可梦中心', {
            font: 'bold 11px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(2);

        // 物理碰撞
        this.pokeCenterWalls.add(wall);
        this.pokeCenters.push({ x, y, zoneIndex });
    }

    createTownExit() {
        const exitY = MAP_H - 10;
        this.add.rectangle(MAP_W / 2, exitY, 200, 24, 0xffaa00, 0.6).setStrokeStyle(2, 0xffcc00);
        this.add.text(MAP_W / 2, exitY, '← 返回真新镇', {
            font: 'bold 13px Arial', fill: '#ffff00', stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5, 0.5).setDepth(2);
        this.townExitY = exitY;
    }

    // ==================== 玩家 ====================

    setupPlayerPokemon(x, y) {
        const pokemon = this.player.getActivePokemon();
        if (!pokemon) return;
        if (this.playerSprite && this.playerSprite.active) this.playerSprite.destroyCompletely();
        this.playerSprite = new PokemonSprite(this, x, y, pokemon, true);
        this.playerSprite.setDepth(10);
        // 注册与宝可梦中心的碰撞
        if (this.pokeCenterWalls) {
            this.physics.add.collider(this.playerSprite, this.pokeCenterWalls);
        }
    }

    switchPlayerPokemon(index) {
        if (!this.player.switchPokemon(index)) {
            this.showNotification('无法切换！', '#ff4444');
            return;
        }
        const oldX = this.playerSprite.x, oldY = this.playerSprite.y;
        this.playerSprite.destroyCompletely();
        const pokemon = this.player.getActivePokemon();
        this.playerSprite = new PokemonSprite(this, oldX, oldY, pokemon, true);
        this.playerSprite.setDepth(10);
        this.physics.add.collider(this.playerSprite, this.pokeCenterWalls);
        this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);
        this.showNotification(`出发吧，${pokemon.nickname}！`, '#ffff00');
    }

    // ==================== 区域追踪 ====================

    getCurrentZoneIndex() {
        if (!this.playerSprite) return 0;
        return Phaser.Math.Clamp(Math.floor((MAP_H - this.playerSprite.y) / ZONE_H), 0, ROUTES.length - 1);
    }

    updateZoneLabel() {
        const t = THEMES[ROUTES[this.currentZoneIndex]];
        if (this.zoneLabel) this.zoneLabel.setText(t.name);
    }

    // ==================== 野生宝可梦 ====================

    spawnWildPokemon(count) {
        if (this.wildSprites.length >= 15) return;
        const zi = this.getCurrentZoneIndex();
        const area = wildAreas[ROUTES[zi]];
        if (!area) return;
        const { yStart, yEnd } = zoneYRange(zi);

        for (let i = 0; i < count; i++) {
            const totalWeight = area.spawns.reduce((s, sp) => s + sp.weight, 0);
            let roll = Math.random() * totalWeight;
            let chosen = area.spawns[0];
            for (const sp of area.spawns) { roll -= sp.weight; if (roll <= 0) { chosen = sp; break; } }

            const level = Phaser.Math.Between(chosen.levelRange[0], chosen.levelRange[1]);
            const wildPokemon = new Pokemon(chosen.pokemon, level, true);
            const x = Phaser.Math.Between(100, MAP_W - 100);
            const y = Phaser.Math.Between(yStart + 80, yEnd - 80);
            const wildSprite = new PokemonSprite(this, x, y, wildPokemon, false);

            this.setupWildAI(wildSprite);
            this.wildPokemons.push(wildPokemon);
            this.wildSprites.push(wildSprite);

            this.physics.add.overlap(this.projectiles, wildSprite, (proj, wild) => {
                this.onMoveHitWild(proj, wild);
            });
            this.physics.add.overlap(this.ballProjectiles, wildSprite, (ball, wild) => {
                this.onBallHitWild(ball, wild);
            });
        }
    }

    cleanupDistantPokemon() {
        const py = this.playerSprite.y;
        for (let i = this.wildSprites.length - 1; i >= 0; i--) {
            if (Math.abs(this.wildSprites[i].y - py) > ZONE_H * 2) {
                const ws = this.wildSprites[i];
                if (ws.aiTimer) ws.aiTimer.remove();
                ws.destroyCompletely();
                this.wildSprites.splice(i, 1);
                this.wildPokemons.splice(i, 1);
            }
        }
    }

    clearAllWildPokemon() {
        this.wildSprites.forEach(ws => { if (ws.aiTimer) ws.aiTimer.remove(); ws.destroyCompletely(); });
        this.wildSprites = [];
        this.wildPokemons = [];
    }

    setupWildAI(wildSprite) {
        wildSprite.aiTimer = this.time.addEvent({
            delay: Phaser.Math.Between(2000, 5000),
            callback: () => {
                if (wildSprite.pokemonInstance.fainted) return;
                const dist = Phaser.Math.Distance.Between(wildSprite.x, wildSprite.y, this.playerSprite.x, this.playerSprite.y);
                if (dist < 250) this.wildAttack(wildSprite);
                const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }, { dx: 0, dy: 0 }];
                const dir = Phaser.Math.RND.pick(dirs);
                wildSprite.moveInDirection(dir.dx, dir.dy);
                this.time.delayedCall(Phaser.Math.Between(500, 1500), () => { if (wildSprite.active) wildSprite.stopMoving(); });
            },
            loop: true
        });
    }

    wildAttack(wildSprite) {
        const wild = wildSprite.pokemonInstance;
        if (wild.fainted || wild.moves.length === 0) return;
        const moveKey = Phaser.Math.RND.pick(wild.moves);
        const move = moveData[moveKey];
        if (!move || !wildSprite.canUseMove(moveKey)) return;
        wildSprite.setMoveCooldown(moveKey, move.cooldown);

        if (move.projectile) {
            const proj = createMoveProjectile(this, wildSprite.x, wildSprite.y, moveKey, this.playerSprite.x, this.playerSprite.y, true);
            if (proj) {
                proj.isEnemyProjectile = true;
                proj.moveKey = moveKey;
                proj.owner = wild;
                this.physics.add.overlap(proj, this.playerSprite, (p) => this.onMoveHitPlayer(p));
            }
        } else {
            const dist = Phaser.Math.Distance.Between(wildSprite.x, wildSprite.y, this.playerSprite.x, this.playerSprite.y);
            if (dist < move.range + 30) this.applyDamageToPlayer(wild, moveKey);
        }
    }

    // ==================== 战斗系统 ====================

    useCurrentMove(pointer) {
        const pokemon = this.player.getActivePokemon();
        if (!pokemon || pokemon.fainted) return;
        const moveKey = this.player.getCurrentMove();
        const move = moveData[moveKey];
        if (!move || !this.playerSprite.canUseMove(moveKey)) return;

        if (Math.random() > move.accuracy) {
            this.showNotification('招式未命中！', '#aaaaaa');
            this.playerSprite.setMoveCooldown(moveKey, move.cooldown * 0.5);
            return;
        }
        this.playerSprite.setMoveCooldown(moveKey, move.cooldown);

        if (move.selfBuff) {
            for (const [stat, val] of Object.entries(move.selfBuff))
                pokemon.buffs[stat] = Math.min(1, pokemon.buffs[stat] + val);
            this.showNotification(`${pokemon.nickname} 使用了 ${move.name}！`, '#44ff44');
            return;
        }
        if (move.selfHeal) {
            pokemon.heal(pokemon.maxHp * move.selfHeal);
            this.showNotification(`${pokemon.nickname} 恢复了HP！`, '#44ff44');
            return;
        }

        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

        if (move.projectile) {
            const proj = createMoveProjectile(this, this.playerSprite.x, this.playerSprite.y, moveKey, worldPoint.x, worldPoint.y);
            if (proj) {
                proj.isEnemyProjectile = false;
                proj.moveKey = moveKey;
                proj.owner = pokemon;
                this.projectiles.add(proj);
                proj.fire(proj._fireTarget.x, proj._fireTarget.y, proj._fireTarget.speed);
            }
        } else if (move.aoe) {
            this.wildSprites.forEach(ws => {
                if (ws.pokemonInstance.fainted) return;
                const dist = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, ws.x, ws.y);
                if (dist < move.range + 50) this.applyDamageToWild(pokemon, moveKey, ws);
            });
        } else {
            let closest = null, closestDist = Infinity;
            this.wildSprites.forEach(ws => {
                if (ws.pokemonInstance.fainted) return;
                const dist = Phaser.Math.Distance.Between(this.playerSprite.x, this.playerSprite.y, ws.x, ws.y);
                if (dist < closestDist) { closestDist = dist; closest = ws; }
            });
            if (closest && closestDist < move.range + 40) this.applyDamageToWild(pokemon, moveKey, closest);
            else this.showNotification('攻击距离不够！', '#aaaaaa');
        }
    }

    onMoveHitWild(proj, wildSprite) {
        if (!proj.active || !wildSprite.active) return;
        if (wildSprite.data_extra && proj.pokemonInstance) [proj, wildSprite] = [wildSprite, proj];
        if (!wildSprite.pokemonInstance || wildSprite.pokemonInstance.fainted) return;
        const moveKey = proj.data_extra ? proj.data_extra.moveKey : proj.moveKey;
        if (!moveKey) return;
        this.applyDamageToWild(proj.owner || this.player.getActivePokemon(), moveKey, wildSprite);
        proj.destroy();
    }

    applyDamageToWild(attacker, moveKey, wildSprite) {
        const target = wildSprite.pokemonInstance;
        if (!target || target.fainted) return;
        const damage = attacker.calcDamage(moveKey, target);
        const move = moveData[moveKey];
        const fainted = target.takeDamage(damage);

        wildSprite.flashDamage();
        this.showDamageNumber(wildSprite.x, wildSprite.y, damage);

        if (move.poison && Math.random() < 0.3) target.status = 'poison';
        if (move.burnChance && Math.random() < move.burnChance) target.status = 'burn';
        if (move.paralyzeChance && Math.random() < move.paralyzeChance) target.status = 'paralyze';
        if (move.sleep) { target.status = 'sleep'; target.statusTimer = move.sleep; }
        if (move.debuff) {
            for (const [stat, val] of Object.entries(move.debuff))
                target.buffs[stat] = Math.max(-1, target.buffs[stat] + val);
        }

        if (fainted) {
            wildSprite.showFainted();
            this.showNotification(`野生 ${target.nickname} 被打倒了！`, '#ffaa00');
            const moneyGain = Math.floor(target.level * 8 + (pokemonData[target.speciesKey].expYield || 50) * 0.3);
            this.player.money += moneyGain;
            this.showNotification(`获得了 💰${moneyGain}！`, '#ffdd00');

            const result = attacker.gainExp(target.speciesKey, target.level);
            if (result.leveledUp) {
                this.showNotification(`${attacker.nickname} 升到了 Lv.${attacker.level}！`, '#ffff00');
                this.playerSprite.moveSpeed = 80 + attacker.speed * 1.5;
            }
            if (result.newMoves.length > 0) {
                result.newMoves.forEach(m => this.showNotification(`学会了 ${moveData[m].name}！`, '#44ffff'));
            }
            if (result.evolved) this.time.delayedCall(1000, () => this.handleEvolution());
        }
    }

    onMoveHitPlayer(proj) {
        if (!proj.active) return;
        this.applyDamageToPlayer(proj.owner, proj.moveKey);
        proj.destroy();
    }

    applyDamageToPlayer(attacker, moveKey) {
        const target = this.player.getActivePokemon();
        if (!target || target.fainted) return;
        const damage = attacker.calcDamage(moveKey, target);
        target.takeDamage(damage);
        this.playerSprite.flashDamage();
        this.showDamageNumber(this.playerSprite.x, this.playerSprite.y, damage, '#ff4444');

        if (target.fainted) {
            this.showNotification(`${target.nickname} 倒下了！`, '#ff4444');
            const alive = this.player.getFirstAlive();
            if (alive) {
                const ox = this.playerSprite.x, oy = this.playerSprite.y;
                this.time.delayedCall(500, () => {
                    this.setupPlayerPokemon(ox, oy);
                    this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);
                    this.showNotification(`去吧，${alive.nickname}！`, '#ffff00');
                });
            } else {
                this.showNotification('所有宝可梦都倒下了...返回镇子', '#ff0000');
                this.time.delayedCall(2000, () => {
                    this.player.healAll();
                    this.scene.start('TownScene');
                });
            }
        }
    }

    // ==================== 道具系统 ====================

    useCurrentItem(pointer) {
        const selected = this.player.getSelectedItem();
        if (!selected) return;
        const item = itemData[selected.key];
        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

        if (item.type === 'ball') {
            if (!this.player.useItem(selected.key)) return;
            const proj = createBallProjectile(this, this.playerSprite.x, this.playerSprite.y, selected.key, worldPoint.x, worldPoint.y, item);
            if (proj) {
                proj.ballKey = selected.key;
                proj.catchRate = item.catchRate;
                this.ballProjectiles.add(proj);
                proj.fire(proj._fireTarget.x, proj._fireTarget.y, proj._fireTarget.speed);
                this.wildSprites.forEach(ws => {
                    this.physics.add.overlap(proj, ws, (ball, wild) => this.onBallHitWild(ball, wild));
                });
            }
            this.showNotification(`投出了 ${item.name}！`, '#ffffff');
        } else if (item.type === 'medicine') {
            const pokemon = this.player.getActivePokemon();
            if (!pokemon) return;
            if (item.revive) {
                const f = this.player.party.find(p => p.fainted);
                if (f) { if (!this.player.useItem(selected.key)) return; f.revive(0.5); this.showNotification(`${f.nickname} 被复活了！`, '#44ff44'); }
                else this.showNotification('没有需要复活的宝可梦', '#aaaaaa');
            } else {
                if (pokemon.currentHp >= pokemon.maxHp) { this.showNotification('HP已满！', '#aaaaaa'); return; }
                if (!this.player.useItem(selected.key)) return;
                pokemon.heal(item.heal);
                this.showNotification(`${pokemon.nickname} 恢复了HP！`, '#44ff44');
            }
        } else if (item.type === 'special') {
            if (selected.key === 'rare_candy') {
                const pokemon = this.player.getActivePokemon();
                if (!pokemon || !this.player.useItem(selected.key)) return;
                pokemon.exp = expForLevel(pokemon.level + 1);
                const result = pokemon.gainExp(pokemon.speciesKey, 0);
                this.showNotification(`${pokemon.nickname} 升到了 Lv.${pokemon.level}！`, '#ffff00');
                if (result.evolved) this.handleEvolution();
            } else if (selected.key === 'escape_rope') {
                if (!this.player.useItem(selected.key)) return;
                this.scene.start('TownScene');
            }
        }
    }

    onBallHitWild(ball, wildSprite) {
        if (!ball.active || !wildSprite.active) return;
        if (wildSprite.data_extra && ball.pokemonInstance) [ball, wildSprite] = [wildSprite, ball];
        if (!wildSprite.pokemonInstance) return;
        if (!wildSprite.pokemonInstance.fainted) {
            this.showNotification('只能对被打倒的宝可梦使用精灵球！', '#ff6666');
            ball.destroy();
            return;
        }
        const catchProb = Pokemon.catchProbability(wildSprite.pokemonInstance, ball.data_extra.catchRate);
        ball.destroy();
        this.showNotification(`捕获概率: ${Math.floor(catchProb * 100)}%`, '#ffffff');

        if (Math.random() < catchProb) {
            const caught = wildSprite.pokemonInstance;
            caught.fainted = false;
            caught.currentHp = Math.floor(caught.maxHp * 0.5);
            caught.isWild = false;
            const added = this.player.addPokemon(caught);
            this.showNotification(added ? `成功捕获了 ${caught.nickname}！加入了队伍！` : `成功捕获了 ${caught.nickname}！送到了存储箱。`, '#44ff44');
            const active = this.player.getActivePokemon();
            if (active) active.gainExp(caught.speciesKey, caught.level);
            this.removeWildSprite(wildSprite);
        } else {
            this.showNotification('没有抓住...宝可梦挣脱了！', '#ff6666');
        }
    }

    removeWildSprite(wildSprite) {
        const idx = this.wildSprites.indexOf(wildSprite);
        if (idx >= 0) { this.wildSprites.splice(idx, 1); this.wildPokemons.splice(idx, 1); }
        if (wildSprite.aiTimer) wildSprite.aiTimer.remove();
        wildSprite.destroyCompletely();
    }

    // ==================== 进化 ====================

    handleEvolution() {
        const pokemon = this.player.getActivePokemon();
        if (!pokemon || !pokemon.species.evolution) return;
        const oldName = pokemon.nickname;
        const newKey = pokemon.species.evolution.to;
        this.dialog.show([`什么？${oldName} 正在进化！`, `恭喜！${oldName} 进化成了 ${pokemonData[newKey].name}！`], () => {
            pokemon.evolve();
            const ox = this.playerSprite.x, oy = this.playerSprite.y;
            this.playerSprite.destroyCompletely();
            this.playerSprite = new PokemonSprite(this, ox, oy, pokemon, true);
            this.playerSprite.setDepth(10);
            this.physics.add.collider(this.playerSprite, this.pokeCenterWalls);
            this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);
        });
    }

    // ==================== 宝可梦中心菜单 ====================

    interactPokemonCenter() {
        const px = this.playerSprite.x, py = this.playerSprite.y;
        for (const c of this.pokeCenters) {
            if (Phaser.Math.Distance.Between(px, py, c.x, c.y) < 100) {
                this.openPokeCenterMenu();
                return;
            }
        }
    }

    openPokeCenterMenu() {
        this.menuOpen = true;
        const { width, height } = this.cameras.main;
        const els = [];

        const bg = this.add.rectangle(width / 2, height / 2, 420, 380, 0x222222, 0.95)
            .setStrokeStyle(3, 0xcc3333).setScrollFactor(0).setDepth(95);
        els.push(bg);

        els.push(this.add.text(width / 2, height / 2 - 165, '❤️ 宝可梦中心', {
            font: 'bold 22px Arial', fill: '#ff6666'
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96));

        // 治疗按钮
        const healBtn = this.add.text(width / 2, height / 2 - 125, '[ 治疗所有宝可梦 ]', {
            font: '16px Arial', fill: '#44ff44'
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96).setInteractive();
        healBtn.on('pointerover', () => healBtn.setStyle({ fill: '#88ff88' }));
        healBtn.on('pointerout', () => healBtn.setStyle({ fill: '#44ff44' }));
        healBtn.on('pointerdown', () => {
            this.player.healAll();
            this.showNotification('所有宝可梦恢复了健康！', '#44ff44');
        });
        els.push(healBtn);

        // 传送标题
        els.push(this.add.text(width / 2, height / 2 - 90, '── 传送 ──', {
            font: '13px Arial', fill: '#888888'
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96));

        let yPos = height / 2 - 65;

        // 镇子传送
        const townBtn = this.add.text(width / 2, yPos, '🏠 真新镇', {
            font: '14px Arial', fill: '#ffdd00'
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96).setInteractive();
        townBtn.on('pointerover', () => townBtn.setStyle({ fill: '#ffff88' }));
        townBtn.on('pointerout', () => townBtn.setStyle({ fill: '#ffdd00' }));
        townBtn.on('pointerdown', () => {
            els.forEach(e => e.destroy());
            this.menuOpen = false;
            this.player.healAll();
            this.scene.start('TownScene');
        });
        els.push(townBtn);
        yPos += 25;

        // 各路线传送
        for (let i = 0; i < ROUTES.length; i++) {
            const t = THEMES[ROUTES[i]];
            const btn = this.add.text(width / 2, yPos, `📍 ${t.name}`, {
                font: '13px Arial', fill: '#ffffff'
            }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96).setInteractive();
            btn.on('pointerover', () => btn.setStyle({ fill: '#88ccff' }));
            btn.on('pointerout', () => btn.setStyle({ fill: '#ffffff' }));
            btn.on('pointerdown', () => {
                els.forEach(e => e.destroy());
                this.menuOpen = false;
                const { yEnd } = zoneYRange(i);
                this.playerSprite.setPosition(MAP_W / 2, yEnd - 100);
                this.clearAllWildPokemon();
                this.currentZoneIndex = i;
                this.updateZoneLabel();
                this.spawnWildPokemon(5);
                this.showNotification(`传送到了 ${t.name}`, '#88ccff');
            });
            els.push(btn);
            yPos += 23;
        }

        // 关闭
        const closeBtn = this.add.text(width / 2, yPos + 10, '[ 关闭 ]', {
            font: '16px Arial', fill: '#ff6666'
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(96).setInteractive();
        closeBtn.on('pointerdown', () => { els.forEach(e => e.destroy()); this.menuOpen = false; });
        els.push(closeBtn);
    }

    // ==================== UI ====================

    showDamageNumber(x, y, amount, color = '#ffffff') {
        const t = this.add.text(x, y - 20, `-${amount}`, {
            font: 'bold 16px Arial', fill: color, stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5, 0.5).setDepth(50);
        this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 800, onComplete: () => t.destroy() });
    }

    showNotification(msg, color = '#ffffff') {
        const { width } = this.cameras.main;
        const y = 80 + this.notifications.length * 25;
        const t = this.add.text(width / 2, y, msg, {
            font: '14px Arial', fill: color, stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(100);
        this.notifications.push(t);
        this.time.delayedCall(2500, () => {
            t.destroy();
            const idx = this.notifications.indexOf(t);
            if (idx >= 0) this.notifications.splice(idx, 1);
        });
    }

    justDown(code) { return this.keysDown[code] && !this._prevKeysDown[code]; }

    // ==================== 主循环 ====================

    update() {
        if (this.dialog.isVisible || this.menuOpen) {
            this.playerSprite.stopMoving();
            this._prevKeysDown = { ...this.keysDown };
            return;
        }

        // WASD
        let dx = 0, dy = 0;
        if (this.keysDown['KeyA']) dx = -1;
        else if (this.keysDown['KeyD']) dx = 1;
        if (this.keysDown['KeyW']) dy = -1;
        else if (this.keysDown['KeyS']) dy = 1;
        if (dx !== 0 || dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            this.playerSprite.moveInDirection(dx / len, dy / len);
        } else {
            this.playerSprite.stopMoving();
        }

        // 1-6 切换宝可梦
        for (let i = 1; i <= 6; i++) {
            if (this.justDown(`Digit${i}`)) this.switchPlayerPokemon(i - 1);
        }

        // 空格切换招式
        if (this.justDown('Space')) {
            const mk = this.player.cycleMove();
            if (mk && moveData[mk]) this.showNotification(`切换招式: ${moveData[mk].name}`, '#88ccff');
        }

        // 方向键切换道具
        if (this.justDown('ArrowUp')) {
            this.player.switchItemMode(this.player.itemMode === 'medicine' ? 'ball' : 'special');
            this.showNotification(`切换到: ${this.player.itemMode === 'ball' ? '精灵球' : '特殊道具'}`, '#ffff66');
        }
        if (this.justDown('ArrowDown')) {
            this.player.switchItemMode(this.player.itemMode === 'special' ? 'ball' : 'medicine');
            this.showNotification(`切换到: ${this.player.itemMode === 'ball' ? '精灵球' : '药品'}`, '#66ff66');
        }
        if (this.justDown('ArrowLeft')) this.player.selectItem('left');
        if (this.justDown('ArrowRight')) this.player.selectItem('right');

        // Enter: 宝可梦中心
        if (this.justDown('Enter')) this.interactPokemonCenter();

        // ESC: 返回镇子
        if (this.justDown('Escape')) this.scene.start('TownScene');

        // 镇子出口（手动距离检测）
        if (this.playerSprite.y > this.townExitY - 30 && this.keysDown['KeyS']) {
            this.scene.start('TownScene');
        }

        // 区域追踪
        const newZone = this.getCurrentZoneIndex();
        if (newZone !== this.currentZoneIndex) {
            this.currentZoneIndex = newZone;
            this.updateZoneLabel();
            this.showNotification(`进入了 ${THEMES[ROUTES[newZone]].name}`, '#ffff00');
            this.spawnWildPokemon(3);
            this.cleanupDistantPokemon();
        }

        // 更新精灵
        this.playerSprite.update();
        this.wildSprites.forEach(ws => { if (ws.active) ws.update(); });
        this.projectiles.getChildren().forEach(p => { if (p.active) p.update(); });
        this.ballProjectiles.getChildren().forEach(p => { if (p.active) p.update(); });

        this.handleStatusEffects();
        this.hud.update(this.playerSprite);
        this._prevKeysDown = { ...this.keysDown };
    }

    handleStatusEffects() {
        this.wildSprites.forEach(ws => {
            const p = ws.pokemonInstance;
            if (p.fainted) return;
            if (p.status === 'poison' || p.status === 'burn') {
                p.takeDamage(p.maxHp * 0.002);
                if (p.fainted) ws.showFainted();
            }
        });
        const pk = this.player.getActivePokemon();
        if (pk && !pk.fainted && (pk.status === 'poison' || pk.status === 'burn')) {
            pk.takeDamage(pk.maxHp * 0.001);
        }
    }
}
