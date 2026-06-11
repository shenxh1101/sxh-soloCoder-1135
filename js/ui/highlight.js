const SyntaxHighlight = {
    keywords: {
        javascript: [
            'function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'do', 'switch',
            'case', 'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw',
            'new', 'this', 'class', 'extends', 'super', 'import', 'export', 'default',
            'from', 'as', 'async', 'await', 'yield', 'typeof', 'instanceof', 'in', 'of',
            'true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'void', 'delete',
            'with', 'debugger', 'package', 'private', 'protected', 'public', 'static'
        ],
        python: [
            'def', 'class', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue',
            'return', 'try', 'except', 'finally', 'raise', 'import', 'from', 'as',
            'with', 'pass', 'lambda', 'yield', 'global', 'nonlocal', 'assert', 'del',
            'in', 'is', 'not', 'and', 'or', 'True', 'False', 'None', 'async', 'await'
        ]
    },

    highlight(code, language) {
        if (!code) return '';
        
        const lines = code.split('\n');
        return lines.map(line => this.highlightLine(line, language)).join('\n');
    },

    highlightLine(line, language) {
        const escapedLine = Helpers.escapeHtml(line);
        const tokens = [];
        let placeholderId = 0;
        
        let result = escapedLine;
        
        result = this.markOperators(result, tokens, placeholderId);
        placeholderId = tokens.length;
        
        result = this.markComments(result, language, tokens, placeholderId);
        placeholderId = tokens.length;
        
        result = this.markStrings(result, tokens, placeholderId);
        placeholderId = tokens.length;
        
        result = this.markNumbers(result, tokens, placeholderId);
        placeholderId = tokens.length;
        
        result = this.markKeywords(result, language, tokens, placeholderId);
        placeholderId = tokens.length;
        
        result = this.markFunctions(result, tokens, placeholderId);
        placeholderId = tokens.length;
        
        for (let i = tokens.length - 1; i >= 0; i--) {
            const placeholder = `__TOKEN${i}__`;
            result = result.split(placeholder).join(tokens[i]);
        }
        
        return result;
    },

    markOperators(line, tokens, startId) {
        let id = startId;
        line = line.replace(/(&lt;=?|&gt;=?|==|!=|===|!==|[+\-*/%=!&|^~?:]+)/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-operator">${match}</span>`);
            id++;
            return placeholder;
        });
        line = line.replace(/([()\[\]{};,.:]+)/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-punctuation">${match}</span>`);
            id++;
            return placeholder;
        });
        return line;
    },

    markComments(line, language, tokens, startId) {
        let id = startId;
        if (language === 'javascript') {
            line = line.replace(/(\/\/.*$)/g, (match) => {
                const placeholder = `__TOKEN${id}__`;
                tokens.push(`<span class="token-comment">${match}</span>`);
                id++;
                return placeholder;
            });
            line = line.replace(/(\/\*[\s\S]*?\*\/)/g, (match) => {
                const placeholder = `__TOKEN${id}__`;
                tokens.push(`<span class="token-comment">${match}</span>`);
                id++;
                return placeholder;
            });
        } else if (language === 'python') {
            line = line.replace(/(#.*$)/g, (match) => {
                const placeholder = `__TOKEN${id}__`;
                tokens.push(`<span class="token-comment">${match}</span>`);
                id++;
                return placeholder;
            });
        }
        return line;
    },

    markStrings(line, tokens, startId) {
        let id = startId;
        line = line.replace(/(&quot;[^&quot;\n]*(?:&quot;|$))/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-string">${match}</span>`);
            id++;
            return placeholder;
        });
        line = line.replace(/(&#39;[^&#39;\n]*(?:&#39;|$))/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-string">${match}</span>`);
            id++;
            return placeholder;
        });
        line = line.replace(/(`[^`\n]*(?:`|$))/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-string">${match}</span>`);
            id++;
            return placeholder;
        });
        return line;
    },

    markNumbers(line, tokens, startId) {
        let id = startId;
        return line.replace(/\b(\d+\.?\d*)\b/g, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-number">${match}</span>`);
            id++;
            return placeholder;
        });
    },

    markKeywords(line, language, tokens, startId) {
        let id = startId;
        const keywords = this.keywords[language] || this.keywords.javascript;
        const keywordPattern = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
        return line.replace(keywordPattern, (match) => {
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-keyword">${match}</span>`);
            id++;
            return placeholder;
        });
    },

    markFunctions(line, tokens, startId) {
        let id = startId;
        return line.replace(/(\w+)(?=\s*\()/g, (match, funcName) => {
            if (this.keywords.javascript.includes(funcName) || this.keywords.python.includes(funcName)) {
                return match;
            }
            const placeholder = `__TOKEN${id}__`;
            tokens.push(`<span class="token-function">${funcName}</span>`);
            id++;
            return placeholder;
        });
    },

    renderCodeWithLineNumbers(code, language, errorLine, hintLine) {
        const lines = code.split('\n');
        const lineNumbersHtml = lines.map((_, index) => {
            const lineNum = index + 1;
            let classes = 'line-number';
            if (errorLine && lineNum === errorLine) classes += ' error-line';
            if (hintLine && lineNum === hintLine) classes += ' hint-line';
            return `<div class="${classes}">${lineNum}</div>`;
        }).join('');

        const codeLinesHtml = lines.map((line, index) => {
            const lineNum = index + 1;
            let classes = 'code-line';
            if (errorLine && lineNum === errorLine) classes += ' error-line';
            if (hintLine && lineNum === hintLine) classes += ' hint-line';
            
            const highlighted = this.highlightLine(line, language);
            return `<span class="${classes}">${highlighted || ' '}</span>`;
        }).join('');

        return {
            lineNumbers: lineNumbersHtml,
            code: codeLinesHtml
        };
    }
};

window.SyntaxHighlight = SyntaxHighlight;
