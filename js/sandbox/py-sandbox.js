const PySandbox = {
    builtins: {
        print: function(...args) {
            const message = args.map(String).join(' ');
            PySandbox._output += message + '\n';
        },
        len: function(obj) {
            if (Array.isArray(obj) || typeof obj === 'string') {
                return obj.length;
            }
            return 0;
        },
        range: function(start, end, step = 1) {
            if (end === undefined) {
                end = start;
                start = 0;
            }
            const result = [];
            for (let i = start; i < end; i += step) {
                result.push(i);
            }
            return result;
        },
        str: function(obj) {
            return String(obj);
        },
        int: function(obj) {
            return parseInt(obj, 10);
        },
        float: function(obj) {
            return parseFloat(obj);
        },
        bool: function(obj) {
            return Boolean(obj);
        },
        list: function(obj) {
            if (Array.isArray(obj)) return [...obj];
            if (typeof obj === 'string') return obj.split('');
            return [];
        },
        max: function(...args) {
            if (args.length === 1 && Array.isArray(args[0])) {
                return Math.max(...args[0]);
            }
            return Math.max(...args);
        },
        min: function(...args) {
            if (args.length === 1 && Array.isArray(args[0])) {
                return Math.min(...args[0]);
            }
            return Math.min(...args);
        },
        sum: function(arr) {
            if (!Array.isArray(arr)) return 0;
            return arr.reduce((a, b) => a + b, 0);
        },
        abs: Math.abs,
        round: Math.round,
        pow: Math.pow,
        sqrt: Math.sqrt,
        input: function(prompt = '') {
            return '';
        },
        True: true,
        False: false,
        None: null
    },

    _output: '',
    _variables: {},

    async execute(code) {
        this._output = '';
        this._variables = {};

        return new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                resolve({
                    success: false,
                    output: this._output + '\n错误：代码执行超时（超过2秒）',
                    error: new Error('Timeout')
                });
            }, 2000);

            try {
                const result = this.interpret(code);
                
                clearTimeout(timeoutId);
                
                resolve({
                    success: result.success,
                    output: this._output.trim(),
                    error: result.error || null
                });
            } catch (e) {
                clearTimeout(timeoutId);
                resolve({
                    success: false,
                    output: this._output + `\n错误：${e.name}: ${e.message}`,
                    error: e
                });
            }
        });
    },

    interpret(code) {
        const lines = code.split('\n');
        let success = true;
        let error = null;

        try {
            this.executeBlock(lines, 0);
        } catch (e) {
            success = false;
            error = e;
            this._output += `\n错误：${e.name}: ${e.message}`;
        }

        return { success, error };
    },

    executeBlock(lines, startIndex) {
        const baseIndent = this.getIndent(lines[startIndex] || '');
        
        for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i];
            const trimmedLine = line.trim();
            
            if (!trimmedLine || trimmedLine.startsWith('#')) continue;
            
            const currentIndent = this.getIndent(line);
            if (currentIndent < baseIndent) break;
            
            if (currentIndent === baseIndent) {
                const result = this.executeStatement(trimmedLine, lines, i);
                if (result && result.break) break;
                if (result && result.return !== undefined) return result.return;
                if (result && result.nextLine !== undefined) {
                    i = result.nextLine - 1;
                }
            }
        }
    },

    getIndent(line) {
        const match = line.match(/^(\s*)/);
        return match ? match[1].length : 0;
    },

    executeStatement(line, lines, currentLine) {
        line = line.replace(/#.*$/, '').trim();
        if (!line) return;

        if (line.startsWith('def ')) {
            return this.parseFunctionDefinition(line, lines, currentLine);
        }

        if (line.startsWith('if ')) {
            return this.parseIfStatement(line, lines, currentLine);
        }

        if (line.startsWith('elif ')) {
            return { nextLine: this.findNextBlockEnd(lines, currentLine) + 1 };
        }

        if (line.startsWith('else:')) {
            return { nextLine: this.findNextBlockEnd(lines, currentLine) + 1 };
        }

        if (line.startsWith('for ')) {
            return this.parseForLoop(line, lines, currentLine);
        }

        if (line.startsWith('while ')) {
            return this.parseWhileLoop(line, lines, currentLine);
        }

        if (line.startsWith('return')) {
            const returnValue = line.substring(6).trim();
            if (returnValue) {
                return { return: this.evaluateExpression(returnValue) };
            }
            return { return: null };
        }

        if (line.startsWith('print(')) {
            this.executePrint(line);
            return;
        }

        if (line.includes('=')) {
            this.parseAssignment(line);
            return;
        }

        this.evaluateExpression(line);
        return;
    },

    parseFunctionDefinition(line, lines, currentLine) {
        const match = line.match(/^def\s+(\w+)\s*\((.*?)\)\s*:/);
        if (!match) throw new SyntaxError(`Invalid function definition: ${line}`);
        
        const funcName = match[1];
        const params = match[2].split(',').map(p => p.trim()).filter(p => p);
        const bodyStart = currentLine + 1;
        const bodyEnd = this.findNextBlockEnd(lines, bodyStart);
        
        this._variables[funcName] = {
            type: 'function',
            params: params,
            bodyLines: lines.slice(bodyStart, bodyEnd + 1),
            bodyStartIndent: this.getIndent(lines[bodyStart] || '')
        };
        
        return { nextLine: bodyEnd + 1 };
    },

    parseIfStatement(line, lines, currentLine) {
        const conditionMatch = line.match(/^if\s+(.+?)\s*:/);
        if (!conditionMatch) throw new SyntaxError(`Invalid if statement: ${line}`);
        
        const condition = conditionMatch[1];
        const conditionResult = this.evaluateExpression(condition);
        
        const bodyStart = currentLine + 1;
        const bodyEnd = this.findNextBlockEnd(lines, bodyStart);
        
        if (conditionResult) {
            const returnVal = this.executeBlock(lines, bodyStart);
            if (returnVal !== undefined) return { return: returnVal };
            return { nextLine: this.findNextBlockEnd(lines, bodyEnd) + 1 };
        } else {
            let nextLine = bodyEnd + 1;
            while (nextLine < lines.length) {
                const nextTrimmed = lines[nextLine].trim();
                if (nextTrimmed.startsWith('elif ')) {
                    const elifMatch = nextTrimmed.match(/^elif\s+(.+?)\s*:/);
                    if (elifMatch && this.evaluateExpression(elifMatch[1])) {
                        const elifBodyStart = nextLine + 1;
                        const elifBodyEnd = this.findNextBlockEnd(lines, elifBodyStart);
                        const returnVal = this.executeBlock(lines, elifBodyStart);
                        if (returnVal !== undefined) return { return: returnVal };
                        return { nextLine: this.findNextBlockEnd(lines, elifBodyEnd) + 1 };
                    }
                    nextLine = this.findNextBlockEnd(lines, nextLine + 1) + 1;
                } else if (nextTrimmed.startsWith('else:')) {
                    const elseBodyStart = nextLine + 1;
                    const elseBodyEnd = this.findNextBlockEnd(lines, elseBodyStart);
                    const returnVal = this.executeBlock(lines, elseBodyStart);
                    if (returnVal !== undefined) return { return: returnVal };
                    return { nextLine: elseBodyEnd + 1 };
                } else {
                    break;
                }
            }
            return { nextLine: nextLine };
        }
    },

    parseForLoop(line, lines, currentLine) {
        const match = line.match(/^for\s+(\w+)\s+in\s+(.+?)\s*:/);
        if (!match) throw new SyntaxError(`Invalid for loop: ${line}`);
        
        const varName = match[1];
        const iterable = this.evaluateExpression(match[2]);
        
        if (!Array.isArray(iterable)) {
            throw new TypeError(`'${typeof iterable}' object is not iterable`);
        }
        
        const bodyStart = currentLine + 1;
        const bodyEnd = this.findNextBlockEnd(lines, bodyStart);
        const baseIndent = this.getIndent(lines[bodyStart] || '');
        
        for (const value of iterable) {
            this._variables[varName] = value;
            
            for (let i = bodyStart; i <= bodyEnd; i++) {
                const loopLine = lines[i];
                const trimmed = loopLine.trim();
                
                if (!trimmed || trimmed.startsWith('#')) continue;
                
                const indent = this.getIndent(loopLine);
                if (indent < baseIndent) break;
                
                if (indent === baseIndent) {
                    const result = this.executeStatement(trimmed, lines, i);
                    if (result && result.break) break;
                    if (result && result.return !== undefined) return result;
                }
            }
        }
        
        return { nextLine: bodyEnd + 1 };
    },

    parseWhileLoop(line, lines, currentLine) {
        const match = line.match(/^while\s+(.+?)\s*:/);
        if (!match) throw new SyntaxError(`Invalid while loop: ${line}`);
        
        const condition = match[1];
        const bodyStart = currentLine + 1;
        const bodyEnd = this.findNextBlockEnd(lines, bodyStart);
        const baseIndent = this.getIndent(lines[bodyStart] || '');
        
        let iterations = 0;
        const maxIterations = 1000;
        
        while (this.evaluateExpression(condition)) {
            if (iterations++ > maxIterations) {
                throw new Error('Infinite loop detected');
            }
            
            for (let i = bodyStart; i <= bodyEnd; i++) {
                const loopLine = lines[i];
                const trimmed = loopLine.trim();
                
                if (!trimmed || trimmed.startsWith('#')) continue;
                
                const indent = this.getIndent(loopLine);
                if (indent < baseIndent) break;
                
                if (indent === baseIndent) {
                    const result = this.executeStatement(trimmed, lines, i);
                    if (result && result.break) break;
                    if (result && result.return !== undefined) return result;
                }
            }
        }
        
        return { nextLine: bodyEnd + 1 };
    },

    findNextBlockEnd(lines, startIndex) {
        const baseIndent = this.getIndent(lines[startIndex] || '');
        
        for (let i = startIndex + 1; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            if (!trimmed || trimmed.startsWith('#')) continue;
            
            const indent = this.getIndent(line);
            if (indent < baseIndent) {
                return i - 1;
            }
        }
        
        return lines.length - 1;
    },

    parseAssignment(line) {
        const match = line.match(/^(\w+)\s*=\s*(.+)$/);
        if (!match) throw new SyntaxError(`Invalid assignment: ${line}`);
        
        const varName = match[1];
        const expression = match[2];
        
        this._variables[varName] = this.evaluateExpression(expression);
    },

    executePrint(line) {
        const match = line.match(/^print\s*\((.*)\)$/);
        if (!match) throw new SyntaxError(`Invalid print statement: ${line}`);
        
        const argsStr = match[1];
        const args = this.parseArguments(argsStr);
        
        this.builtins.print(...args);
    },

    parseArguments(argsStr) {
        const args = [];
        let current = '';
        let depth = 0;
        let inString = false;
        let stringChar = '';
        
        for (let i = 0; i < argsStr.length; i++) {
            const char = argsStr[i];
            
            if ((char === '"' || char === "'") && !inString) {
                inString = true;
                stringChar = char;
                current += char;
            } else if (char === stringChar && inString) {
                inString = false;
                current += char;
            } else if (!inString) {
                if ((char === '(' || char === '[' || char === '{')) {
                    depth++;
                } else if ((char === ')' || char === ']' || char === '}')) {
                    depth--;
                } else if (char === ',' && depth === 0) {
                    args.push(this.evaluateExpression(current.trim()));
                    current = '';
                    continue;
                }
                current += char;
            } else {
                current += char;
            }
        }
        
        if (current.trim()) {
            args.push(this.evaluateExpression(current.trim()));
        }
        
        return args;
    },

    evaluateExpression(expr) {
        expr = expr.trim();
        
        if (expr.startsWith('"') && expr.endsWith('"') || 
            expr.startsWith("'") && expr.endsWith("'")) {
            return expr.slice(1, -1);
        }
        
        if (!isNaN(expr) && expr !== '') {
            return Number(expr);
        }
        
        if (expr === 'True') return true;
        if (expr === 'False') return false;
        if (expr === 'None') return null;
        
        if (expr.startsWith('[') && expr.endsWith(']')) {
            const content = expr.slice(1, -1).trim();
            if (!content) return [];
            return this.parseArguments(content);
        }
        
        if (expr.includes(' and ')) {
            const parts = expr.split(' and ');
            return parts.every(p => this.evaluateExpression(p.trim()));
        }
        
        if (expr.includes(' or ')) {
            const parts = expr.split(' or ');
            return parts.some(p => this.evaluateExpression(p.trim()));
        }
        
        if (expr.includes(' not ')) {
            const parts = expr.split(' not ');
            return !this.evaluateExpression(parts[1].trim());
        }
        
        if (expr.startsWith('not ')) {
            return !this.evaluateExpression(expr.slice(4).trim());
        }
        
        const comparisons = ['==', '!=', '<=', '>=', '<', '>'];
        for (const op of comparisons) {
            if (expr.includes(op)) {
                const parts = expr.split(op);
                const left = this.evaluateExpression(parts[0].trim());
                const right = this.evaluateExpression(parts[1].trim());
                
                switch (op) {
                    case '==': return left == right;
                    case '!=': return left != right;
                    case '<=': return left <= right;
                    case '>=': return left >= right;
                    case '<': return left < right;
                    case '>': return left > right;
                }
            }
        }
        
        if (expr.includes('+') || expr.includes('-') || expr.includes('*') || expr.includes('/') || expr.includes('%')) {
            return this.evaluateArithmetic(expr);
        }
        
        if (expr.includes('(')) {
            return this.evaluateFunctionCall(expr);
        }
        
        if (this._variables.hasOwnProperty(expr)) {
            return this._variables[expr];
        }
        
        if (this.builtins.hasOwnProperty(expr)) {
            return this.builtins[expr];
        }
        
        if (expr.includes('[')) {
            return this.evaluateIndexing(expr);
        }
        
        throw new Error(`NameError: name '${expr}' is not defined`);
    },

    evaluateArithmetic(expr) {
        let result = 0;
        let tokens = [];
        let current = '';
        let inString = false;
        let stringChar = '';
        
        for (let i = 0; i < expr.length; i++) {
            const char = expr[i];
            
            if ((char === '"' || char === "'") && !inString) {
                inString = true;
                stringChar = char;
            } else if (char === stringChar && inString) {
                inString = false;
            }
            
            if (!inString && ['+', '-', '*', '/', '%'].includes(char) && i > 0) {
                tokens.push(current.trim());
                tokens.push(char);
                current = '';
            } else {
                current += char;
            }
        }
        tokens.push(current.trim());
        
        result = this.evaluateExpression(tokens[0]);
        
        for (let i = 1; i < tokens.length; i += 2) {
            const op = tokens[i];
            const value = this.evaluateExpression(tokens[i + 1]);
            
            switch (op) {
                case '+': 
                    if (typeof result === 'string' || typeof value === 'string') {
                        result = String(result) + String(value);
                    } else {
                        result = result + value;
                    }
                    break;
                case '-': result = result - value; break;
                case '*': result = result * value; break;
                case '/': result = result / value; break;
                case '%': result = result % value; break;
            }
        }
        
        return result;
    },

    evaluateFunctionCall(expr) {
        const match = expr.match(/^(\w+)\s*\((.*)\)$/);
        if (!match) return this.evaluateExpression(expr);
        
        const funcName = match[1];
        const argsStr = match[2];
        const args = this.parseArguments(argsStr);
        
        if (this._variables[funcName] && this._variables[funcName].type === 'function') {
            const func = this._variables[funcName];
            const savedVars = { ...this._variables };
            
            func.params.forEach((param, index) => {
                this._variables[param] = args[index];
            });
            
            let returnValue = null;
            const baseIndent = func.bodyStartIndent;
            
            for (let i = 0; i < func.bodyLines.length; i++) {
                const line = func.bodyLines[i];
                const trimmed = line.trim();
                
                if (!trimmed || trimmed.startsWith('#')) continue;
                
                const indent = this.getIndent(line);
                if (indent < baseIndent) break;
                
                if (indent === baseIndent) {
                    const result = this.executeStatement(trimmed, func.bodyLines, i);
                    if (result && result.return !== undefined) {
                        returnValue = result.return;
                        break;
                    }
                }
            }
            
            Object.keys(this._variables).forEach(key => {
                if (!func.params.includes(key)) {
                    this._variables[key] = savedVars[key];
                }
            });
            
            return returnValue;
        }
        
        if (typeof this.builtins[funcName] === 'function') {
            return this.builtins[funcName](...args);
        }
        
        throw new Error(`NameError: name '${funcName}' is not defined`);
    },

    evaluateIndexing(expr) {
        const match = expr.match(/^(\w+)\[(.+)\]$/);
        if (!match) return expr;
        
        const varName = match[1];
        const indexExpr = match[2];
        
        let container;
        if (this._variables.hasOwnProperty(varName)) {
            container = this._variables[varName];
        } else {
            container = this.evaluateExpression(varName);
        }
        
        const index = this.evaluateExpression(indexExpr);
        
        if (Array.isArray(container) || typeof container === 'string') {
            return container[index];
        }
        
        throw new TypeError(`'${typeof container}' object is not subscriptable`);
    }
};

window.PySandbox = PySandbox;
