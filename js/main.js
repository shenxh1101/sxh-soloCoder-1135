(function() {
    'use strict';

    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startApp);
        } else {
            startApp();
        }
    }

    function startApp() {
        try {
            GameState.init();
            
            GameState.subscribe((state) => {
                Renderer.renderAll();
            });

            Renderer.init();
            Renderer.renderAll();

            const state = GameState.getState();
            if (state.score > 0 || state.currentLevel > 0) {
                Helpers.showToast('已恢复游戏进度', 'info');
            }

            console.log('🎮 语法解谜游戏已启动');
            console.log('📋 快捷键: Ctrl+Enter 运行/下一关, 1-9 选择选项');
        } catch (error) {
            console.error('游戏初始化失败:', error);
            Helpers.showToast('游戏初始化失败，请刷新页面', 'error');
        }
    }

    init();
})();
