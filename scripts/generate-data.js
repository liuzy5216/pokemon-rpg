#!/usr/bin/env node
// 从PokeAPI CSV数据生成游戏数据文件
const fs = require('fs');
const path = require('path');

const CSV_DIR = path.join(__dirname, 'csv');
const OUT_DIR = path.join(__dirname, '..', 'src', 'data');

// === CSV解析 ===
function parseCSV(filename) {
    const content = fs.readFileSync(path.join(CSV_DIR, filename), 'utf8');
    const lines = content.trim().split('\n');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
        // Handle quoted fields
        const vals = [];
        let current = '';
        let inQuotes = false;
        for (const char of line) {
            if (char === '"') { inQuotes = !inQuotes; }
            else if (char === ',' && !inQuotes) { vals.push(current); current = ''; }
            else { current += char; }
        }
        vals.push(current);
        const obj = {};
        headers.forEach((h, i) => obj[h] = vals[i] || '');
        return obj;
    });
}

// === 加载CSV ===
console.log('Loading CSV files...');
const pokemon = parseCSV('pokemon.csv');
const pokemonStats = parseCSV('pokemon_stats.csv');
const pokemonTypes = parseCSV('pokemon_types.csv');
const pokemonSpecies = parseCSV('pokemon_species.csv');
const speciesNames = parseCSV('pokemon_species_names.csv');
const movesCSV = parseCSV('moves.csv');
const moveNames = parseCSV('move_names.csv');
const moveMeta = parseCSV('move_meta.csv');
const pokemonMoves = parseCSV('pokemon_moves.csv');
const typeEfficacy = parseCSV('type_efficacy.csv');
const typesCSV = parseCSV('types.csv');
const evolutionCSV = parseCSV('pokemon_evolution.csv');

// === 类型ID映射 ===
const typeMap = {};
typesCSV.forEach(t => { typeMap[t.id] = t.identifier; });

// === 属性克制表 ===
console.log('Generating type chart...');
const typeChart = {};
typeEfficacy.forEach(te => {
    const atkType = typeMap[te.damage_type_id];
    const defType = typeMap[te.target_type_id];
    if (!atkType || !defType) return;
    if (!typeChart[atkType]) typeChart[atkType] = {};
    const factor = parseInt(te.damage_factor);
    if (factor !== 100) {
        typeChart[atkType][defType] = factor / 100;
    }
});

// === 招式数据 ===
console.log('Generating move data...');

// 中文招式名
const moveNamesCN = {};
const moveNamesEN = {};
moveNames.forEach(mn => {
    if (mn.local_language_id === '12') moveNamesCN[mn.move_id] = mn.name;
    if (mn.local_language_id === '9') moveNamesEN[mn.move_id] = mn.name;
});

// 招式元数据
const moveMetaMap = {};
moveMeta.forEach(mm => {
    moveMetaMap[mm.move_id] = mm;
});

// 伤害类别映射
const damageClassMap = { '1': 'status', '2': 'physical', '3': 'special' };

// 属性颜色
const typeColors = {
    normal: '0xa8a878', fire: '0xf08030', water: '0x6890f0', electric: '0xf8d030',
    grass: '0x78c850', ice: '0x98d8d8', fighting: '0xc03028', poison: '0xa040a0',
    ground: '0xe0c068', flying: '0xa890f0', psychic: '0xf85888', bug: '0xa8b820',
    rock: '0xb8a038', ghost: '0x705898', dragon: '0x7038f8', dark: '0x705848',
    steel: '0xb8b8d0', fairy: '0xee99ac'
};

