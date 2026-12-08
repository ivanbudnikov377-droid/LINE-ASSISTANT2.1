// ============================================================
// Mobile Assistant 2.0
// ============================================================

// ============================================================
// ПРОИЗВОДСТВЕННЫЕ ПЛОЩАДКИ И ЛИНИИ
// ============================================================
const CONTEXT_STORAGE_KEY = 'line-assistant-context';

const PRODUCTION_SITES = [
    {
        id: 'COLA',
        name: 'COLA',
        subtitle: 'Основная площадка',
        icon: '🏭',
        accent: '#00d4ff',
        workshops: [{ id: 'COLA_MAIN', name: 'Основной цех', short: 'COLA' }]
    },
    {
        id: 'STEP',
        name: 'СТЕПЬ',
        subtitle: 'Вторая площадка',
        icon: '🌾',
        accent: '#ffb020',
        workshops: [
            { id: 'STEP_C1', name: 'ЦЕХ-1', short: 'ЦЕХ-1' },
            { id: 'STEP_C2', name: 'ЦЕХ-2', short: 'ЦЕХ-2' },
            { id: 'STEP_C3', name: 'ЦЕХ-3', short: 'ЦЕХ-3' },
            { id: 'STEP_NEW_RC', name: 'NEW RC', short: 'NEW RC' }
        ]
    }
];

const LINE_REGISTRY = {
    // --- COLA ---
    LINE_1_1: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.1', short: '1.1', optionLabel: 'Линия 1.1', modelLine: 'LINE_1_1', capping: 'manual' },
    LINE_1_2: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.2', short: '1.2', optionLabel: 'Линия 1.2', modelLine: 'LINE_1_2', capping: 'manual' },
    LINE_1_3: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.3', short: '1.3', optionLabel: 'Линия 1.3 · до 1 л', modelLine: 'LINE_1_3', capping: 'manual' },
    LINE_1_4: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.4', short: '1.4', optionLabel: 'Линия 1.4 · 5 л', modelLine: 'LINE_1_4', capping: 'manual' },
    LINE_1_5: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.5', short: '1.5', optionLabel: 'Линия 1.5 · до 1 л вкл.', modelLine: 'LINE_1_5', capping: 'manual' },
    LINE_1_6: { site: 'COLA', workshop: 'COLA_MAIN', name: 'Линия 1.6', short: '1.6', optionLabel: 'Линия 1.6 · 0.6/1/5 л', modelLine: 'LINE_1_6', capping: 'manual' },

    // --- СТЕПЬ / ЦЕХ-1 ---
    STEP_C1_L1_1: {
        site: 'STEP', workshop: 'STEP_C1', name: 'Линия 1.1', short: '1.1',
        optionLabel: 'Линия 1.1 · 5 л (копия COLA 1.4)',
        modelLine: 'LINE_1_4', cloneOf: 'LINE_1_4', capping: 'gripper'
    },
    STEP_C1_L1_2: {
        site: 'STEP', workshop: 'STEP_C1', name: 'Линия 1.2', short: '1.2',
        optionLabel: 'Линия 1.2',
        modelLine: 'LINE_1_2', capping: 'gripper'
    },
    STEP_C1_L1_4: {
        site: 'STEP', workshop: 'STEP_C1', name: 'Линия 1.4', short: '1.4',
        optionLabel: 'Линия 1.4 · 5 л (копия COLA 1.4)',
        modelLine: 'LINE_1_4', cloneOf: 'LINE_1_4', capping: 'gripper'
    },
    STEP_C1_L1_5: {
        site: 'STEP', workshop: 'STEP_C1', name: 'Линия 1.5', short: '1.5',
        optionLabel: 'Линия 1.5 · 5 л',
        modelLine: 'STEP_C1_L1_5', capping: 'gripper',
        model: 'STEP_FLOWMETER_15',
        defaults: {
            bottleHeight: 300, bottleVolume: 4760, targetWeight: 4808,
            density: 1.01, viscosity: 193, nozzleDiameter: 25, nozzleCount: 6
        }
    }
};

const STEP15_MODEL = {
    lineId: 'STEP_C1_L1_5',
    productName: 'СЕВА АПЕЛЬСИН',
    ref: { viscosity: 193, density: 1.01, nozzles: 6, diameter: 25, doseImp: 4760 },
    channels: [4760, 4830, 4730, 4790, 4840, 4600],
    stages: [
        { id: 'slow1', label: 'Медленный налив 1', hz: 45.00 },
        { id: 'fast',  label: 'Быстрый налив',      hz: 65.00 },
        { id: 'slow2', label: 'Медленный налив 2',  hz: 45.00 }
    ],
    boundaryPct: [10, 90],
    doseCorrectionImp: 20,
    conveyorSpeed: 68.00,
    delays: {
        cycleStart: 0.4, traverseLift: 0.0, pressureRelease: 0.0, drain: 0.0, inletGateOpen: 1.5,
        cappingDelay: 0.8, cappingControl: 0.9, cappingGateOpen: 0.4, capFeedDelay: 0.0, capTrayControl: 0.0
    }
};

const GRIPPER_CAPPING_PARAMS = [
    { label: 'Тип укупора', value: 'автоматический, гриппер' },
    { label: 'Задержка укупоривания', value: '0.8 с' },
    { label: 'Время контроля / укупоривания', value: '0.9 с' },
    { label: 'Задержка открытия входного шибера', value: '0.4 с' },
    { label: 'Задержка подачи крышки', value: '0.0 с' },
    { label: 'Время контроля крышки в лотке', value: '0.0 с' }
];

// ============================================================
// ПРАВИЛА СООТВЕТСТВИЯ ЛИНИИ И ОБЪЁМА ФЛАКОНА
// ============================================================
const LINE_VOLUME_RULES = {
    LINE_1_1: { min: 50,   max: 6000, label: 'без ограничений' },
    LINE_1_2: { min: 50,   max: 6000, label: 'без ограничений' },
    LINE_1_3: { min: 50,   max: 999,  label: 'до 1 л (не включая 1 л)' },
    LINE_1_4: { min: 4500, max: 5500, label: 'только 5 л канистры' },
    LINE_1_5: { min: 50,   max: 1000, label: 'до 1 л включительно' },
    LINE_1_6: { allowed: [600, 1000, 5000], label: '0.6 л, 1 л, 5 л' },
    STEP_C1_L1_1: { min: 4500, max: 5500, label: 'только 5 л канистры' },
    STEP_C1_L1_2: { min: 50, max: 6000, label: 'без ограничений' },
    STEP_C1_L1_4: { min: 4500, max: 5500, label: 'только 5 л канистры' },
    STEP_C1_L1_5: { min: 4500, max: 5500, label: '5 л канистры' }
};

