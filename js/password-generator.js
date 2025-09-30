// 密码生成器核心模块

/**
 * 密码生成器类
 */
class PasswordGenerator {
    constructor() {
        // 字符集定义
        this.charsets = {
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
            extended: '~`"\'\\/',
            unicode: '¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ'
        };
        
        // 特殊字符分类
        this.specialCharCategories = {
            punctuation: '!@#$%^&*()_+-=[]{}|;:,.<>?',
            quotes: '"\'`',
            math: '+-=<>',
            brackets: '[]{}()',
            symbols: '~`\\/',
            currency: '$€£¥',
            arrows: '←→↑↓↔↕',
            misc: '|;:,.'
        };
        
        // 常见特殊字符（用户可选择排除的）
        this.commonSpecialChars = [
            { char: '!', name: '感叹号', category: 'punctuation' },
            { char: '@', name: '艾特', category: 'punctuation' },
            { char: '#', name: '井号', category: 'punctuation' },
            { char: '$', name: '美元', category: 'currency' },
            { char: '%', name: '百分号', category: 'punctuation' },
            { char: '^', name: '脱字符', category: 'punctuation' },
            { char: '&', name: '和号', category: 'punctuation' },
            { char: '*', name: '星号', category: 'punctuation' },
            { char: '(', name: '左括号', category: 'brackets' },
            { char: ')', name: '右括号', category: 'brackets' },
            { char: '_', name: '下划线', category: 'punctuation' },
            { char: '+', name: '加号', category: 'math' },
            { char: '-', name: '减号', category: 'math' },
            { char: '=', name: '等号', category: 'math' },
            { char: '[', name: '左方括号', category: 'brackets' },
            { char: ']', name: '右方括号', category: 'brackets' },
            { char: '{', name: '左花括号', category: 'brackets' },
            { char: '}', name: '右花括号', category: 'brackets' },
            { char: '|', name: '竖线', category: 'misc' },
            { char: ';', name: '分号', category: 'misc' },
            { char: ':', name: '冒号', category: 'misc' },
            { char: ',', name: '逗号', category: 'misc' },
            { char: '.', name: '句号', category: 'misc' },
            { char: '<', name: '小于号', category: 'math' },
            { char: '>', name: '大于号', category: 'math' },
            { char: '?', name: '问号', category: 'punctuation' },
            { char: '~', name: '波浪号', category: 'symbols' },
            { char: '`', name: '反引号', category: 'quotes' },
            { char: '"', name: '双引号', category: 'quotes' },
            { char: "'", name: '单引号', category: 'quotes' },
            { char: '\\', name: '反斜杠', category: 'symbols' },
            { char: '/', name: '斜杠', category: 'symbols' }
        };
    }
    
    /**
     * 生成密码
     * @param {Object} options 生成选项
     * @returns {string} 生成的密码
     */
    generate(options = {}) {
        const {
            length = 12,
            startType = 'any',
            excludeSpecialChars = false,
            allowedSpecialChars = [],
            includeLowercase = true,
            includeUppercase = true,
            includeNumbers = true,
            includeSymbols = true
        } = options;
        
        // 构建可用字符集
        let charset = '';
        if (includeLowercase) charset += this.charsets.lowercase;
        if (includeUppercase) charset += this.charsets.uppercase;
        if (includeNumbers) charset += this.charsets.numbers;
        
        // 处理特殊字符
        if (includeSymbols) {
            if (excludeSpecialChars) {
                // 排除特殊字符，只使用允许的
                if (allowedSpecialChars.length > 0) {
                    charset += allowedSpecialChars.join('');
                }
            } else {
                // 包含所有特殊字符
                charset += this.charsets.symbols;
            }
        }
        
        if (charset.length === 0) {
            throw new Error('至少需要包含一种字符类型');
        }
        
        // 生成密码
        let password = '';
        
        // 处理开头字符类型
        if (startType !== 'any') {
            let startCharset = '';
            switch (startType) {
                case 'letter':
                    startCharset = this.charsets.lowercase + this.charsets.uppercase;
                    break;
                case 'number':
                    startCharset = this.charsets.numbers;
                    break;
                case 'special':
                    if (excludeSpecialChars) {
                        startCharset = allowedSpecialChars.join('');
                    } else {
                        startCharset = this.charsets.symbols;
                    }
                    break;
            }
            
            if (startCharset.length > 0) {
                password += Utils.randomChoice(startCharset);
            }
        }
        
        // 生成剩余字符
        const remainingLength = length - password.length;
        for (let i = 0; i < remainingLength; i++) {
            password += Utils.randomChoice(charset);
        }
        
        // 打乱密码（除了开头字符）
        if (startType !== 'any' && password.length > 1) {
            const firstChar = password[0];
            const restChars = password.slice(1).split('');
            const shuffledRest = Utils.shuffleArray(restChars);
            password = firstChar + shuffledRest.join('');
        } else {
            password = Utils.shuffleArray(password.split('')).join('');
        }
        
        return password;
    }
    
    /**
     * 生成多个密码
     * @param {number} count 密码数量
     * @param {Object} options 生成选项
     * @returns {Array} 密码数组
     */
    generateMultiple(count, options = {}) {
        const passwords = [];
        for (let i = 0; i < count; i++) {
            passwords.push(this.generate(options));
        }
        return passwords;
    }
    
