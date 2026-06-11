const Storage = {
    KEYS: {
        GAME_STATE: 'syntax_game_state',
        CUSTOM_LEVELS: 'syntax_game_custom_levels',
        THEME: 'syntax_game_theme',
        HIGH_SCORE: 'syntax_game_high_score'
    },

    get(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : defaultValue;
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    },

    clear() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (e) {
            console.error('Storage clear error:', e);
            return false;
        }
    },

    saveGameState(state) {
        return this.set(this.KEYS.GAME_STATE, state);
    },

    getGameState() {
        return this.get(this.KEYS.GAME_STATE);
    },

    saveCustomLevels(levels) {
        return this.set(this.KEYS.CUSTOM_LEVELS, levels);
    },

    getCustomLevels() {
        return this.get(this.KEYS.CUSTOM_LEVELS, []);
    },

    addCustomLevel(level) {
        const levels = this.getCustomLevels();
        levels.push(level);
        return this.saveCustomLevels(levels);
    },

    removeCustomLevel(levelId) {
        const levels = this.getCustomLevels();
        const filtered = levels.filter(l => l.id !== levelId);
        return this.saveCustomLevels(filtered);
    },

    saveTheme(theme) {
        return this.set(this.KEYS.THEME, theme);
    },

    getTheme() {
        return this.get(this.KEYS.THEME, 'dark');
    },

    saveHighScore(score) {
        const current = this.getHighScore();
        if (score > current) {
            return this.set(this.KEYS.HIGH_SCORE, score);
        }
        return false;
    },

    getHighScore() {
        return this.get(this.KEYS.HIGH_SCORE, 0);
    }
};

window.Storage = Storage;
