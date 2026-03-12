// 宝可梦实例类（数据模型，非精灵）
import { pokemonData, expForLevel, expGain } from '../data/pokemonData';
import { moveData } from '../data/moveData';

export default class Pokemon {
    constructor(speciesKey, level = 5, isWild = false) {
        this.speciesKey = speciesKey;
        this.species = pokemonData[speciesKey];
        this.level = level;
        this.isWild = isWild;
        this.nickname = this.species.name;

        // 计算实际属性
        this.calcStats();
        this.currentHp = this.maxHp;
        this.exp = expForLevel(level);
        this.status = null; // 'poison', 'sleep', 'paralyze', 'burn', 'freeze', 'confuse'
        this.statusTimer = 0;
        this.fainted = false;

        // 初始化招式（最多4个）
        this.moves = this.getMovesForLevel(level);

        // Buff/Debuff
        this.buffs = { attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 };
    }

    calcStats() {
        const base = this.species.baseStats;
        const lv = this.level;
        // 简化的属性公式
        this.maxHp = Math.floor((2 * base.hp * lv) / 100) + lv + 10;
        this.attack = Math.floor((2 * base.attack * lv) / 100) + 5;
        this.defense = Math.floor((2 * base.defense * lv) / 100) + 5;
        this.spAttack = Math.floor((2 * base.spAttack * lv) / 100) + 5;
        this.spDefense = Math.floor((2 * base.spDefense * lv) / 100) + 5;
        this.speed = Math.floor((2 * base.speed * lv) / 100) + 5;
    }

    getMovesForLevel(level) {
        const learnset = this.species.learnset;
        const allMoves = [];
        for (const [lvl, moves] of Object.entries(learnset)) {
            if (parseInt(lvl) <= level) {
                for (const m of moves) {
                    if (!allMoves.includes(m)) allMoves.push(m);
                }
            }
        }
        // 只保留最后学的4个招式
        return allMoves.slice(-4);
    }

    // 获取当前招式的数据
    getMoveData(index) {
        if (index < 0 || index >= this.moves.length) return null;
        return moveData[this.moves[index]];
    }

    // 受到伤害
    takeDamage(amount) {
        this.currentHp = Math.max(0, this.currentHp - Math.floor(amount));
        if (this.currentHp <= 0) {
            this.currentHp = 0;
            this.fainted = true;
        }
        return this.fainted;
    }

    // 恢复HP
    heal(amount) {
        if (this.fainted) return;
        if (typeof amount === 'number' && amount < 1) {
            // 百分比恢复
            this.currentHp = Math.min(this.maxHp, this.currentHp + Math.floor(this.maxHp * amount));
        } else {
            this.currentHp = Math.min(this.maxHp, this.currentHp + amount);
        }
    }

    // 完全恢复
    fullRestore() {
        this.currentHp = this.maxHp;
        this.fainted = false;
        this.status = null;
        this.statusTimer = 0;
        this.buffs = { attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 };
    }

    // 复活
    revive(hpPercent = 0.5) {
        if (!this.fainted) return;
        this.fainted = false;
        this.currentHp = Math.floor(this.maxHp * hpPercent);
        this.status = null;
    }

    // 获得经验值，返回 { leveledUp, newMoves, evolved }
    gainExp(defeatedKey, defeatedLevel) {
        if (this.fainted) return { leveledUp: false, newMoves: [], evolved: false };

        const gained = expGain(defeatedKey, defeatedLevel);
        this.exp += gained;
        let leveledUp = false;
        let newMoves = [];
        let evolved = false;

        // 检查升级
        while (this.exp >= expForLevel(this.level + 1)) {
            this.level++;
            leveledUp = true;
            const oldHpPercent = this.currentHp / this.maxHp;
            this.calcStats();
            this.currentHp = Math.floor(this.maxHp * oldHpPercent);

            // 检查是否学习新招式
            const learnset = this.species.learnset;
            if (learnset[this.level]) {
                for (const moveKey of learnset[this.level]) {
                    if (!this.moves.includes(moveKey)) {
                        if (this.moves.length < 4) {
                            this.moves.push(moveKey);
                        } else {
                            // 替换最旧的招式
                            this.moves.shift();
                            this.moves.push(moveKey);
                        }
                        newMoves.push(moveKey);
                    }
                }
            }

            // 检查进化
            if (this.species.evolution && this.level >= this.species.evolution.level) {
                evolved = true;
            }
        }

        return { leveledUp, newMoves, evolved, expGained: gained };
    }

    // 进化
    evolve() {
        if (!this.species.evolution) return false;
        const newSpeciesKey = this.species.evolution.to;
        const newSpecies = pokemonData[newSpeciesKey];
        if (!newSpecies) return false;

        this.speciesKey = newSpeciesKey;
        this.species = newSpecies;
        // 如果没有改过昵称，更新为新名字
        if (this.nickname === pokemonData[this.species.evolution?.to]?.name || this.nickname === this.species.name) {
            this.nickname = newSpecies.name;
        }
        this.nickname = newSpecies.name;

        const oldHpPercent = this.currentHp / this.maxHp;
        this.calcStats();
        this.currentHp = Math.floor(this.maxHp * oldHpPercent);

        // 学习新招式
        this.moves = this.getMovesForLevel(this.level);
        return true;
    }

    // 计算伤害
    calcDamage(moveKey, target) {
        const move = moveData[moveKey];
        if (!move || move.power === 0) return 0;

        if (move.fixedDamage) return move.fixedDamage;
        if (move.levelDamage) return this.level;

        const atk = move.category === 'physical'
            ? this.attack * (1 + this.buffs.attack)
            : this.spAttack * (1 + this.buffs.spAttack);
        const def = move.category === 'physical'
            ? target.defense * (1 + target.buffs.defense)
            : target.spDefense * (1 + target.buffs.spDefense);

        // 属性克制
        let typeMultiplier = 1;
        const { typeChart } = require('../data/moveData');
        if (typeChart[move.type]) {
            for (const defType of target.species.type) {
                if (typeChart[move.type][defType] !== undefined) {
                    typeMultiplier *= typeChart[move.type][defType];
                }
            }
        }

        // STAB (Same Type Attack Bonus)
        let stab = 1;
        if (this.species.type.includes(move.type)) stab = 1.5;

        // 暴击
        let crit = 1;
        if (move.critBoost && Math.random() < 0.25) crit = 1.5;
        else if (Math.random() < 0.0625) crit = 1.5;

        // 随机浮动
        const random = 0.85 + Math.random() * 0.15;

        const damage = ((2 * this.level / 5 + 2) * move.power * atk / def / 50 + 2) * stab * typeMultiplier * crit * random;
        return Math.max(1, Math.floor(damage));
    }

    // 捕获概率计算
    static catchProbability(targetPokemon, ballCatchRate) {
        const hpPercent = targetPokemon.currentHp / targetPokemon.maxHp;
        // 倒下的宝可梦更容易抓
        if (targetPokemon.fainted) {
            return Math.min(1.0, (ballCatchRate * 3 * targetPokemon.species.catchRate) / 765);
        }
        const a = (3 * targetPokemon.maxHp - 2 * targetPokemon.currentHp) * targetPokemon.species.catchRate * ballCatchRate / (3 * targetPokemon.maxHp);
        return Math.min(1.0, a / 255);
    }
}
