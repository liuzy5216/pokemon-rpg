// 精灵图配置和占位符生成工具
export const SPRITE_CONFIG = {
  player: {
    frameWidth: 32,
    frameHeight: 32,
    totalFrames: 16,
    directions: {
      down: { startFrame: 0, frameCount: 4 },
      left: { startFrame: 4, frameCount: 4 },
      right: { startFrame: 8, frameCount: 4 },
      up: { startFrame: 12, frameCount: 4 }
    }
  }
};

// 创建简单的占位符精灵（基于Canvas API）
export function createPlaceholderSprite(width = 128, height = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  // 绘制网格背景
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, width, height);
  
  // 绘制网格线
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1;
  
  for (let i = 0; i <= 4; i++) {
    const x = (width / 4) * i;
    const y = (height / 4) * i;
    
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // 绘制简单的角色占位符
  const frameSize = width / 4;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * frameSize;
      const y = row * frameSize;
      
      drawPlaceholderCharacter(ctx, x + frameSize/2, y + frameSize/2, row, col, frameSize);
    }
  }
  
  return canvas.toDataURL();
}

function drawPlaceholderCharacter(ctx, centerX, centerY, direction, frame, size) {
  const scale = size / 32; // 缩放因子
  
  // 保存当前状态
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(scale, scale);
  
  // 身体颜色
  const colors = {
    body: '#FFE0BD',
    hair: '#8B4513',
    shirt: '#4A90E2',
    pants: '#2E8B57'
  };
  
  // 头部
  ctx.fillStyle = colors.body;
  ctx.fillRect(-4, -12, 8, 8);
  
  // 头发
  ctx.fillStyle = colors.hair;
  ctx.fillRect(-4, -12, 8, 4);
  
  // 身体
  ctx.fillStyle = colors.shirt;
  ctx.fillRect(-4, -4, 8, 8);
  
  // 腿部
  ctx.fillStyle = colors.pants;
  const legOffset = (frame % 2 === 1) ? 1 : 0;
  ctx.fillRect(-3, 4 + legOffset, 2, 6);
  ctx.fillRect(1, 4 - legOffset, 2, 6);
  
  // 方向特定的细节
  ctx.fillStyle = '#000';
  switch (direction) {
    case 0: // 向下
      ctx.fillRect(-2, -10, 1, 1); // 左眼
      ctx.fillRect(1, -10, 1, 1);  // 右眼
      break;
    case 1: // 向左
      ctx.fillRect(-1, -10, 1, 1); // 单眼
      break;
    case 2: // 向右
      ctx.fillRect(1, -10, 1, 1);  // 单眼
      break;
    case 3: // 向上
      // 背面，无眼睛
      break;
  }
  
  // 恢复状态
  ctx.restore();
}

// 动画配置
export const ANIMATIONS = {
  walk_down: { frames: [0, 1, 2, 3], frameRate: 8 },
  walk_left: { frames: [4, 5, 6, 7], frameRate: 8 },
  walk_right: { frames: [8, 9, 10, 11], frameRate: 8 },
  walk_up: { frames: [12, 13, 14, 15], frameRate: 8 },
  idle_down: { frames: [1], frameRate: 1 },
  idle_left: { frames: [5], frameRate: 1 },
  idle_right: { frames: [9], frameRate: 1 },
  idle_up: { frames: [13], frameRate: 1 }
};