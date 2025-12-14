/**
 * 词典数据管理
 * 从Google表格获取词典数据
 */

// ==========================================
// 配置区 - 请在这里修改您的Google表格设置
// ==========================================

const DICTIONARY_CONFIG = {
    // 方法1：使用Google表格公开CSV链接
    // 步骤：打开表格 -> 文件 -> 分享 -> 发布到网络 -> 选择CSV -> 复制链接
    googleSheetCSV: 'YOUR_GOOGLE_SHEET_CSV_URL_HERE',
    
    // 方法2：使用Google Sheets API（需要API密钥）
    useAPI: false,
    sheetId: 'YOUR_SHEET_ID_HERE',
    apiKey: 'YOUR_API_KEY_HERE',
    range: 'Sheet1!A:B', // 例如：A列是词汇，B列是含义
    
    // 缓存设置
    cacheTime: 3600000, // 1小时（毫秒）
};

// ==========================================
// 词典数据存储
// ==========================================

let dictionaryData = {};
let lastFetchTime = 0;

// ==========================================
// 初始化：加载词典数据
// ==========================================

async function initDictionary() {
    // 检查缓存
    const cached = loadFromCache();
    if (cached) {
        dictionaryData = cached;
        console.log('从缓存加载词典数据');
        return;
    }

    // 尝试从Google表格加载
    try {
        if (DICTIONARY_CONFIG.useAPI) {
            await loadFromGoogleSheetsAPI();
        } else {
            await loadFromCSV();
        }
        saveToCache();
    } catch (error) {
        console.warn('无法从Google表格加载，使用内置词典', error);
        loadBuiltInDictionary();
    }
}

// ==========================================
// 方法1：从CSV加载（推荐）
// ==========================================

async function loadFromCSV() {
    if (DICTIONARY_CONFIG.googleSheetCSV === 'YOUR_GOOGLE_SHEET_CSV_URL_HERE') {
        throw new Error('请先配置Google表格CSV链接');
    }

    const response = await fetch(DICTIONARY_CONFIG.googleSheetCSV);
    if (!response.ok) throw new Error('无法获取CSV数据');
    
    const csvText = await response.text();
    dictionaryData = parseCSV(csvText);
    console.log('从CSV加载词典数据成功');
}

// ==========================================
// 方法2：从Google Sheets API加载
// ==========================================

async function loadFromGoogleSheetsAPI() {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${DICTIONARY_CONFIG.sheetId}/values/${DICTIONARY_CONFIG.range}?key=${DICTIONARY_CONFIG.apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('API请求失败');
    
    const data = await response.json();
    const rows = data.values;
    
    dictionaryData = {};
    for (let i = 1; i < rows.length; i++) { // 跳过标题行
        const [word, meaning] = rows[i];
        if (word && meaning) {
            dictionaryData[word.toLowerCase()] = meaning;
        }
    }
    console.log('从API加载词典数据成功');
}

// ==========================================
// CSV解析
// ==========================================

function parseCSV(csvText) {
    const lines = csvText.split('\n');
    const dictionary = {};
    
    for (let i = 1; i < lines.length; i++) { // 跳过标题行
        const line = lines[i].trim();
        if (!line) continue;
        
        // 简单的CSV解析（处理逗号分隔）
        const parts = line.split(',').map(part => part.trim().replace(/^["']|["']$/g, ''));
        if (parts.length >= 2) {
            const [word, meaning] = parts;
            dictionary[word.toLowerCase()] = meaning;
        }
    }
    
    return dictionary;
}

// ==========================================
// 缓存管理
// ==========================================

function saveToCache() {
    try {
        const cacheData = {
            data: dictionaryData,
            timestamp: Date.now()
        };
        localStorage.setItem('conlang-dictionary', JSON.stringify(cacheData));
    } catch (e) {
        console.warn('无法保存缓存', e);
    }
}

function loadFromCache() {
    try {
        const cached = localStorage.getItem('conlang-dictionary');
        if (!cached) return null;
        
        const cacheData = JSON.parse(cached);
        const age = Date.now() - cacheData.timestamp;
        
        if (age < DICTIONARY_CONFIG.cacheTime) {
            return cacheData.data;
        }
    } catch (e) {
        console.warn('无法加载缓存', e);
    }
    return null;
}

// ==========================================
// 内置词典（作为后备）
// ==========================================

function loadBuiltInDictionary() {
    // 这里是示例词汇，您可以直接在这里添加词汇
    // 或者从Google表格加载
    dictionaryData = {
        'salam': '你好，问候',
        'mondo': '世界',
        'mi': '我',
        'amas': '喜欢，爱',
        'studi': '学习',
        'lingvo': '语言',
        'bona': '好的',
        'tago': '天，日子',
        'nokto': '夜晚',
        'persono': '人',
        'domo': '家',
        'libro': '书',
        'muziko': '音乐',
        'manĝi': '吃',
        'trinki': '喝',
        'paroli': '说话',
        'skribi': '写',
        'legi': '读',
    };
    console.log('使用内置词典');
}

// ==========================================
// 查询词义
// ==========================================

function lookupWord(word) {
    const normalizedWord = word.toLowerCase().trim();
    return dictionaryData[normalizedWord] || null;
}

// ==========================================
// 手动刷新词典（可在控制台调用）
// ==========================================

async function refreshDictionary() {
    localStorage.removeItem('conlang-dictionary');
    await initDictionary();
    console.log('词典已刷新');
}

// ==========================================
// 导出函数供外部使用
// ==========================================

window.dictionaryAPI = {
    init: initDictionary,
    lookup: lookupWord,
    refresh: refreshDictionary,
    getData: () => dictionaryData
};

// 自动初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDictionary);
} else {
    initDictionary();
}