const allMoves = {};
let moveCount = 0;
movesCSV.forEach(m => {
    const id = parseInt(m.id);
    if (id > 900) return; // 跳过超新的招式
    const type = typeMap[m.type_id];
    if (!type) return;
    const power = parseInt(m.power) || 0;
    const accuracy = parseInt(m.accuracy) || 100;
    const pp = parseInt(m.pp) || 10;
    const category = damageClassMap[m.damage_class_id] || 'status';
    const nameCN = moveNamesCN[m.id] || m.identifier;
    const nameEN = moveNamesEN[m.id] || m.identifier;
    const meta = moveMetaMap[m.id] || {};

    // 判断是否远程
    const isProjectile = category === 'special' && power > 0;
    const range = isProjectile ? Math.min(350, 150 + power) : (power > 0 ? Math.min(80, 40 + power * 0.3) : 120);
    const speed = isProjectile ? Math.min(500, 200 + power * 2) : 0;
    const cooldown = Math.max(500, Math.min(3500, 300 + power * 20 + (category === 'status' ? 800 : 0)));

    // 特殊效果
    const effects = {};
    const ailment = parseInt(meta.ailment_id) || 0;
    const ailmentChance = parseInt(meta.ailment_chance) || 0;
    if (ailment === 1 && ailmentChance > 0) effects.paralyzeChance = ailmentChance / 100;
    if (ailment === 2 && ailmentChance > 0) effects.sleepChance = ailmentChance / 100;
    if (ailment === 3 && ailmentChance > 0) effects.freezeChance = ailmentChance / 100;
    if (ailment === 4 && ailmentChance > 0) effects.burnChance = ailmentChance / 100;
    if (ailment === 5 && ailmentChance > 0) effects.poisonChance = ailmentChance / 100;
    if (ailment === 6 && ailmentChance > 0) effects.confuseChance = ailmentChance / 100;
    const flinchChance = parseInt(meta.flinch_chance) || 0;
    if (flinchChance > 0) effects.flinchChance = flinchChance / 100;
    const critRate = parseInt(meta.crit_rate) || 0;
    if (critRate > 0) effects.critBoost = true;
    const drain = parseInt(meta.drain) || 0;
    if (drain > 0) effects.drain = drain / 100;
    if (drain < 0) effects.recoil = Math.abs(drain) / 100;
    const healing = parseInt(meta.healing) || 0;
    if (healing > 0) effects.selfHeal = healing / 100;

    const key = m.identifier.replace(/-/g, '_');
    allMoves[key] = {
        id, name: nameCN, nameEn: nameEN, type, power, accuracy: accuracy / 100,
        pp, category, cooldown, range: Math.round(range), speed: Math.round(speed),
        projectile: isProjectile, color: typeColors[type] || '0x888888',
        ...effects
    };
    moveCount++;
});
console.log(`  Generated ${moveCount} moves`);

// === 宝可梦数据 ===
console.log('Generating Pokémon data...');

// 中文宝可梦名
const pokemonNamesCN = {};
const pokemonNamesEN = {};
speciesNames.forEach(sn => {
    if (sn.local_language_id === '12') pokemonNamesCN[sn.pokemon_species_id] = sn.name;
    if (sn.local_language_id === '9') pokemonNamesEN[sn.pokemon_species_id] = sn.name;
});

// 基础属性
const statsMap = {};
pokemonStats.forEach(ps => {
    const pid = ps.pokemon_id;
    if (!statsMap[pid]) statsMap[pid] = {};
    const statNames = { '1': 'hp', '2': 'attack', '3': 'defense', '4': 'spAttack', '5': 'spDefense', '6': 'speed' };
    const sn = statNames[ps.stat_id];
    if (sn) statsMap[pid][sn] = parseInt(ps.base_stat);
});

// 属性
const typesMap = {};
pokemonTypes.forEach(pt => {
    const pid = pt.pokemon_id;
    if (!typesMap[pid]) typesMap[pid] = [];
    typesMap[pid].push(typeMap[pt.type_id]);
});

// 进化链
const evolutionMap = {}; // species_id -> { level, to_species_id }
evolutionCSV.forEach(ev => {
    if (ev.minimum_level && ev.evolution_trigger_id === '1') {
        evolutionMap[ev.id] = {
            toSpecies: parseInt(ev.evolved_species_id),
            level: parseInt(ev.minimum_level)
        };
    }
});

// 宝可梦招式学习（只取升级学习，version_group 最新的）
console.log('Processing learnsets (this may take a moment)...');
const learnsetMap = {};
pokemonMoves.forEach(pm => {
    if (pm.pokemon_move_method_id !== '1') return; // 只要升级学习
    const pid = pm.pokemon_id;
    if (parseInt(pid) > 1025) return;
    const level = parseInt(pm.level) || 1;
    const moveId = pm.move_id;
    // 查找招式key
    const moveRow = movesCSV.find(m => m.id === moveId);
    if (!moveRow) return;
    const moveKey = moveRow.identifier.replace(/-/g, '_');
    if (!allMoves[moveKey]) return;

    if (!learnsetMap[pid]) learnsetMap[pid] = {};
    if (!learnsetMap[pid][level]) learnsetMap[pid][level] = [];
    if (!learnsetMap[pid][level].includes(moveKey)) {
        learnsetMap[pid][level].push(moveKey);
    }
});

// 物种 -> 进化
const speciesEvolution = {};
const speciesData = {};
pokemonSpecies.forEach(sp => {
    speciesData[sp.id] = sp;
    if (sp.evolves_from_species_id) {
        // sp.id 是进化后的物种
    }
});

