const Validator = {
    checkAnswer(level, selectedOptionId) {
        const option = level.options.find(opt => opt.id === selectedOptionId);
        if (!option) {
            return { isCorrect: false, message: '请选择一个选项' };
        }
        
        return {
            isCorrect: option.isCorrect,
            message: option.isCorrect ? '回答正确！' : '回答错误，请再试一次'
        };
    },

    validateCodeSyntax(code, language) {
        if (language === 'javascript') {
            return this.validateJavaScript(code);
        } else if (language === 'python') {
            return this.validatePython(code);
        }
        return { valid: true, errors: [] };
    },

    validateJavaScript(code) {
        const errors = [];
        
        try {
            new Function(code);
            return { valid: true, errors: [] };
        } catch (e) {
            errors.push({
                type: 'SyntaxError',
                message: e.message,
                line: this.extractLineNumber(e.message)
            });
            return { valid: false, errors };
        }
    },

    validatePython(code) {
        const errors = [];
        const lines = code.split('\n');
        
        const bracketPairs = { '(': ')', '[': ']', '{': '}' };
        const openBrackets = [];
        
        lines.forEach((line, index) => {
            const lineNum = index + 1;
            
            let inString = false;
            let stringChar = '';
            let escaped = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                
                if (escaped) {
                    escaped = false;
                    continue;
                }
                
                if (char === '\\') {
                    escaped = true;
                    continue;
                }
                
                if ((char === '"' || char === "'") && !inString) {
                    inString = true;
                    stringChar = char;
                } else if (char === stringChar && inString) {
                    inString = false;
                }
                
                if (!inString) {
                    if (bracketPairs[char]) {
                        openBrackets.push({ char, line: lineNum, pos: i });
                    } else if (Object.values(bracketPairs).includes(char)) {
                        const lastOpen = openBrackets.pop();
                        if (!lastOpen || bracketPairs[lastOpen.char] !== char) {
                            errors.push({
                                type: 'BracketError',
                                message: `不匹配的括号 "${char}"`,
                                line: lineNum
                            });
                        }
                    }
                }
            }
            
            if (inString) {
                errors.push({
                    type: 'StringError',
                    message: '字符串未闭合',
                    line: lineNum
                });
            }
            
            const trimmedLine = line.trim();
            if (trimmedLine.length > 0 && !trimmedLine.startsWith('#')) {
                if (trimmedLine.match(/^(def|class|if|elif|else|for|while|try|except|finally|with)\s/) && 
                    !trimmedLine.endsWith(':')) {
                    errors.push({
                        type: 'ColonError',
                        message: '语句末尾缺少冒号',
                        line: lineNum
                    });
                }
            }
        });
        
        openBrackets.forEach(bracket => {
            errors.push({
                type: 'BracketError',
                message: `未闭合的括号 "${bracket.char}"`,
                line: bracket.line
            });
        });
        
        return { 
            valid: errors.length === 0, 
            errors 
        };
    },

    extractLineNumber(errorMessage) {
        const match = errorMessage.match(/line\s+(\d+)/i);
        return match ? parseInt(match[1], 10) : null;
    },

    formatErrorOutput(errors, language) {
        if (errors.length === 0) return '';
        
        const languageName = language === 'javascript' ? 'JavaScript' : 'Python';
        let output = `${languageName} 语法错误：\n`;
        
        errors.forEach((error, index) => {
            const lineInfo = error.line ? ` (第 ${error.line} 行)` : '';
            output += `${index + 1}. ${error.message}${lineInfo}\n`;
        });
        
        return output;
    },

    compareOutput(actualOutput, expectedOutput) {
        const normalizedActual = this.normalizeOutput(actualOutput);
        const normalizedExpected = this.normalizeOutput(expectedOutput);
        return normalizedActual === normalizedExpected;
    },

    normalizeOutput(output) {
        if (output === null || output === undefined) return '';
        return String(output)
            .trim()
            .replace(/\r\n/g, '\n')
            .replace(/\s+/g, ' ');
    }
};

window.Validator = Validator;
