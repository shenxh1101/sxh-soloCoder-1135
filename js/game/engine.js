const GameEngine = {
    async runCode(level, optionId) {
        const option = level.options.find(opt => opt.id === optionId);
        if (!option) {
            return {
                success: false,
                output: '请先选择一个修复方案',
                isCorrect: false
            };
        }

        let codeToRun;
        
        if (option.isCorrect) {
            codeToRun = level.correctCode;
        } else {
            codeToRun = this.applyFix(level.brokenCode, level.errorLine, option.text);
        }

        let executionResult;
        
        if (level.language === 'javascript') {
            executionResult = await JsSandbox.execute(codeToRun);
        } else if (level.language === 'python') {
            executionResult = await PySandbox.execute(codeToRun);
        } else {
            executionResult = {
                success: false,
                output: '不支持的编程语言'
            };
        }

        const outputCorrect = executionResult.success && 
            Validator.compareOutput(executionResult.output, level.expectedOutput);

        const isCorrect = option.isCorrect && outputCorrect;

        return {
            success: executionResult.success,
            output: executionResult.output,
            isCorrect: isCorrect,
            code: codeToRun,
            hasSyntaxError: !!executionResult.error
        };
    },

    applyFix(brokenCode, errorLine, fixText) {
        const lines = brokenCode.split('\n');
        const lineIndex = errorLine - 1;
        
        if (lineIndex >= 0 && lineIndex < lines.length) {
            const indent = lines[lineIndex].match(/^(\s*)/)[1];
            lines[lineIndex] = indent + fixText.replace(/^\s+/, '');
        }
        
        return lines.join('\n');
    },

    handleCorrectAnswer(level) {
        const difficultyBonus = level.difficulty * 10;
        const hintPenalty = GameState.getState().hintUsed ? 5 : 0;
        const points = Math.max(10, difficultyBonus - hintPenalty);
        
        const newScore = GameState.addScore(points);
        GameState.markCodeRun();
        
        return {
            points,
            newScore,
            message: `太棒了！+${points} 分`
        };
    },

    handleWrongAnswer() {
        const result = GameState.loseLife();
        
        if (result.isGameOver) {
            return {
                isGameOver: true,
                message: '游戏结束！生命已耗尽'
            };
        }
        
        return {
            isGameOver: false,
            livesRemaining: result.lives,
            message: `回答错误，剩余 ${result.lives} 条生命`
        };
    },

    async processAnswer() {
        const state = GameState.getState();
        const level = GameState.getCurrentLevel();
        
        if (!state.selectedOption) {
            Helpers.showToast('请先选择一个修复方案', 'error');
            return null;
        }

        if (state.hasRunCode) {
            Helpers.showToast('已经运行过了，请选择下一关', 'info');
            return null;
        }

        const result = await this.runCode(level, state.selectedOption);

        if (result.isCorrect) {
            const correctResult = this.handleCorrectAnswer(level);
            Helpers.showToast(correctResult.message, 'success');
            return {
                ...result,
                ...correctResult,
                isCorrect: true
            };
        } else {
            const wrongResult = this.handleWrongAnswer();
            if (wrongResult.isGameOver) {
                return {
                    ...result,
                    ...wrongResult,
                    isCorrect: false
                };
            }
            Helpers.showToast(wrongResult.message, 'error');
            return {
                ...result,
                ...wrongResult,
                isCorrect: false
            };
        }
    },

    goToNextLevel() {
        const hasNext = GameState.nextLevel();
        if (!hasNext) {
            return { isVictory: true };
        }
        return { isVictory: false };
    },

    restartGame() {
        GameState.reset();
        return true;
    },

    showHint() {
        const level = GameState.getCurrentLevel();
        if (!level) return false;
        
        const state = GameState.getState();
        if (state.hintUsed) {
            Helpers.showToast('提示已经使用过了', 'info');
            return false;
        }
        
        GameState.useHint();
        document.getElementById('hint-text').textContent = level.hint;
        Helpers.showModal('hint-modal');
        return true;
    },

    createCustomLevel(formData) {
        const optionTexts = [];
        let correctIndex = -1;
        
        formData.querySelectorAll('.option-row').forEach((row, index) => {
            const textInput = row.querySelector('.option-text');
            const radio = row.querySelector('input[type="radio"]');
            
            if (textInput && textInput.value.trim()) {
                optionTexts.push(textInput.value.trim());
                if (radio && radio.checked) {
                    correctIndex = index;
                }
            }
        });

        if (optionTexts.length < 2) {
            Helpers.showToast('至少需要2个选项', 'error');
            return null;
        }

        if (correctIndex === -1) {
            Helpers.showToast('请选择正确答案', 'error');
            return null;
        }

        const options = optionTexts.map((text, index) => ({
            id: `opt${index + 1}`,
            text: text,
            isCorrect: index === correctIndex
        }));

        const level = {
            id: Date.now(),
            title: formData.title.value || '自定义关卡',
            language: formData.language.value,
            difficulty: parseInt(formData.difficulty.value, 10),
            errorType: formData.errorType.value || 'custom',
            brokenCode: formData.brokenCode.value,
            correctCode: formData.correctCode.value,
            errorLine: parseInt(formData.errorLine.value, 10),
            options: options,
            expectedOutput: formData.expectedOutput.value,
            knowledge: {
                title: formData.knowledgeTitle.value || '自定义知识点',
                description: formData.knowledgeDesc.value || '',
                example: formData.knowledgeExample.value || ''
            },
            hint: formData.hint.value || '仔细检查代码中的错误',
            isCustom: true
        };

        Storage.addCustomLevel(level);
        return level;
    },

    getProgressPercentage() {
        const state = GameState.getState();
        if (state.totalLevels === 0) return 0;
        return Math.round((state.currentLevel / state.totalLevels) * 100);
    }
};

window.GameEngine = GameEngine;
