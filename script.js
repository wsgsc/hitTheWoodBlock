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

// 创建音频上下文
let audioContext = null;

function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// 生成敲击音效
function playKnockSound() {
    initAudioContext();

    // 创建振荡器和增益节点
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // 连接节点
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // 设置音效参数（木鱼的"咚"声）
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime); // 起始频率
    oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.1); // 频率下降

    // 设置音量包络（快速攻击，快速衰减）
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    // 播放音效
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);

    // 添加噪音层，使声音更真实
    const noiseBuffer = createNoiseBuffer();
    const noiseSource = audioContext.createBufferSource();
    const noiseGain = audioContext.createGain();
    const noiseFilter = audioContext.createBiquadFilter();

    noiseSource.buffer = noiseBuffer;
    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 300;

    noiseGain.gain.setValueAtTime(0.1, audioContext.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    noiseSource.start(audioContext.currentTime);
    noiseSource.stop(audioContext.currentTime + 0.1);
}

// 创建噪音缓冲
function createNoiseBuffer() {
    const bufferSize = audioContext.sampleRate * 0.1;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }

    return buffer;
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

// 重置音效
function playResetSound() {
    initAudioContext();

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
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

// 初始化音频上下文（在用户首次交互时）
document.addEventListener('click', initAudioContext, { once: true });
document.addEventListener('touchstart', initAudioContext, { once: true });
