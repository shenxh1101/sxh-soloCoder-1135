const GameState = (function() {
    let state = {
        currentLevel: 0,
        score: 0,
        lives: 3,
        maxLives: 3,
        selectedOption: null,
        hasRunCode: false,
        hintUsed: false,
        totalLevels: 0,
        isGameOver: false,
        isVictory: false,
        currentTheme: 'dark',
        usingCustomLevels: false
    };

    let listeners = [];

    function getState() {
        return { ...state };
    }

    function setState(newState) {
        state = { ...state, ...newState };
        notifyListeners();
        Storage.saveGameState(state);
    }

    function subscribe(listener) {
        listeners.push(listener);
        return () => {
            listeners = listeners.filter(l => l !== listener);
        };
    }

    function notifyListeners() {
        listeners.forEach(listener => listener(state));
    }

    function init() {
        const savedState = Storage.getGameState();
        const savedTheme = Storage.getTheme();
        
        if (savedState && !savedState.isGameOver && !savedState.isVictory) {
            state = { ...state, ...savedState };
        }
        
        state.currentTheme = savedTheme || 'dark';
        state.totalLevels = LEVELS.length;
        
        applyTheme(state.currentTheme);
        notifyListeners();
    }

    function reset() {
        const customLevels = Storage.getCustomLevels();
        const useCustom = state.usingCustomLevels && customLevels.length > 0;
        
        state = {
            currentLevel: 0,
            score: 0,
            lives: 3,
            maxLives: 3,
            selectedOption: null,
            hasRunCode: false,
            hintUsed: false,
            totalLevels: useCustom ? customLevels.length : LEVELS.length,
            isGameOver: false,
            isVictory: false,
            currentTheme: state.currentTheme,
            usingCustomLevels: useCustom
        };
        
        Storage.remove(Storage.KEYS.GAME_STATE);
        notifyListeners();
    }

    function getCurrentLevel() {
        const customLevels = Storage.getCustomLevels();
        if (state.usingCustomLevels && customLevels.length > 0) {
            return customLevels[state.currentLevel];
        }
        return LEVELS[state.currentLevel];
    }

    function getAllLevels() {
        const customLevels = Storage.getCustomLevels();
        if (state.usingCustomLevels && customLevels.length > 0) {
            return customLevels;
        }
        return LEVELS;
    }

    function selectOption(optionId) {
        if (state.hasRunCode) return false;
        setState({ selectedOption: optionId });
        return true;
    }

    function useHint() {
        if (state.hintUsed) return false;
        setState({ hintUsed: true });
        return true;
    }

    function addScore(points) {
        const newScore = state.score + points;
        setState({ score: newScore });
        Storage.saveHighScore(newScore);
        return newScore;
    }

    function loseLife() {
        const newLives = state.lives - 1;
        const isGameOver = newLives <= 0;
        setState({ 
            lives: newLives,
            isGameOver: isGameOver
        });
        return { lives: newLives, isGameOver };
    }

    function nextLevel() {
        const allLevels = getAllLevels();
        const nextLevelIndex = state.currentLevel + 1;
        
        if (nextLevelIndex >= allLevels.length) {
            setState({ isVictory: true });
            return false;
        }
        
        setState({
            currentLevel: nextLevelIndex,
            selectedOption: null,
            hasRunCode: false,
            hintUsed: false
        });
        return true;
    }

    function markCodeRun() {
        setState({ hasRunCode: true });
    }

    function applyTheme(theme) {
        const body = document.body;
        const darkStyles = document.getElementById('theme-dark');
        const lightStyles = document.getElementById('theme-light');
        const themeIcon = document.getElementById('theme-icon');
        
        body.classList.remove('theme-dark', 'theme-light');
        body.classList.add(`theme-${theme}`);
        
        if (theme === 'dark') {
            darkStyles.disabled = false;
            lightStyles.disabled = true;
            if (themeIcon) themeIcon.textContent = '🌙';
        } else {
            darkStyles.disabled = true;
            lightStyles.disabled = false;
            if (themeIcon) themeIcon.textContent = '☀️';
        }
        
        Storage.saveTheme(theme);
        state.currentTheme = theme;
    }

    function toggleTheme() {
        const newTheme = state.currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        notifyListeners();
        return newTheme;
    }

    function enableCustomLevels() {
        const customLevels = Storage.getCustomLevels();
        if (customLevels.length === 0) {
            Helpers.showToast('没有自定义关卡，请先创建', 'error');
            return false;
        }
        
        setState({
            usingCustomLevels: true,
            currentLevel: 0,
            totalLevels: customLevels.length,
            selectedOption: null,
            hasRunCode: false,
            hintUsed: false,
            isGameOver: false,
            isVictory: false
        });
        return true;
    }

    function disableCustomLevels() {
        setState({
            usingCustomLevels: false,
            currentLevel: 0,
            totalLevels: LEVELS.length,
            selectedOption: null,
            hasRunCode: false,
            hintUsed: false,
            isGameOver: false,
            isVictory: false
        });
    }

    return {
        getState,
        setState,
        subscribe,
        init,
        reset,
        getCurrentLevel,
        getAllLevels,
        selectOption,
        useHint,
        addScore,
        loseLife,
        nextLevel,
        markCodeRun,
        applyTheme,
        toggleTheme,
        enableCustomLevels,
        disableCustomLevels
    };
})();

window.GameState = GameState;