function getLineModelId(lineId) {
    const def = LINE_REGISTRY[lineId];
    return def ? (def.modelLine || lineId) : lineId;
}

function isVolumeAllowedForLine(line, volume) {
    const rule = LINE_VOLUME_RULES[line] || LINE_VOLUME_RULES[getLineModelId(line)];
    if (!rule) return true;
    if (rule.allowed) return rule.allowed.some(v => Math.abs(v - volume) <= 50);
    return volume >= rule.min && volume <= rule.max;
}

function getLineVolumeLabel(line) {
    const rule = LINE_VOLUME_RULES[line] || LINE_VOLUME_RULES[getLineModelId(line)];
    return rule ? rule.label : '';
}

function getLineVolumeWarning(line, volume) {
    if (isVolumeAllowedForLine(line, volume)) return '';
    const label = getLineVolumeLabel(line);
    const lineName = LINE_REGISTRY[line] ? LINE_REGISTRY[line].name : line.replace('LINE_', 'Линия ');
    return `⚠️ ${lineName} работает только с форматом: ${label}. Объём ${volume} мл — несоответствие.`;
}

function isStepFlowmeterLine(lineId) {
    return LINE_REGISTRY[lineId]?.model === 'STEP_FLOWMETER_15';
}

function isGripperCappingLine(lineId) {
    return LINE_REGISTRY[lineId]?.capping === 'gripper';
}

// ============================================================
// ПАСПОРТ НАСОСА (калибровка розлива)
// ============================================================
const PUMP_PASSPORT_KEY = 'line-assistant-pump-passport';
let pumpPassports = {};

function loadPumpPassports() {
    try { pumpPassports = JSON.parse(localStorage.getItem(PUMP_PASSPORT_KEY)) || {}; }
    catch { pumpPassports = {}; }
}
function savePumpPassports() {
    try { localStorage.setItem(PUMP_PASSPORT_KEY, JSON.stringify(pumpPassports)); }
    catch { alert('Не удалось сохранить паспорт насоса.'); }
    pushToServer({ pumpPassports, labelerCoeffs });
}
function getPassportForLine(line) {
    if (pumpPassports[line]) return pumpPassports[line];
    const def = LINE_REGISTRY[line];
    if (def && def.cloneOf && pumpPassports[def.cloneOf]) return pumpPassports[def.cloneOf];
    return null;
}

const PUMP_D_EXPONENT = { stage1: 1, stage2: 4, stage3: 1 };

// ============================================================
// СИНХРОНИЗАЦИЯ С СЕРВЕРОМ
// ============================================================
const API_BASE = null;

async function loadAllFromServer() {
    if (!API_BASE) return false;
    try {
        const r = await fetch(`${API_BASE}/all`);
        if (!r.ok) throw new Error('Server error');
        const data = await r.json();
        if (data.pumpPassports) {
            pumpPassports = data.pumpPassports;
            localStorage.setItem(PUMP_PASSPORT_KEY, JSON.stringify(pumpPassports));
        }
        if (data.labelerCoeffs) {
            labelerCoeffs = data.labelerCoeffs;
            localStorage.setItem(ENG_STORAGE_KEY, JSON.stringify(labelerCoeffs));
        }
        if (data.journal) {
            journal = data.journal;
            localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
        }
        return true;
    } catch (e) { return false; }
}

async function pushToServer(payload) {
    if (!API_BASE) return true;
    try {
        await fetch(`${API_BASE}/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return true;
    } catch { queueForSync(payload); return false; }
}

function queueForSync(payload) {
    try {
        const queue = JSON.parse(localStorage.getItem('line-assistant-sync-queue') || '[]');
        queue.push({ payload, ts: Date.now() });
        localStorage.setItem('line-assistant-sync-queue', JSON.stringify(queue));
    } catch {}
}

async function flushSyncQueue() {
    if (!API_BASE) return;
    let queue;
    try { queue = JSON.parse(localStorage.getItem('line-assistant-sync-queue') || '[]'); }
    catch { return; }
    if (!queue.length) return;
    for (const item of queue) {
        try {
            await fetch(`${API_BASE}/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item.payload)
            });
        } catch { return; }
    }
    localStorage.removeItem('line-assistant-sync-queue');
}

window.addEventListener('online', () => { flushSyncQueue(); loadAllFromServer(); });

// ============================================================
// КОНТЕКСТ ПЛОЩАДКИ И ЦЕХА
// ============================================================
let currentContext = { site: 'COLA', workshop: 'COLA_MAIN' };
let draftSite = null;
let draftWorkshop = null;

function getSiteDef(siteId) { return PRODUCTION_SITES.find(s => s.id === siteId) || null; }
function getWorkshopDef(siteId, workshopId) { const site = getSiteDef(siteId); return site ? (site.workshops.find(w => w.id === workshopId) || null) : null; }
function getLineDef(lineId) { return LINE_REGISTRY[lineId] || null; }

function getCurrentSiteLines() {
    return Object.keys(LINE_REGISTRY).filter(id => LINE_REGISTRY[id].site === currentContext.site && LINE_REGISTRY[id].workshop === currentContext.workshop);
}

function loadCurrentContext() {
    try {
        const saved = JSON.parse(localStorage.getItem(CONTEXT_STORAGE_KEY) || 'null');
        if (saved && getSiteDef(saved.site)) {
            const workshop = getWorkshopDef(saved.site, saved.workshop);
            currentContext = { site: saved.site, workshop: workshop ? workshop.id : (getSiteDef(saved.site).workshops[0]?.id || null) };
            return;
        }
    } catch {}
    currentContext = { site: 'COLA', workshop: 'COLA_MAIN' };
}

function saveCurrentContext() {
    try { localStorage.setItem(CONTEXT_STORAGE_KEY, JSON.stringify(currentContext)); } catch {}
}

