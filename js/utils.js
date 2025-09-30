// 工具函数模块

/**
 * 防抖函数
 * @param {Function} func 要防抖的函数
 * @param {number} wait 等待时间
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数
 * @param {Function} func 要节流的函数
 * @param {number} limit 限制时间
 * @returns {Function} 节流后的函数
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 生成随机整数
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机整数
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 生成随机浮点数
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机浮点数
 */
function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * 从数组中随机选择一个元素
 * @param {Array} array 数组
 * @returns {*} 随机元素
 */
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * 打乱数组
 * @param {Array} array 要打乱的数组
 * @returns {Array} 打乱后的新数组
 */
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

/**
 * 格式化时间
 * @param {number} seconds 秒数
 * @returns {string} 格式化后的时间字符串
 */
function formatTime(seconds) {
    if (seconds < 1) {
        return '瞬间';
    }
    
    const units = [
        { name: '年', value: 31536000 },
        { name: '月', value: 2592000 },
        { name: '天', value: 86400 },
        { name: '小时', value: 3600 },
        { name: '分钟', value: 60 },
        { name: '秒', value: 1 }
    ];
    
    for (const unit of units) {
        if (seconds >= unit.value) {
            const value = Math.floor(seconds / unit.value);
            return `${value}${unit.name}`;
        }
    }
    
    return '瞬间';
}

/**
 * 格式化大数字
 * @param {number} num 数字
 * @returns {string} 格式化后的数字字符串
 */
function formatNumber(num) {
    if (num < 1000) {
        return num.toString();
    }
    
    const units = ['', 'K', 'M', 'B', 'T', 'Q'];
    let unitIndex = 0;
    let value = num;
    
    while (value >= 1000 && unitIndex < units.length - 1) {
        value /= 1000;
        unitIndex++;
    }
    
    return `${value.toFixed(1)}${units[unitIndex]}`;
}

/**
 * 显示通知
 * @param {string} message 消息内容
 * @param {string} type 通知类型 (success, error, warning, info)
 * @param {number} duration 显示时长（毫秒）
 */
function showNotification(message, type = 'success', duration = 3000) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, duration);
}

/**
 * 复制文本到剪贴板
 * @param {string} text 要复制的文本
 * @returns {Promise<boolean>} 是否复制成功
 */
async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // 回退方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            const result = document.execCommand('copy');
            document.body.removeChild(textArea);
            return result;
        }
    } catch (error) {
        console.error('复制失败:', error);
        return false;
    }
}

/**
 * 验证密码强度
 * @param {string} password 密码
 * @returns {Object} 强度信息
 */
function validatePasswordStrength(password) {
    let score = 0;
    const feedback = [];
    
    // 长度检查
    if (password.length >= 8) score += 1;
    else feedback.push('密码长度至少8位');
    
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    
    // 字符类型检查
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('包含小写字母');
    
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('包含大写字母');
    
    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('包含数字');
    
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    else feedback.push('包含特殊字符');
    
    // 复杂度检查
    const uniqueChars = new Set(password).size;
    if (uniqueChars >= password.length * 0.5) score += 1;
    
    // 常见模式检查
    const commonPatterns = [
        /(.)\1{2,}/, // 重复字符
        /123|234|345|456|567|678|789/, // 连续数字
        /abc|bcd|cde|def|efg|fgh|ghi/, // 连续字母
        /qwe|wer|ert|rty|tyu|yui|uio|iop/, // 键盘模式
    ];
    
    const hasCommonPattern = commonPatterns.some(pattern => pattern.test(password.toLowerCase()));
    if (!hasCommonPattern) score += 1;
    
    // 确定强度等级
    let level, color;
    if (score <= 3) {
        level = '弱';
        color = 'danger';
    } else if (score <= 5) {
        level = '一般';
        color = 'warning';
    } else if (score <= 7) {
        level = '良好';
        color = 'info';
    } else if (score <= 9) {
        level = '强';
        color = 'success';
    } else {
        level = '极强';
        color = 'success';
    }
    
    return {
        score,
        level,
        color,
        feedback,
        maxScore: 10
    };
}

/**
 * 计算密码熵值
 * @param {string} password 密码
 * @returns {number} 熵值
 */
function calculateEntropy(password) {
    let charset = 0;
    
    if (/[a-z]/.test(password)) charset += 26;
    if (/[A-Z]/.test(password)) charset += 26;
    if (/[0-9]/.test(password)) charset += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charset += 32; // 常见特殊字符
    
    return password.length * Math.log2(charset);
}

/**
 * 生成UUID
 * @returns {string} UUID字符串
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * 本地存储工具
 */
const Storage = {
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('存储失败:', error);
            return false;
        }
    },
    
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('读取失败:', error);
            return defaultValue;
        }
    },
    
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('删除失败:', error);
            return false;
        }
    },
    
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('清空失败:', error);
            return false;
        }
    }
};

/**
 * 事件发射器
 */
class EventEmitter {
    constructor() {
        this.events = {};
    }
    
    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    }
    
    off(event, callback) {
        if (!this.events[event]) return;
        this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
    
    emit(event, ...args) {
        if (!this.events[event]) return;
        this.events[event].forEach(callback => callback(...args));
    }
}

/**
 * 动画工具
 */
const Animation = {
    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start = performance.now();
        
        function animate(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = progress;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    fadeOut(element, duration = 300) {
        let start = performance.now();
        const initialOpacity = parseFloat(getComputedStyle(element).opacity);
        
        function animate(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = initialOpacity * (1 - progress);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    slideDown(element, duration = 300) {
        element.style.height = '0';
        element.style.overflow = 'hidden';
        element.style.display = 'block';
        
        const targetHeight = element.scrollHeight;
        let start = performance.now();
        
        function animate(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.height = (targetHeight * progress) + 'px';
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.height = 'auto';
                element.style.overflow = 'visible';
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    slideUp(element, duration = 300) {
        const initialHeight = element.offsetHeight;
        element.style.height = initialHeight + 'px';
        element.style.overflow = 'hidden';
        
        let start = performance.now();
        
        function animate(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.height = (initialHeight * (1 - progress)) + 'px';
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
                element.style.height = 'auto';
                element.style.overflow = 'visible';
            }
        }
        
        requestAnimationFrame(animate);
    }
};

// 导出工具函数
window.Utils = {
    debounce,
    throttle,
    randomInt,
    randomFloat,
    randomChoice,
    shuffleArray,
    formatTime,
    formatNumber,
    showNotification,
    copyToClipboard,
    validatePasswordStrength,
    calculateEntropy,
    generateUUID,
    Storage,
    EventEmitter,
    Animation
};
