const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

// 创建一个简单的占位符精灵图
function generatePlaceholderSprite() {
  // 16帧 (4个方向 x 4个动画帧), 每帧32x32像素
  const canvas = createCanvas(128, 128); // 4x4 网格
  const ctx = canvas.getContext('2d');
  
  // 背景透明
  ctx.clearRect(0, 0, 128, 128);
  
  // 定义颜色
  const bodyColor = '#4A90E2';
  const hairColor = '#8B4513';
  const shirtColor = '#FF6B6B';
  const pantsColor = '#2E8B57';
  
  // 绘制16个帧
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 32;
      const y = row * 32;
      
      // 绘制简单的像素艺术角色
      drawSimpleCharacter(ctx, x + 16, y + 16, row, col, {
        bodyColor,
        hairColor,
        shirtColor,
        pantsColor
      });
    }
  }
  
  return canvas.toBuffer('image/png');
}

function drawSimpleCharacter(ctx, centerX, centerY, direction, frame, colors) {
  const { bodyColor, hairColor, shirtColor, pantsColor } = colors;
  
  // 基础偏移（用于动画）
  const animOffset = (frame % 2) * 2 - 1; // -1 或 1
  
  // 头部
  ctx.fillStyle = bodyColor;
  ctx.fillRect(centerX - 4, centerY - 12, 8, 8);
  
  // 头发
  ctx.fillStyle = hairColor;
  ctx.fillRect(centerX - 4, centerY - 12, 8, 4);
  
  // 身体
  ctx.fillStyle = shirtColor;
  ctx.fillRect(centerX - 4, centerY - 4, 8, 8);
  
  // 腿部
  ctx.fillStyle = pantsColor;
  ctx.fillRect(centerX - 3, centerY + 4, 2, 6);
  ctx.fillRect(centerX + 1, centerY + 4, 2, 6);
  
  // 根据方向和动画帧调整
  switch (direction) {
    case 0: // 向下
      // 眼睛
      ctx.fillStyle = '#000';
      ctx.fillRect(centerX - 2, centerY - 10, 1, 1);
      ctx.fillRect(centerX + 1, centerY - 10, 1, 1);
      // 腿部动画
      if (frame % 2 === 1) {
        ctx.fillStyle = pantsColor;
        ctx.fillRect(centerX - 3, centerY + 4 + animOffset, 2, 6);
        ctx.fillRect(centerX + 1, centerY + 4 - animOffset, 2, 6);
      }
      break;
    case 1: // 向左
      // 侧面视图调整
      ctx.fillStyle = '#000';
      ctx.fillRect(centerX - 1, centerY - 10, 1, 1);
      break;
    case 2: // 向右
      // 侧面视图调整
      ctx.fillStyle = '#000';
      ctx.fillRect(centerX + 1, centerY - 10, 1, 1);
      break;
    case 3: // 向上
      // 背面视图
      ctx.fillStyle = shirtColor;
      ctx.fillRect(centerX - 4, centerY - 4, 8, 8);
      break;
  }
}

// 确保目录存在
const spritesDir = path.join(__dirname, '../assets/sprites/characters/player');
if (!fs.existsSync(spritesDir)) {
  fs.mkdirSync(spritesDir, { recursive: true });
}

// 生成占位符精灵图
try {
  const spriteBuffer = generatePlaceholderSprite();
  const outputPath = path.join(spritesDir, 'player-placeholder.png');
  fs.writeFileSync(outputPath, spriteBuffer);
  console.log(`占位符精灵图已生成: ${outputPath}`);
} catch (error) {
  console.error('生成占位符精灵图时出错:', error.message);
  console.log('请确保已安装 canvas 模块: npm install canvas');
}