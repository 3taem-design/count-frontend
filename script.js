// المتغيرات العامة لإدارة اللعبة
let players = []; 
let teams = []; // لتخزين الفرق في لعبة الدومينو [{ id: 1, name: 'أحمد + خالد', score: 0 }]
let currentRound = 1;
let gameType = 'generic';
let maxPoints = 9999; 
let defaultPlayerCount = 4;

// التحكم في ظهور الحقول بناءً على نوع اللعبة المختارة
function toggleGameFields() {
    const type = document.getElementById('gameType').value;
    const eliminationZone = document.getElementById('elimination-zone');
    
    if (type === 'hareeq') {
        eliminationZone.style.display = 'block';
    } else {
        eliminationZone.style.display = 'none';
    }
}

// الانتقال لخطوة إدخال أسماء اللاعبين
function goToPlayersStep() {
    gameType = document.getElementById('gameType').value;
    maxPoints = (gameType === 'hareeq') ? (parseInt(document.getElementById('maxPoints').value) || 31) : 9999;

    const container = document.getElementById('players-names-inputs');
    const addPlayerBtn = document.getElementById('addPlayerBtn');
    const stepTitle = document.getElementById('playersStepTitle');
    
    container.innerHTML = ''; 

    if (gameType === 'domino') {
        stepTitle.innerHTML = `<i class="fa-solid fa-people-group"></i> أسماء لاعبي الدومينو (4 لاعبين لتشكيل فريقين):`;
        addPlayerBtn.style.display = 'none'; // الدومينو 4 لاعبين فقط (فريقين)
        
        // توليد 4 خانات واضحة تبيّن توزيع الفرق تلقائياً
        container.innerHTML += `<div style="color:#eccc68; font-size:12px; margin-bottom:5px;">الفريق الأول:</div>`;
        container.innerHTML += createInputRow(1, "اللاعب الأول (فريق 1)");
        container.innerHTML += createInputRow(2, "اللاعب الثاني (فريق 1)");
        container.innerHTML += `<div style="color:#70a1ff; font-size:12px; margin:10px 0 5px 0;">الفريق الثاني:</div>`;
        container.innerHTML += createInputRow(3, "اللاعب الثالث (فريق 2)");
        container.innerHTML += createInputRow(4, "اللاعب الرابع (فريق 2)");
    } else {
        stepTitle.innerHTML = `<i class="fa-solid fa-users"></i> أسماء اللاعبين (أقل عدد 4):`;
        addPlayerBtn.style.display = 'block';
        for (let i = 1; i <= defaultPlayerCount; i++) {
            container.innerHTML += createInputRow(i, `اسم اللاعب ${i}`);
        }
    }

    document.getElementById('step-game-select').style.display = 'none';
    document.getElementById('step-players-input').style.display = 'block';
}

function createInputRow(index, placeholder) {
    return `
        <div class="input-group player-input-row" style="margin-bottom: 10px;">
            <input type="text" class="player-name-field" placeholder="${placeholder}" value="لاعب ${index}">
        </div>
    `;
}

// زر إضافة لاعب جديد (للألعاب العادية والحريق)
function addNewPlayerInput() {
    const container = document.getElementById('players-names-inputs');
    const currentCount = container.getElementsByClassName('player-input-row').length + 1;
    
    const newRow = document.createElement('div');
    newRow.className = 'input-group player-input-row';
    newRow.style.marginBottom = '10px';
    newRow.innerHTML = `<input type="text" class="player-name-field" placeholder="اسم اللاعب ${currentCount}" value="لاعب ${currentCount}">`;
    container.appendChild(newRow);
}

function backToGameSelect() {
    document.getElementById('step-players-input').style.display = 'none';
    document.getElementById('step-game-select').style.display = 'block';
}

// حفظ اللاعبين وتشكيل الفرق إذا كانت اللعبة دومينو
function savePlayersAndGoToRound() {
    const fields = document.getElementsByClassName('player-name-field');
    let tempPlayers = [];

    for (let i = 0; i < fields.length; i++) {
        const name = fields[i].value.trim();
        if (name === '') continue;
        tempPlayers.push({ id: i, name: name, score: 0, eliminated: false });
    }

    if (tempPlayers.length < 4) {
        alert("عذراً، يجب إدخال 4 لاعبين على الأقل!");
        return;
    }

    players = tempPlayers;

    // إعداد نظام الفرق إذا كانت اللعبة دومينو
    if (gameType === 'domino') {
        teams = [
            { id: 1, name: `${players[0].name} + ${players[1].name}`, score: 0 },
            { id: 2, name: `${players[2].name} + ${players[3].name}`, score: 0 }
        ];
        document.getElementById('editPlayersBtn').style.display = 'none'; // إخفاء زر التعديل العشوائي في الدومينو
    } else {
        document.getElementById('editPlayersBtn').style.display = 'block';
    }

    currentRound = 1;
    renderRoundInterface();
    renderGlobalScoreboard();

    document.getElementById('step-players-input').style.display = 'none';
    document.getElementById('step-round-management').style.display = 'block';
    document.getElementById('globalScoreboard').style.display = 'block';
}

