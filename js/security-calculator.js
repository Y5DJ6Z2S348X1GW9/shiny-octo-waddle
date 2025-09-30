// 密码安全计算模块

/**
 * 密码安全计算器类
 */
class SecurityCalculator {
    constructor() {
        // 常见攻击速度（每秒尝试次数）
        this.attackSpeeds = {
            // 在线攻击
            online: {
                slow: 1,           // 1次/秒
                normal: 10,         // 10次/秒
                fast: 100           // 100次/秒
            },
            // 离线攻击
            offline: {
                slow: 1000,        // 1,000次/秒
                normal: 10000,     // 10,000次/秒
                fast: 100000,      // 100,000次/秒
                gpu: 1000000,      // 1,000,000次/秒
                supercomputer: 1000000000  // 1,000,000,000次/秒
            }
        };
        
        // 安全等级定义
        this.securityLevels = {
            weak: { min: 0, max: 30, color: 'danger', name: '弱' },
            fair: { min: 30, max: 60, color: 'warning', name: '一般' },
            good: { min: 60, max: 80, color: 'info', name: '良好' },
            strong: { min: 80, max: 100, color: 'success', name: '强' },
            veryStrong: { min: 100, max: Infinity, color: 'success', name: '极强' }
        };
        
        // 时间单位
        this.timeUnits = [
            { name: '毫秒', value: 0.001 },
            { name: '秒', value: 1 },
            { name: '分钟', value: 60 },
            { name: '小时', value: 3600 },
            { name: '天', value: 86400 },
            { name: '周', value: 604800 },
            { name: '月', value: 2592000 },
            { name: '年', value: 31536000 },
            { name: '世纪', value: 3153600000 },
            { name: '千年', value: 31536000000 },
            { name: '万年', value: 315360000000 },
            { name: '亿年', value: 3153600000000 }
        ];
    }
    
    /**
     * 计算密码熵值
     * @param {string} password 密码
     * @param {Object} options 选项
     * @returns {number} 熵值
     */
    calculateEntropy(password, options = {}) {
        const {
            includeLowercase = true,
            includeUppercase = true,
            includeNumbers = true,
            includeSymbols = true,
            allowedSpecialChars = []
        } = options;
        
        let charsetSize = 0;
        
        if (includeLowercase) charsetSize += 26;
        if (includeUppercase) charsetSize += 26;
        if (includeNumbers) charsetSize += 10;
        if (includeSymbols) {
            if (options.excludeSpecialChars) {
                charsetSize += allowedSpecialChars.length;
            } else {
                charsetSize += 32; // 常见特殊字符数量
            }
        }
        
        return password.length * Math.log2(charsetSize);
    }
    
    /**
     * 计算破解时间
     * @param {string} password 密码
     * @param {Object} options 选项
     * @returns {Object} 破解时间信息
     */
    calculateCrackTime(password, options = {}) {
        const entropy = this.calculateEntropy(password, options);
        const combinations = Math.pow(2, entropy);
        
        const results = {};
        
        // 计算不同攻击速度下的破解时间
        for (const [attackType, speeds] of Object.entries(this.attackSpeeds)) {
            results[attackType] = {};
            for (const [speedName, speed] of Object.entries(speeds)) {
                const timeInSeconds = combinations / speed;
                results[attackType][speedName] = {
                    seconds: timeInSeconds,
                    formatted: this.formatTime(timeInSeconds),
                    color: this.getTimeColor(timeInSeconds)
                };
            }
        }
        
        // 计算最坏情况（最快攻击）
        const fastestAttack = Math.max(...Object.values(this.attackSpeeds.offline));
        const worstCaseTime = combinations / fastestAttack;
        
        return {
            entropy,
            combinations,
            results,
            worstCase: {
                seconds: worstCaseTime,
                formatted: this.formatTime(worstCaseTime),
                color: this.getTimeColor(worstCaseTime)
            }
        };
    }
    
