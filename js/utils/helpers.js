const Helpers = {
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    generateId() {
        return Math.random().toString(36).substring(2, 11);
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    getDifficultyText(level) {
        const map = { 1: '简单', 2: '中等', 3: '困难' };
        return map[level] || '未知';
    },

    getErrorTypeText(type) {
        const map = {
            'indentation': '缩进错误',
            'brackets': '括号不匹配',
            'undefined': '变量未定义',
            'quotes': '字符串引号未闭合',
            'syntax': '语法错误',
            'semicolon': '缺少分号',
            'function': '函数调用错误',
            'colon': '缺少冒号',
            'comma': '缺少逗号'
        };
        return map[type] || type;
    },

    showToast(message, type = 'info', duration = 3000) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => {
            toast.className = `toast ${type}`;
        }, duration);
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        }
    },

    closeAllModals() {
        document.querySelectorAll('.modal.open').forEach(modal => {
            modal.classList.remove('open');
        });
        document.body.style.overflow = '';
    }
};

window.Helpers = Helpers;
