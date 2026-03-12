// ShopScene 已集成到 TownScene 中
// 此文件保留作为独立商店场景的备用
import Phaser from 'phaser';

export default class ShopScene extends Phaser.Scene {
    constructor() {
        super('ShopScene');
    }

    create() {
        // 商店功能已内嵌到 TownScene
        this.scene.start('TownScene');
    }
}
