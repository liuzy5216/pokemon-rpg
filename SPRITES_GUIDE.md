# Pokemon游戏精灵图使用指南

## 目录结构已创建

我已经为你的Pokemon游戏创建了完整的精灵图目录结构：

```
/Users/bud/workspace/pokemon/assets/sprites/characters/
├── player/
│   └── player-spritesheet.json       # 精灵图配置文件
├── npcs/                            # NPC精灵图目录
├── sprite-config.js                 # 精灵配置和占位符生成工具
└── README.md                        # 详细使用说明
```

## 已更新的文件

### 1. PreloadScene.js
- 添加了占位符精灵图创建功能
- 在游戏加载时生成临时精灵图

### 2. GameScene.js
- 更新为使用精灵图和动画系统
- 添加了4方向行走动画
- 包含静止状态动画
- 改进的移动控制逻辑

### 3. 配置文件
- `sprite-config.js`: 包含精灵配置和生成函数
- `player-spritesheet.json`: 详细的动画配置

## 测试占位符精灵

打开 `test-sprites.html` 文件来查看生成的占位符精灵图：

```bash
open /Users/bud/workspace/pokemon/test-sprites.html
```

## 运行游戏

现在你可以运行游戏来测试占位符精灵：

```bash
cd /Users/bud/workspace/pokemon
npm start
```

游戏将显示一个简单的像素艺术角色，支持4方向移动动画。

## 获取真实Pokemon风格精灵图

### 推荐的免费资源

1. **OpenGameArt.org**
   - 搜索 "RPG character sprites"
   - 过滤CC0或免费许可证

2. **Itch.io Free Assets**
   - https://itch.io/game-assets/free
   - 大量免费2D游戏素材

3. **Craftpix.net**
   - 免费和付费的像素艺术资源

### 自制精灵图

1. **在线工具 - Piskel**
   - 访问 https://www.piskelapp.com/
   - 创建32x32像素的帧
   - 导出为PNG格式

2. **专业工具 - Aseprite**
   - 功能最强大的像素艺术工具
   - 支持动画制作

### 精灵图要求

替换占位符时，确保新精灵图满足以下要求：

- **尺寸**: 128x128像素
- **帧大小**: 32x32像素每帧
- **布局**: 4x4网格
- **方向顺序**: 下、左、右、上
- **格式**: PNG（透明背景）

## 替换精灵图

1. 将新的精灵图保存为 `player-spritesheet.png`
2. 放入 `/Users/bud/workspace/pokemon/assets/sprites/characters/player/`
3. 更新PreloadScene.js，将占位符改为加载真实文件：

```javascript
// 在preload()方法中替换
this.load.spritesheet('player-spritesheet', 
    'assets/sprites/characters/player/player-spritesheet.png',
    { frameWidth: 32, frameHeight: 32 }
);
```

## 版权注意事项

- 避免使用任天堂的官方Pokemon素材
- 确保使用的资源具有适当的许可证
- 考虑创建原创或灵感来源的角色设计
- 对于商业用途，务必核实版权合规性

## 下一步

1. 测试当前的占位符实现
2. 寻找或创建合适的精灵图资源
3. 替换占位符精灵图
4. 添加更多角色动画（如攻击、受伤等）
5. 扩展NPC角色系统

现在你可以继续开发游戏的其他功能，同时占位符精灵提供了完整的动画系统支持！