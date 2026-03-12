// 道具数据

export const itemData = {
    // === 精灵球 ===
    poke_ball: {
        name: '精灵球', nameEn: 'Poké Ball', type: 'ball',
        catchRate: 1.0, price: 200, color: 0xff0000,
        description: '基础的精灵球'
    },
    great_ball: {
        name: '高级球', nameEn: 'Great Ball', type: 'ball',
        catchRate: 1.5, price: 600, color: 0x0088ff,
        description: '比精灵球更好用'
    },
    ultra_ball: {
        name: '超级球', nameEn: 'Ultra Ball', type: 'ball',
        catchRate: 2.0, price: 1200, color: 0xffcc00,
        description: '非常优秀的精灵球'
    },
    master_ball: {
        name: '大师球', nameEn: 'Master Ball', type: 'ball',
        catchRate: 255, price: 0, color: 0xaa00ff,
        description: '一定能捕获的精灵球（不出售）'
    },

    // === 药品 ===
    potion: {
        name: '伤药', nameEn: 'Potion', type: 'medicine',
        heal: 20, price: 100, color: 0x44cc44,
        description: '恢复20HP'
    },
    super_potion: {
        name: '好伤药', nameEn: 'Super Potion', type: 'medicine',
        heal: 50, price: 300, color: 0x22aa88,
        description: '恢复50HP'
    },
    hyper_potion: {
        name: '厉害伤药', nameEn: 'Hyper Potion', type: 'medicine',
        heal: 200, price: 800, color: 0x0088aa,
        description: '恢复200HP'
    },
    full_restore: {
        name: '全满药', nameEn: 'Full Restore', type: 'medicine',
        heal: 9999, price: 2000, color: 0xffaa00,
        description: '完全恢复HP和状态'
    },
    revive: {
        name: '活力碎片', nameEn: 'Revive', type: 'medicine',
        heal: 0.5, revive: true, price: 1500, color: 0xffdd44,
        description: '复活倒下的宝可梦并恢复一半HP'
    },

    // === 特殊道具 ===
    rare_candy: {
        name: '神奇糖果', nameEn: 'Rare Candy', type: 'special',
        price: 5000, color: 0xff66cc,
        description: '立即提升一级'
    },
    escape_rope: {
        name: '逃脱绳', nameEn: 'Escape Rope', type: 'special',
        price: 500, color: 0xddaa66,
        description: '立即返回镇子'
    },
    exp_share: {
        name: '学习装置', nameEn: 'Exp. Share', type: 'special',
        price: 3000, color: 0xff8844,
        description: '队伍中所有宝可梦共享经验（被动效果）'
    }
};

// 商店出售的物品
export const shopInventory = {
    balls: ['poke_ball', 'great_ball', 'ultra_ball'],
    medicine: ['potion', 'super_potion', 'hyper_potion', 'full_restore', 'revive'],
    special: ['rare_candy', 'escape_rope', 'exp_share']
};