// 找到每个物种的进化目标
evolutionCSV.forEach(ev => {
    if (!ev.minimum_level || ev.evolution_trigger_id !== '1') return;
    const toSpeciesId = parseInt(ev.evolved_species_id);
    const fromSpecies = speciesData[toSpeciesId];
    if (fromSpecies && fromSpecies.evolves_from_species_id) {
        const fromId = fromSpecies.evolves_from_species_id;
        speciesEvolution[fromId] = {
            level: parseInt(ev.minimum_level),
            to: toSpeciesId
        };
    }
});

// 计算显示比例
function calcGameScale(height) {
    // height in meters
    // 最小0.25，最大1.0，对数比例
    const minH = 0.1, maxH = 15;
    const t = (Math.log(height + 0.1) - Math.log(minH + 0.1)) / (Math.log(maxH + 0.1) - Math.log(minH + 0.1));
    return Math.max(0.25, Math.min(1.0, 0.25 + t * 0.75));
}

// 捕获率
const catchRateMap = {};
pokemonSpecies.forEach(sp => {
    catchRateMap[sp.id] = parseInt(sp.capture_rate) || 45;
});

// 经验值
const expYieldMap = {};
pokemon.forEach(p => {
    if (p.is_default === '1') {
        expYieldMap[p.species_id] = parseInt(p.base_experience) || 50;
    }
});

// 组装所有宝可梦数据
const allPokemon = {};
let pokemonCount = 0;

pokemon.forEach(p => {
    const id = parseInt(p.id);
    if (id > 1025 || p.is_default !== '1') return;
    const speciesId = p.species_id;
    const nameCN = pokemonNamesCN[speciesId] || p.identifier;
    const nameEN = pokemonNamesEN[speciesId] || p.identifier;
    const height = parseInt(p.height) / 10; // dm -> m
    const weight = parseInt(p.weight) / 10; // hg -> kg
    const types = typesMap[p.id] || ['normal'];
    const stats = statsMap[p.id] || { hp: 50, attack: 50, defense: 50, spAttack: 50, spDefense: 50, speed: 50 };

    // 进化
    let evolution = null;
    if (speciesEvolution[speciesId]) {
        const evo = speciesEvolution[speciesId];
        // 找进化后物种对应的pokemon identifier
        const evoPokemon = pokemon.find(ep => ep.species_id === String(evo.to) && ep.is_default === '1');
        if (evoPokemon) {
            evolution = { level: evo.level, to: evoPokemon.identifier };
        }
    }

    // 招式学习
    const learnset = learnsetMap[p.id] || { 1: ['tackle'] };
    // 确保至少有一个招式
    const hasAnyMove = Object.values(learnset).some(moves => moves.length > 0);
    if (!hasAnyMove) {
        learnset[1] = ['tackle'];
    }

    const key = p.identifier;
    allPokemon[key] = {
        id, name: nameCN, nameEn: nameEN, type: types,
        height, weight,
        gameScale: parseFloat(calcGameScale(height).toFixed(2)),
        sprite: `${id}.png`,
        baseStats: stats,
        learnset,
        evolution,
        catchRate: catchRateMap[speciesId] || 45,
        expYield: expYieldMap[speciesId] || 50,
        animationSpeed: parseFloat(Math.max(0.4, Math.min(1.5, 1.2 - height * 0.1)).toFixed(1))
    };
    pokemonCount++;
});
console.log(`  Generated ${pokemonCount} Pokémon`);

// === 区域配置 ===
// 按总基础属性分区域
function totalStats(key) {
    const p = allPokemon[key];
    if (!p) return 0;
    const s = p.baseStats;
    return s.hp + s.attack + s.defense + s.spAttack + s.spDefense + s.speed;
}

// 将宝可梦按强度分组
const tierPokemon = { t1: [], t2: [], t3: [], t4: [], t5: [], legendary: [] };
Object.keys(allPokemon).forEach(key => {
    const p = allPokemon[key];
    const total = totalStats(key);
    const cr = p.catchRate;
    if (cr <= 3) { tierPokemon.legendary.push(key); }
    else if (total <= 300) { tierPokemon.t1.push(key); }
    else if (total <= 400) { tierPokemon.t2.push(key); }
    else if (total <= 480) { tierPokemon.t3.push(key); }
    else if (total <= 550) { tierPokemon.t4.push(key); }
    else { tierPokemon.t5.push(key); }
});

