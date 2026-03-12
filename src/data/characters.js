export const characters = {
  hero: {
    id: 'satoshi',
    name: '小智',
    title: '新手训练师',
    type: 'hero',
    level: 1,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    attack: 10,
    defense: 8,
    speed: 12,
    skills: [
      {
        id: 'pokeball_throw',
        name: '投掷精灵球',
        description: '基础攻击技能',
        damage: 15,
        mpCost: 0,
        cooldown: 0
      },
      {
        id: 'inspire',
        name: '激励',
        description: '增加队友攻击力20%，持续3回合',
        mpCost: 10,
        cooldown: 3,
        effect: { type: 'buff', stat: 'attack', value: 1.2, duration: 3 }
      },
      {
        id: 'heal_spray',
        name: '治疗喷雾',
        description: '恢复30HP',
        mpCost: 15,
        cooldown: 2,
        effect: { type: 'heal', value: 30 }
      }
    ],
    personality: '热血、勇敢、善良',
    appearance: {
      hat: '红白色棒球帽',
      top: '蓝色夹克',
      accessory: '背包',
      color: '#3B82F6'
    }
  },

  rival: {
    id: 'shigeru',
    name: '小茂',
    title: '精英训练师',
    type: 'rival',
    level: 5,
    hp: 150,
    maxHp: 150,
    mp: 80,
    maxMp: 80,
    attack: 15,
    defense: 12,
    speed: 15,
    skills: [
      {
        id: 'taunt',
        name: '挑衅',
        description: '降低对手防御20%，持续2回合',
        mpCost: 8,
        cooldown: 2,
        effect: { type: 'debuff', stat: 'defense', value: 0.8, duration: 2 }
      },
      {
        id: 'quick_attack',
        name: '快速攻击',
        description: '连续攻击2次，每次造成10点伤害',
        damage: 10,
        hits: 2,
        mpCost: 12,
        cooldown: 1
      },
      {
        id: 'tactical_analysis',
        name: '战术分析',
        description: '增加暴击率30%，持续3回合',
        mpCost: 15,
        cooldown: 3,
        effect: { type: 'buff', stat: 'critRate', value: 1.3, duration: 3 }
      }
    ],
    personality: '傲慢、聪明、好胜心强',
    appearance: {
      top: '紫色衬衫',
      accessory: '项链',
      expression: '自信的笑容',
      color: '#9333EA'
    }
  },

  boss: {
    id: 'giovanni',
    name: '坂木',
    title: '邪恶组织首领',
    type: 'boss',
    level: 20,
    hp: 500,
    maxHp: 500,
    mp: 200,
    maxMp: 200,
    attack: 30,
    defense: 25,
    speed: 18,
    skills: [
      {
        id: 'earthquake',
        name: '地震',
        description: '对所有敌人造成40点伤害',
        damage: 40,
        mpCost: 30,
        cooldown: 3,
        aoe: true
      },
      {
        id: 'intimidate',
        name: '威压',
        description: '使敌人恐惧，跳过下一回合',
        mpCost: 25,
        cooldown: 4,
        effect: { type: 'status', status: 'fear', duration: 1 }
      },
      {
        id: 'dark_burst',
        name: '黑暗爆发',
        description: '超强必杀技，造成100点伤害',
        damage: 100,
        mpCost: 60,
        cooldown: 5
      },
      {
        id: 'summon_minions',
        name: '召唤援军',
        description: '召唤2个小兵协助战斗',
        mpCost: 40,
        cooldown: 6,
        effect: { type: 'summon', count: 2 }
      }
    ],
    personality: '冷酷、野心勃勃、城府深',
    appearance: {
      top: '黑色西装',
      accessory: '橙色领带',
      expression: '严肃表情',
      color: '#DC2626'
    }
  },

  mechanic: {
    id: 'masaki',
    name: '正辉',
    title: '发明家',
    type: 'npc',
    level: 3,
    hp: 80,
    maxHp: 80,
    mp: 100,
    maxMp: 100,
    attack: 5,
    defense: 10,
    speed: 8,
    skills: [
      {
        id: 'repair',
        name: '机械修理',
        description: '恢复道具耐久度',
        mpCost: 10,
        cooldown: 0,
        effect: { type: 'repair', value: 100 }
      },
      {
        id: 'electric_trap',
        name: '电击陷阱',
        description: '设置陷阱，对踩中的敌人造成25点伤害',
        damage: 25,
        mpCost: 20,
        cooldown: 2,
        effect: { type: 'trap' }
      },
      {
        id: 'teleport_device',
        name: '传送装置',
        description: '瞬间传送队伍到安全地点',
        mpCost: 50,
        cooldown: 10,
        effect: { type: 'teleport' }
      }
    ],
    personality: '聪明、古怪、热衷研究',
    appearance: {
      top: '白大褂',
      accessory: '护目镜、工具腰带',
      color: '#10B981'
    }
  },

  villagerMale: {
    id: 'oki',
    name: '大木',
    title: '农民',
    type: 'npc',
    level: 1,
    hp: 60,
    maxHp: 60,
    mp: 20,
    maxMp: 20,
    attack: 5,
    defense: 5,
    speed: 5,
    personality: '朴实、友善、勤劳',
    appearance: {
      hat: '草帽',
      top: '格子衬衫',
      bottom: '工作裤',
      color: '#92400E'
    },
    dialogue: [
      '欢迎来到我们的村庄！',
      '最近野外的宝可梦变得很活跃呢。',
      '如果你需要补给品，可以去花子的商店看看。',
      '小心北边的森林，听说那里有强大的宝可梦出没。'
    ]
  },

  villagerFemale: {
    id: 'hanako',
    name: '花子',
    title: '店主',
    type: 'npc',
    level: 1,
    hp: 60,
    maxHp: 60,
    mp: 20,
    maxMp: 20,
    attack: 5,
    defense: 5,
    speed: 5,
    personality: '温柔、热心、八卦',
    appearance: {
      top: '围裙',
      bottom: '长裙',
      expression: '温和笑容',
      color: '#EC4899'
    },
    dialogue: [
      '欢迎光临！需要什么吗？',
      '听说坂木最近在策划什么坏事...',
      '小茂那孩子虽然傲慢，但实力确实很强。',
      '正辉博士的新发明很有趣，你应该去看看！'
    ],
    shop: {
      items: [
        { id: 'potion', name: '药水', price: 50, effect: 'heal', value: 30 },
        { id: 'super_potion', name: '超级药水', price: 100, effect: 'heal', value: 60 },
        { id: 'ether', name: '以太', price: 80, effect: 'mp_restore', value: 20 },
        { id: 'pokeball', name: '精灵球', price: 200, effect: 'catch' }
      ]
    }
  }
};

export const getCharacterById = (id) => {
  return Object.values(characters).find(char => char.id === id);
};

export const getCharactersByType = (type) => {
  return Object.values(characters).filter(char => char.type === type);
};