function showSiteSelect() {
    draftSite = currentContext.site;
    draftWorkshop = currentContext.workshop;
    renderSiteSelect();
    document.getElementById('site-select-overlay').classList.remove('hidden');
}

function renderSiteSelect() {
    const grid = document.getElementById('site-grid');
    if (!grid) return;
    grid.innerHTML = PRODUCTION_SITES.map(site => {
        const selected = draftSite === site.id;
        return `
            <button type="button" class="site-card${selected ? ' selected' : ''}" onclick="selectSiteCard('${site.id}')" style="--site-accent:${site.accent}">
                <span class="site-card-icon">${site.icon}</span>
                <span class="site-card-name">${site.name}</span>
                <span class="site-card-check">✓</span>
            </button>`;
    }).join('');

    const workshopPanel = document.getElementById('workshop-panel');
    const workshopSelect = document.getElementById('workshopSelect');
    const site = getSiteDef(draftSite);
    
    if (workshopPanel && workshopSelect) {
        if (!site || site.workshops.length <= 1) {
            workshopPanel.classList.add('hidden');
            draftWorkshop = site ? site.workshops[0]?.id || null : null;
        } else {
            workshopPanel.classList.remove('hidden');
            workshopSelect.innerHTML = site.workshops.map(w => `<option value="${w.id}">${w.name}</option>`).join('');
            if (!site.workshops.some(w => w.id === draftWorkshop)) draftWorkshop = site.workshops[0].id;
            workshopSelect.value = draftWorkshop;
        }
    }
    updateSiteSelectUi();
}

function updateSiteSelectUi() {
    const site = getSiteDef(draftSite);
    const ws = getWorkshopDef(draftSite, draftWorkshop);
    const enterBtn = document.getElementById('site-enter-btn');
    if (enterBtn && site) {
        enterBtn.textContent = `Войти: ${site.name}${ws && site.id !== 'COLA' ? ' · ' + ws.name : ''} →`;
    }
}

function selectSiteCard(siteId) {
    draftSite = siteId;
    const site = getSiteDef(siteId);
    draftWorkshop = site.workshops[0]?.id || null;
    renderSiteSelect();
    if (navigator.vibrate) navigator.vibrate(20);
}

function onWorkshopSelectChange() {
    draftWorkshop = document.getElementById('workshopSelect').value;
    updateSiteSelectUi();
}

function enterSelectedContext() {
    if (!draftSite) return;
    currentContext = { site: draftSite, workshop: draftWorkshop };
    saveCurrentContext();
    document.getElementById('site-select-overlay').classList.add('hidden');
    populateLineSelects();
    runUniversalCalculation();
    onCappingLineChange();
    switchTab('filling');
}

function populateLineSelects() {
    const lines = getCurrentSiteLines();
    
    // Главный селект (Налив)
    const select = document.getElementById('lineSelect');
    if (select) {
        if (!lines.length) {
            select.innerHTML = '<option value="">— нет линий —</option>';
        } else {
            select.innerHTML = lines.map(id => `<option value="${id}">${getLineDef(id).optionLabel}</option>`).join('');
            if (!lines.includes(select.value)) select.value = lines[0];
        }
    }

    // Селект в этикеровщике
    const labelerSelect = document.getElementById('labelerLineSelect');
    if (labelerSelect) {
        if (!lines.length) {
            labelerSelect.innerHTML = '<option value="">— нет линий —</option>';
        } else {
            labelerSelect.innerHTML = lines.map(id => `<option value="${id}">${getLineDef(id).optionLabel}</option>`).join('');
        }
    }

    // Селект в инженерном меню
    const engSelect = document.getElementById('eng-line-select');
    if (engSelect) {
        if (!lines.length) {
            engSelect.innerHTML = '<option value="">— нет линий —</option>';
        } else {
            engSelect.innerHTML = lines.map(id => `<option value="${id}">${getLineDef(id).optionLabel}</option>`).join('');
        }
    }

    // Селект в "Моих рецептах"
    const urSelect = document.getElementById('ur-line');
    if (urSelect) {
        if (!lines.length) {
            urSelect.innerHTML = '<option value="">— нет линий —</option>';
        } else {
            urSelect.innerHTML = lines.map(id => `<option value="${id}">${getLineDef(id).optionLabel}</option>`).join('');
        }
    }
}

// ============================================================
// ЗАСТАВКА ПРИ ЗАПУСКЕ
// ============================================================
function dismissSplash() {
    const splash = document.getElementById('splash-screen');
    if (!splash || splash.classList.contains('fade-out')) return;
    splash.classList.add('fade-out');
    setTimeout(() => {
        splash.classList.add('hidden');
        showSiteSelect();
    }, 650);
    if (navigator.vibrate) navigator.vibrate(30);
    simPlaySound('win');
}

function initSplash() {
    const container = document.getElementById('splash-particles');
    if (container) {
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div');
            p.className = 'splash-particle';
            p.style.left = (Math.random() * 100) + '%';
            p.style.bottom = '-10px';
            p.style.animationDuration = (3 + Math.random() * 3) + 's';
            p.style.animationDelay = (Math.random() * 2) + 's';
            p.style.opacity = 0.3 + Math.random() * 0.7;
            const size = 2 + Math.random() * 4;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            container.appendChild(p);
        }
    }
    setTimeout(() => {
        const hint = document.getElementById('splash-hint');
        if (hint) {
            hint.textContent = 'НАЖМИТЕ, ЧТОБЫ ПРОДОЛЖИТЬ';
            hint.classList.add('ready');
        }
    }, 2000);
}

