## 1. 架构设计

本项目为纯前端单页应用，无需后端服务，所有逻辑在浏览器端执行。

```mermaid
flowchart LR
    A["HTML结构层"] --> B["CSS样式层"]
    B --> C["JavaScript逻辑层"]
    C --> D["关卡数据模块"]
    C --> E["游戏状态管理"]
    C --> F["代码沙盒引擎"]
    C --> G["UI渲染模块"]
    C --> H["本地存储模块"]
```

## 2. 技术描述

- **前端**：原生 HTML5 + CSS3 + JavaScript (ES6+)，无需框架
- **构建工具**：无，纯静态文件，可直接在浏览器运行
- **代码沙盒**：使用 `eval()` 执行 JavaScript，使用 Skulpt 库执行 Python（或简化的模拟执行）
- **语法高亮**：自定义轻量级语法高亮实现
- **数据存储**：localStorage 存储游戏进度、自定义关卡、主题设置

## 3. 文件结构

```
project/
├── index.html              # 主页面
├── css/
│   ├── style.css           # 主样式文件
│   ├── themes/
│   │   ├── dark.css        # 暗色主题
│   │   └── light.css       # 亮色主题
│   └── components/
│       ├── code-editor.css # 代码编辑器样式
│       ├── sandbox.css     # 沙盒样式
│       └── modal.css       # 弹窗样式
├── js/
│   ├── main.js             # 入口文件
│   ├── data/
│   │   └── levels.js       # 内置关卡数据
│   ├── game/
│   │   ├── state.js        # 游戏状态管理
│   │   ├── engine.js       # 游戏核心逻辑
│   │   └── validator.js    # 答案验证器
│   ├── sandbox/
│   │   ├── js-sandbox.js   # JavaScript沙盒
│   │   └── py-sandbox.js   # Python沙盒
│   ├── ui/
│   │   ├── renderer.js     # UI渲染
│   │   ├── highlight.js    # 语法高亮
│   │   └── animations.js   # 动画效果
│   └── utils/
│       ├── storage.js      # 本地存储
│       └── helpers.js      # 工具函数
└── assets/
    └── icons/              # 图标资源
```

## 4. 数据模型

### 4.1 关卡数据结构

```javascript
{
  id: number,              // 关卡ID
  title: string,           // 关卡标题
  language: 'python' | 'javascript',  // 编程语言
  difficulty: 1 | 2 | 3,   // 难度等级
  errorType: string,       // 错误类型
  brokenCode: string,      // 有错误的代码
  correctCode: string,     // 修复后的正确代码
  errorLine: number,       // 错误行号（从1开始）
  options: [               // 选项
    {
      id: string,
      text: string,        // 选项显示文本
      isCorrect: boolean   // 是否正确答案
    }
  ],
  expectedOutput: string,  // 期望输出
  knowledge: {             // 知识点
    title: string,
    description: string,
    example: string
  },
  hint: string             // 提示信息
}
```

### 4.2 游戏状态结构

```javascript
{
  currentLevel: number,    // 当前关卡索引
  score: number,           // 当前得分
  lives: number,           // 剩余生命值
  maxLives: number,        // 最大生命值
  selectedOption: string,  // 当前选中的选项ID
  hasRunCode: boolean,     // 是否已运行代码
  hintUsed: boolean,       // 是否已使用提示
  totalLevels: number,     // 总关卡数
  isGameOver: boolean,     // 游戏是否结束
  isVictory: boolean,      // 是否通关
  customLevels: Array      // 自定义关卡列表
}
```

## 5. 核心模块说明

### 5.1 游戏状态管理 (state.js)
- 单例模式管理全局状态
- 提供状态变更订阅机制
- 状态变更时自动保存到localStorage

### 5.2 游戏核心引擎 (engine.js)
- 关卡切换逻辑
- 答案验证逻辑
- 得分计算规则
- 生命值管理
- 游戏结束判定

### 5.3 代码沙盒 (sandbox/)
- **JavaScript沙盒**：使用 `new Function()` 代替 `eval()` 提高安全性，捕获执行错误
- **Python沙盒**：使用简化的解释器模拟执行，或集成 Skulpt 库
- 输出捕获：重写 `console.log` / `print` 捕获输出
- 超时保护：防止无限循环

### 5.4 UI渲染 (ui/renderer.js)
- 代码带行号显示
- 错误行高亮
- 选项渲染与交互
- 沙盒输出渲染
- 学习卡片渲染

### 5.5 语法高亮 (ui/highlight.js)
- 关键字识别与着色
- 字符串、注释、数字识别
- 支持Python和JavaScript两种语言

## 6. 安全考虑

### 6.1 代码执行安全
- JavaScript使用 `new Function()` 而非 `eval()`
- 沙盒环境隔离，禁止访问DOM和敏感API
- 执行超时限制（最大2秒）
- Python使用纯JS解释器，不调用系统进程

### 6.2 XSS防护
- 所有用户输入进行HTML转义
- 代码显示使用textContent而非innerHTML
- 自定义关卡代码在预览时进行安全检查

## 7. 错误类型支持

| 错误类型 | 说明 |
|----------|------|
| 缩进错误 | Python代码缩进不正确 |
| 括号不匹配 | 缺少或多余的括号、方括号、花括号 |
| 变量未定义 | 使用了未声明的变量 |
| 引号未闭合 | 字符串缺少结束引号 |
| 语法错误 | 关键字拼写错误、缺少冒号等 |
| 语法错误 | 缺少分号（JavaScript）|
| 函数调用错误 | 参数数量不正确、函数名错误 |
