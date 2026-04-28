// ===== 状态管理 =====
let currentQuestionIndex = 0;
let scores = { qian: 0, kun: 0, zhen: 0, xun: 0, kan: 0, li: 0, gen: 0, dui: 0 };
let selectedQuestions = [];

// ===== 工具函数 =====
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

// ===== 题目选择：确保八卦均衡覆盖 =====
function selectQuestions() {
    // 前16题覆盖乾坤震巽，后8题覆盖坎离艮兑
    // 从前16题中随机选12题，从后8题中全选，共20题
    // 但为保持16题体验，从前16题选8题，后8题全选
    const group1 = shuffleArray(questions).slice(0, 8);
    const group2 = [...questions2];
    return shuffleArray([...group1, ...group2]);
}

// ===== 初始化测试 =====
function initTest() {
    currentQuestionIndex = 0;
    scores = { qian: 0, kun: 0, zhen: 0, xun: 0, kan: 0, li: 0, gen: 0, dui: 0 };
    selectedQuestions = selectQuestions();
    document.getElementById('total-questions').textContent = selectedQuestions.length;
    showPage('test-page');
    renderQuestion();
}

// ===== 渲染题目 =====
function renderQuestion() {
    const q = selectedQuestions[currentQuestionIndex];
    const total = selectedQuestions.length;
    const progress = ((currentQuestionIndex) / total) * 100;

    document.getElementById('progress').style.width = progress + '%';
    document.getElementById('current-question').textContent = currentQuestionIndex + 1;
    document.getElementById('question-text').textContent = q.text;

    const container = document.getElementById('options-container');
    container.innerHTML = '';

    const labels = ['A', 'B', 'C', 'D'];
    const shuffledOptions = shuffleArray(q.options);

    shuffledOptions.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.setAttribute('data-label', labels[i]);
        btn.setAttribute('data-gua', opt.gua);
        btn.textContent = opt.text;
        btn.addEventListener('click', () => selectOption(btn, opt.gua));
        container.appendChild(btn);
    });
}

// ===== 选择选项 =====
function selectOption(btn, gua) {
    // 视觉反馈
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');

    // 计分
    scores[gua] += 1;

    // 延迟进入下一题
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < selectedQuestions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 320);
}

// ===== 计算结果 =====
function getTopGua() {
    return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

// ===== 展示结果 =====
function showResult() {
    document.getElementById('progress').style.width = '100%';
    const topGua = getTopGua();
    const result = guaResults[topGua];

    document.getElementById('result-symbol').textContent = result.symbol;
    document.getElementById('result-title').innerHTML =
        `${result.title}<span class="result-gua-name">${result.gua_desc}</span>`;

    const descContainer = document.getElementById('result-description');
    descContainer.innerHTML = result.sections.map(s => `
        <div class="desc-block">
            <span class="desc-label">${s.label}</span>
            <p class="desc-text">${s.text}</p>
        </div>
    `).join('');

    showPage('result-page');
}

// ===== 保存结果到本地 =====
function saveResult() {
    const topGua = getTopGua();
    const result = guaResults[topGua];
    const record = {
        gua: topGua,
        symbol: result.symbol,
        title: result.title,
        gua_desc: result.gua_desc,
        date: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }),
        timestamp: Date.now()
    };

    const history = JSON.parse(localStorage.getItem('bagua_history') || '[]');
    history.unshift(record);
    // 最多保存20条
    if (history.length > 20) history.pop();
    localStorage.setItem('bagua_history', JSON.stringify(history));

    const btn = document.getElementById('save-btn');
    btn.textContent = '已保存';
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = '保存结果';
        btn.disabled = false;
    }, 2000);
}

// ===== 展示历史记录 =====
function showHistory() {
    const history = JSON.parse(localStorage.getItem('bagua_history') || '[]');
    const list = document.getElementById('history-list');

    if (history.length === 0) {
        list.innerHTML = '<p class="history-empty">暂无记录</p>';
    } else {
        list.innerHTML = history.map(r => `
            <div class="history-item">
                <div class="history-item-left">
                    <span class="history-symbol">${r.symbol}</span>
                    <div>
                        <div class="history-name">${r.title}</div>
                        <div class="history-date">${r.gua_desc}</div>
                    </div>
                </div>
                <div class="history-date">${r.date}</div>
            </div>
        `).join('');
    }

    showPage('history-page');
}

// ===== 事件绑定 =====
document.getElementById('start-btn').addEventListener('click', initTest);
document.getElementById('history-btn').addEventListener('click', showHistory);
document.getElementById('restart-btn').addEventListener('click', () => showPage('start-page'));
document.getElementById('save-btn').addEventListener('click', saveResult);
document.getElementById('back-btn').addEventListener('click', () => showPage('start-page'));
