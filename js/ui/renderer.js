const Renderer = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('theme-toggle').addEventListener('click', () => {
            GameState.toggleTheme();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            if (confirm('确定要重新开始游戏吗？当前进度将丢失。')) {
                GameEngine.restartGame();
                this.renderAll();
            }
        });

        document.getElementById('custom-level-btn').addEventListener('click', () => {
            this.openCustomLevelModal();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            GameEngine.showHint();
            const state = GameState.getState();
            if (state.hintUsed) {
                document.getElementById('hint-btn').disabled = true;
                this.highlightHintLine();
            }
        });

        document.getElementById('run-btn').addEventListener('click', async () => {
            await this.handleRunCode();
        });

        document.getElementById('next-btn').addEventListener('click', () => {
            this.handleNextLevel();
        });

        document.getElementById('knowledge-toggle').addEventListener('click', () => {
            document.getElementById('knowledge-card').classList.toggle('collapsed');
        });

        document.getElementById('add-option-btn').addEventListener('click', () => {
            this.addOptionRow();
        });

        document.getElementById('save-custom-btn').addEventListener('click', () => {
            this.saveCustomLevel();
        });

        document.getElementById('preview-custom-btn').addEventListener('click', () => {
            this.previewCustomLevel();
        });

        document.getElementById('restart-game-btn').addEventListener('click', () => {
            Helpers.hideModal('game-over-modal');
            GameEngine.restartGame();
            this.renderAll();
        });

        document.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.currentTarget.getAttribute('data-close-modal');
                if (modalId) {
                    Helpers.hideModal(modalId);
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                Helpers.closeAllModals();
            }
            
            if (e.key === 'Enter' && e.ctrlKey) {
                const state = GameState.getState();
                if (!state.hasRunCode) {
                    this.handleRunCode();
                } else {
                    this.handleNextLevel();
                }
            }
            
            const key = parseInt(e.key);
            if (key >= 1 && key <= 9) {
                const options = document.querySelectorAll('.option-card');
                if (options[key - 1] && !GameState.getState().hasRunCode) {
                    this.selectOption(options[key - 1]);
                }
            }
        });
    },

    renderAll() {
        const state = GameState.getState();
        const level = GameState.getCurrentLevel();
        
        if (!level) return;
        
        this.renderStatusBar();
        this.renderCode(level);
        this.renderOptions(level);
        this.renderKnowledge(level);
        this.renderSandbox(level);
        this.updateButtons();
    },

    renderStatusBar() {
        const state = GameState.getState();
        const allLevels = GameState.getAllLevels();
        
        document.getElementById('current-level').textContent = state.currentLevel + 1;
        document.getElementById('total-levels').textContent = state.totalLevels;
        document.getElementById('score').textContent = state.score;
        document.getElementById('lives').textContent = state.lives;
        
        const progress = GameEngine.getProgressPercentage();
        document.getElementById('progress-fill').style.width = `${progress}%`;
        
        const level = GameState.getCurrentLevel();
        if (level) {
            document.getElementById('language-badge').textContent = 
                level.language === 'javascript' ? 'JavaScript' : 'Python';
            document.getElementById('level-title').textContent = level.title;
            
            const difficultyBadge = document.getElementById('difficulty-badge');
            difficultyBadge.textContent = Helpers.getDifficultyText(level.difficulty);
            difficultyBadge.setAttribute('data-difficulty', level.difficulty);
            
            const errorTypeText = Helpers.getErrorTypeText(level.errorType);
            document.getElementById('error-type').innerHTML = `
                <span class="error-icon">⚠️</span>
                <span class="error-text">错误类型：${errorTypeText}</span>
            `;
        }
    },

    renderCode(level) {
        const state = GameState.getState();
        const hintLine = state.hintUsed ? level.errorLine : null;
        
        const { lineNumbers, code } = SyntaxHighlight.renderCodeWithLineNumbers(
            level.brokenCode,
            level.language,
            level.errorLine,
            hintLine
        );
        
        document.getElementById('line-numbers').innerHTML = lineNumbers;
        document.getElementById('code-content').innerHTML = `<code>${code}</code>`;
    },

    renderOptions(level) {
        const state = GameState.getState();
        const optionsList = document.getElementById('options-list');
        
        optionsList.innerHTML = '';
        
        const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
        
        level.options.forEach((option, index) => {
            const card = document.createElement('div');
            card.className = 'option-card';
            card.dataset.optionId = option.id;
            
            if (state.selectedOption === option.id) {
                card.classList.add('selected');
            }
            
            if (state.hasRunCode) {
                if (option.isCorrect) {
                    card.classList.add('correct');
                } else if (state.selectedOption === option.id) {
                    card.classList.add('incorrect');
                }
            }
            
            card.innerHTML = `
                <div class="option-label">${labels[index] || '?'}</div>
                <div class="option-content">${Helpers.escapeHtml(option.text)}</div>
                <div class="option-status">${option.isCorrect ? '✓' : '✗'}</div>
            `;
            
            card.addEventListener('click', () => {
                if (!state.hasRunCode) {
                    this.selectOption(card);
                }
            });
            
            optionsList.appendChild(card);
        });
        
        Animations.stagger(optionsList.querySelectorAll('.option-card'), 80);
    },

    selectOption(card) {
        const state = GameState.getState();
        if (state.hasRunCode) return;
        
        const optionId = card.dataset.optionId;
        
        document.querySelectorAll('.option-card').forEach(c => {
            c.classList.remove('selected');
        });
        card.classList.add('selected');
        
        GameState.selectOption(optionId);
        
        const level = GameState.getCurrentLevel();
        this.updateSandboxPreview(level, optionId);
    },

    updateSandboxPreview(level, optionId) {
        const option = level.options.find(o => o.id === optionId);
        if (!option) return;
        
        let codeToShow;
        if (option.isCorrect) {
            codeToShow = level.correctCode;
        } else {
            codeToShow = GameEngine.applyFix(level.brokenCode, level.errorLine, option.text);
        }
        
        const highlighted = SyntaxHighlight.highlight(codeToShow, level.language);
        document.getElementById('sandbox-code').innerHTML = `<code>${highlighted}</code>`;
        
        document.getElementById('sandbox-output').innerHTML = 
            '<span class="output-placeholder">点击"运行"按钮执行代码...</span>';
    },

    renderKnowledge(level) {
        const knowledge = level.knowledge;
        
        document.getElementById('knowledge-title').textContent = knowledge.title;
        document.getElementById('knowledge-description').textContent = knowledge.description;
        
        if (knowledge.example) {
            const exampleHighlighted = SyntaxHighlight.highlight(
                knowledge.example,
                level.language
            );
            document.getElementById('knowledge-example').innerHTML = `<code>${exampleHighlighted}</code>`;
            document.getElementById('knowledge-example').style.display = 'block';
        } else {
            document.getElementById('knowledge-example').style.display = 'none';
        }
    },

    renderSandbox(level) {
        const state = GameState.getState();
        
        if (state.selectedOption) {
            this.updateSandboxPreview(level, state.selectedOption);
        } else {
            const highlighted = SyntaxHighlight.highlight(level.brokenCode, level.language);
            document.getElementById('sandbox-code').innerHTML = `<code>${highlighted}</code>`;
            document.getElementById('sandbox-output').innerHTML = 
                '<span class="output-placeholder">先选择一个修复方案，然后点击"运行"...</span>';
        }
    },

    updateButtons() {
        const state = GameState.getState();
        
        document.getElementById('hint-btn').disabled = state.hintUsed || state.hasRunCode;
        document.getElementById('run-btn').disabled = !state.selectedOption || state.hasRunCode;
        document.getElementById('next-btn').disabled = !state.hasRunCode;
    },

    async handleRunCode() {
        const state = GameState.getState();
        if (!state.selectedOption || state.hasRunCode) return;
        
        const runBtn = document.getElementById('run-btn');
        const outputDiv = document.getElementById('sandbox-output');
        
        runBtn.disabled = true;
        outputDiv.classList.add('running');
        outputDiv.innerHTML = '<span class="output-line info">正在执行代码...</span>';
        
        try {
            const result = await GameEngine.processAnswer();
            
            if (!result) return;
            
            this.renderOutput(result.output, result.isCorrect, result.hasSyntaxError);
            
            const stateAfter = GameState.getState();
            
            if (result.isCorrect) {
                Animations.scoreIncrease(
                    document.getElementById('score'),
                    stateAfter.score - result.points,
                    stateAfter.score
                );
                
                const selectedCard = document.querySelector('.option-card.selected');
                if (selectedCard) {
                    selectedCard.classList.add('correct');
                    Animations.pulse(selectedCard);
                }
                
                if (result.points) {
                    Helpers.showToast(`+${result.points} 分！`, 'success');
                }
            } else {
                const selectedCard = document.querySelector('.option-card.selected');
                if (selectedCard) {
                    selectedCard.classList.add('incorrect');
                    Animations.shake(selectedCard);
                }
                
                const livesEl = document.getElementById('lives');
                livesEl.classList.add('decrease');
                setTimeout(() => livesEl.classList.remove('decrease'), 500);
                
                const correctOption = document.querySelector('.option-card.correct');
                if (correctOption) {
                    correctOption.classList.add('correct');
                }
            }
            
            this.renderStatusBar();
            this.updateButtons();
            
            if (result.isGameOver) {
                setTimeout(() => this.showGameOver(false), 1000);
            } else if (stateAfter.isVictory) {
                setTimeout(() => this.showGameOver(true), 1000);
            }
            
        } catch (e) {
            console.error('Run code error:', e);
            this.renderOutput('执行出错：' + e.message, false, true);
        } finally {
            outputDiv.classList.remove('running');
        }
    },

    renderOutput(output, isCorrect, hasError) {
        const outputDiv = document.getElementById('sandbox-output');
        
        if (!output) {
            outputDiv.innerHTML = '<span class="output-placeholder">无输出</span>';
            return;
        }
        
        const lines = output.split('\n');
        const html = lines.map(line => {
            let className = 'stdout';
            if (line.includes('错误：') || line.includes('Error:')) {
                className = 'error';
            } else if (isCorrect && line.trim()) {
                className = 'success';
            }
            return `<span class="output-line ${className}">${Helpers.escapeHtml(line)}</span>`;
        }).join('');
        
        outputDiv.innerHTML = html;
    },

    handleNextLevel() {
        const result = GameEngine.goToNextLevel();
        
        if (result.isVictory) {
            this.showGameOver(true);
        } else {
            this.renderAll();
            
            const codeSection = document.querySelector('.code-section');
            Animations.fadeIn(codeSection);
            
            const state = GameState.getState();
            Helpers.showToast(`进入第 ${state.currentLevel + 1} 关`, 'info');
        }
    },

    showGameOver(isVictory) {
        const state = GameState.getState();
        
        document.getElementById('game-over-icon').textContent = isVictory ? '🎉' : '😢';
        document.getElementById('game-over-title').textContent = isVictory ? '恭喜通关！' : '游戏结束';
        document.getElementById('game-over-message').textContent = isVictory 
            ? '太棒了！你已经掌握了基础语法！' 
            : '别灰心，再试一次吧！';
        document.getElementById('final-score').textContent = state.score;
        document.getElementById('levels-completed').textContent = state.currentLevel;
        
        Helpers.showModal('game-over-modal');
        
        if (isVictory) {
            const modalContent = document.querySelector('#game-over-modal .modal-content');
            Animations.confetti(modalContent);
        }
        
        Storage.saveHighScore(state.score);
    },

    highlightHintLine() {
        const level = GameState.getCurrentLevel();
        if (!level) return;
        
        const state = GameState.getState();
        if (state.hintUsed) {
            this.renderCode(level);
        }
    },

    openCustomLevelModal() {
        document.getElementById('custom-level-form').reset();
        document.getElementById('options-builder').innerHTML = `
            <div class="option-row">
                <input type="text" class="form-input option-text" placeholder="选项A" required>
                <label class="option-correct">
                    <input type="radio" name="correctOption" value="0" required checked>
                    <span>正确答案</span>
                </label>
                <button type="button" class="remove-option" disabled>✕</button>
            </div>
            <div class="option-row">
                <input type="text" class="form-input option-text" placeholder="选项B" required>
                <label class="option-correct">
                    <input type="radio" name="correctOption" value="1">
                    <span>正确答案</span>
                </label>
                <button type="button" class="remove-option">✕</button>
            </div>
            <div class="option-row">
                <input type="text" class="form-input option-text" placeholder="选项C" required>
                <label class="option-correct">
                    <input type="radio" name="correctOption" value="2">
                    <span>正确答案</span>
                </label>
                <button type="button" class="remove-option">✕</button>
            </div>
        `;
        
        this.bindOptionRowEvents();
        Helpers.showModal('custom-level-modal');
    },

    addOptionRow() {
        const builder = document.getElementById('options-builder');
        const rows = builder.querySelectorAll('.option-row');
        const newIndex = rows.length;
        const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
        
        const row = document.createElement('div');
        row.className = 'option-row';
        row.innerHTML = `
            <input type="text" class="form-input option-text" placeholder="选项${labels[newIndex] || '?'}" required>
            <label class="option-correct">
                <input type="radio" name="correctOption" value="${newIndex}">
                <span>正确答案</span>
            </label>
            <button type="button" class="remove-option">✕</button>
        `;
        
        builder.appendChild(row);
        this.bindOptionRowEvents();
    },

    bindOptionRowEvents() {
        document.querySelectorAll('.remove-option').forEach(btn => {
            btn.onclick = (e) => {
                const row = e.currentTarget.closest('.option-row');
                const rows = document.querySelectorAll('.option-row');
                if (rows.length > 2) {
                    row.remove();
                    this.updateOptionRadioValues();
                }
            };
            
            const rows = document.querySelectorAll('.option-row');
            btn.disabled = rows.length <= 2;
        });
    },

    updateOptionRadioValues() {
        document.querySelectorAll('.option-row').forEach((row, index) => {
            const radio = row.querySelector('input[type="radio"]');
            if (radio) {
                radio.value = index;
            }
            const removeBtn = row.querySelector('.remove-option');
            if (removeBtn) {
                removeBtn.disabled = index < 2;
            }
        });
    },

    saveCustomLevel() {
        const form = document.getElementById('custom-level-form');
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const level = GameEngine.createCustomLevel(form);
        
        if (level) {
            Helpers.hideModal('custom-level-modal');
            Helpers.showToast('自定义关卡创建成功！', 'success');
            
            setTimeout(() => {
                if (confirm('是否开始挑战自定义关卡？')) {
                    if (GameState.enableCustomLevels()) {
                        this.renderAll();
                    }
                }
            }, 500);
        }
    },

    previewCustomLevel() {
        const form = document.getElementById('custom-level-form');
        const title = form.title.value || '自定义关卡';
        const brokenCode = form.brokenCode.value;
        const language = form.language.value;
        
        if (!brokenCode) {
            Helpers.showToast('请输入有错误的代码', 'error');
            return;
        }
        
        const previewLevel = {
            title: title,
            brokenCode: brokenCode,
            language: language,
            errorLine: parseInt(form.errorLine.value, 10) || 1
        };
        
        const state = GameState.getState();
        const { lineNumbers, code } = SyntaxHighlight.renderCodeWithLineNumbers(
            previewLevel.brokenCode,
            previewLevel.language,
            previewLevel.errorLine,
            null
        );
        
        document.getElementById('line-numbers').innerHTML = lineNumbers;
        document.getElementById('code-content').innerHTML = `<code>${code}</code>`;
        document.getElementById('level-title').textContent = '[预览] ' + previewLevel.title;
        
        Helpers.hideModal('custom-level-modal');
        Helpers.showToast('预览模式，关闭预览后可继续编辑', 'info');
        
        const closePreview = () => {
            this.renderAll();
            document.removeEventListener('click', outsideClick);
        };
        
        const outsideClick = (e) => {
            if (!e.target.closest('.code-section')) {
                closePreview();
            }
        };
        
        setTimeout(() => {
            document.addEventListener('click', outsideClick, { once: true });
        }, 100);
    }
};

window.Renderer = Renderer;
