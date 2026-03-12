// 临时占位精灵数据
// 使用简单的色块代表角色，等待真实精灵图下载

export function createPlaceholderSprite(scene, x, y) {
    const graphics = scene.add.graphics();
    
    // 创建一个简单的角色占位图形
    graphics.fillStyle(0x4444ff, 1); // 蓝色代表玩家
    graphics.fillRect(0, 0, 32, 32);
    graphics.fillStyle(0xffff00, 1); // 黄色代表头部
    graphics.fillCircle(16, 12, 8);
    
    graphics.generateTexture('player_placeholder', 32, 32);
    graphics.destroy();
    
    return scene.add.sprite(x, y, 'player_placeholder');
}

// 动画帧配置（用于真实精灵图）
export const playerAnimConfig = {
    frameWidth: 32,
    frameHeight: 32,
    animations: {
        'walk_down': { start: 0, end: 3, row: 0 },
        'walk_left': { start: 0, end: 3, row: 1 },
        'walk_right': { start: 0, end: 3, row: 2 },
        'walk_up': { start: 0, end: 3, row: 3 },
        'idle_down': { frame: 0, row: 0 },
        'idle_left': { frame: 0, row: 1 },
        'idle_right': { frame: 0, row: 2 },
        'idle_up': { frame: 0, row: 3 }
    }
};