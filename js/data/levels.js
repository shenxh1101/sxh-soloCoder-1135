const LEVELS = [
    {
        id: 1,
        title: '修复字符串引号',
        language: 'javascript',
        difficulty: 1,
        errorType: 'quotes',
        brokenCode: `function greet(name) {
    return "Hello, + name + "!";
}

console.log(greet("World"));`,
        correctCode: `function greet(name) {
    return "Hello, " + name + "!";
}

console.log(greet("World"));`,
        errorLine: 2,
        options: [
            { id: 'opt1', text: 'return "Hello, " + name + "!";', isCorrect: true },
            { id: 'opt2', text: 'return Hello, " + name + "!";', isCorrect: false },
            { id: 'opt3', text: 'return "Hello, + name + !";', isCorrect: false },
            { id: 'opt4', text: 'return "Hello," + name + "!";', isCorrect: false }
        ],
        expectedOutput: 'Hello, World!',
        knowledge: {
            title: 'JavaScript字符串',
            description: '字符串是存储字符的变量。在JavaScript中，字符串必须用引号包裹，可以使用单引号(\')或双引号(")。确保每个字符串都有开头和结尾的引号。',
            example: `// 正确
let name = "Alice";
let message = 'Hello, World!';

// 错误 - 缺少闭合引号
let bad = "Hello;`
        },
        hint: '仔细检查第2行的字符串，确保每个引号都有对应的闭合引号。'
    },
    {
        id: 2,
        title: '修复Python缩进',
        language: 'python',
        difficulty: 1,
        errorType: 'indentation',
        brokenCode: `def calculate_sum(a, b):
result = a + b
    return result

print(calculate_sum(5, 3))`,
        correctCode: `def calculate_sum(a, b):
    result = a + b
    return result

print(calculate_sum(5, 3))`,
        errorLine: 2,
        options: [
            { id: 'opt1', text: '    result = a + b', isCorrect: true },
            { id: 'opt2', text: 'result = a + b    ', isCorrect: false },
            { id: 'opt3', text: '  result = a + b', isCorrect: false },
            { id: 'opt4', text: '\tresult = a + b', isCorrect: false }
        ],
        expectedOutput: '8',
        knowledge: {
            title: 'Python缩进',
            description: 'Python使用缩进来定义代码块，而不是花括号。通常使用4个空格作为一个缩进级别。同一代码块中的语句必须有相同的缩进。',
            example: `# 正确
def my_function():
    print("Hello")
    print("World")

# 错误 - 缩进不一致
def bad_function():
  print("Hello")
    print("World")`
        },
        hint: 'Python对缩进非常严格！第2行需要和第3行有相同的缩进级别。'
    },
    {
        id: 3,
        title: '修复括号不匹配',
        language: 'javascript',
        difficulty: 1,
        errorType: 'brackets',
        brokenCode: `function addNumbers(a, b, c) {
    return a + b + c;
}

let result = addNumbers(1, 2, 3;
console.log(result);`,
        correctCode: `function addNumbers(a, b, c) {
    return a + b + c;
}

let result = addNumbers(1, 2, 3);
console.log(result);`,
        errorLine: 5,
        options: [
            { id: 'opt1', text: 'let result = addNumbers(1, 2, 3);', isCorrect: true },
            { id: 'opt2', text: 'let result = addNumbers(1, 2, 3));', isCorrect: false },
            { id: 'opt3', text: 'let result = addNumbers((1, 2, 3);', isCorrect: false },
            { id: 'opt4', text: 'let result = addNumbers[1, 2, 3];', isCorrect: false }
        ],
        expectedOutput: '6',
        knowledge: {
            title: '括号匹配',
            description: '在编程中，括号必须成对出现。每个左括号(必须有对应的右括号)。函数调用时，参数列表必须用圆括号包裹。',
            example: `// 正确
console.log("Hello");
let sum = add(1, 2);

// 错误 - 缺少右括号
console.log("Hello";
let sum = add(1, 2;`
        },
        hint: '查看第5行的函数调用，检查括号是否完整闭合。'
    },
    {
        id: 4,
        title: '修复未定义变量',
        language: 'javascript',
        difficulty: 2,
        errorType: 'undefined',
        brokenCode: `function calculateArea(radius) {
    const pi = 3.14159;
    return PI * radius * radius;
}

console.log(calculateArea(5));`,
        correctCode: `function calculateArea(radius) {
    const pi = 3.14159;
    return pi * radius * radius;
}

console.log(calculateArea(5));`,
        errorLine: 3,
        options: [
            { id: 'opt1', text: '    return pi * radius * radius;', isCorrect: true },
            { id: 'opt2', text: '    return PI * Radius * Radius;', isCorrect: false },
            { id: 'opt3', text: '    return 3.14 * radius * radius;', isCorrect: false },
            { id: 'opt4', text: '    return π * radius * radius;', isCorrect: false }
        ],
        expectedOutput: '78.53975',
        knowledge: {
            title: '变量大小写',
            description: 'JavaScript是区分大小写的语言。变量名pi和PI是两个不同的变量。使用未定义的变量会导致ReferenceError。',
            example: `// 正确
const myVariable = 10;
console.log(myVariable);

// 错误 - 大小写不匹配
const myVariable = 10;
console.log(MyVariable); // ReferenceError!`
        },
        hint: 'JavaScript区分大小写！第3行使用的变量名和第2行定义的是否一致？'
    },
    {
        id: 5,
        title: '修复Python冒号',
        language: 'python',
        difficulty: 2,
        errorType: 'colon',
        brokenCode: `def check_number(num)
    if num > 0
        print("正数")
    elif num < 0:
        print("负数")
    else:
        print("零")

check_number(10)`,
        correctCode: `def check_number(num):
    if num > 0:
        print("正数")
    elif num < 0:
        print("负数")
    else:
        print("零")

check_number(10)`,
        errorLine: 1,
        options: [
            { id: 'opt1', text: 'def check_number(num):', isCorrect: true },
            { id: 'opt2', text: 'def check_number(num);', isCorrect: false },
            { id: 'opt3', text: 'def check_number[num]:', isCorrect: false },
            { id: 'opt4', text: 'def check_number(num): 和 if num > 0:', isCorrect: false }
        ],
        expectedOutput: '正数',
        knowledge: {
            title: 'Python冒号',
            description: '在Python中，函数定义、if语句、for循环、while循环等结构后面必须跟冒号(:)。冒号表示接下来是一个缩进的代码块。',
            example: `# 正确
if x > 5:
    print("大于5")

def my_func():
    pass

# 错误 - 缺少冒号
if x > 5
    print("大于5")`
        },
        hint: '检查第1行和第2行，Python的函数定义和if语句后面都需要一个特殊符号。'
    },
    {
        id: 6,
        title: '修复缺少分号',
        language: 'javascript',
        difficulty: 1,
        errorType: 'semicolon',
        brokenCode: `let x = 10
let y = 20
let sum = x + y
console.log(sum)`,
        correctCode: `let x = 10;
let y = 20;
let sum = x + y;
console.log(sum);`,
        errorLine: 1,
        options: [
            { id: 'opt1', text: '每条语句末尾添加分号', isCorrect: true },
            { id: 'opt2', text: '使用逗号分隔所有语句', isCorrect: false },
            { id: 'opt3', text: '把所有代码写在一行', isCorrect: false },
            { id: 'opt4', text: '使用句号代替分号', isCorrect: false }
        ],
        expectedOutput: '30',
        knowledge: {
            title: 'JavaScript分号',
            description: '虽然JavaScript有自动分号插入(ASI)机制，但最佳实践是手动在每条语句末尾添加分号，以避免意外的行为。',
            example: `// 推荐
let a = 1;
let b = 2;

// 不推荐（可能出问题）
let a = 1
let b = 2`
        },
        hint: '虽然JavaScript有时会自动添加分号，但最好手动添加。每行语句结束时应该用什么符号？'
    },
    {
        id: 7,
        title: '修复函数参数',
        language: 'python',
        difficulty: 2,
        errorType: 'function',
        brokenCode: `def multiply(a, b):
    return a * b

result = multiply(2, 3, 4)
print(result)`,
        correctCode: `def multiply(a, b):
    return a * b

result = multiply(2, 3)
print(result)`,
        errorLine: 4,
        options: [
            { id: 'opt1', text: 'result = multiply(2, 3)', isCorrect: true },
            { id: 'opt2', text: 'result = multiply(2, 3, 4, 5)', isCorrect: false },
            { id: 'opt3', text: 'def multiply(a, b, c):', isCorrect: false },
            { id: 'opt4', text: 'result = multiply(2)', isCorrect: false }
        ],
        expectedOutput: '6',
        knowledge: {
            title: '函数参数匹配',
            description: '调用函数时，传入的参数数量必须与函数定义的参数数量一致。参数过多或过少都会导致错误。',
            example: `# 正确
def add(a, b):
    return a + b
add(1, 2)

# 错误 - 参数不匹配
add(1, 2, 3)  # 参数太多
add(1)        # 参数太少`
        },
        hint: '函数定义需要2个参数，但第4行传入了几个？'
    },
    {
        id: 8,
        title: '修复花括号',
        language: 'javascript',
        difficulty: 2,
        errorType: 'brackets',
        brokenCode: `function findMax(a, b) {
    if (a > b) {
        return a;
    else {
        return b;
    }
}

console.log(findMax(10, 20));`,
        correctCode: `function findMax(a, b) {
    if (a > b) {
        return a;
    } else {
        return b;
    }
}

console.log(findMax(10, 20));`,
        errorLine: 3,
        options: [
            { id: 'opt1', text: '第3行添加闭合花括号：}', isCorrect: true },
            { id: 'opt2', text: '移除if语句的花括号', isCorrect: false },
            { id: 'opt3', text: '把else改为else if', isCorrect: false },
            { id: 'opt4', text: '在第1行添加额外的{', isCorrect: false }
        ],
        expectedOutput: '20',
        knowledge: {
            title: '花括号配对',
            description: '在JavaScript中，if语句的代码块需要用花括号{}包裹。每个{必须有对应的}。嵌套结构需要特别注意括号的正确配对。',
            example: `// 正确
if (condition) {
    // code
} else {
    // code
}

// 错误 - 缺少闭合括号
if (condition) {
    // code
else {
    // code
}`
        },
        hint: 'if语句的代码块需要用花括号包裹。第2行有一个{，它的闭合}在哪里？'
    },
    {
        id: 9,
        title: '修复Python引号嵌套',
        language: 'python',
        difficulty: 3,
        errorType: 'quotes',
        brokenCode: `message = 'He said, "Hello, it's a nice day!"'
print(message)`,
        correctCode: `message = "He said, \"Hello, it's a nice day!\""
print(message)`,
        errorLine: 1,
        options: [
            { id: 'opt1', text: '使用双引号包裹，并转义内部双引号', isCorrect: true },
            { id: 'opt2', text: '移除所有引号', isCorrect: false },
            { id: 'opt3', text: 'message = \'He said, "Hello, it\'s a nice day!"\'', isCorrect: false },
            { id: 'opt4', text: '使用单引号包裹所有内容', isCorrect: false }
        ],
        expectedOutput: 'He said, "Hello, it\'s a nice day!"',
        knowledge: {
            title: '字符串引号嵌套',
            description: '当字符串内部需要包含引号时，可以使用不同的引号包裹字符串，或者使用反斜杠(\\)转义内部引号。',
            example: `# 正确
message1 = "He said 'hello'"
message2 = 'He said "hello"'
message3 = "He said \\"hello\\""

# 错误 - 引号冲突
bad = 'He said 'hello''`
        },
        hint: '字符串中同时包含单引号和双引号时，需要使用转义字符或不同的包裹方式。'
    },
    {
        id: 10,
        title: '修复逻辑运算符',
        language: 'javascript',
        difficulty: 3,
        errorType: 'syntax',
        brokenCode: `function canVote(age) {
    if (age >= 18 && age < 120) {
        return "可以投票";
    } elseif (age > 0) {
        return "太小了";
    } else {
        return "无效年龄";
    }
}

console.log(canVote(25));`,
        correctCode: `function canVote(age) {
    if (age >= 18 && age < 120) {
        return "可以投票";
    } else if (age > 0) {
        return "太小了";
    } else {
        return "无效年龄";
    }
}

console.log(canVote(25));`,
        errorLine: 4,
        options: [
            { id: 'opt1', text: 'elseif 改为 else if', isCorrect: true },
            { id: 'opt2', text: '&& 改为 AND', isCorrect: false },
            { id: 'opt3', text: '>= 改为 >', isCorrect: false },
            { id: 'opt4', text: '移除else语句', isCorrect: false }
        ],
        expectedOutput: '可以投票',
        knowledge: {
            title: 'JavaScript条件语句',
            description: 'JavaScript中使用else if（注意空格）来处理多个条件分支，而不是elseif。逻辑与使用&&，逻辑或使用||。',
            example: `// 正确
if (x > 10) {
    // ...
} else if (x > 5) {
    // ...
} else {
    // ...
}

// 错误
if (x > 10) {
} elseif (x > 5) {  // 错误！
}`
        },
        hint: '第4行的条件语句关键字拼写有误，JavaScript中多分支条件应该怎么写？'
    }
];

window.LEVELS = LEVELS;