    /**
     * 验证密码选项
     * @param {Object} options 选项
     * @returns {Object} 验证结果
     */
    validateOptions(options) {
        const errors = [];
        const warnings = [];
        
        // 长度验证
        if (options.length < 4) {
            errors.push('密码长度不能少于4位');
        }
        if (options.length > 128) {
            errors.push('密码长度不能超过128位');
        }
        
        // 字符类型验证
        const hasAnyType = options.includeLowercase || 
                          options.includeUppercase || 
                          options.includeNumbers || 
                          options.includeSymbols;
        
        if (!hasAnyType) {
            errors.push('至少需要包含一种字符类型');
        }
        
        // 特殊字符验证
        if (options.excludeSpecialChars && options.allowedSpecialChars.length === 0) {
            warnings.push('排除了所有特殊字符，密码安全性可能降低');
        }
        
        // 开头类型验证
        if (options.startType === 'special' && options.excludeSpecialChars && options.allowedSpecialChars.length === 0) {
            errors.push('无法以特殊字符开头，因为没有可用的特殊字符');
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * 获取字符集信息
     * @param {Object} options 选项
     * @returns {Object} 字符集信息
     */
    getCharsetInfo(options) {
        let charset = '';
        let charsetSize = 0;
        
        if (options.includeLowercase) {
            charset += this.charsets.lowercase;
            charsetSize += 26;
        }
        if (options.includeUppercase) {
            charset += this.charsets.uppercase;
            charsetSize += 26;
        }
        if (options.includeNumbers) {
            charset += this.charsets.numbers;
            charsetSize += 10;
        }
        if (options.includeSymbols) {
            if (options.excludeSpecialChars) {
                charsetSize += options.allowedSpecialChars.length;
            } else {
                charsetSize += this.charsets.symbols.length;
            }
        }
        
        return {
            charset,
            size: charsetSize,
            entropy: Math.log2(charsetSize),
            totalCombinations: Math.pow(charsetSize, options.length)
        };
    }
    
    /**
     * 获取特殊字符分类
     * @returns {Object} 分类信息
     */
    getSpecialCharCategories() {
        return this.specialCharCategories;
    }
    
    /**
     * 获取常见特殊字符
     * @returns {Array} 特殊字符数组
     */
    getCommonSpecialChars() {
        return this.commonSpecialChars;
    }
    
    /**
     * 按分类获取特殊字符
     * @param {string} category 分类名称
     * @returns {Array} 该分类的特殊字符
     */
    getSpecialCharsByCategory(category) {
        return this.commonSpecialChars.filter(char => char.category === category);
    }
    
    /**
     * 生成记忆密码
     * @param {Object} options 选项
     * @returns {string} 记忆密码
     */
    generateMemorable(options = {}) {
        const {
            length = 4,
            separator = '-',
            capitalize = true,
            includeNumbers = true
        } = options;
        
        const words = [
            'apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'garden', 'house',
            'island', 'jungle', 'knight', 'ladder', 'mountain', 'ocean', 'palace', 'queen',
            'river', 'sunset', 'tower', 'umbrella', 'village', 'window', 'yellow', 'zebra'
        ];
        
        const numbers = includeNumbers ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] : [];
        
        let password = '';
        const selectedWords = [];
        
        // 选择单词
        for (let i = 0; i < length; i++) {
            let word = Utils.randomChoice(words);
            if (capitalize) {
                word = word.charAt(0).toUpperCase() + word.slice(1);
            }
            selectedWords.push(word);
        }
        
        // 添加数字
        if (includeNumbers && numbers.length > 0) {
            const randomNumber = Utils.randomChoice(numbers);
            const insertIndex = Utils.randomInt(0, selectedWords.length);
            selectedWords.splice(insertIndex, 0, randomNumber);
        }
        
        password = selectedWords.join(separator);
        
        return password;
    }
    
    /**
     * 生成PIN码
     * @param {number} length PIN码长度
     * @returns {string} PIN码
     */
    generatePIN(length = 4) {
        let pin = '';
        for (let i = 0; i < length; i++) {
            pin += Utils.randomInt(0, 9).toString();
        }
        return pin;
    }
    
    /**
     * 生成密码短语
     * @param {Object} options 选项
     * @returns {string} 密码短语
     */
    generatePassphrase(options = {}) {
        const {
            wordCount = 4,
            separator = ' ',
            capitalize = true,
            includeNumbers = true,
            includeSymbols = false
        } = options;
        
        const wordList = [
            'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
            'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
            'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
            'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
            'advice', 'aerobic', 'affair', 'afford', 'afraid', 'again', 'age', 'agent',
            'agree', 'ahead', 'aim', 'air', 'airport', 'aisle', 'alarm', 'album',
            'alcohol', 'alert', 'alien', 'all', 'alley', 'allow', 'almost', 'alone',
            'alpha', 'already', 'also', 'alter', 'always', 'amateur', 'amazing', 'among'
        ];
        
        const selectedWords = [];
        
        // 选择单词
        for (let i = 0; i < wordCount; i++) {
            let word = Utils.randomChoice(wordList);
            if (capitalize) {
                word = word.charAt(0).toUpperCase() + word.slice(1);
            }
            selectedWords.push(word);
        }
        
        // 添加数字
        if (includeNumbers) {
            const randomNumber = Utils.randomInt(10, 99);
            const insertIndex = Utils.randomInt(0, selectedWords.length);
            selectedWords.splice(insertIndex, 0, randomNumber.toString());
        }
        
        // 添加符号
        if (includeSymbols) {
            const symbols = ['!', '@', '#', '$', '%'];
            const randomSymbol = Utils.randomChoice(symbols);
            selectedWords.push(randomSymbol);
        }
        
        return selectedWords.join(separator);
    }
}

// 创建全局实例
window.PasswordGenerator = PasswordGenerator;