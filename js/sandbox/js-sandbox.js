const JsSandbox = {
    async execute(code) {
        return new Promise((resolve) => {
            let output = '';
            let error = null;
            let success = true;

            const originalConsoleLog = console.log;
            const originalConsoleError = console.error;
            const originalConsoleWarn = console.warn;
            
            const timeoutId = setTimeout(() => {
                error = new Error('代码执行超时（超过2秒）');
                success = false;
                cleanup();
                resolve({
                    success: false,
                    output: output + '\n错误：代码执行超时',
                    error: error
                });
            }, 2000);

            function captureLog(...args) {
                const message = args.map(arg => {
                    if (typeof arg === 'object') {
                        try {
                            return JSON.stringify(arg, null, 2);
                        } catch (e) {
                            return String(arg);
                        }
                    }
                    return String(arg);
                }).join(' ');
                output += message + '\n';
            }

            console.log = captureLog;
            console.error = captureLog;
            console.warn = captureLog;

            function cleanup() {
                clearTimeout(timeoutId);
                console.log = originalConsoleLog;
                console.error = originalConsoleError;
                console.warn = originalConsoleWarn;
            }

            try {
                const sandboxEnv = {
                    console: {
                        log: captureLog,
                        error: captureLog,
                        warn: captureLog,
                        info: captureLog
                    },
                    Math: Math,
                    Date: Date,
                    JSON: JSON,
                    parseInt: parseInt,
                    parseFloat: parseFloat,
                    Number: Number,
                    String: String,
                    Boolean: Boolean,
                    Array: Array,
                    Object: Object,
                    setTimeout: () => {},
                    setInterval: () => {},
                    clearTimeout: () => {},
                    clearInterval: () => {},
                    window: undefined,
                    document: undefined,
                    fetch: undefined,
                    XMLHttpRequest: undefined
                };

                const wrappedCode = `
                    with (sandbox) {
                        ${code}
                    }
                `;

                const sandboxedFunction = new Function('sandbox', wrappedCode);
                sandboxedFunction(sandboxEnv);
                
            } catch (e) {
                error = e;
                success = false;
                output += `\n错误：${e.name}: ${e.message}`;
            }

            cleanup();

            if (success) {
                resolve({
                    success: true,
                    output: output.trim(),
                    error: null
                });
            } else if (error && !error.message.includes('超时')) {
                resolve({
                    success: false,
                    output: output.trim(),
                    error: error
                });
            }
        });
    },

    formatOutput(output) {
        if (!output) return '';
        return output.trim();
    }
};

window.JsSandbox = JsSandbox;
