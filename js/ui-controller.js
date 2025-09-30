// UI控制器模块

/**
 * UI控制器类
 */
class UIController {
    constructor() {
        this.passwordGenerator = new PasswordGenerator();
        this.securityCalculator = new SecurityCalculator();
        this.currentOptions = this.getDefaultOptions();
        this.isGenerating = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadSettings();
    }
    
    /**
     * 获取默认选项
     * @returns {Object} 默认选项
     */
    getDefaultOptions() {
        return {
            length: 12,
            startType: 'any',
            excludeSpecialChars: false,
            allowedSpecialChars: [],
            includeLowercase: true,
            includeUppercase: true,
            includeNumbers: true,
            includeSymbols: true
        };
    }
    
    /**
     * 初始化DOM元素
     */
    initializeElements() {
        // 长度控制
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthInput = document.getElementById('lengthInput');
        
        // 开头类型选择
        this.startTypeRadios = document.querySelectorAll('input[name="startType"]');
        
        // 特殊字符控制
        this.excludeSpecialCharsCheckbox = document.getElementById('excludeSpecialChars');
        this.customSpecialCharsDiv = document.getElementById('customSpecialChars');
        this.specialCharsGrid = document.getElementById('specialCharsGrid');
        
        // 生成按钮
        this.generateBtn = document.getElementById('generateBtn');
        
        // 结果区域
        this.resultSection = document.getElementById('resultSection');
        this.generatedPassword = document.getElementById('generatedPassword');
        this.copyBtn = document.getElementById('copyBtn');
        this.securityValue = document.getElementById('securityValue');
        this.timeValue = document.getElementById('timeValue');
        
        // 通知
        this.notification = document.getElementById('notification');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 长度控制事件
        if (this.lengthSlider) {
            this.lengthSlider.addEventListener('input', (e) => {
                this.lengthInput.value = e.target.value;
                this.updateOptions();
            });
        }
        
        if (this.lengthInput) {
            this.lengthInput.addEventListener('input', (e) => {
                const value = Math.max(4, Math.min(128, parseInt(e.target.value) || 4));
                this.lengthSlider.value = value;
                this.lengthInput.value = value;
                this.updateOptions();
            });
        }
        
        // 开头类型选择事件
        this.startTypeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentOptions.startType = e.target.value;
                this.updateOptions();
            });
        });
        
        // 特殊字符排除事件
        if (this.excludeSpecialCharsCheckbox) {
            this.excludeSpecialCharsCheckbox.addEventListener('change', (e) => {
                this.currentOptions.excludeSpecialChars = e.target.checked;
                this.toggleCustomSpecialChars();
                this.updateOptions();
            });
        }
        
        // 生成按钮事件
        if (this.generateBtn) {
            this.generateBtn.addEventListener('click', () => {
                this.generatePassword();
            });
        }
        
        // 复制按钮事件
        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', () => {
                this.copyPassword();
            });
        }
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'g':
                        e.preventDefault();
                        this.generatePassword();
                        break;
                    case 'c':
                        if (this.generatedPassword && this.generatedPassword.value) {
                            e.preventDefault();
                            this.copyPassword();
                        }
                        break;
                }
            }
        });
    }
    
    /**
     * 初始化特殊字符网格
     */
    initializeSpecialCharsGrid() {
        if (!this.specialCharsGrid) return;
        
        this.specialCharsGrid.innerHTML = '';
        const specialChars = this.passwordGenerator.getCommonSpecialChars();
        
        specialChars.forEach(charInfo => {
            const charItem = document.createElement('div');
            charItem.className = 'special-char-item';
            charItem.dataset.char = charInfo.char;
            charItem.dataset.category = charInfo.category;
            
            charItem.innerHTML = `
                <div class="special-char">${charInfo.char}</div>
                <div class="special-char-name">${charInfo.name}</div>
            `;
            
            charItem.addEventListener('click', () => {
                this.toggleSpecialChar(charInfo.char, charItem);
            });
            
            this.specialCharsGrid.appendChild(charItem);
        });
    }
    
    /**
     * 切换特殊字符选择
     * @param {string} char 字符
     * @param {HTMLElement} element 元素
     */
    toggleSpecialChar(char, element) {
        const index = this.currentOptions.allowedSpecialChars.indexOf(char);
        
        if (index > -1) {
            this.currentOptions.allowedSpecialChars.splice(index, 1);
            element.classList.remove('selected');
        } else {
            this.currentOptions.allowedSpecialChars.push(char);
            element.classList.add('selected');
        }
        
        this.updateOptions();
    }
    
    /**
     * 切换自定义特殊字符显示
     */
    toggleCustomSpecialChars() {
        if (!this.customSpecialCharsDiv) return;
        
        if (this.currentOptions.excludeSpecialChars) {
            this.customSpecialCharsDiv.style.display = 'block';
            this.initializeSpecialCharsGrid();
        } else {
            this.customSpecialCharsDiv.style.display = 'none';
        }
    }
    
    /**
     * 更新选项
     */
    updateOptions() {
        this.currentOptions.length = parseInt(this.lengthInput.value) || 12;
        
        // 保存设置
        this.saveSettings();
    }
    
    /**
     * 生成密码
     */
    async generatePassword() {
        if (this.isGenerating) return;
        
        try {
            this.isGenerating = true;
            this.setGenerateButtonLoading(true);
            
            // 验证选项
            const validation = this.passwordGenerator.validateOptions(this.currentOptions);
            if (!validation.valid) {
                Utils.showNotification(validation.errors.join(', '), 'error');
                return;
            }
            
            // 显示警告
            if (validation.warnings.length > 0) {
                validation.warnings.forEach(warning => {
                    console.warn(warning);
                });
            }
            
            // 生成密码
            const password = this.passwordGenerator.generate(this.currentOptions);
            
            // 显示结果
            this.displayPassword(password);
            
            // 计算安全信息
            this.calculateAndDisplaySecurity(password);
            
            // 显示结果区域
            this.showResultSection();
            
            // 保存到历史记录
            this.saveToHistory(password);
            
        } catch (error) {
            console.error('生成密码失败:', error);
            Utils.showNotification('生成密码失败: ' + error.message, 'error');
        } finally {
            this.isGenerating = false;
            this.setGenerateButtonLoading(false);
        }
    }
    
    /**
     * 显示密码
     * @param {string} password 密码
     */
    displayPassword(password) {
        if (this.generatedPassword) {
            this.generatedPassword.value = password;
            this.generatedPassword.classList.add('animate-fade-in');
        }
    }
    
    /**
     * 计算并显示安全信息
     * @param {string} password 密码
     */
    calculateAndDisplaySecurity(password) {
        // 计算强度
        const strength = this.securityCalculator.evaluateStrength(password, this.currentOptions);
        
        // 计算破解时间
        const crackTime = this.securityCalculator.calculateCrackTime(password, this.currentOptions);
        
        // 显示安全等级
        if (this.securityValue) {
            this.securityValue.textContent = strength.level;
            this.securityValue.className = `security-value security-level-${strength.level}`;
        }
        
        // 显示破解时间
        if (this.timeValue) {
            this.timeValue.textContent = crackTime.worstCase.formatted;
            this.timeValue.className = `time-value ${crackTime.worstCase.color}`;
        }
    }
    
    /**
     * 显示结果区域
     */
    showResultSection() {
        if (this.resultSection) {
            this.resultSection.style.display = 'block';
            this.resultSection.classList.add('animate-slide-in-up');
        }
    }
    
    /**
     * 复制密码
     */
    async copyPassword() {
        if (!this.generatedPassword || !this.generatedPassword.value) {
            Utils.showNotification('没有可复制的密码', 'warning');
            return;
        }
        
        try {
            const success = await Utils.copyToClipboard(this.generatedPassword.value);
            if (success) {
                Utils.showNotification('密码已复制到剪贴板', 'success');
                this.animateCopyButton();
            } else {
                Utils.showNotification('复制失败，请手动复制', 'error');
            }
        } catch (error) {
            console.error('复制失败:', error);
            Utils.showNotification('复制失败: ' + error.message, 'error');
        }
    }
    
    /**
     * 设置生成按钮加载状态
     * @param {boolean} loading 是否加载中
     */
    setGenerateButtonLoading(loading) {
        if (!this.generateBtn) return;
        
        if (loading) {
            this.generateBtn.classList.add('btn-loading');
            this.generateBtn.disabled = true;
        } else {
            this.generateBtn.classList.remove('btn-loading');
            this.generateBtn.disabled = false;
        }
    }
    
    /**
     * 动画复制按钮
     */
    animateCopyButton() {
        if (!this.copyBtn) return;
        
        this.copyBtn.classList.add('animate-bounce');
        setTimeout(() => {
            this.copyBtn.classList.remove('animate-bounce');
        }, 600);
    }
    
    /**
     * 保存设置
     */
    saveSettings() {
        const settings = {
            length: this.currentOptions.length,
            startType: this.currentOptions.startType,
            excludeSpecialChars: this.currentOptions.excludeSpecialChars,
            allowedSpecialChars: this.currentOptions.allowedSpecialChars
        };
        
        Utils.Storage.set('passwordGeneratorSettings', settings);
    }
    
    /**
     * 加载设置
     */
    loadSettings() {
        const settings = Utils.Storage.get('passwordGeneratorSettings', {});
        
        if (settings.length) {
            this.currentOptions.length = settings.length;
            this.lengthSlider.value = settings.length;
            this.lengthInput.value = settings.length;
        }
        
        if (settings.startType) {
            this.currentOptions.startType = settings.startType;
            const radio = document.querySelector(`input[name="startType"][value="${settings.startType}"]`);
            if (radio) radio.checked = true;
        }
        
        if (settings.excludeSpecialChars !== undefined) {
            this.currentOptions.excludeSpecialChars = settings.excludeSpecialChars;
            this.excludeSpecialCharsCheckbox.checked = settings.excludeSpecialChars;
            this.toggleCustomSpecialChars();
        }
        
        if (settings.allowedSpecialChars) {
            this.currentOptions.allowedSpecialChars = settings.allowedSpecialChars;
            this.updateSpecialCharsSelection();
        }
    }
    
    /**
     * 更新特殊字符选择状态
     */
    updateSpecialCharsSelection() {
        if (!this.specialCharsGrid) return;
        
        const charItems = this.specialCharsGrid.querySelectorAll('.special-char-item');
        charItems.forEach(item => {
            const char = item.dataset.char;
            if (this.currentOptions.allowedSpecialChars.includes(char)) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }
    
    /**
     * 保存到历史记录
     * @param {string} password 密码
     */
    saveToHistory(password) {
        const history = Utils.Storage.get('passwordHistory', []);
        const historyItem = {
            password: password,
            timestamp: Date.now(),
            options: { ...this.currentOptions }
        };
        
        history.unshift(historyItem);
        
        // 只保留最近50条记录
        if (history.length > 50) {
            history.splice(50);
        }
        
        Utils.Storage.set('passwordHistory', history);
    }
    
    /**
     * 获取历史记录
     * @returns {Array} 历史记录
     */
    getHistory() {
        return Utils.Storage.get('passwordHistory', []);
    }
    
    /**
     * 清空历史记录
     */
    clearHistory() {
        Utils.Storage.remove('passwordHistory');
    }
    
    /**
     * 导出设置
     * @returns {Object} 设置对象
     */
    exportSettings() {
        return {
            ...this.currentOptions,
            timestamp: Date.now(),
            version: '1.0.0'
        };
    }
    
    /**
     * 导入设置
     * @param {Object} settings 设置对象
     */
    importSettings(settings) {
        if (settings.length) {
            this.currentOptions.length = Math.max(4, Math.min(128, settings.length));
            this.lengthSlider.value = this.currentOptions.length;
            this.lengthInput.value = this.currentOptions.length;
        }
        
        if (settings.startType) {
            this.currentOptions.startType = settings.startType;
            const radio = document.querySelector(`input[name="startType"][value="${settings.startType}"]`);
            if (radio) radio.checked = true;
        }
        
        if (settings.excludeSpecialChars !== undefined) {
            this.currentOptions.excludeSpecialChars = settings.excludeSpecialChars;
            this.excludeSpecialCharsCheckbox.checked = settings.excludeSpecialChars;
            this.toggleCustomSpecialChars();
        }
        
        if (settings.allowedSpecialChars) {
            this.currentOptions.allowedSpecialChars = settings.allowedSpecialChars;
            this.updateSpecialCharsSelection();
        }
        
        this.saveSettings();
    }
    
    /**
     * 重置设置
     */
    resetSettings() {
        this.currentOptions = this.getDefaultOptions();
        this.loadSettings();
        Utils.showNotification('设置已重置', 'info');
    }
    
    /**
     * 获取当前选项
     * @returns {Object} 当前选项
     */
    getCurrentOptions() {
        return { ...this.currentOptions };
    }
    
    /**
     * 设置选项
     * @param {Object} options 选项
     */
    setOptions(options) {
        this.currentOptions = { ...this.currentOptions, ...options };
        this.updateOptions();
    }
}

// 创建全局实例
window.UIController = UIController;