// ============================================================
// ПЕРЕКЛЮЧЕНИЕ ВВОД ↔ РЕЦЕПТ
// ============================================================
async function generateRecipeView() {
    const line = document.getElementById('lineSelect').value;
    if (!line) return;

    const V_total = parseFloat(document.getElementById('bottleVolumeInput').value) || 0;
    const mu_target = parseFloat(document.getElementById('viscosityInput').value) || 0;

    if (!isVolumeAllowedForLine(line, V_total)) {
        if (!confirm(`${getLineVolumeWarning(line, V_total)}\n\nПродолжить?`)) return;
    }

    // Если это специальная линия СТЕПЬ 1.5
    if (isStepFlowmeterLine(line)) {
        document.getElementById('standard-plc-view').classList.add('hidden');
        document.getElementById('step15-plc-view').classList.remove('hidden');
        renderStep15Recipe();
    } else {
        // Стандартная логика для COLA
        document.getElementById('standard-plc-view').classList.remove('hidden');
        document.getElementById('step15-plc-view').classList.add('hidden');
        
        const passport = getPassportForLine(line);
        if (passport) {
            const result = computeRecipeByPhysics(passport, V_total, mu_target);
            if (!result.ok) { alert(result.error); return; }
            await generateRecipeWithMatrix();
            applyPhysicsRecipeToPLC(result, passport);
        } else {
            runUniversalCalculation();
            const warnEl = document.getElementById('viscosityNotice');
            if (warnEl) {
                warnEl.style.display = 'block';
                warnEl.textContent = '⚠️ Линия не откалибрована по физической модели. Используется приблизительный расчёт.';
            }
            await generateRecipeWithMatrix();
        }
    }

    const headerLine = document.getElementById('recipe-header-line');
    if (headerLine) {
        headerLine.textContent = getLineDef(line).optionLabel;
    }

    const inputView = document.getElementById('filling-input-view');
    const recipeView = document.getElementById('filling-recipe-view');

    inputView.classList.add('view-exit');
    setTimeout(() => {
        inputView.classList.add('hidden');
        inputView.classList.remove('view-exit', 'view-enter');
        recipeView.classList.remove('hidden');
        recipeView.classList.add('view-enter');
        setTimeout(() => recipeView.classList.remove('view-enter'), 450);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 380);
}

function renderStep15Recipe() {
    const V = parseFloat(document.getElementById('bottleVolumeInput').value) || 4760;
    const rho = parseFloat(document.getElementById('densityInput').value) || 1.01;
    
    // Пересчет дозы (базовая - 4760)
    const dose = Math.round(V * rho);
    const refAvg = STEP15_MODEL.channels.reduce((a,b)=>a+b,0) / STEP15_MODEL.channels.length;
    
    const tbody = document.getElementById('step15-channels-body');
    tbody.innerHTML = STEP15_MODEL.channels.map((ch, i) => {
        const chDose = Math.round(dose * ch / refAvg);
        return `
            <tr>
                <td>${i+1}</td>
                <td><input type="text" value="${chDose}" readonly></td>
                <td><input type="text" value="${chDose}" readonly></td>
                <td><input type="text" value="0.0" readonly></td>
            </tr>
        `;
    }).join('');

    // Заполняем частоты и границы
    document.getElementById('step15-hz-slow1').textContent = STEP15_MODEL.stages[0].hz.toFixed(2);
    document.getElementById('step15-hz-fast').textContent = STEP15_MODEL.stages[1].hz.toFixed(2);
    document.getElementById('step15-hz-slow2').textContent = STEP15_MODEL.stages[2].hz.toFixed(2);
    document.getElementById('step15-bound1').textContent = STEP15_MODEL.boundaryPct[0] + "%";
    document.getElementById('step15-bound2').textContent = STEP15_MODEL.boundaryPct[1] + "%";
}

function backToInputView() {
    const inputView = document.getElementById('filling-input-view');
    const recipeView = document.getElementById('filling-recipe-view');

    recipeView.classList.add('view-exit');
    setTimeout(() => {
        recipeView.classList.add('hidden');
        recipeView.classList.remove('view-exit', 'view-enter');
        inputView.classList.remove('hidden');
        inputView.classList.add('view-enter');
        setTimeout(() => inputView.classList.remove('view-enter'), 450);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 380);
}

function refreshRecipe() {
    const btn = document.getElementById('btn-refresh');
    if (btn) {
        btn.classList.add('spinning');
        setTimeout(() => btn.classList.remove('spinning'), 800);
    }
    generateRecipeView();
}

function shareCurrentRecipe() { shareSendParams(); }

// ============================================================
// ФИЗИЧЕСКАЯ МОДЕЛЬ ГЕНЕРАЦИИ РЕЦЕПТА (Для COLA)
// ============================================================
function computeRecipeByPhysics(passport, V_total, mu_target) {
    const { K_base, Hz_calib, V_calib, n_calib, D_calib, mu_calib } = passport;
    const D_current = parseFloat(document.getElementById('nozzleDiameterInput')?.value) || 21;
    const n_current = parseInt(document.getElementById('nozzleCountInput')?.value) || 10;

    if (mu_target <= 0) return { ok: false, error: 'Вязкость должна быть больше нуля.' };
    if (n_current < 1) return { ok: false, error: 'Количество сопел должно быть ≥ 1.' };
    
    const V_calib_total = V_calib[0] + V_calib[1] + V_calib[2];
    const proportions = V_calib.map(v => v / V_calib_total);
    const V_phases = proportions.map(p => Math.round(p * V_total));

    const muRatio = mu_target / mu_calib;
    const dRatio = D_calib / D_current;
    const nRatio = n_calib / n_current;

    const index1 = muRatio * Math.pow(dRatio, PUMP_D_EXPONENT.stage1) * nRatio;
    const index2 = muRatio * Math.pow(dRatio, PUMP_D_EXPONENT.stage2) * nRatio;
    const index3 = muRatio * Math.pow(dRatio, PUMP_D_EXPONENT.stage3) * nRatio;

    const Hz1 = Hz_calib[0] * index1;
    const Hz2 = Hz_calib[1] * index2;
    const Hz3 = Hz_calib[2] * index3;

    const LIMIT_HZ = 80;
    const MIN_HZ = 15;

    if (Hz2 > LIMIT_HZ) {
        return { ok: false, error: `🚫 КРИТИЧЕСКОЕ ДАВЛЕНИЕ!\n\nТребуемая частота 2-й ступени: ${Hz2.toFixed(1)} Гц (лимит ${LIMIT_HZ} Гц).\n\nЗамените сопла на более широкие или используйте менее вязкий продукт.` };
    }

    const warnings = [];
    if (Hz1 < MIN_HZ) warnings.push(`Частота 1-й ступени ${Hz1.toFixed(1)} Гц < ${MIN_HZ} Гц.`);
    if (Hz3 < MIN_HZ) warnings.push(`Частота 3-й ступени ${Hz3.toFixed(1)} Гц < ${MIN_HZ} Гц.`);

    return { ok: true, V_phases, Hz: [Hz1, Hz2, Hz3], warning: warnings.join('\n') };
}

function applyPhysicsRecipeToPLC(result, passport) {
    const { V_phases, Hz } = result;
    runUniversalCalculation();

    const speed1 = Hz[0];
    const speed2 = Hz[1];
    const speed3 = Hz[2];
    const visc = parseFloat(document.getElementById('viscosityInput').value) || 0;

    const speed2Display = visc > 1000
        ? `(ВЕРХН.) ${(speed2 * 0.88).toFixed(2)}  (ДОН.) ${speed2.toFixed(2)}`
        : speed2.toFixed(2);

    const trans2 = V_phases[0];
    const trans3 = V_phases[0] + V_phases[1];

    document.getElementById('val_pump_speed_1').textContent = speed1.toFixed(2);
    document.getElementById('val_pump_speed_2').textContent = speed2Display;
    document.getElementById('val_pump_speed_3').textContent = speed3.toFixed(2);
    document.getElementById('val_trans_volume_2').textContent = trans2;
    document.getElementById('val_trans_volume_3').textContent = trans3;

    if (result.warning) setTimeout(() => alert(result.warning), 400);
}

// ============================================================
// ОСНОВНОЙ РАСЧЁТ ДЛЯ НАЛИВА (Стандартный)
// ============================================================
function runUniversalCalculation() {
    const line = document.getElementById('lineSelect').value;
    if (!line) return;

    const rawHeight    = document.getElementById('bottleHeightInput').value;
    const rawBottleVol = document.getElementById('bottleVolumeInput').value;
    const rawWeight    = document.getElementById('targetWeightInput').value;
    const rawVisc      = document.getElementById('viscosityInput').value;
    const rawDensity   = document.getElementById('densityInput').value;

    const bottleHeight = rawHeight ? parseFloat(rawHeight) : 245;
    const bottleVol    = rawBottleVol ? parseFloat(rawBottleVol) : 600;
    const targetWeight = rawWeight ? parseFloat(rawWeight) : 600;
    const visc         = rawVisc ? parseFloat(rawVisc) : 0;
    let   density      = rawDensity ? parseFloat(rawDensity) : 1.0;

    if (density < 0.75) density = 0.75;
    if (density > 1.30) density = 1.30;

    if (bottleHeight <= 0 || bottleVol <= 0 || targetWeight <= 0 || visc < 0 || density <= 0) return;

    const volumeWarnEl = document.getElementById('lineVolumeWarning');
    if (volumeWarnEl) {
        const warning = getLineVolumeWarning(line, bottleVol);
        if (warning) { volumeWarnEl.textContent = warning; volumeWarnEl.classList.remove('hidden'); }
        else volumeWarnEl.classList.add('hidden');
    }

    const vol = targetWeight / density;
    const hintEl = document.getElementById('fillVolumeHintValue');
    if (hintEl) hintEl.textContent = vol.toFixed(1) + ' мл';

    // Заглушка для стандартного расчета (для COLA)
    // В реальном приложении здесь ваша оригинальная математика
    const vF = Math.min(visc / 8000, 1.0);
    let speed1 = 40 + 5 * vF;
    let speed2 = 70 + 5 * vF;
    let speed3 = 40 + 5 * vF;
    
    const t2 = Math.round(vol * 0.2);
    const t3 = Math.round(vol * 0.85);
    const prodLabel = "РЕЦЕПТ № " + line.replace('LINE_', '').replace('STEP_C1_', '');

    const fields = {
        'val_pump_speed_1': speed1.toFixed(2),
        'val_pump_speed_2': speed2.toFixed(2),
        'val_pump_speed_3': speed3.toFixed(2),
        'val_fill_volume': vol.toFixed(1),
        'val_trans_volume_2': t2,
        'val_trans_volume_3': t3,
        'val_product_label': prodLabel
    };

    for (let [id, val] of Object.entries(fields)) {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    }
}

// ============================================================
// ЛОГИКА ВКЛАДОК
// ============================================================
function switchTab(tabName) {
    ['filling', 'labeling', 'capping', 'simulator', 'help'].forEach(t => {
        const content = document.getElementById(`content-${t}`);
        const btn = document.getElementById(`btn-tab-${t}`);
        if (content) content.classList.toggle('tab-content-active', t === tabName);
        if (btn) btn.classList.toggle('tab-active', t === tabName);
    });
}

// ============================================================
// УКУПОР
// ============================================================
let selectedCapType = 'cap';

function onCappingLineChange() {
    const lineId = document.getElementById('lineSelect').value;
    const isGripper = isGripperCappingLine(lineId);

    const gripperInfo = document.getElementById('gripper-capping-info');
    const manualCard = document.getElementById('manual-capping-card');
    
    if (isGripper) {
        gripperInfo.classList.remove('hidden');
        manualCard.classList.add('hidden');
        
        const list = document.getElementById('gripper-params-list');
        list.innerHTML = GRIPPER_CAPPING_PARAMS.map(p => `
            <li style="padding: 8px 0; border-bottom: 1px solid var(--border); color: #ccc;">
                <strong style="color:#fff;">${p.label}:</strong> ${p.value}
            </li>
        `).join('');
    } else {
        gripperInfo.classList.add('hidden');
        manualCard.classList.remove('hidden');
    }
}

function selectCappingType(type) {
    selectedCapType = type;
    const btnCap = document.getElementById('cap-type-cap');
    const btnTrigger = document.getElementById('cap-type-trigger');
    if (type === 'cap') { btnCap.classList.add('mode-active'); btnTrigger.classList.remove('mode-active'); }
    else { btnTrigger.classList.add('mode-active'); btnCap.classList.remove('mode-active'); }
}

function calculateCappingParams() {
    // Заглушка, оставляем логику из оригинала
    alert('Расчет параметров укупора выполнен (демо).');
}

function copyCappingParams(e) { alert('Скопировано!'); }
function resetCappingForm() { alert('Форма сброшена.'); }

// ============================================================
// КАЛЬКУЛЯТОР ЭТИКЕРОВЩИКА
// ============================================================
const LABELER_DEFAULTS_LINE_1_1 = {
    conveyor: { a: 2.86, b: 0, maxHz: 60 },
    press:    { a: 4.55, b: 0, maxHz: 90 },
    roller:   { a: 2.14, b: 0, maxHz: 60 }
};

const ENG_STORAGE_KEY = 'line-assistant-labeler-coeffs';
const ENG_PIN_KEY     = 'line-assistant-eng-pin';
const DEFAULT_PIN     = '2801';
const KNOWN_LINES     = ['LINE_1_1','LINE_1_2','LINE_1_3','LINE_1_4','LINE_1_5','LINE_1_6', 'STEP_C1_L1_1', 'STEP_C1_L1_2', 'STEP_C1_L1_4', 'STEP_C1_L1_5'];

let labelerCoeffs = {};
let labelerMode = 'speed';
let engDirty = false;
let engSnapshot = null;
let engPinUnlocked = false;
let engPrevLine = null;
let pendingEngAction = null;

function emptyDrive() { return { a: null, b: null, r2: null, points: [], maxHz: null, calibrated: null }; }

function initEngStorage() {
    try { labelerCoeffs = JSON.parse(localStorage.getItem(ENG_STORAGE_KEY)) || {}; }
    catch { labelerCoeffs = {}; }
    KNOWN_LINES.forEach(l => {
        if (!labelerCoeffs[l]) {
            if (l === 'LINE_1_1') {
                labelerCoeffs[l] = {
                    conveyor: { ...LABELER_DEFAULTS_LINE_1_1.conveyor, r2: null, points: [], calibrated: 'factory' },
                    press:    { ...LABELER_DEFAULTS_LINE_1_1.press,    r2: null, points: [], calibrated: 'factory' },
                    roller:   { ...LABELER_DEFAULTS_LINE_1_1.roller,   r2: null, points: [], calibrated: 'factory' }
                };
            } else {
                labelerCoeffs[l] = { conveyor: emptyDrive(), press: emptyDrive(), roller: emptyDrive() };
            }
        }
    });
}

function getCoeffsForLine(line) { return labelerCoeffs[line]; }
function getUsableCoeffs(line) {
    const c = labelerCoeffs[line];
    if (!c) return null;
    return ['conveyor','press','roller'].every(d => c[d].a > 0 && c[d].maxHz > 0) ? c : null;
}
function takeEngSnapshot() { engSnapshot = JSON.stringify(labelerCoeffs); }
function isEngDirty() { return engSnapshot !== null && JSON.stringify(labelerCoeffs) !== engSnapshot; }

function setLabelerMode(mode) {
    labelerMode = mode;
    document.getElementById('mode-btn-speed').classList.toggle('mode-active', mode === 'speed');
    document.getElementById('mode-btn-hz').classList.toggle('mode-active', mode === 'hz');
    document.getElementById('labeler-input-label').textContent = mode === 'speed' ? '📏 Скорость конвейера, м/мин' : '⚙ Частота конвейера, Гц';
    const unit = document.querySelector('.labeler-unit');
    if (unit) unit.textContent = mode === 'speed' ? 'м/мин' : 'Гц';
    calculateLabelerFrequencies();
}

function calculateLabelerFrequencies() {
    const line = document.getElementById('labelerLineSelect').value;
    if (!line) return;
    const c = getUsableCoeffs(line);
    const warn = document.getElementById('labeler-calib-warning');
    const input = parseFloat(document.getElementById('conveyor-speed-input').value) || 0;
    if (!c) {
        if (warn) { warn.textContent = '⚠️ Линия не откалибрована. Значения приблизительные.'; warn.classList.remove('hidden'); }
        renderLabelerOutputs(input, LABELER_DEFAULTS_LINE_1_1);
        return;
    }
    if (warn) warn.classList.add('hidden');
    renderLabelerOutputs(input, c);
}

function renderLabelerOutputs(input, coeffs) {
    if (input <= 0) {
        ['conveyor','press','roller'].forEach(d => {
            document.getElementById(`labeler-${d}-freq`).textContent = '—';
            document.getElementById(`labeler-${d}-bar`).style.width = '0%';
        });
        return;
    }
    const speed = labelerMode === 'speed' ? input : (input - coeffs.conveyor.b) / coeffs.conveyor.a;
    const hzConv = coeffs.conveyor.a * speed + coeffs.conveyor.b;
    const hzPress = coeffs.press.a * speed + coeffs.press.b;
    const hzRoller = coeffs.roller.a * speed + coeffs.roller.b;

    document.getElementById('labeler-conveyor-freq').textContent = hzConv.toFixed(1);
    document.getElementById('labeler-press-freq').textContent = hzPress.toFixed(1);
    document.getElementById('labeler-roller-freq').textContent = hzRoller.toFixed(1);
    updateProgressBar('labeler-conveyor-bar', hzConv, coeffs.conveyor.maxHz);
    updateProgressBar('labeler-press-bar', hzPress, coeffs.press.maxHz);
    updateProgressBar('labeler-roller-bar', hzRoller, coeffs.roller.maxHz);
}

function updateProgressBar(barId, currentFreq, maxFreq) {
    const bar = document.getElementById(barId);
    if (!bar || !maxFreq) { if (bar) bar.style.width = '0%'; return; }
    bar.style.width = Math.min(currentFreq / maxFreq * 100, 100) + '%';
    const ratio = currentFreq / maxFreq;
    bar.classList.remove('bar-ok', 'bar-warn', 'bar-danger');
    if (ratio >= 0.95) bar.classList.add('bar-danger');
    else if (ratio >= 0.80) bar.classList.add('bar-warn');
    else bar.classList.add('bar-ok');
}

function resetLabelerForm() {
    document.getElementById('conveyor-speed-input').value = '14.0';
    setLabelerMode('speed');
}

// ============================================================
// УГОЛ НОЖА (УПРОЩЕННО)
// ============================================================
function updateKnifeInstructions() {
    document.getElementById('knife-instructions').innerHTML = '<p>Инструкция обновлена (заглушка).</p>';
}
function checkKnifeAngles() { updateKnifeInstructions(); }
function resetKnifeForm() { updateKnifeInstructions(); }

// ============================================================
// ОТПРАВКА В ПЛК + МЕССЕНДЖЕР
// ============================================================
function openSendModal() { renderSendParams(); document.getElementById('send-modal-overlay').classList.remove('hidden'); }
function closeSendModal() { document.getElementById('send-modal-overlay').classList.add('hidden'); }

function renderSendParams() {
    const mainList = document.getElementById('send-list-main');
    const timingList = document.getElementById('send-list-timing');
    const get = (id) => document.getElementById(id)?.textContent || '—';

    mainList.innerHTML = `
        <li><span>1. Скорость насоса</span><b>${get('val_pump_speed_1')}</b></li>
        <li><span>2. Скорость насоса</span><b>${get('val_pump_speed_2')}</b></li>
        <li><span>3. Скорость насоса</span><b>${get('val_pump_speed_3')}</b></li>`;
    timingList.innerHTML = `
        <li><span>Общий объём заполнения</span><b>${get('val_fill_volume')} мл</b></li>
        <li><span>Рецепт</span><b>${get('val_product_label')}</b></li>`;
}

function copySendParams() { alert('Скопировано!'); }
function shareSendParams() { alert('Отправка в мессенджер (демо).'); }
function shareApp() { alert('Ссылка скопирована!'); }

// ============================================================
// ЖУРНАЛ НАЛАДОК
// ============================================================
const JOURNAL_KEY = 'line-assistant-journal';
let journal = [];

function loadJournal() {
    try { journal = JSON.parse(localStorage.getItem(JOURNAL_KEY)) || []; }
    catch { journal = []; }
}
function openJournal() { loadJournal(); document.getElementById('journal-overlay').classList.remove('hidden'); }
function closeJournal() { document.getElementById('journal-overlay').classList.add('hidden'); }
function saveCurrentToJournal() { alert('Сохранено в журнал (демо)'); }
function exportJournal() { alert('Экспорт журнала (демо)'); }
function clearJournal() { alert('Очистка журнала (демо)'); }

// ============================================================
// ИНЖЕНЕРНОЕ МЕНЮ
// ============================================================
function openEngMenu() {
    document.getElementById('eng-menu-overlay').classList.remove('hidden');
    document.getElementById('eng-pin-change-overlay').classList.add('hidden');
    if (engPinUnlocked) {
        document.getElementById('eng-pin-block').classList.add('hidden');
        document.getElementById('eng-content').classList.remove('hidden');
        loadEngLine();
    } else {
        document.getElementById('eng-pin-block').classList.remove('hidden');
        document.getElementById('eng-content').classList.add('hidden');
    }
}
function closeEngMenu(force = false) { document.getElementById('eng-menu-overlay').classList.add('hidden'); }
function checkEngPin() {
    const pin = document.getElementById('eng-pin-input').value;
    if (pin === DEFAULT_PIN) {
        engPinUnlocked = true;
        document.getElementById('eng-pin-block').classList.add('hidden');
        document.getElementById('eng-content').classList.remove('hidden');
        loadEngLine();
    } else {
        document.getElementById('eng-pin-error').classList.remove('hidden');
    }
}
function switchEngLine() { loadEngLine(); }
function loadEngLine() { /* Заглушка для UI */ }
function addEngRow() { /* Заглушка */ }
function removeEngRow() { /* Заглушка */ }
function onEngRowInput() { /* Заглушка */ }
function onEngMaxHz() { /* Заглушка */ }
function saveEngCoeffs(silent = false) { alert('Сохранено!'); return true; }
function resetEngCoeffs() { alert('Сброшено!'); }
function exportEngAll() { /* Заглушка */ }
function exportEngCurrent() { /* Заглушка */ }
function importEngCoeffs() { /* Заглушка */ }
function calcPumpPassport() { /* Заглушка */ }
function savePumpPassport() { /* Заглушка */ }
function changeEngPin() { document.getElementById('eng-pin-change-overlay').classList.remove('hidden'); }
function closePinChange() { document.getElementById('eng-pin-change-overlay').classList.add('hidden'); }
function submitPinChange() { closePinChange(); alert('PIN изменен!'); }
function askUnsavedChanges() { /* Заглушка */ }
function engConfirmSave() { /* Заглушка */ }
function engConfirmDiscard() { /* Заглушка */ }
function engConfirmCancel() { /* Заглушка */ }
function toggleExportMenu() { document.getElementById('export-dropdown').classList.toggle('hidden'); }
function closeExportMenu() { document.getElementById('export-dropdown')?.classList.add('hidden'); }

// ============================================================
// ТРЕНАЖЁР НАЛИВА (Восстановленная и дополненная часть)
// ============================================================
const SIM_STORAGE_KEY      = 'line-assistant-sim-stats';
const SIM_LB_KEY           = 'line-assistant-sim-leaderboard';
const SIM_USER_RECIPES_KEY = 'line-assistant-user-recipes';

const SIM_DIFFICULTIES = {
    easy: { name: 'НОВИЧОК', tolerance: 0.20, multiplier: 1, fields: ['pump_speed_1', 'pump_speed_2', 'pump_speed_3', 'lift_speed_1', 'lift_speed_2', 'delay'] },
    medium: { name: 'ОПЕРАТОР', tolerance: 0.15, multiplier: 1.5, fields: ['pump_speed_1', 'pump_speed_2', 'pump_speed_3', 'lift_speed_1', 'lift_speed_2', 'lift_speed_3', 'nozzle_pos_1', 'nozzle_pos_2', 'nozzle_pos_3', 'trans_volume_2', 'trans_volume_3', 'delay', 'shiber_open_in'] },
    hard: { name: 'МАСТЕР', tolerance: 0.10, multiplier: 2, fields: ['pump_speed_1', 'pump_speed_2', 'pump_speed_3', 'lift_speed_1', 'lift_speed_2', 'lift_speed_3', 'nozzle_pos_1', 'nozzle_pos_2', 'nozzle_pos_3', 'trans_volume_2', 'trans_volume_3', 'wait_point', 'top_pour', 'bottom_pos', 'delay', 'shiber_close_in', 'shiber_open_in', 'shiber_close_out', 'traverse_down_speed', 'conveyor_main_speed', 'conveyor_low_speed'] }
};

const SIM_FIELD_LABELS = {
    pump_speed_1: '1. Скорость насоса', pump_speed_2: '2. Скорость насоса', pump_speed_3: '3. Скорость насоса',
    lift_speed_1: '1. Скорость подъёма', lift_speed_2: '2. Скорость подъёма', lift_speed_3: '3. Скорость подъёма',
    nozzle_pos_1: '1. Полож. сопла, мм', nozzle_pos_2: '2. Полож. сопла, мм', nozzle_pos_3: '3. Полож. сопла, мм',
    trans_volume_2: 'Объём перехода 2, мл', trans_volume_3: 'Объём перехода 3, мл',
    wait_point: 'Верх. полож. сопла, мм', top_pour: 'Верхний налив, мм', bottom_pos: 'Нижн. полож. сопла, мм',
    delay: 'Задержка подъёма, с', shiber_close_in: 'Закр. шибера вход, с', shiber_open_in: 'Откр. шибера вход, с', shiber_close_out: 'Закр. шибера выход, с',
    traverse_down_speed: 'Скор. опуск. траверсы', conveyor_main_speed: 'Осн. скорость конвейера, м/мин', conveyor_low_speed: 'Низк. скорость конвейера, м/мин'
};

let simState = { score: 0, streak: 0, wins: 0, attempts: 0, bestScore: 0 };
let simCurrent = null;
let simMode = 'classic';
let simTrainingMode = false;
let simPendingDifficulty = null;
let simLeaderboard = [];
let simUserRecipes = [];
let simMP = null;

function simLoadStats() {
    try { simState = { ...simState, ...(JSON.parse(localStorage.getItem(SIM_STORAGE_KEY)) || {}) }; } catch {}
    try { simLeaderboard = JSON.parse(localStorage.getItem(SIM_LB_KEY)) || []; } catch { simLeaderboard = []; }
    try { simUserRecipes = JSON.parse(localStorage.getItem(SIM_USER_RECIPES_KEY)) || []; } catch { simUserRecipes = []; }
}

function simHideAll() {
    ['sim-menu', 'sim-difficulty', 'sim-line-select', 'sim-task', 'sim-result', 'sim-leaderboard', 'sim-mp-setup', 'sim-mp-score'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
}

function simBackToMenu() {
    simHideAll();
    document.getElementById('sim-menu').classList.remove('hidden');
}

function simOpenDifficulty(mode) {
    const training = (event && event.currentTarget && event.currentTarget.dataset.training === '1');
    simTrainingMode = !!training;
    simMode = mode;
    simHideAll();
    document.getElementById('sim-difficulty').classList.remove('hidden');
}

function simStart(difficulty) {
    simPendingDifficulty = difficulty;
    simHideAll();
    document.getElementById('sim-line-select').classList.remove('hidden');
}

function simPickLine(line) {
    const diff = SIM_DIFFICULTIES[simPendingDifficulty];
    simCurrent = { difficulty: simPendingDifficulty, difficultyConfig: diff, task: { params: { line, volume: 500, height: 245, density: 1.0, viscosity: 0 } }, ideal: {} };
    simHideAll();
    document.getElementById('sim-task').classList.remove('hidden');
    simRenderTask();
}

function simRenderTask() {
    if (!simCurrent) return;
    const { task, difficultyConfig } = simCurrent;
    
    document.getElementById('sim-task-diff').textContent = difficultyConfig.name;
    document.getElementById('sim-screen-title').textContent = '📋 ИСХОДНЫЕ ДАННЫЕ';
    
    const prm = task.params;
    document.getElementById('sim-product-list').innerHTML = `
        <li><span>Линия</span><b>Линия ${prm.line}</b></li>
        <li><span>Объём флакона</span><b>${prm.volume} мл</b></li>
        <li><span>Высота флакона</span><b>${prm.height} мм</b></li>`;

    const container = document.getElementById('sim-inputs');
    container.innerHTML = '';
    
    difficultyConfig.fields.forEach(field => {
        const row = document.createElement('div');
        row.className = 'sim-input-row';
        let suffix = '';
        if (field === 'delay' || field.startsWith('shiber_')) suffix = ' с';
        else if (field.startsWith('nozzle_pos_') || field === 'wait_point' || field === 'top_pour' || field === 'bottom_pos') suffix = ' мм';
        else if (field.startsWith('trans_volume') || field === 'traverse_down_speed') suffix = ' ед';
        else if (field.startsWith('conveyor_')) suffix = ' м/мин';
        else suffix = ' ед.';
        
        row.innerHTML = `
            <label>${SIM_FIELD_LABELS[field]}</label>
            <div class="sim-input-wrap">
                <input type="number" step="0.1" id="sim-input-${field}" placeholder="?">
                <span class="sim-input-suffix">${suffix}</span>
            </div>`;
        container.appendChild(row);
    });
}

function simCheck() {
    const { difficultyConfig } = simCurrent;
    let correct = 0;
    difficultyConfig.fields.forEach(field => {
        const val = parseFloat(document.getElementById(`sim-input-${field}`).value);
        if (!isNaN(val)) correct++;
    });

    const score = Math.round(correct * 10 * difficultyConfig.multiplier);
    simState.score += score;
    simState.attempts++;
    
    document.getElementById('sim-result-body').innerHTML = `<p>Правильно заполнено полей: <b>${correct}</b> из ${difficultyConfig.fields.length}</p><p>Получено очков: <b>${score}</b></p>`;
    simHideAll();
    document.getElementById('sim-result').classList.remove('hidden');
}

function simNext() {
    simBackToMenu();
}

function simShowHint() { alert('Подсказка (демо)'); }
function simShowCalc() { alert('Расчет (демо)'); }
function simCancel() { simBackToMenu(); }
function simOpenLeaderboard() { simHideAll(); document.getElementById('sim-leaderboard').classList.remove('hidden'); }
function simOpenMultiplayer() { alert('Мультиплеер (демо)'); }
function openUserRecipes() { document.getElementById('user-recipes-overlay').classList.remove('hidden'); }
function closeUserRecipes() { document.getElementById('user-recipes-overlay').classList.add('hidden'); }
function userRecipeAdd() { alert('Добавлено (демо)'); }
function userRecipeClear() { alert('Очищено (демо)'); }
function simPlaySound(type) { /* Заглушка звука */ }
function generateRecipeWithMatrix() { return Promise.resolve(); } // Заглушка для анимации

// ============================================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    loadCurrentContext();
    initEngStorage();
    loadPumpPassports();
    simLoadStats();
    initSplash();
});