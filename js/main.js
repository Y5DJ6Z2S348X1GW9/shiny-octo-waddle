// 主程序入口

/**
 * 应用程序主类
 */
class PasswordGeneratorApp {
    constructor() {
        this.uiController = null;
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * 初始化应用程序
     */
    init() {
        try {
            // 等待DOM加载完成
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.initializeApp();
                });
            } else {
                this.initializeApp();
            }
        } catch (error) {
            console.error('应用程序初始化失败:', error);
            this.showError('应用程序初始化失败，请刷新页面重试');
        }
    }
    
    /**
     * 初始化应用程序
     */
    initializeApp() {
        try {
            // 检查必要的工具函数
            if (typeof Utils === 'undefined') {
                throw new Error('工具函数模块未加载');
            }
            
            // 检查密码生成器
            if (typeof PasswordGenerator === 'undefined') {
                throw new Error('密码生成器模块未加载');
            }
            
            // 检查安全计算器
            if (typeof SecurityCalculator === 'undefined') {
                throw new Error('安全计算器模块未加载');
            }
            
            // 检查UI控制器
            if (typeof UIController === 'undefined') {
                throw new Error('UI控制器模块未加载');
            }
            
            // 初始化UI控制器
            this.uiController = new UIController();
            
            // 设置全局错误处理
            this.setupErrorHandling();
            
            // 设置性能监控
            this.setupPerformanceMonitoring();
            
            // 设置主题
            this.setupTheme();
            
            // 设置快捷键
            this.setupKeyboardShortcuts();
            
            // 设置离线支持
            this.setupOfflineSupport();
            
            this.isInitialized = true;
            console.log('密码生成器应用程序初始化完成');
            
            // 显示欢迎消息
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('应用程序初始化失败:', error);
            this.showError('应用程序初始化失败: ' + error.message);
        }
    }
    
    /**
     * 设置错误处理
     */
    setupErrorHandling() {
        // 全局错误处理
        window.addEventListener('error', (event) => {
            console.error('全局错误:', event.error);
            this.handleError(event.error);
        });
        
        // Promise错误处理
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise错误:', event.reason);
            this.handleError(event.reason);
        });
    }
    
    /**
     * 处理错误
     * @param {Error} error 错误对象
     */
    handleError(error) {
        const errorMessage = error.message || '未知错误';
        Utils.showNotification('发生错误: ' + errorMessage, 'error', 5000);
        
        // 发送错误报告（如果需要）
        this.reportError(error);
    }
    
    /**
     * 报告错误
     * @param {Error} error 错误对象
     */
    reportError(error) {
        // 这里可以添加错误报告逻辑
        console.log('错误报告:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        });
    }
    
    /**
     * 设置性能监控
     */
    setupPerformanceMonitoring() {
        // 监控页面加载性能
        window.addEventListener('load', () => {
            if ('performance' in window) {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('页面加载性能:', {
                    domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                    loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
                    totalTime: perfData.loadEventEnd - perfData.fetchStart
                });
            }
        });
        
        // 监控内存使用
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
                    console.warn('内存使用率过高:', {
                        used: memory.usedJSHeapSize,
                        total: memory.jsHeapSizeLimit,
                        percentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit * 100).toFixed(2) + '%'
                    });
                }
            }, 30000); // 每30秒检查一次
        }
    }
    
    /**
     * 设置主题
     */
    setupTheme() {
        // 检测系统主题偏好
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const savedTheme = Utils.Storage.get('theme', 'auto');
        
        let theme = savedTheme;
        if (savedTheme === 'auto') {
            theme = prefersDark ? 'dark' : 'light';
        }
        
        this.applyTheme(theme);
        
        // 监听主题变化
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (Utils.Storage.get('theme', 'auto') === 'auto') {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
    
    /**
     * 应用主题
     * @param {string} theme 主题名称
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        Utils.Storage.set('theme', theme);
    }
    
    /**
     * 设置快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + G: 生成密码
            if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
                e.preventDefault();
                if (this.uiController) {
                    this.uiController.generatePassword();
                }
            }
            
            // Ctrl/Cmd + C: 复制密码
            if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                if (this.uiController && this.uiController.generatedPassword && this.uiController.generatedPassword.value) {
                    e.preventDefault();
                    this.uiController.copyPassword();
                }
            }
            
            // Ctrl/Cmd + R: 重置设置
            if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
                e.preventDefault();
                if (this.uiController) {
                    this.uiController.resetSettings();
                }
            }
            
            // F5: 刷新页面
            if (e.key === 'F5') {
                e.preventDefault();
                window.location.reload();
            }
        });
    }
    
    /**
     * 设置离线支持
     */
    setupOfflineSupport() {
        // 监听在线状态
        window.addEventListener('online', () => {
            Utils.showNotification('网络连接已恢复', 'success');
        });
        
        window.addEventListener('offline', () => {
            Utils.showNotification('网络连接已断开，但应用程序仍可正常使用', 'warning');
        });
        
        // 注册Service Worker（如果需要）
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(error => {
                console.log('Service Worker注册失败:', error);
            });
        }
    }
    
    /**
     * 显示欢迎消息
     */
    showWelcomeMessage() {
        // 检查是否是首次访问
        const isFirstVisit = !Utils.Storage.get('hasVisited', false);
        
        if (isFirstVisit) {
            Utils.Storage.set('hasVisited', true);
            Utils.showNotification('欢迎使用高级密码生成器！按Ctrl+G快速生成密码', 'info', 5000);
        }
    }
    
    /**
     * 显示错误消息
     * @param {string} message 错误消息
     */
    showError(message) {
        // 创建错误显示元素
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #f87171;
            color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            text-align: center;
            max-width: 400px;
        `;
        errorDiv.innerHTML = `
            <h3 style="margin: 0 0 10px 0;">应用程序错误</h3>
            <p style="margin: 0 0 15px 0;">${message}</p>
            <button onclick="window.location.reload()" style="
                background: white;
                color: #f87171;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                font-weight: bold;
            ">刷新页面</button>
        `;
        
        document.body.appendChild(errorDiv);
        
        // 5秒后自动移除
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
    
    /**
     * 获取应用程序信息
     * @returns {Object} 应用程序信息
     */
    getAppInfo() {
        return {
            name: '高级密码生成器',
            version: '1.0.0',
            initialized: this.isInitialized,
            features: [
                '密码长度控制',
                '开头字符类型选择',
                '特殊字符排除',
                '自定义特殊字符',
                '安全等级评估',
                '破解时间计算',
                '一键复制',
                '历史记录',
                '设置保存'
            ]
        };
    }
    
    /**
     * 导出应用程序数据
     * @returns {Object} 应用程序数据
     */
    exportAppData() {
        return {
            settings: this.uiController ? this.uiController.exportSettings() : null,
            history: this.uiController ? this.uiController.getHistory() : null,
            appInfo: this.getAppInfo(),
            timestamp: Date.now()
        };
    }
    
    /**
     * 导入应用程序数据
     * @param {Object} data 应用程序数据
     */
    importAppData(data) {
        try {
            if (data.settings && this.uiController) {
                this.uiController.importSettings(data.settings);
            }
            
            if (data.history && this.uiController) {
                Utils.Storage.set('passwordHistory', data.history);
            }
            
            Utils.showNotification('数据导入成功', 'success');
        } catch (error) {
            console.error('数据导入失败:', error);
            Utils.showNotification('数据导入失败: ' + error.message, 'error');
        }
    }
    
    /**
     * 重置应用程序
     */
    resetApp() {
        try {
            // 清空所有存储
            Utils.Storage.clear();
            
            // 重置UI控制器
            if (this.uiController) {
                this.uiController.resetSettings();
            }
            
            Utils.showNotification('应用程序已重置', 'info');
        } catch (error) {
            console.error('重置失败:', error);
            Utils.showNotification('重置失败: ' + error.message, 'error');
        }
    }
}

// 创建应用程序实例
const app = new PasswordGeneratorApp();

// 将应用程序实例暴露到全局
window.PasswordGeneratorApp = app;

// 开发模式下的调试信息
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('开发模式已启用');
    console.log('应用程序实例:', app);
    console.log('可用工具:', Object.keys(Utils || {}));
}