    /**
     * 评估密码强度
     * @param {string} password 密码
     * @param {Object} options 选项
     * @returns {Object} 强度评估
     */
    evaluateStrength(password, options = {}) {
        let score = 0;
        const feedback = [];
        const suggestions = [];
        
        // 长度评分 (0-30分)
        if (password.length >= 8) score += 10;
        else feedback.push('密码长度至少8位');
        
        if (password.length >= 12) score += 10;
        if (password.length >= 16) score += 10;
        
        // 字符类型评分 (0-40分)
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSymbol = /[^a-zA-Z0-9]/.test(password);
        
        if (hasLower) score += 10;
        else suggestions.push('添加小写字母');
        
        if (hasUpper) score += 10;
        else suggestions.push('添加大写字母');
        
        if (hasNumber) score += 10;
        else suggestions.push('添加数字');
        
        if (hasSymbol) score += 10;
        else suggestions.push('添加特殊字符');
        
        // 复杂度评分 (0-20分)
        const uniqueChars = new Set(password).size;
        const uniquenessRatio = uniqueChars / password.length;
        
        if (uniquenessRatio >= 0.8) score += 10;
        else suggestions.push('增加字符多样性');
        
        if (uniquenessRatio >= 0.9) score += 10;
        
        // 模式检查 (0-10分)
        const commonPatterns = [
            /(.)\1{2,}/, // 重复字符
            /123|234|345|456|567|678|789|890/, // 连续数字
            /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/, // 连续字母
            /qwe|wer|ert|rty|tyu|yui|uio|iop|asd|sdf|dfg|fgh|ghj|hjk|jkl|zxc|xcv|cvb|vbn|bnm/, // 键盘模式
            /password|123456|qwerty|admin|login|welcome|hello|world/i // 常见弱密码
        ];
        
        const hasBadPattern = commonPatterns.some(pattern => pattern.test(password));
        if (!hasBadPattern) score += 10;
        else {
            feedback.push('包含常见模式或弱密码');
            suggestions.push('避免使用常见模式');
        }
        
        // 确定安全等级
        let level, color;
        for (const [levelName, levelInfo] of Object.entries(this.securityLevels)) {
            if (score >= levelInfo.min && score < levelInfo.max) {
                level = levelName;
                color = levelInfo.color;
                break;
            }
        }
        
        return {
            score,
            level,
            color,
            feedback,
            suggestions,
            maxScore: 100
        };
    }
    
    /**
     * 格式化时间
     * @param {number} seconds 秒数
     * @returns {string} 格式化时间
     */
    formatTime(seconds) {
        if (seconds < 1) {
            return '瞬间';
        }
        
        for (let i = this.timeUnits.length - 1; i >= 0; i--) {
            const unit = this.timeUnits[i];
            if (seconds >= unit.value) {
                const value = seconds / unit.value;
                if (value >= 1000000) {
                    return `${(value / 1000000).toFixed(1)}百万${unit.name}`;
                } else if (value >= 1000) {
                    return `${(value / 1000).toFixed(1)}千${unit.name}`;
                } else if (value >= 100) {
                    return `${Math.floor(value)}${unit.name}`;
                } else {
                    return `${value.toFixed(1)}${unit.name}`;
                }
            }
        }
        
        return '瞬间';
    }
    
    /**
     * 获取时间颜色
     * @param {number} seconds 秒数
     * @returns {string} 颜色类名
     */
    getTimeColor(seconds) {
        if (seconds < 1) return 'crack-time-instant';
        if (seconds < 60) return 'crack-time-seconds';
        if (seconds < 3600) return 'crack-time-minutes';
        if (seconds < 86400) return 'crack-time-hours';
        if (seconds < 31536000) return 'crack-time-days';
        if (seconds < 3153600000) return 'crack-time-years';
        return 'crack-time-millennia';
    }
    
    /**
     * 计算密码复杂度
     * @param {string} password 密码
     * @returns {Object} 复杂度信息
     */
    calculateComplexity(password) {
        const stats = {
            length: password.length,
            uniqueChars: new Set(password).size,
            lowercase: (password.match(/[a-z]/g) || []).length,
            uppercase: (password.match(/[A-Z]/g) || []).length,
            numbers: (password.match(/[0-9]/g) || []).length,
            symbols: (password.match(/[^a-zA-Z0-9]/g) || []).length,
            repeatedChars: password.length - new Set(password).size,
            consecutiveChars: this.countConsecutiveChars(password),
            keyboardPatterns: this.detectKeyboardPatterns(password)
        };
        
        return {
            ...stats,
            uniquenessRatio: stats.uniqueChars / stats.length,
            diversityScore: this.calculateDiversityScore(stats)
        };
    }
    
    /**
     * 计算字符多样性得分
     * @param {Object} stats 统计信息
     * @returns {number} 多样性得分
     */
    calculateDiversityScore(stats) {
        const total = stats.length;
        if (total === 0) return 0;
        
        const weights = {
            lowercase: 1,
            uppercase: 1,
            numbers: 1,
            symbols: 2
        };
        
        let score = 0;
        score += (stats.lowercase / total) * weights.lowercase;
        score += (stats.uppercase / total) * weights.uppercase;
        score += (stats.numbers / total) * weights.numbers;
        score += (stats.symbols / total) * weights.symbols;
        
        return Math.min(score, 1);
    }
    
