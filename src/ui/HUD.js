// HUD - 战斗界面的各种UI元素
import { moveData, typeColors } from '../data/moveData';
import { itemData } from '../data/itemData';

export default class HUD {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;
        this.elements = [];

        const { width, height } = scene.cameras.main;

        // === 队伍栏（左上角）===
        this.partySlots = [];
        for (let i = 0; i < 6; i++) {
            const slotX = 15 + i * 42;
            const slotBg = scene.add.rectangle(slotX, 15, 38, 22, 0x333333, 0.7);
            slotBg.setStrokeStyle(1, 0x666666);
            slotBg.setScrollFactor(0).setDepth(90);

            const slotNum = scene.add.text(slotX - 16, 6, `${i + 1}`, {
                font: '9px Arial', fill: '#aaaaaa'
            });
            slotNum.setScrollFactor(0).setDepth(91);

            const slotHp = scene.add.rectangle(slotX, 20, 30, 3, 0x00ff00);
            slotHp.setScrollFactor(0).setDepth(91);

            const slotName = scene.add.text(slotX, 10, '', {
                font: '8px Arial', fill: '#ffffff'
            });
            slotName.setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(91);

            this.partySlots.push({ bg: slotBg, hp: slotHp, name: slotName, num: slotNum });
            this.elements.push(slotBg, slotNum, slotHp, slotName);
        }

        // === 招式栏（底部中间）===
        this.moveSlots = [];
        for (let i = 0; i < 4; i++) {
            const mx = width / 2 - 120 + i * 80;
            const my = height - 25;

            const moveBg = scene.add.rectangle(mx, my, 72, 30, 0x444444, 0.8);
            moveBg.setStrokeStyle(2, 0x666666);
            moveBg.setScrollFactor(0).setDepth(90);

            const moveText = scene.add.text(mx, my - 3, '', {
                font: '10px Arial', fill: '#ffffff', align: 'center'
            });
            moveText.setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(91);

            const cdOverlay = scene.add.rectangle(mx, my, 72, 30, 0x000000, 0.6);
            cdOverlay.setScrollFactor(0).setDepth(92);
            cdOverlay.setVisible(false);

            const cdText = scene.add.text(mx, my + 8, '', {
                font: '7px Arial', fill: '#aaaaaa'
            });
            cdText.setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(93);

            this.moveSlots.push({ bg: moveBg, text: moveText, cdOverlay, cdText });
            this.elements.push(moveBg, moveText, cdOverlay, cdText);
        }

        // === 道具栏（右下角）===
        this.itemBg = scene.add.rectangle(width - 100, height - 40, 180, 55, 0x333333, 0.8);
        this.itemBg.setStrokeStyle(2, 0x666666);
        this.itemBg.setScrollFactor(0).setDepth(90);
        this.elements.push(this.itemBg);

        this.itemModeText = scene.add.text(width - 180, height - 60, '🔴 精灵球', {
            font: '11px Arial', fill: '#ff6666'
        });
        this.itemModeText.setScrollFactor(0).setDepth(91);
        this.elements.push(this.itemModeText);

        this.itemNameText = scene.add.text(width - 100, height - 42, '', {
            font: '11px Arial', fill: '#ffffff', align: 'center'
        });
        this.itemNameText.setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(91);
        this.elements.push(this.itemNameText);

        this.itemCountText = scene.add.text(width - 100, height - 26, '', {
            font: '10px Arial', fill: '#aaaaaa', align: 'center'
        });
        this.itemCountText.setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(91);
        this.elements.push(this.itemCountText);

        this.itemArrowL = scene.add.text(width - 180, height - 35, '◀', {
            font: '14px Arial', fill: '#ffffff'
        });
        this.itemArrowL.setScrollFactor(0).setDepth(91);
        this.elements.push(this.itemArrowL);

        this.itemArrowR = scene.add.text(width - 22, height - 35, '▶', {
            font: '14px Arial', fill: '#ffffff'
        });
        this.itemArrowR.setScrollFactor(0).setDepth(91);
        this.elements.push(this.itemArrowR);

        // === 金钱（右上角）===
        this.moneyText = scene.add.text(width - 10, 10, '', {
            font: '14px Arial', fill: '#ffdd00',
            stroke: '#000000', strokeThickness: 2
        });
        this.moneyText.setOrigin(1, 0).setScrollFactor(0).setDepth(90);
        this.elements.push(this.moneyText);

        // === 当前宝可梦信息（左侧）===
        this.pokemonInfoBg = scene.add.rectangle(90, 50, 160, 40, 0x222222, 0.7);
        this.pokemonInfoBg.setScrollFactor(0).setDepth(89);
        this.elements.push(this.pokemonInfoBg);

        this.pokemonNameText = scene.add.text(15, 35, '', {
            font: '13px Arial', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 1
        });
        this.pokemonNameText.setScrollFactor(0).setDepth(90);
        this.elements.push(this.pokemonNameText);

