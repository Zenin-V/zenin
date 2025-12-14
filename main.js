/**
 * 主要交互功能
 * 处理词汇点击、工具提示显示等
 */

// ==========================================
// 全局变量
// ==========================================

let tooltip = null;
let currentWord = null;

// ==========================================
// 初始化
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    initTooltip();
    initWordClickHandlers();
    initMobileMenu();
    initSmoothScroll();
});

// ==========================================
// 初始化工具提示
// ==========================================

function initTooltip() {
    tooltip = document.getElementById('wordTooltip');
    if (!tooltip) {
        console.warn('找不到tooltip元素');
        return;
    }
    
    // 点击页面其他地方关闭tooltip
    document.addEventListener('click', function(e) {
        if (!e.target.classList.contains('word')) {
            hideTooltip();
        }
    });
}

// ==========================================
// 初始化词汇点击处理
// ==========================================

function initWordClickHandlers() {
    // 为所有带.word类的元素添加点击事件
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('word')) {
            e.stopPropagation();
            handleWordClick(e.target, e);
        }
    });
}

// ==========================================
// 处理词汇点击
// ==========================================

function handleWordClick(element, event) {
    const word = element.getAttribute('data-word') || element.textContent.trim();
    
    // 如果点击的是同一个词，则关闭tooltip
    if (currentWord === word && tooltip.classList.contains('show')) {
        hideTooltip();
        return;
    }
    
    currentWord = word;
    showTooltip(word, element, event);
}

// ==========================================
// 显示工具提示
// ==========================================

function showTooltip(word, element, event) {
    if (!tooltip) return;
    
    // 显示加载状态
    tooltip.querySelector('.tooltip-word').textContent = word;
    tooltip.querySelector('.tooltip-meaning').textContent = '';
    tooltip.querySelector('.tooltip-loading').style.display = 'block';
    
    // 定位tooltip
    positionTooltip(element, event);
    tooltip.classList.add('show');
    
    // 查询词义
    setTimeout(() => {
        const meaning = window.dictionaryAPI ? 
            window.dictionaryAPI.lookup(word) : 
            getLocalMeaning(word);
        
        displayMeaning(word, meaning);
    }, 100);
}

// ==========================================
// 定位工具提示
// ==========================================

function positionTooltip(element, event) {
    const rect = element.getBoundingClientRect();
    const tooltipHeight = tooltip.offsetHeight || 100;
    const tooltipWidth = tooltip.offsetWidth || 250;
    
    let top, left;
    
    // 优先显示在元素上方
    if (rect.top > tooltipHeight + 10) {
        top = rect.top + window.scrollY - tooltipHeight - 10;
    } else {
        // 否则显示在下方
        top = rect.bottom + window.scrollY + 10;
    }
    
    // 水平居中对齐
    left = rect.left + window.scrollX + (rect.width / 2) - (tooltipWidth / 2);
    
    // 确保不超出屏幕
    const maxLeft = window.innerWidth - tooltipWidth - 20;
    if (left < 20) left = 20;
    if (left > maxLeft) left = maxLeft;
    
    tooltip.style.top = top + 'px';
    tooltip.style.left = left + 'px';
}

// ==========================================
// 显示词义
// ==========================================

function displayMeaning(word, meaning) {
    if (!tooltip) return;
    
    tooltip.querySelector('.tooltip-loading').style.display = 'none';
    
    if (meaning) {
        tooltip.querySelector('.tooltip-meaning').textContent = meaning;
    } else {
        tooltip.querySelector('.tooltip-meaning').innerHTML = 
            '<em style="color: #999;">未找到该词的释义</em>';
    }
}

// ==========================================
// 隐藏工具提示
// ==========================================

function hideTooltip() {
    if (tooltip) {
        tooltip.classList.remove('show');
        currentWord = null;
    }
}

// ==========================================
// 本地词义查询（后备方案）
// ==========================================

function getLocalMeaning(word) {
    // 如果词典API不可用，使用简单的本地查询
    const localDict = {
        'salam': '你好，问候',
        'mondo': '世界',
        'mi': '我',
        'amas': '喜欢，爱',
        'studi': '学习',
        'lingvo': '语言',
    };
    
    return localDict[word.toLowerCase()] || null;
}

// ==========================================
// 移动端菜单
// ==========================================

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
        
        // 点击菜单项后关闭菜单
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
            });
        });
    }
}

// ==========================================
// 平滑滚动
// ==========================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ==========================================
// 辅助函数：批量添加词汇标记
// ==========================================

/**
 * 将文本中的词汇自动标记为可点击
 * 使用方法：在HTML中添加 class="auto-mark" 到段落
 * 然后调用 autoMarkWords()
 */
function autoMarkWords() {
    const elements = document.querySelectorAll('.auto-mark');
    
    elements.forEach(element => {
        const text = element.textContent;
        const words = text.split(/\s+/);
        
        element.innerHTML = words.map(word => {
            // 移除标点符号
            const cleanWord = word.replace(/[.,!?;:'"]/g, '');
            if (cleanWord.length === 0) return word;
            
            return `<span class="word" data-word="${cleanWord}">${word}</span>`;
        }).join(' ');
    });
    
    console.log('自动标记完成');
}

// ==========================================
// 工具函数：导出为可在控制台使用
// ==========================================

window.conlangTools = {
    autoMarkWords: autoMarkWords,
    refreshTooltip: initTooltip,
    showTooltip: showTooltip,
    hideTooltip: hideTooltip
};

