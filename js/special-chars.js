/**
 * 特殊字符处理模块
 * 负责管理特殊字符的选择和显示
 */

// 定义所有可用的特殊字符
const SPECIAL_CHARS = [
    '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', 
    '-', '_', '=', '+', '[', ']', '{', '}', '|', '\\', 
    ';', ':', "'", '"', ',', '.', '<', '>', '/', '?', '`', '~'
];

// 默认选中的特殊字符
let selectedSpecialChars = [...SPECIAL_CHARS];

// 初始化特殊字符选择界面
function initSpecialCharsSelection() {
    const specialCharsGrid = document.getElementById('special-chars-grid');
    const includeSymbolsCheckbox = document.getElementById('include-symbols');
    const specialCharsContainer = document.getElementById('special-chars-container');
    const selectAllBtn = document.getElementById('select-all-special');
    const deselectAllBtn = document.getElementById('deselect-all-special');

    // 创建特殊字符选择网格
    SPECIAL_CHARS.forEach(char => {
        const charItem = document.createElement('div');
        charItem.className = 'special-char-item selected';
        charItem.textContent = char;
        charItem.dataset.char = char;
        
        charItem.addEventListener('click', () => {
            charItem.classList.toggle('selected');
            
            if (charItem.classList.contains('selected')) {
                if (!selectedSpecialChars.includes(char)) {
                    selectedSpecialChars.push(char);
                }
            } else {
                selectedSpecialChars = selectedSpecialChars.filter(c => c !== char);
            }
        });
        
        specialCharsGrid.appendChild(charItem);
    });

    // 特殊字符复选框事件
    includeSymbolsCheckbox.addEventListener('change', () => {
        specialCharsContainer.style.display = includeSymbolsCheckbox.checked ? 'block' : 'none';
    });

    // 全选按钮
    selectAllBtn.addEventListener('click', () => {
        document.querySelectorAll('.special-char-item').forEach(item => {
            item.classList.add('selected');
        });
        selectedSpecialChars = [...SPECIAL_CHARS];
    });

    // 取消全选按钮
    deselectAllBtn.addEventListener('click', () => {
        document.querySelectorAll('.special-char-item').forEach(item => {
            item.classList.remove('selected');
        });
        selectedSpecialChars = [];
    });
}

// 获取当前选中的特殊字符
function getSelectedSpecialChars() {
    return selectedSpecialChars;
}

// 导出模块功能
window.SpecialChars = {
    init: initSpecialCharsSelection,
    getSelected: getSelectedSpecialChars,
    ALL_SPECIAL_CHARS: SPECIAL_CHARS
};