        this.pokemonHpText = scene.add.text(15, 52, '', {
            font: '11px Arial', fill: '#00ff00'
        });
        this.pokemonHpText.setScrollFactor(0).setDepth(90);
        this.elements.push(this.pokemonHpText);

        this.pokemonExpBar = scene.add.rectangle(90, 68, 140, 4, 0x4488ff);
        this.pokemonExpBar.setScrollFactor(0).setDepth(90);
        this.elements.push(this.pokemonExpBar);
    }

    update(activePokemonSprite) {
        const pokemon = this.player.getActivePokemon();
        if (!pokemon) return;

        // 更新队伍栏
        for (let i = 0; i < 6; i++) {
            const slot = this.partySlots[i];
            if (i < this.player.party.length) {
                const p = this.player.party[i];
                slot.bg.setVisible(true);
                slot.hp.setVisible(true);
                slot.name.setVisible(true);
                slot.num.setVisible(true);

                const shortName = p.species.nameEn.substring(0, 5);
                slot.name.setText(shortName);

                const hpPct = p.currentHp / p.maxHp;
                slot.hp.setSize(30 * hpPct, 3);
                slot.hp.setFillStyle(hpPct > 0.5 ? 0x00ff00 : hpPct > 0.2 ? 0xffff00 : 0xff0000);

                // 高亮当前出战的
                if (i === this.player.activePokemonIndex) {
                    slot.bg.setStrokeStyle(2, 0xffff00);
                } else {
                    slot.bg.setStrokeStyle(1, p.fainted ? 0xff0000 : 0x666666);
                }
            } else {
                slot.bg.setVisible(false);
                slot.hp.setVisible(false);
                slot.name.setVisible(false);
                slot.num.setVisible(false);
            }
        }

        // 更新招式栏
        for (let i = 0; i < 4; i++) {
            const slot = this.moveSlots[i];
            if (i < pokemon.moves.length) {
                const moveKey = pokemon.moves[i];
                const move = moveData[moveKey];
                slot.bg.setVisible(true);
                slot.text.setVisible(true);
                slot.text.setText(move.name);

                const typeColor = typeColors[move.type] || 0x888888;
                slot.bg.setFillStyle(typeColor, 0.7);

                // 当前选中的招式高亮
                if (i === this.player.currentMoveIndex) {
                    slot.bg.setStrokeStyle(3, 0xffff00);
                } else {
                    slot.bg.setStrokeStyle(1, 0x333333);
                }

                // 冷却显示
                if (activePokemonSprite) {
                    const cdPct = activePokemonSprite.getMoveCooldownPercent(moveKey);
                    if (cdPct > 0) {
                        slot.cdOverlay.setVisible(true);
                        slot.cdOverlay.setSize(72 * cdPct, 30);
                        slot.cdText.setText(`${(cdPct * move.cooldown / 1000).toFixed(1)}s`);
                        slot.cdText.setVisible(true);
                    } else {
                        slot.cdOverlay.setVisible(false);
                        slot.cdText.setVisible(false);
                    }
                }
            } else {
                slot.bg.setVisible(false);
                slot.text.setVisible(false);
                slot.cdOverlay.setVisible(false);
                slot.cdText.setVisible(false);
            }
        }

        // 更新道具栏
        const modeLabels = { ball: '🔴 精灵球', medicine: '💊 药品', special: '⭐ 特殊' };
        const modeColors = { ball: '#ff6666', medicine: '#66ff66', special: '#ffff66' };
        this.itemModeText.setText(modeLabels[this.player.itemMode]);
        this.itemModeText.setColor(modeColors[this.player.itemMode]);

        const selectedItem = this.player.getSelectedItem();
        if (selectedItem) {
            const item = itemData[selectedItem.key];
            this.itemNameText.setText(item.name);
            this.itemCountText.setText(`x${selectedItem.count}  [右键使用]`);
        } else {
            this.itemNameText.setText('(空)');
            this.itemCountText.setText('');
        }

        // 更新金钱
        this.moneyText.setText(`💰 ${this.player.money}`);

        // 更新当前宝可梦信息
        this.pokemonNameText.setText(`${pokemon.nickname} Lv.${pokemon.level}`);
        this.pokemonHpText.setText(`HP: ${pokemon.currentHp}/${pokemon.maxHp}`);

        // 经验条
        const { expForLevel } = require('../data/pokemonData');
        const currentLvlExp = expForLevel(pokemon.level);
        const nextLvlExp = expForLevel(pokemon.level + 1);
        const expPct = (pokemon.exp - currentLvlExp) / (nextLvlExp - currentLvlExp);
        this.pokemonExpBar.setSize(140 * Math.max(0, Math.min(1, expPct)), 4);
    }

    destroy() {
        this.elements.forEach(e => e.destroy());
    }
}