function buildSpawns(arr, levelMin, levelMax, maxSpawns = 15) {
    const selected = arr.length > maxSpawns
        ? arr.sort(() => Math.random() - 0.5).slice(0, maxSpawns)
        : arr;
    const w = Math.floor(100 / selected.length);
    return selected.map(key => ({
        pokemon: key,
        levelRange: [levelMin, levelMax],
        weight: Math.max(5, w)
    }));
}

const wildAreas = {
    route1: { name: '1号道路 - 新手森林', spawns: buildSpawns(tierPokemon.t1, 2, 8, 12) },
    route2: { name: '2号道路 - 绿茵草原', spawns: buildSpawns(tierPokemon.t1.concat(tierPokemon.t2.slice(0, 5)), 8, 15, 12) },
    route3: { name: '3号道路 - 迷雾山谷', spawns: buildSpawns(tierPokemon.t2, 14, 22, 12) },
    route4: { name: '4号道路 - 暗影洞窟', spawns: buildSpawns(tierPokemon.t2.concat(tierPokemon.t3.slice(0, 5)), 20, 30, 12) },
    route5: { name: '5号道路 - 火山地带', spawns: buildSpawns(tierPokemon.t3, 28, 38, 12) },
    route6: { name: '6号道路 - 冰霜高原', spawns: buildSpawns(tierPokemon.t3.concat(tierPokemon.t4.slice(0, 5)), 35, 45, 12) },
    route7: { name: '7号道路 - 龙之巢穴', spawns: buildSpawns(tierPokemon.t4, 40, 50, 12) },
    route8: { name: '8号道路 - 冠军之路', spawns: buildSpawns(tierPokemon.t4.concat(tierPokemon.t5.slice(0, 5)), 48, 58, 12) },
    route9: { name: '9号道路 - 终极试炼', spawns: buildSpawns(tierPokemon.t5, 55, 70, 12) },
    legendary: { name: '传说秘境', spawns: buildSpawns(tierPokemon.legendary, 60, 80, 10) }
};

// === 输出文件 ===
console.log('Writing output files...');

// pokemonData.js
let pokemonJS = `// 自动生成 - 包含 ${pokemonCount} 只宝可梦
// 数据来源：PokeAPI

export const pokemonData = ${JSON.stringify(allPokemon, null, 2)};

export const wildAreas = ${JSON.stringify(wildAreas, null, 2)};

export function expForLevel(level) {
    return Math.floor(level * level * level * 0.8);
}

export function expGain(defeatedPokemon, defeatedLevel) {
    const data = pokemonData[defeatedPokemon];
    if (!data) return 10;
    return Math.floor((data.expYield * defeatedLevel) / 7);
}

export function getGameSize(pokemonName, baseSize = 128) {
    const data = pokemonData[pokemonName];
    if (!data) return 32;
    return Math.round(baseSize * data.gameScale);
}
`;
fs.writeFileSync(path.join(OUT_DIR, 'pokemonData.js'), pokemonJS);
console.log(`  Wrote pokemonData.js (${pokemonCount} Pokémon, ${Object.keys(wildAreas).length} routes)`);

// moveData.js
let moveJS = `// 自动生成 - 包含 ${moveCount} 个招式
// 数据来源：PokeAPI

export const moveData = ${JSON.stringify(allMoves, null, 2)};

export const typeChart = ${JSON.stringify(typeChart, null, 2)};

export const typeColors = {
    normal: 0xa8a878, fire: 0xf08030, water: 0x6890f0, electric: 0xf8d030,
    grass: 0x78c850, ice: 0x98d8d8, fighting: 0xc03028, poison: 0xa040a0,
    ground: 0xe0c068, flying: 0xa890f0, psychic: 0xf85888, bug: 0xa8b820,
    rock: 0xb8a038, ghost: 0x705898, dragon: 0x7038f8, dark: 0x705848,
    steel: 0xb8b8d0, fairy: 0xee99ac
};
`;
fs.writeFileSync(path.join(OUT_DIR, 'moveData.js'), moveJS);
console.log(`  Wrote moveData.js (${moveCount} moves)`);

console.log('Done! Data generation complete.');
console.log(`  Total Pokémon: ${pokemonCount}`);
console.log(`  Total Moves: ${moveCount}`);
console.log(`  Routes: ${Object.keys(wildAreas).length}`);
console.log(`  Tier distribution: T1=${tierPokemon.t1.length} T2=${tierPokemon.t2.length} T3=${tierPokemon.t3.length} T4=${tierPokemon.t4.length} T5=${tierPokemon.t5.length} Legendary=${tierPokemon.legendary.length}`);
