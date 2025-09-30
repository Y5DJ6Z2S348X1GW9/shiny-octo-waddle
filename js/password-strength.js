/**
 * 密码强度评估模块
 * 负责计算密码的强度和破解时间
 */

class PasswordStrength {
    constructor() {
        // 不同字符集的熵值（每个字符的比特数）
        this.entropyPerChar = {
            lowercase: Math.log2(26),
            uppercase: Math.log2(26),
            numbers: Math.log2(10),
            symbols: Math.log2(32) // 假设有32个特殊字符
        };
        
        // 不同攻击方式的速度（每秒尝试次数）
        this.attackSpeeds = {
            online: 10, // 在线攻击（有限制）
            offline_slow: 1e4, // 慢速离线攻击
            offline_fast: 1e10, // 快速离线攻击（普通电脑）
            offline_bcrypt: 1e4, // bcrypt哈希破解
            offline_massive: 1e12 // 大规模并行计算（超级计算机）
        };
    }

    // 计算密码的熵值（比特）
    calculateEntropy(password, charsets) {
        // 如果没有提供字符集信息，则自动检测
        if (!charsets) {
            charsets = {
                lowercase: /[a-z]/.test(password),
                uppercase: /[A-Z]/.test(password),
                numbers: /[0-9]/.test(password),
                symbols: /[^a-zA-Z0-9]/.test(password)
            };
        }
        
        // 计算字符集大小
        let poolSize = 0;
        if (charsets.lowercase) poolSize += 26;
        if (charsets.uppercase) poolSize += 26;
        if (charsets.numbers) poolSize += 10;
        if (charsets.symbols) poolSize += 32; // 假设有32个特殊字符
        
        // 计算熵值
        return Math.log2(poolSize) * password.length;
    }

    // 计算破解密码所需的时间（秒）
    calculateCrackTime(entropy, attackType = 'offline_fast') {
        const possibleCombinations = Math.pow(2, entropy);
        const attemptsPerSecond = this.attackSpeeds[attackType];
        
        // 平均情况下，需要尝试一半的组合
        return possibleCombinations / (2 * attemptsPerSecond);
    }

    // 格式化时间（将秒转换为人类可读的格式）
    formatTime(seconds) {
        if (seconds < 1) {
            return `${(seconds * 1000).toFixed(0)}毫秒`;
        }
        if (seconds < 60) {
            return `${seconds.toFixed(0)}秒`;
        }
        if (seconds < 3600) {
            return `${(seconds / 60).toFixed(0)}分钟`;
        }
        if (seconds < 86400) {
            return `${(seconds / 3600).toFixed(0)}小时`;
        }
        if (seconds < 31536000) {
            return `${(seconds / 86400).toFixed(0)}天`;
        }
        if (seconds < 31536000 * 100) {
            return `${(seconds / 31536000).toFixed(0)}年`;
        }
        if (seconds < 31536000 * 1000) {
            return `${(seconds / 31536000 / 100).toFixed(0)}世纪`;
        }
        if (seconds < 31536000 * 1000000) {
            return `${(seconds / 31536000 / 1000).toFixed(0)}千年`;
        }
        
        return "宇宙年龄的时间";
    }

    // 获取密码强度等级（0-4）
    getStrengthLevel(entropy) {
        if (entropy < 28) return 0; // 非常弱
        if (entropy < 36) return 1; // 弱
        if (entropy < 60) return 2; // 中等
        if (entropy < 80) return 3; // 强
        return 4; // 非常强
    }

    // 获取强度等级对应的CSS类
    getStrengthClass(level) {
        const classes = [
            'strength-very-weak',
            'strength-weak',
            'strength-medium',
            'strength-strong',
            'strength-very-strong'
        ];
        return classes[level] || classes[0];
    }

    // 获取破解时间对应的CSS类
    getTimeClass(seconds) {
        if (seconds < 1) return 'time-instant';
        if (seconds < 3600) return 'time-very-fast';
        if (seconds < 86400) return 'time-fast';
        if (seconds < 31536000) return 'time-moderate';
        if (seconds < 31536000 * 100) return 'time-slow';
        return 'time-very-slow';
    }

    // 评估密码强度并返回结果
    evaluatePassword(password, charsets) {
        const entropy = this.calculateEntropy(password, charsets);
        const crackTime = this.calculateCrackTime(entropy);
        const formattedTime = this.formatTime(crackTime);
        const strengthLevel = this.getStrengthLevel(entropy);
        const strengthClass = this.getStrengthClass(strengthLevel);
        const timeClass = this.getTimeClass(crackTime);
        
        return {
            entropy,
            crackTime,
            formattedTime,
            strengthLevel,
            strengthClass,
            timeClass
        };
    }
}

// 导出模块
window.PasswordStrength = new PasswordStrength();