// بناء واجهة الجولة (حسب نوع اللعبة: أفراد أو فرق دومينو)
function renderRoundInterface() {
    document.getElementById('roundTitle').innerHTML = `<i class="fa-solid fa-dice"></i> الجولة رقم [ ${currentRound} ]`;
    const grid = document.getElementById('round-players-grid');
    const tip = document.getElementById('roundTip');
    grid.innerHTML = '';

    if (gameType === 'domino') {
        tip.innerText = "سجل النقاط التي حصل عليها كل فريق في نهاية هذه الجولة:";
        teams.forEach(team => {
            grid.innerHTML += `
                <div class="round-player-row" style="display: flex; align-items: center; justify-content: space-between; background: #1e272e; padding: 12px; border-radius: 8px; margin-bottom: 8px; border-right: 4px solid ${team.id === 1 ? '#eccc68' : '#70a1ff'};">
                    <span style="font-weight: 700; color: #fff; font-size:13px;"><i class="fa-solid fa-users-viewfinder"></i> فريق: ${team.name}</span>
                    <input type="number" class="round-team-points-input" data-id="${team.id}" placeholder="نقاط الجولة" style="width: 100px; padding: 6px; text-align: center; border-radius: 5px; border: 1px solid #30363d; background: #0d1117; color: #fff;">
                </div>
            `;
        });
    } else {
        tip.innerText = "اختر اللاعبين المشاركين في هذه الجولة ثم سجل نقاطهم:";
        players.forEach(player => {
            if (player.eliminated) return;
            grid.innerHTML += `
                <div class="round-player-row" style="display: flex; align-items: center; justify-content: space-between; background: #1e272e; padding: 10px; border-radius: 8px; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <input type="checkbox" class="round-active-check" data-id="${player.id}" checked style="width: 18px; height: 18px; accent-color: #2ed573;">
                        <span style="font-weight: 700; color: #fff;">${player.name}</span>
                    </div>
                    <input type="number" class="round-points-input" data-id="${player.id}" placeholder="نقاط الجولة" style="width: 90px; padding: 5px; text-align: center; border-radius: 5px; border: 1px solid #30363d; background: #0d1117; color: #fff;">
                </div>
            `;
        });
    }
}

// حفظ النقاط والانتقال للجولة التالية
function submitRoundPoints() {
    let updatedAny = false;

    if (gameType === 'domino') {
        const inputs = document.getElementsByClassName('round-team-points-input');
        for (let i = 0; i < inputs.length; i++) {
            const tId = parseInt(inputs[i].getAttribute('data-id'));
            const pts = parseInt(inputs[i].value);
            if (!isNaN(pts)) {
                const team = teams.find(t => t.id === tId);
                if (team) {
                    team.score += pts;
                    updatedAny = true;
                }
            }
        }
    } else {
        const checks = document.getElementsByClassName('round-active-check');
        const inputs = document.getElementsByClassName('round-points-input');
        
        for (let i = 0; i < inputs.length; i++) {
            const pId = parseInt(inputs[i].getAttribute('data-id'));
            const isPlaying = Array.from(checks).find(c => parseInt(c.getAttribute('data-id')) === pId).checked;
            
            if (isPlaying) {
                const pts = parseInt(inputs[i].value);
                if (!isNaN(pts)) {
                    const player = players.find(p => p.id === pId);
                    if (player && !player.eliminated) {
                        player.score += pts;
                        updatedAny = true;
                        if (gameType === 'hareeq' && player.score >= maxPoints) {
                            player.eliminated = true;
                        }
                    }
                }
            }
        }
    }

    if (!updatedAny) {
        alert("الرجاء إدخال نقاط الجولة أولاً!");
        return;
    }

    currentRound++;
    renderRoundInterface();
    renderGlobalScoreboard();
}