    /**
     * 计算连续字符数量
     * @param {string} password 密码
     * @returns {number} 连续字符数量
     */
    countConsecutiveChars(password) {
        let consecutive = 0;
        let maxConsecutive = 0;
        
        for (let i = 1; i < password.length; i++) {
            const prev = password.charCodeAt(i - 1);
            const curr = password.charCodeAt(i);
            
            if (curr === prev + 1) {
                consecutive++;
                maxConsecutive = Math.max(maxConsecutive, consecutive);
            } else {
                consecutive = 0;
            }
        }
        
        return maxConsecutive;
    }
    
    /**
     * 检测键盘模式
     * @param {string} password 密码
     * @returns {Array} 检测到的模式
     */
    detectKeyboardPatterns(password) {
        const patterns = [];
        const lower = password.toLowerCase();
        
        // 检测QWERTY键盘模式
        const qwertyRows = [
            'qwertyuiop',
            'asdfghjkl',
            'zxcvbnm'
        ];
        
        for (const row of qwertyRows) {
            for (let i = 0; i <= row.length - 3; i++) {
                const pattern = row.substring(i, i + 3);
                if (lower.includes(pattern)) {
                    patterns.push({
                        type: 'qwerty',
                        pattern: pattern,
                        position: lower.indexOf(pattern)
                    });
                }
            }
        }
        
        // 检测数字键盘模式
        const numpad = '0123456789';
        for (let i = 0; i <= numpad.length - 3; i++) {
            const pattern = numpad.substring(i, i + 3);
            if (lower.includes(pattern)) {
                patterns.push({
                    type: 'numpad',
                    pattern: pattern,
                    position: lower.indexOf(pattern)
                });
            }
        }
        
        return patterns;
    }
    
    /**
     * 生成安全建议
     * @param {string} password 密码
     * @param {Object} options 选项
     * @returns {Array} 建议列表
     */
    generateSecurityAdvice(password, options = {}) {
        const advice = [];
        const complexity = this.calculateComplexity(password);
        const strength = this.evaluateStrength(password, options);
        
        // 长度建议
        if (password.length < 8) {
            advice.push('密码长度至少8位，建议12位以上');
        } else if (password.length < 12) {
            advice.push('考虑增加密码长度到12位以上');
        }
        
        // 字符类型建议
        if (complexity.lowercase === 0) {
            advice.push('添加小写字母提高安全性');
        }
        if (complexity.uppercase === 0) {
            advice.push('添加大写字母提高安全性');
        }
        if (complexity.numbers === 0) {
            advice.push('添加数字提高安全性');
        }
        if (complexity.symbols === 0) {
            advice.push('添加特殊字符提高安全性');
        }
        
        // 多样性建议
        if (complexity.uniquenessRatio < 0.7) {
            advice.push('增加字符多样性，避免重复字符');
        }
        
        // 模式建议
        if (complexity.keyboardPatterns.length > 0) {
            advice.push('避免使用键盘连续字符模式');
        }
        
        // 强度建议
        if (strength.score < 60) {
            advice.push('密码强度较低，建议重新生成');
        } else if (strength.score < 80) {
            advice.push('密码强度一般，可以进一步优化');
        }
        
        return advice;
    }
    
    /**
     * 获取安全等级信息
     * @param {string} level 等级名称
     * @returns {Object} 等级信息
     */
    getSecurityLevelInfo(level) {
        return this.securityLevels[level] || this.securityLevels.weak;
    }
    
    /**
     * 比较密码安全性
     * @param {string} password1 密码1
     * @param {string} password2 密码2
     * @param {Object} options 选项
     * @returns {Object} 比较结果
     */
    comparePasswords(password1, password2, options = {}) {
        const strength1 = this.evaluateStrength(password1, options);
        const strength2 = this.evaluateStrength(password2, options);
        const time1 = this.calculateCrackTime(password1, options);
        const time2 = this.calculateCrackTime(password2, options);
        
        return {
            password1: {
                strength: strength1,
                crackTime: time1
            },
            password2: {
                strength: strength2,
                crackTime: time2
            },
            winner: strength1.score > strength2.score ? 'password1' : 'password2',
            improvement: strength2.score - strength1.score
        };
    }
}

// 创建全局实例
window.SecurityCalculator = SecurityCalculator;
