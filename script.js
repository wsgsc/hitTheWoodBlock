// 获取DOM元素
const woodfish = document.getElementById('woodfish');
const stick = document.getElementById('stick');
const meritCount = document.getElementById('meritCount');
const meritPopup = document.getElementById('meritPopup');
const ripple = document.getElementById('ripple');
const resetBtn = document.getElementById('resetBtn');

// 功德计数器
let merit = 0;

// 防抖控制：上次敲击时间
let lastKnockTime = 0;
const knockInterval = 500; // 500毫秒间隔

// 从本地存储加载功德值
function loadMerit() {
    const savedMerit = localStorage.getItem('meritCount');
    if (savedMerit) {
        merit = parseInt(savedMerit);
        updateMeritDisplay();
    }
}

// 保存功德值到本地存储
function saveMerit() {
    localStorage.setItem('meritCount', merit);
}

// 更新功德显示
function updateMeritDisplay() {
    meritCount.textContent = merit.toLocaleString();
}

// 创建音频对象（使用外部音频文件）
let knockAudio = null;

function initAudio() {
    if (!knockAudio) {
        knockAudio = new Audio('fish.mp3');
        knockAudio.preload = 'auto';
        knockAudio.volume = 1.0; // 设置音量（0.0 到 1.0）
    }
}

// 播放敲击音效
function playKnockSound() {
    initAudio();

    // 重置音频到开始位置并播放
    knockAudio.currentTime = 0;
    knockAudio.play().catch(error => {
        console.log('音频播放失败:', error);
    });
}

// 敲击木鱼
function knockWoodfish(event) {
    // 阻止默认行为
    event.preventDefault();

    // 检查是否在冷却时间内
    const currentTime = Date.now();
    if (currentTime - lastKnockTime < knockInterval) {
        return; // 如果间隔小于500ms，直接返回
    }

    // 更新上次敲击时间
    lastKnockTime = currentTime;

    // 增加功德
    merit++;
    updateMeritDisplay();
    saveMerit();

    // 播放音效
    playKnockSound();

    // 添加棍子敲击动画
    stick.classList.add('hitting');
    setTimeout(() => {
        stick.classList.remove('hitting');
    }, 500);

    // 添加木鱼敲击动画
    woodfish.classList.add('knock');
    setTimeout(() => {
        woodfish.classList.remove('knock');
    }, 300);

    // 显示波纹效果
    ripple.classList.remove('active');
    void ripple.offsetWidth; // 触发重绘
    ripple.classList.add('active');

    // 显示功德弹出文字
    meritPopup.classList.remove('show');
    void meritPopup.offsetWidth; // 触发重绘
    meritPopup.classList.add('show');
}

// 重置功德
function resetMerit() {
    if (merit === 0) return;

    if (confirm('确定要重置功德吗？')) {
        merit = 0;
        updateMeritDisplay();
        saveMerit();

        // 播放反馈音效
        playResetSound();
    }
}

// 重置音效（简单的提示音）
function playResetSound() {
    // 可以使用简单的音频反馈，或者复用木鱼音效
    // 这里使用一个简单的提示音
    const beep = new Audio();
    beep.volume = 0.3;
    // 生成一个简单的提示音（可选）
}

// 添加事件监听器
// 支持鼠标和触摸事件
woodfish.addEventListener('click', knockWoodfish);
woodfish.addEventListener('touchstart', knockWoodfish, { passive: false });

resetBtn.addEventListener('click', resetMerit);

// 页面加载时初始化
window.addEventListener('load', () => {
    loadMerit();
});

// 页面卸载时保存
window.addEventListener('beforeunload', () => {
    saveMerit();
});

// 防止长按触发上下文菜单（移动端）
woodfish.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// 预加载音频（在用户首次交互时）
document.addEventListener('click', initAudio, { once: true });
document.addEventListener('touchstart', initAudio, { once: true });