// بناء لوحة الصدارة التراكمية الشاملة
function renderGlobalScoreboard() {
    const board = document.getElementById('scoreboard-entries');
    board.innerHTML = '';

    if (gameType === 'domino') {
        let sortedTeams = [...teams].sort((a, b) => b.score - a.score);
        sortedTeams.forEach(team => {
            board.innerHTML += `
                <div class="score-row" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid #30363d; margin-bottom: 5px; background: #1c2128; border-radius: 6px;">
                    <div><strong style="color: #fff; font-size: 13px;">👥 فريق: ${team.name}</strong></div>
                    <div style="font-size: 16px; font-weight: 700; color: #2ed573;">${team.score} <span style="font-size: 11px; color: #8b949e;">نقطة</span></div>
                </div>
            `;
        });
    } else {
        let sortedPlayers = [...players].sort((a, b) => a.score - b.score);
        sortedPlayers.forEach(player => {
            let status = player.eliminated ? `<span style="color:#ff4757; font-size:11px;">❌ مستبعد</span>` : `<span style="color:#2ed573; font-size:11px;">🟢 مستمر</span>`;
            let rowBg = player.eliminated ? 'background: #2c1a1d;' : 'background: #1c2128;';
            board.innerHTML += `
                <div class="score-row" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #30363d; margin-bottom: 5px; ${rowBg} border-radius: 6px;">
                    <div><strong style="color: #fff; font-size: 14px;">${player.name}</strong><div>${status}</div></div>
                    <div style="font-size: 16px; font-weight: 700; color: #58a6ff;">${player.score} <span style="font-size: 11px; color: #8b949e;">نقطة</span></div>
                </div>
            `;
        });
    }
}

function backToPlayersInput() {
    const container = document.getElementById('players-names-inputs');
    container.innerHTML = '';
    players.forEach((p, i) => {
        container.innerHTML += createInputRow(i+1, "اسم اللاعب");
    });
    document.getElementById('step-round-management').style.display = 'none';
    document.getElementById('step-players-input').style.display = 'block';
}

// [الزر الأول]: إنهاء اللعبة الحالية والرجوع فوراً لشاشة اختيار نوع اللعبة الثانية
function resetToGameSelect() {
    if (confirm("هل أنت متأكد من إنهاء اللعبة الحالية والعودة للقائمة الرئيسية؟")) {
        players = [];
        teams = [];
        currentRound = 1;
        document.getElementById('step-round-management').style.display = 'none';
        document.getElementById('globalScoreboard').style.display = 'none';
        document.getElementById('step-game-select').style.display = 'block';
    }
}

// [الزر الثاني]: إنهاء اللعبة الحالية مع إبقاء نفس الأسماء، لكن يفتح شاشة توزيع الفريق الثاني فوراً لتبديل رفقاء اللعب!
function endGameAndSwitchTeams() {
    if (confirm("هل تريد إنهاء اللعبة وإعادة تشكيل أو تبديل الفرق بنفس الأسماء؟")) {
        // تصفير النقاط والجولات
        currentRound = 1;
        players.forEach(p => { p.score = 0; p.eliminated = false; });
        teams = [];

        // إعادة فتح واجهة ترتيب الأسماء ليعيد المستخدم ترتيب المقاعد أو تبديل الزملاء بكل أريحية
        const container = document.getElementById('players-names-inputs');
        container.innerHTML = '';
        
        if (gameType === 'domino') {
            container.innerHTML += `<div style="color:#eccc68; font-size:12px; margin-bottom:5px;">إعادة توزيع - الفريق الأول الجديد:</div>`;
            container.innerHTML += `
                <div class="input-group player-input-row" style="margin-bottom: 10px;">
                    <input type="text" class="player-name-field" value="${players[0]?.name || 'لاعب 1'}">
                </div>
                <div class="input-group player-input-row" style="margin-bottom: 10px;">
                    <input type="text" class="player-name-field" value="${players[2]?.name || 'لاعب 3'}">
                </div>
                <div style="color:#70a1ff; font-size:12px; margin:10px 0 5px 0;">إعادة توزيع - الفريق الثاني الجديد:</div>
                <div class="input-group player-input-row" style="margin-bottom: 10px;">
                    <input type="text" class="player-name-field" value="${players[1]?.name || 'لاعب 2'}">
                </div>
                <div class="input-group player-input-row" style="margin-bottom: 10px;">
                    <input type="text" class="player-name-field" value="${players[3]?.name || 'لاعب 4'}">
                </div>
            `;
        } else {
            players.forEach((p, i) => {
                container.innerHTML += `
                    <div class="input-group player-input-row" style="margin-bottom: 10px;">
                        <input type="text" class="player-name-field" value="${p.name}">
                    </div>
                `;
            });
        }

        document.getElementById('step-round-management').style.display = 'none';
        document.getElementById('globalScoreboard').style.display = 'none';
        document.getElementById('step-players-input').style.display = 'block';
    }
}