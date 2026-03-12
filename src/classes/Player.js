// 玩家类 - 管理队伍、背包、金钱
import Pokemon from './Pokemon';

export default class Player {
    constructor() {
        this.party = [];      // 队伍中的宝可梦，最多6只
        this.box = [];        // 存储箱
        this.money = 3000;    // 初始金钱
        this.activePokemonIndex = 0; // 当前使用的宝可梦
        this.currentMoveIndex = 0;   // 当前选中的招式

        // 背包
        this.inventory = {
            balls: { poke_ball: 5, great_ball: 0, ultra_ball: 0, master_ball: 0 },
            medicine: { potion: 3, super_potion: 0, hyper_potion: 0, full_restore: 0, revive: 0 },
            special: { rare_candy: 0, escape_rope: 0, exp_share: 0 }
        };

        // 当前道具栏模式: 'ball', 'medicine', 'special'
        this.itemMode = 'ball';
        this.selectedItemIndex = 0;

        // 游戏进度
        this.badges = 0;
        this.storyFlags = {};
        this.defeatedBosses = [];
    }

    // 获取当前出战的宝可梦
    getActivePokemon() {
        if (this.party.length === 0) return null;
        return this.party[this.activePokemonIndex];
    }

    // 切换出战宝可梦 (按1-6键)
    switchPokemon(index) {
        if (index < 0 || index >= this.party.length) return false;
        if (this.party[index].fainted) return false;
        this.activePokemonIndex = index;
        this.currentMoveIndex = 0;
        return true;
    }

    // 切换招式 (按空格)
    cycleMove() {
        const pokemon = this.getActivePokemon();
        if (!pokemon) return null;
        this.currentMoveIndex = (this.currentMoveIndex + 1) % pokemon.moves.length;
        return pokemon.moves[this.currentMoveIndex];
    }

    // 获取当前选中的招式
    getCurrentMove() {
        const pokemon = this.getActivePokemon();
        if (!pokemon) return null;
        return pokemon.moves[this.currentMoveIndex];
    }

    // 添加宝可梦到队伍
    addPokemon(pokemon) {
        if (this.party.length < 6) {
            this.party.push(pokemon);
            return true;
        } else {
            this.box.push(pokemon);
            return false; // 队伍满了，放入存储箱
        }
    }

    // 获取当前模式下的道具列表
    getItemList() {
        const items = this.inventory[this.itemMode === 'ball' ? 'balls' : this.itemMode];
        return Object.entries(items).filter(([key, count]) => count > 0);
    }

    // 获取当前选中的道具
    getSelectedItem() {
        const items = this.getItemList();
        if (items.length === 0) return null;
        this.selectedItemIndex = Math.min(this.selectedItemIndex, items.length - 1);
        return { key: items[this.selectedItemIndex][0], count: items[this.selectedItemIndex][1] };
    }

    // 切换道具模式
    switchItemMode(mode) {
        this.itemMode = mode;
        this.selectedItemIndex = 0;
    }

    // 道具选择左右切换
    selectItem(direction) {
        const items = this.getItemList();
        if (items.length === 0) return;
        if (direction === 'left') {
            this.selectedItemIndex = (this.selectedItemIndex - 1 + items.length) % items.length;
        } else {
            this.selectedItemIndex = (this.selectedItemIndex + 1) % items.length;
        }
    }

    // 使用道具
    useItem(itemKey) {
        const category = this.getItemCategory(itemKey);
        if (!category) return false;
        if (this.inventory[category][itemKey] <= 0) return false;
        this.inventory[category][itemKey]--;
        return true;
    }

    // 获取道具类别
    getItemCategory(itemKey) {
        for (const [cat, items] of Object.entries(this.inventory)) {
            if (items[itemKey] !== undefined) return cat;
        }
        return null;
    }

    // 购买道具
    buyItem(itemKey, price) {
        if (this.money < price) return false;
        this.money -= price;
        const category = this.getItemCategory(itemKey);
        if (category) {
            this.inventory[category][itemKey] = (this.inventory[category][itemKey] || 0) + 1;
        }
        return true;
    }

    // 治疗所有宝可梦
    healAll() {
        for (const pokemon of this.party) {
            pokemon.fullRestore();
        }
    }

    // 是否有存活的宝可梦
    hasAlivePokemon() {
        return this.party.some(p => !p.fainted);
    }

    // 获取第一只存活的宝可梦
    getFirstAlive() {
        const idx = this.party.findIndex(p => !p.fainted);
        if (idx >= 0) {
            this.activePokemonIndex = idx;
            return this.party[idx];
        }
        return null;
    }

    // 序列化（存档）
    serialize() {
        return {
            party: this.party.map(p => ({
                speciesKey: p.speciesKey, level: p.level, exp: p.exp,
                currentHp: p.currentHp, moves: p.moves, nickname: p.nickname
            })),
            money: this.money,
            inventory: this.inventory,
            badges: this.badges,
            storyFlags: this.storyFlags,
            defeatedBosses: this.defeatedBosses
        };
    }
}
