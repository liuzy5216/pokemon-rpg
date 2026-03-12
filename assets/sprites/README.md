# 精灵资源下载指南

## 手动下载步骤

1. 访问 The Spriters Resource 网站：
   - 主角精灵：https://www.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/26794/
   - 点击页面上的 "Download this Sheet" 按钮下载主角精灵图

2. 下载后的文件放置位置：
   - 主角行走精灵 → `assets/sprites/characters/player/`
   - NPC 精灵 → `assets/sprites/characters/npcs/`
   - 宝可梦精灵 → `assets/sprites/characters/pokemon/`

## 资源页面导航

The Spriters Resource 的宝可梦心金/魂银资源包括：
- Overworld 精灵（地图上的角色）
- Battle 精灵（战斗中的宝可梦）
- Trainer 精灵（训练师形象）
- Tileset（地图瓦片）

## 推荐下载的核心资源

1. **玩家角色**（优先级：高）
   - Male/Female protagonist overworld sprites
   - 包含行走、跑步、自行车等动画

2. **NPC 角色**（优先级：中）
   - 重要 NPC 的 overworld 精灵
   - 普通路人 NPC

3. **宝可梦跟随精灵**（优先级：低）
   - 初代御三家的 overworld 跟随精灵

## 文件命名建议

- `player_male.png` - 男主角精灵图
- `player_female.png` - 女主角精灵图
- `npc_trainer_*.png` - 训练师 NPC
- `pokemon_*.png` - 宝可梦精灵

## 精灵图切割参数

典型的角色精灵图参数：
- 单帧尺寸：32x32 像素
- 行走动画：每个方向 4 帧
- 方向顺序：下、左、右、上