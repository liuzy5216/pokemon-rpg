# 角色精灵图资源

## 目录结构
```
characters/
├── player/              # 主角精灵图
│   ├── player-spritesheet.json    # 精灵图配置
│   └── player-placeholder.png     # 占位符图片
├── npcs/               # NPC精灵图
├── sprite-config.js    # 精灵配置和工具函数
└── README.md          # 本文件
```

## 获取真实的Pokemon精灵图

由于版权问题，我们无法直接下载官方Pokemon精灵图。以下是几种合法的替代方案：

### 1. 免费开源精灵图资源
- **OpenGameArt.org**: https://opengameart.org/
  - 搜索 "RPG character" 或 "top-down character"
  - 许多CC0和开源许可的精灵图

- **Itch.io**: https://itch.io/game-assets/free
  - 免费游戏资源，包括角色精灵图
  - 适合2D RPG的像素艺术风格

### 2. 自制精灵图工具
- **Piskel**: https://www.piskelapp.com/
  - 在线像素艺术编辑器
  - 支持动画帧编辑

- **Aseprite**: https://www.aseprite.org/
  - 专业的像素艺术工具
  - 付费软件，但功能强大

### 3. 精灵图规格要求

为了与游戏兼容，精灵图需要满足以下规格：

#### 主角精灵图 (player-spritesheet.png)
- **尺寸**: 128x128 像素
- **帧大小**: 32x32 像素每帧
- **布局**: 4x4 网格 (16帧)
- **方向顺序**: 
  - 第1行: 向下 (帧 0-3)
  - 第2行: 向左 (帧 4-7)
  - 第3行: 向右 (帧 8-11)
  - 第4行: 向上 (帧 12-15)
- **动画**: 每个方向4帧行走动画

## 使用占位符精灵

当前项目包含基本的占位符精灵功能：

1. **配置文件**: `sprite-config.js` 包含精灵配置和生成函数
2. **JSON配置**: `player-spritesheet.json` 定义动画和帧信息

### 在Phaser中使用

```javascript
import { createPlaceholderSprite, SPRITE_CONFIG, ANIMATIONS } from '../assets/sprites/characters/sprite-config.js';

// 在PreloadScene中
preload() {
  // 创建占位符精灵
  const placeholderSprite = createPlaceholderSprite();
  this.textures.addBase64('player-placeholder', placeholderSprite);
}

// 在GameScene中创建动画
create() {
  // 添加精灵
  this.player = this.add.sprite(400, 300, 'player-placeholder');
  
  // 创建动画
  Object.entries(ANIMATIONS).forEach(([key, config]) => {
    this.anims.create({
      key: key,
      frames: this.anims.generateFrameNumbers('player-placeholder', { 
        frames: config.frames 
      }),
      frameRate: config.frameRate,
      repeat: key.startsWith('walk') ? -1 : 0
    });
  });
}
```

## 替换为真实精灵图

当你获得合适的精灵图后：

1. 将精灵图文件重命名为 `player-spritesheet.png`
2. 放置在 `player/` 目录中
3. 根据需要调整 `player-spritesheet.json` 中的配置
4. 在游戏代码中将纹理键从 'player-placeholder' 改为 'player-spritesheet'

## 版权注意事项

- 确保使用的精灵图具有适当的许可证
- 避免使用受版权保护的官方Pokemon素材
- 考虑使用原创或开源的替代方案
- 商业用途需要特别注意版权合规性