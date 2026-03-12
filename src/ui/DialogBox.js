// 对话框UI组件
export default class DialogBox {
    constructor(scene) {
        this.scene = scene;
        this.isVisible = false;
        this.messages = [];
        this.currentIndex = 0;
        this.onComplete = null;
        this.typing = false;
        this.fullText = '';
        this.displayedText = '';

        const { width, height } = scene.cameras.main;

        // 对话框背景
        this.bg = scene.add.rectangle(width / 2, height - 60, width - 40, 100, 0x000000, 0.85);
        this.bg.setStrokeStyle(3, 0xffffff);
        this.bg.setDepth(100);
        this.bg.setScrollFactor(0);

        // 对话文本
        this.text = scene.add.text(40, height - 100, '', {
            font: '16px Arial',
            fill: '#ffffff',
            wordWrap: { width: width - 80 }
        });
        this.text.setDepth(101);
        this.text.setScrollFactor(0);

        // 继续提示
        this.prompt = scene.add.text(width - 60, height - 25, '▼', {
            font: '14px Arial', fill: '#ffff00'
        });
        this.prompt.setDepth(101);
        this.prompt.setScrollFactor(0);
        scene.tweens.add({
            targets: this.prompt,
            y: height - 20,
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        this.hide();

        // 点击或按任意键继续
        scene.input.on('pointerdown', () => this.advance());
        scene.input.keyboard.on('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                if (this.isVisible) {
                    e.preventDefault();
                    this.advance();
                }
            }
        });
    }

    show(messages, onComplete) {
        this.messages = messages;
        this.currentIndex = 0;
        this.onComplete = onComplete;
        this.isVisible = true;
        this.bg.setVisible(true);
        this.text.setVisible(true);
        this.prompt.setVisible(true);
        this.showMessage(0);
    }

    showMessage(index) {
        if (index >= this.messages.length) {
            this.hide();
            if (this.onComplete) this.onComplete();
            return;
        }
        this.fullText = this.messages[index];
        this.displayedText = '';
        this.typing = true;
        this.text.setText('');

        // 打字机效果
        let charIndex = 0;
        if (this.typeTimer) this.typeTimer.remove();
        this.typeTimer = this.scene.time.addEvent({
            delay: 30,
            callback: () => {
                if (charIndex < this.fullText.length) {
                    this.displayedText += this.fullText[charIndex];
                    this.text.setText(this.displayedText);
                    charIndex++;
                } else {
                    this.typing = false;
                    this.typeTimer.remove();
                }
            },
            loop: true
        });
    }

    advance() {
        if (!this.isVisible) return;
        if (this.typing) {
            // 快速显示完整文本
            this.typing = false;
            if (this.typeTimer) this.typeTimer.remove();
            this.displayedText = this.fullText;
            this.text.setText(this.displayedText);
        } else {
            this.currentIndex++;
            this.showMessage(this.currentIndex);
        }
    }

    hide() {
        this.isVisible = false;
        this.bg.setVisible(false);
        this.text.setVisible(false);
        this.prompt.setVisible(false);
        if (this.typeTimer) this.typeTimer.remove();
    }

    destroy() {
        if (this.typeTimer) this.typeTimer.remove();
        this.bg.destroy();
        this.text.destroy();
        this.prompt.destroy();
    }
}
