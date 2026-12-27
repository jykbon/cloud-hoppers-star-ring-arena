'use strict';
const byId = id => document.getElementById(id);
const seats =/*seat-controls*/[];
const keys = seats.map(row => row.keys);
const pairStart = new PairStart();
const boothDefaults = {
    arena: 'frost',
    goal: 'orbit',
    level: 'normal',
    mode: 'duel',
    shared: true,
    special: true,
    starPad: false,
    map: true,
    items: true
};
const text = {
    ko: {
        coop: '협동 vs AI',
        team: '1P 팀전',
        pairs: '2P 팀전',
        goal: '점프해서 <em>별</em>을 상대 골문에 넣어라!',
        start: '방향키로 출발 · ↑ 점프 · 55초 승부',
        duelStart: '1P는 A D W · 2P는 ← → ↑ · 55초 승부',
        tap: '아래 버튼으로 출발 · 55초 승부',
        jump: '점프 ↑',
        left: '왼쪽',
        right: '오른쪽',
        tip: '남이 만든 노란 발판에서 점프하면 더 높이!',
        tipStar: '노란 발판을 먼저 쓰면 높은 점프! 별도 튕겨요',
        tipPlain: '달리며 별을 옆으로 쳐 보세요',
        shared: '공유 탄성',
        starPad: '별 탄성',
        on: '켜짐',
        off: '꺼짐',
        assist: '협동 점프!',
        steal: '가로채기!',
        bounce: '별 점프!',
        blueGoal: '블루 골!',
        redGoal: '코랄 골!',
        draw: '무승부!',
        blueWin: '블루 승리!',
        redWin: '코랄 승리!',
        again: '한 판 더  ↻',
        back: '모드 선택',
        pause: '일시 정지',
        resume: '계속하기',
        reset: '처음으로',
        jumpCount: '강화 점프',
        hits: '별 터치',
        soloKeys: '또는',
        multi: '키보드 2인',
        setup: '대기 중에 변경 가능'
    },
    en: {
        coop: 'Co-op vs AI',
        team: '1P team',
        pairs: '2P teams',
        goal: 'Jump and hit the <em>star</em> into their goal!',
        start: 'Move to start · ↑ to jump · 55 seconds',
        duelStart: '1P uses A D W · 2P uses ← → ↑ · 55 seconds',
        tap: 'Tap a control to start · 55 seconds',
        jump: 'Jump ↑',
        left: 'Left',
        right: 'Right',
        tip: 'Jump from another player’s yellow pad to soar!',
        tipStar: 'Yellow pads boost the next jumper or star!',
        tipPlain: 'Run into the star to send it sideways',
        shared: 'Shared pads',
        starPad: 'Star bounce',
        on: 'ON',
        off: 'OFF',
        assist: 'Team jump!',
        steal: 'Stolen!',
        bounce: 'Star pop!',
        blueGoal: 'BLUE GOAL!',
        redGoal: 'CORAL GOAL!',
        draw: 'Draw!',
        blueWin: 'Blue wins!',
        redWin: 'Coral wins!',
        again: 'Rematch  ↻',
        back: 'Modes',
        pause: 'Paused',
        resume: 'Resume',
        reset: 'Reset',
        jumpCount: 'High jumps',
        hits: 'Star hits',
        soloKeys: 'or',
        multi: '2P keyboard',
        setup: 'Change before kickoff'
    }
};
Object.assign(text.ko, {
    cfgTitle: '경기 설정',
    setupText: '경기 설정',
    difficulty: 'AI 난이도',
    easy: '쉬움',
    normal: '보통',
    hard: '어려움',
    map: '반사 구름',
    items: '아이템',
    wing: '가속',
    shot: '강슛',
    classic: '기본',
    modern: '기본',
    done: '완료',
    itemHelp: '◆ 반사 구름은 별만 튕기고 후반에 낮아져요.\n» 초록은 3.5초 가속 · ϟ 주황은 공중 강슛 1회\n⇈ 남의 발판에서 높이 점프! 별 탄성을 켜면 별이 먼저 쓸 수도 있어요.',
    sky: '반사 구름 등장! 위쪽을 맞혀 튕겨 보세요',
    low: '반사 구름 하강! 낮은 슛으로 틈을 노리세요',
    wingTip: '초록 날개로 3.5초 가속!',
    shotTip: '주황 번개로 공중 강슛 1회!',
    bankHit: '반사!',
    ready: '준비',
    classicLabel: '기본',
    custom: '맞춤'
});
Object.assign(text.en, {
    cfgTitle: 'Match settings',
    setupText: 'Settings',
    difficulty: 'AI skill',
    easy: 'Easy',
    normal: 'Normal',
    hard: 'Hard',
    map: 'Bumpers',
    items: 'Items',
    wing: 'Speed',
    shot: 'Power',
    classic: 'No ice',
    modern: 'Default',
    done: 'Done',
    itemHelp: '◆ Bumpers reflect the star and drop lower late in play.\n» Green speeds you up for 3.5s. ϟ Orange powers one aerial hit.\n⇈ Jump off another player’s pad. Star bounce lets the star use it too.',
    sky: 'Bank the star off the moving clouds!',
    low: 'Lower bumpers! Try a low shot.',
    wingTip: 'Green wings boost speed for 3.5s!',
    shotTip: 'Orange bolts power one aerial hit!',
    bankHit: 'Bank!',
    ready: 'Ready',
    classicLabel: 'Classic',
    custom: 'Custom'
});
Object.assign(text.ko, {
    special: '필살기 · 고무 반사벽',
    empty: '충전 필요',
    active: '방어 중',
    rest: '대기',
    serve: '골 연출 중',
    shield: '반사벽',
    castNow: '준비!',
    instruction: '★ 3개마다 반사벽 1회'
});
Object.assign(text.en, {
    special: 'Rubber wall',
    empty: 'Charge',
    active: 'Active',
    rest: 'Wait',
    serve: 'Kickoff',
    shield: 'Wall',
    castNow: 'READY',
    instruction: '3 hits per wall · stacks'
});
Object.assign(text.ko, {
    loft: '하늘 골!',
    skip: '터널 골!',
    bypass: '반사벽 돌파!',
    soon: '잠시 후 금빛 골문 확장!',
    wide: '마지막 10초 · 금빛 골문 확장!',
    goldCount: '금빛 골',
    saved: '벽 돌파',
    swap: '다른 맵'
});
Object.assign(text.en, {
    loft: 'SKY GOAL!',
    skip: 'SKIP GOAL!',
    bypass: 'PAST THE WALL!',
    soon: 'Gold goals widen soon!',
    wide: 'Final 10s · Wider gold goals!',
    goldCount: 'Gold',
    saved: 'Bypass',
    swap: 'Change map'
});
Object.assign(text.ko, {
    ice: '얼음 블록',
    open: '길 열림!',
    shatter: '관통!',
    shotIce: '관통슛',
    blastGoal: '관통 골!',
    laneGoal: '돌파 골!',
    smash: '강타!',
    pickHint: '위 ϟ 관통슛  /  아래 » 가속  ·  하나만!',
    skillHint: '달리며 점프 직후 별 옆을 치면 관통슛!',
    frostHint: '깨진 얼음은 10초 뒤 돌아와요',
    backHint: '얼음 복구 임박!'
});
Object.assign(text.en, {
    ice: 'Ice gates',
    open: 'OPEN!',
    shatter: 'BREAK!',
    shotIce: 'Drill',
    blastGoal: 'SMASH GOAL!',
    laneGoal: 'GAP GOAL!',
    smash: 'SMASH!',
    pickHint: 'Pick one  ·  ϟ Drill above  /  » Dash below',
    skillHint: 'Run, jump and hit sideways to drill!',
    frostHint: 'Ice returns after 10 seconds',
    backHint: 'Ice returning!'
});
Object.assign(text.ko, {
    ring: '골',
    forecast: '다음',
    high: '위',
    mid: '가운데',
    low: '아래',
    east: '오른쪽',
    west: '왼쪽',
    shift: '링 이동',
    ringHint: '별 테두리 색이 마지막으로 친 팀!',
    arcHint: '반사벽은 별 쪽에서 상대 슛만 막아요',
    counterHint: '가로채기 골!',
    passHint: '연결 골!',
    ringSave: '반사!',
    bankGoal: '벽치기 골!',
    gateNow: '중앙',
    iceGoal: '얼음 골!'
});
Object.assign(text.en, {
    ring: 'GOAL',
    forecast: 'NEXT',
    high: 'High',
    mid: 'Mid',
    low: 'Low',
    east: 'Right',
    west: 'Left',
    shift: 'NEW GOAL',
    ringHint: 'Your last touch gives the star your color!',
    arcHint: 'Your wall faces the star and stops rival shots',
    counterHint: 'STOLEN!',
    passHint: 'PASS!',
    ringSave: 'SAVE!',
    bankGoal: 'BANK!',
    gateNow: 'Center',
    iceGoal: 'ICE GOAL!'
});
const venues = {
    ko: {
        frost: ['눈꽃 요새', '얼음을 부수고 열린 길로 슛!'],
        moon: ['달빛 점프대', '별을 점프대에 튕겨 위쪽 골문으로!'],
        tide: ['파도 터널', '천장에 맞혀 아래 골문을 노려요!'],
        park: ['하늘 공원', '움직이는 구름에 별을 튕겨 보세요.'],
        canyon: ['구름 협곡', '양쪽 발판을 딛고 중앙을 선점하세요.'],
        wind: ['바람 경기장', '화살표를 보고 별이 떨어질 곳을 노리세요.'],
        tower: ['움직이는 탑', '탑이 오를 때 뛰면 더 높이 날아요.']
    },
    en: {
        frost: ['Frost Fort', 'Break ice. Shoot through the gap!'],
        moon: ['Moon Springs', 'Bank the star up off a spring.'],
        tide: ['Tide Tunnels', 'Skip it under the tunnel roof.'],
        park: ['Sky Park', 'Bank the star off moving clouds.'],
        canyon: ['Cloud Canyon', 'Use the ledges to reach the high bridge.'],
        wind: ['Wind Bowl', 'Read the arrows to meet the falling star.'],
        tower: ['Lift Towers', 'Jump on the way up for extra height.']
    }
};
let lang = 'en', game = new Hops.Game({...boothDefaults, mode: controlsVisible() ? 'solo' : 'duel'}), paused = false,
    last = performance.now(), bank = 0, drawn = 0;
const tr = k => text[lang][k];
const touches = new Map(), held = new Set(), taps = new Set();

function nameOf(i) {
    const player = game.humans.indexOf(i);
    if (player >= 0) return (player + 1) + 'P';
    return game.four ? 'B' + (i + 1) : 'AI';
}

const art = makeArt(byId('arena'), () => game, nameOf, k => tr(k === 'starPad' ? 'bounce' : k));
const main = document.querySelector('main');
const axes = [0, 0], denied = [0, 0];

function specialHUD() {
    if (!game.opts.special) return;
    for (const [i, id] of game.humans.entries()) {
        const p = game.players[id], team = Hops.side(id), wall = game.shields[team], reason = game.unavailable(p);
        const count = Math.floor(p.meter / Hops.RUBBER.cost), seat = i + 1;
        const number = '★' + p.meter, stock = lang === 'ko' ? count + '회' : '×' + count;
        const key = game.humans.length > 1 ? seat + 'P ' : '';
        const time = ticks => (Math.ceil(ticks / 6) / 10).toFixed(1) + 's';
        let label = wall ? time(wall.until - game.tick) : !reason ? tr('castNow') : reason === 'rest' ? tr('rest') + ' ' + time(game.nextWall[team] - game.tick) : tr('shield');
        if (game.freeze && count && !wall) label = tr('serve');
        if (performance.now() < denied[i] && reason && !wall && reason !== 'rest' && reason !== 'over') label = tr(reason);
        for (const el of [byId('power' + seat), byId('meter' + seat)]) {
            const state = [label, number, reason, lang, game.opts.mode].join(':');
            if (el.dataset.state === state) continue;
            el.dataset.state = state;
            el.classList.toggle('armed', !reason);
            el.classList.toggle('live', !!wall);
            el.querySelector('b').textContent = number;
            el.querySelector('.stock').textContent = stock;
            el.classList.toggle('wide', p.meter >= 30);
            el.classList.toggle('triple', p.meter >= 100);
            el.querySelector('small').textContent = (el.id.startsWith('power') ? key : '') + label;
            el.setAttribute('aria-label', seat + 'P ' + p.meter + (lang === 'ko' ? '스택, ' : ' stacks, ') + tr('shield') + ' ' + stock + ' ' + label);
            el.style.setProperty('--energy', (p.meter % Hops.RUBBER.cost * 100 / Hops.RUBBER.cost) + '%');
        }
    }
}

function blocked(i) {
    denied[i] = performance.now() + 840;
    specialHUD();
}

function attempt(i) {
    if (!game.opts.special || i >= game.humans.length || paused || game.phase === 'end') return;
    if (game.unavailable(game.players[game.humans[i]])) blocked(i);
    else taps.add(keys[i][3]);
}

let fitOnly = false, noticeTimer, layoutKey = '';

function controlsVisible() {
    return navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse),(max-width:700px)').matches;
}

function fullscreenLabel() {
    const on = !!document.fullscreenElement || fitOnly;
    const title = lang === 'ko' ? (on ? (fitOnly ? '맞춤 해제' : '전체화면 종료') : '전체화면') : (on ? (fitOnly ? 'Exit fit' : 'Exit full') : 'Full screen');
    byId('full').querySelector('span').textContent = title;
    byId('full').setAttribute('aria-pressed', String(on));
    byId('full').setAttribute('aria-label', title);
    byId('full').title = title;
    main.classList.toggle('fit', fitOnly);
}

function adjust() {
    const touch = controlsVisible(), single = game.humans.length === 1, ko = lang === 'ko';
    main.classList.toggle('touch', touch);
    main.classList.toggle('powerOn', game.opts.special);
    main.classList.toggle('two', !single);
    main.classList.toggle('coop', game.opts.mode === 'coop');
    main.classList.toggle('ready', game.phase === 'ready');
    main.classList.toggle('paused', paused);
    main.classList.toggle('over', game.phase === 'end');
    byId('start').textContent = touch ? (single ? (ko ? '스틱으로 이동 · 점프 버튼 · 55초' : 'Steer & jump · 55s') : (ko ? '왼쪽 1P · 오른쪽 2P · 55초' : '1P left · 2P right · 55s')) : tr(single ? 'start' : 'duelStart');
    if (game.opts.special) {
        const controls = touch ? (single ? (ko ? '스틱 + 점프' : 'Steer + jump') : '1P  |  2P') : (single ? (ko ? 'AD 이동 · W 점프 · F' : 'AD move · W jump · F') : '1P F  /  2P L');
        byId('start').textContent = controls + '  ·  ' + tr('instruction');
    }
    if (!single) byId('start').textContent = ko ? '두 사람 모두 점프를 눌러 준비 · 55초' : 'Both players press jump to join · 55s';
    else byId('start').textContent = (ko ? '55초  ·  ' : '55s  ·  ') + byId('start').textContent.replace(' · 55s', '').replace(' · 55초', '');
    byId('turn').textContent = ko ? '↻  가로로 돌리면 더 크게 보여요' : '↻  Rotate for a wider view';
    for (const i of [1, 2]) {
        byId('stick' + i).setAttribute('aria-label', i + 'P ' + (ko ? '좌우 이동' : 'Steer'));
        byId('jump' + i).setAttribute('aria-label', i + 'P ' + tr('jump'));
        byId('jump' + i).querySelector('b').textContent = ko ? '점프' : 'JUMP';
    }
    fullscreenLabel();
    layout();
}

function layout() {
    // Use the inset-safe viewport. Never move the thumb centers when the clock starts.
    const w = main.clientWidth, h = main.clientHeight, small = w < h * 1.08, compact = h < 560 || w < 780;
    const touch = main.classList.contains('touch'), two = main.classList.contains('two');
    const ready = game.phase === 'ready', unit = (k, n) => main.style.setProperty('--' + k, n + 'px');
    main.classList.toggle('tall', small);
    main.classList.toggle('compact', compact);
    const margin = fitOnly ? 6 : 9;
    const pad = small ? Math.floor(Math.min(two ? w * .201 : w * .32, h * .196, 134)) :
        Math.floor(Math.min(132, Math.max(64, w * .111), h * (two ? (game.opts.special ? .244 : .286) : .345)));
    const rail = touch && !small ? pad + (fitOnly ? 13 : 16) : margin;
    const head = ready ? (small ? 95 : compact ? 47 : 80) : (compact ? 49 : 70);
    const foot = ready ? (small ? 97 : compact ? 46 : 74) : margin;
    const deck = small && touch ? pad + (game.opts.special && two ? 85 : 49) : 0;
    const space = Math.max(60, h - head - foot - deck);
    const field = Math.floor(Math.min(w - 2 * rail, space * 2) / 2) * 2;
    const y = head + Math.floor((space - field / 2) / 2);
    const gap = compact ? 6 : 13;
    unit('size', field);
    unit('y', y);
    unit('pad', pad);
    const maxField = Math.min(w - 2 * rail, (h - (compact ? 49 : 70) - margin) * 2);
    unit('edge', small ? Math.max(7, Math.min(43, (w - (two ? 4 : 2) * pad) / 6)) : Math.max(6, Math.min(45, (w - maxField - 2 * pad) / 4)));
    unit('bottom', small ? Math.max(12, Math.min(54, h * .08)) : Math.max(12, Math.min(h * .117, h - pad * (two ? 2.14 : 1) - 73)));
    unit('headEnd', Math.max(34, y - gap));
    unit('after', y + field / 2 + gap);
}

function viewportChanged() {
    const next = [main.clientWidth, main.clientHeight, screen.orientation?.angle].join('/');
    if (layoutKey !== next) {
        clearInput();
        layoutKey = next;
        adjust();
    }
}

function notify(msg) {
    clearTimeout(noticeTimer);
    byId('notice').hidden = false;
    byId('notice').textContent = msg;
    noticeTimer = setTimeout(() => byId('notice').hidden = true, 2400);
}

function useFit() {
    clearInput();
    fitOnly = true;
    fullscreenLabel();
    layout();
    notify(lang === 'ko' ? '화면 맞춤 사용 중 · 브라우저가 전체화면을 지원하지 않아요' : 'Fit mode · Full screen unavailable');
}

bind('full', async () => {
    clearInput();
    byId('notice').hidden = true;
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (fitOnly) {
            fitOnly = false;
            fullscreenLabel();
            layout();
        } else if (document.documentElement.requestFullscreen && document.fullscreenEnabled !== false) {
            await document.documentElement.requestFullscreen({navigationUI: 'hide'});
            if (!document.fullscreenElement) useFit();
        } else useFit();
    } catch {
        if (document.fullscreenElement) notify(lang === 'ko' ? '뒤로 또는 Esc로 종료하세요' : 'Use Back or Esc to exit');
        else useFit();
    }
});
document.addEventListener('fullscreenchange', () => {
    clearInput();
    fitOnly = false;
    fullscreenLabel();
    layout();
});

function settings() {
    const opts = game.opts;
    document.documentElement.lang = lang;
    byId('lang').textContent = lang === 'ko' ? 'EN' : '한';
    byId('solo').textContent = lang === 'ko' ? '1P vs AI' : 'Solo vs AI';
    byId('duel').textContent = lang === 'ko' ? '2인 대전' : '2P Duel';
    byId('nextPair').textContent = lang === 'ko' ? '다음 두 명' : 'Next pair';
    for (const key of ['coop', 'team', 'pairs']) byId(key).textContent = tr(key);
    for (const mode of Object.keys(Hops.modes)) {
        byId(mode).setAttribute('aria-pressed', String(mode === opts.mode));
        byId(mode).disabled = game.phase !== 'ready';
    }
    for (const key of ['cfgTitle', 'difficulty', 'easy', 'normal', 'hard', 'classic', 'modern', 'done', 'itemHelp']) byId(key).textContent = tr(key);
    for (const key of ['easy', 'normal', 'hard']) {
        byId(key).setAttribute('aria-pressed', String(opts.level === key));
        byId(key).disabled = opts.mode === 'duel';
    }
    byId('field').dataset.place = opts.arena;
    const park = opts.arena === 'park', ko = lang === 'ko';
    byId('choose').textContent = ko ? '◎ 별빛 골문' : '◎ Orbit';
    byId('sides').textContent = ko ? '양옆 골문' : 'Side goals';
    byId('choose').setAttribute('aria-pressed', String(!!game.orbit));
    byId('sides').setAttribute('aria-pressed', String(!game.orbit));
    byId('choose').disabled = byId('sides').disabled = game.phase !== 'ready';
    byId('field').classList.toggle('orbit', !!game.orbit);
    byId('setupText').textContent = (opts.mode === 'duel' ? '' : tr(opts.level) + ' · ') + tr('setupText');
    byId('map').hidden = !game.frost;
    byId('itemHelp').textContent = (park ? '' : venues[lang][opts.arena][1] + '\n') + tr('itemHelp').split('\n').slice(park ? 0 : 1).join('\n');
    if (game.net) byId('itemHelp').textContent = venues[lang][opts.arena][1] + '\n' + (ko ?
        (opts.special ? '반사벽은 큰 골문만 막아요. ' : '') + '마지막 10초에 금빛 골문이 커져요.' :
        (opts.special ? 'Walls cover large goals only. ' : '') + 'Gold goals widen in the final 10s.') + '\n' + tr('itemHelp').split('\n')[1];
    byId('classic').hidden = byId('modern').hidden = !game.frost;
    byId('classic').textContent = ko ? '블록 없이' : 'No ice';
    byId('modern').textContent = ko ? '기본 복원' : 'Default';
    if (game.frost) byId('itemHelp').textContent = [
        opts.map ? tr('frostHint') + (ko ? ' · 점선은 복구 예고' : ' · Dashes warn of return') : '',
        tr('skillHint'), opts.items ? tr('pickHint') : ''].filter(Boolean).join('\n');
    if (game.orbit) byId('itemHelp').textContent = [
        ko ? '금색 링에 별을 넣으면 마지막으로 친 팀이 1점' : 'Hit the star into gold. Last team to hit scores.',
        ko ? '8초마다 이동 · 보라 점선은 다음 위치' : 'Moves every 8s. Violet dots show the next ring.',
        opts.special ? (ko ? '반사벽은 발동 때 별이 있던 쪽에서 상대 슛만 튕겨요.' : 'Your wall stops rival shots on the side facing the star at cast.') : '',
        opts.items ? tr('pickHint') : ''].filter(Boolean).join('\n');
    byId('setup').disabled = game.phase !== 'ready';
    for (const key of ['special', 'shared', 'starPad', 'map', 'items']) {
        const el = byId(key), active = opts[key];
        el.setAttribute('aria-pressed', String(active));
        el.querySelector('span').textContent = tr(key === 'map' && game.frost ? 'ice' : key);
        el.querySelector('b').textContent = tr(active ? 'on' : 'off');
        el.disabled = game.phase !== 'ready' || (key === 'starPad' && !opts.shared);
        el.title = tr('setup');
    }
    byId('home').textContent = opts.mode === 'coop' ? '1P + 2P' : opts.mode === 'team' || opts.mode === 'pairs' ? '1P + AI' : '1P';
    byId('away').textContent = opts.mode === 'duel' ? '2P' : opts.mode === 'solo' ? 'AI' : opts.mode === 'pairs' ? '2P + AI' : 'AI × 2';
    byId('goal').innerHTML = tr('goal');
    if (game.net) {
        const up = opts.arena !== 'tide';
        byId('goal').innerHTML = ko ? '상대 골에 별을! <em>' + (opts.special ? '막히면 ' + (up ? '위로 ↑' : '아래로 ↓') : (up ? '위' : '아래') + '쪽 금빛 골도 1점') + '</em>' : 'Score! <em>Go ' + (up ? 'over' : 'under') + (opts.special ? ' the wall' : ' for gold') + '</em>';
    }
    if (game.frost && opts.map) byId('goal').innerHTML = ko ? '<em>별로 얼음을 깨고</em> 상대 골에 넣어라!' : '<em>Break the ice</em> and score!';
    if (game.frost && !game.orbit) byId('goal').innerHTML = ko ? '<em>상대 골문에 별을!</em> 금색 골도 1점' : '<em>Hit their side goal!</em> Gold also scores';
    if (game.orbit) byId('goal').innerHTML = ko ? '<em>금색 링에 별을!</em> 마지막으로 친 팀이 1점' : '<em>Hit the gold ring.</em> Last touch scores!';
    byId('arena').setAttribute('aria-label', byId('goal').textContent);
    byId('tip').textContent = tr(!opts.shared ? 'tipPlain' : opts.starPad ? 'tipStar' : 'tip');
    byId('keys').innerHTML = game.humans.length === 1 ? '<kbd>A D W</kbd> ' + tr('soloKeys') + ' <kbd>← → ↑</kbd>' : '<span>1P <kbd>A D W</kbd></span><span>2P <kbd>← → ↑</kbd></span>';
    if (opts.special && !controlsVisible()) byId('keys').innerHTML = game.humans.length === 1 ? '<kbd>A D W</kbd> / <kbd>← → ↑</kbd> <kbd>F</kbd> ' + tr('shield') : '<span>1P <kbd>A D W · F</kbd></span><span>2P <kbd>← → ↑ · L</kbd></span>';
    if (game.humans.length === 2) {
        byId('keys').replaceChildren(...seats.map((seat, i) => {
            const span = document.createElement('span');
            const [l, r, j, w] = seat.names;
            span.innerHTML = (i + 1) + 'P <kbd>' + l + ' ' + r + '</kbd> <kbd>' + j + '</kbd>' + (opts.special ? ' <kbd>' + w + '</kbd>' : '');
            return span;
        }));
    }
    byId('pause').disabled = game.phase !== 'play';
    for (const key of ['pause', 'reset']) {
        byId(key).title = tr(key === 'pause' && paused ? 'resume' : key);
        byId(key).setAttribute('aria-label', byId(key).title);
    }
    adjust();
    hud();
    summary();
}

function showSeats() {
    const show = game.phase === 'ready' && game.humans.length === 2;
    byId('seats').hidden = !show;
    if (!show) return;
    const touch = controlsVisible(), ko = lang === 'ko';
    const waiting = pairStart.go === null;
    const cache = [pairStart.joined.join(), touch, lang, waiting, game.opts.special, game.opts.mode].join('|');
    if (byId('seats').dataset.view === cache) return;
    byId('seats').dataset.view = cache;
    for (let i = 0; i < 2; i++) {
        const el = byId('join' + (i + 1)), key = seats[i].names[2], joined = pairStart.joined[i];
        const press = touch ? (ko ? '점프' : 'Jump') : key;
        const hint = joined ? (ko ? '준비 완료' : 'READY') : (ko ? press + ' 눌러 준비' : (touch ? 'Tap ' : 'Press ') + press);
        el.textContent = (i ? '● 2P   ' : '◆ 1P   ') + (waiting ? hint : (ko ? '출발!' : 'GO!'));
        el.classList.toggle('joined', joined);
    }
}

function hud() {
    showSeats();
    specialHUD();
    byId('intro').hidden = game.phase !== 'ready';
    const tick = game.tick;
    const park = game.opts.arena === 'park';
    const hint = park && game.opts.map && tick >= 600 && tick < 880 ? 'sky' : park && game.opts.map && tick >= 2110 && tick < 2340 ? 'low' : game.drops.some(q => !q.taken) ? game.drops[0].kind + 'Tip' : !game.opts.shared ? 'tipPlain' : game.opts.starPad ? 'tipStar' : 'tip';
    const tip = game.orbit ? (lang === 'ko' ? '8초마다 링 이동 · 보라 점선은 다음 자리' : 'Moves every 8s · Dotted ring is next') : game.frost ? tr(game.opts.map ? 'skillHint' : 'tipPlain') : !park && (game.phase === 'ready' || (!game.drops.length && tick % 660 < 290)) ? venues[lang][game.opts.arena][1] : tr(hint);
    if (byId('tip').textContent !== tip) byId('tip').textContent = tip;

    for (let i = 0; i < 2; i++) if (+byId('s' + i).textContent !== game.score[i]) byId('s' + i).textContent = game.score[i];
    if (+byId('time').textContent !== game.seconds) byId('time').textContent = game.seconds;
    byId('timer').classList.toggle('urgent', game.seconds <= 10);
}

function summary() {
    byId('overlay').hidden = !paused && game.phase !== 'end';
    if (byId('overlay').hidden) return;
    byId('result').textContent = tr(paused ? 'pause' : game.winner < 0 ? 'draw' : game.winner ? 'redWin' : 'blueWin');
    byId('final').innerHTML = '<b>' + game.score[0] + '</b> : <b>' + game.score[1] + '</b>';
    byId('recap').textContent = tr('hits') + ' ' + game.stats.hits + '  ·  ' + tr('jumpCount') + ' ' + game.stats.boosts;
    if (game.net) {
        const r = game.routeStats;
        byId('recap').textContent = (lang === 'ko' ? '양팀 합계 · ' : 'Total · ') + tr('goldCount') + ' ' + (r.loft + r.skip) + '  ·  ' + (game.opts.special ? tr('saved') + ' ' + r.bypass : tr('hits') + ' ' + game.stats.hits);
    }
    if (game.frost && game.opts.map) {
        const z = game.frost.counts;
        byId('recap').textContent = lang === 'ko' ? '양팀 합계 · 얼음 파괴 ' + z.broken + ' · 돌파 골 ' + z.loop : 'Total · Ice broken ' + z.broken + ' · Gap goals ' + z.loop;
    }
    if (game.orbit) {
        const z = game.orbit.stats;
        byId('recap').textContent = paused ? (lang === 'ko' ? '보라 점선은 다음 링 · 반사벽은 별 쪽을 방어' : 'Violet is next · Wall faces the star') : (lang === 'ko' ? '양 팀 · 가로챈 골 ' + z.steal + ' · 반사 ' + z.guards : 'Both teams · Steal goals ' + z.steal + ' · Saves ' + z.guards);
    }
    byId('again').textContent = tr(paused ? 'resume' : 'again');
    byId('back').hidden = paused;
    byId('back').textContent = paused ? tr('back') : game.orbit ? (lang === 'ko' ? '양옆 골문으로' : 'Side goals') : (lang === 'ko' ? '별빛 골문으로' : 'Orbit');
}

function clearInput() {
    pairStart.clear();
    held.clear();
    taps.clear();
    touches.clear();
    for (let i = 0; i < 2; i++) {
        setStick(i, 0, 0);
        byId('jump' + (i + 1)).classList.remove('down');
        byId('power' + (i + 1)).classList.remove('down');
    }
    for (const el of document.querySelectorAll('#touch .stick,#touch .jump,#touch .power')) {
        const id = el._pointer;
        el._pointer = null;
        if (id != null && el.hasPointerCapture(id)) el.releasePointerCapture(id);
    }
}

function reset(change = {}) {
    clearInput();
    denied.fill(0);
    paused = false;
    const opts = {...game.opts, ...change};
    if (!opts.shared) opts.starPad = false;
    const changeScene = opts.arena !== game.opts.arena;
    game = new Hops.Game(opts);
    art.clear();
    settings();
    if (changeScene) art.resize();
    bank = 0;
    last = performance.now();
    art.paint(last, 0);
}

function pause(state) {
    if (game.phase !== 'play' || paused === state) return;
    paused = state;
    clearInput();
    bank = 0;
    last = performance.now();
    settings();
}

function bind(key, action) {
    const el = byId(key);
    el.addEventListener('click', () => {
        if (!el.disabled) action();
    });
}

for (const mode of Object.keys(Hops.modes)) bind(mode, () => reset({mode}));
bind('choose', () => reset({goal: 'orbit'}));
bind('sides', () => reset({goal: 'sides'}));
bind('setup', () => {
    clearInput();
    byId('config').showModal();
});
for (const key of ['close', 'done']) bind(key, () => byId('config').close());
// Inputs were cleared at modal open. A deferred close event must not swallow a fresh jump.
for (const level of ['easy', 'normal', 'hard']) bind(level, () => reset({level}));
bind('classic', () => reset({map: false}));
bind('modern', () => reset({map: true, items: true, special: true, shared: true, starPad: false}));
for (const key of ['special', 'shared', 'starPad', 'map', 'items']) bind(key, () => reset({[key]: !game.opts[key]}));
bind('lang', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    settings();
});
bind('pause', () => pause(!paused));
bind('reset', () => reset());
bind('nextPair', () => reset(boothDefaults));
bind('again', () => paused ? pause(false) : reset());
bind('back', () => reset(paused ? {} : {goal: game.orbit ? 'sides' : 'orbit'}));
window.addEventListener('keydown', e => {
    if (byId('config').open) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyR' && !e.repeat) {
        if (paused || game.phase !== 'play') reset();
        return;
    }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        pause(!paused);
        return;
    }
    if (!keys.some(a => a.includes(e.code)) || paused || game.phase === 'end') return;
    if (e.repeat && !held.has(e.code)) return;
    if (e.code === 'KeyF' || e.code === 'KeyL') {
        if (!game.opts.special) return;
        e.preventDefault();
        if (!held.has(e.code) && !e.repeat) attempt(e.code === 'KeyF' || game.humans.length === 1 ? 0 : 1);
        held.add(e.code);
        return;
    }
    e.preventDefault();
    if (!held.has(e.code) && !e.repeat) taps.add(e.code);
    held.add(e.code);
});
window.addEventListener('keyup', e => held.delete(e.code));

function setStick(index, x, y) {
    const el = byId('stick' + (index + 1));
    const d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1;
    // Small thumb tremors are neutral. Reach full speed with a short sideways slide.
    const amount = Math.min(1, Math.max(0, (Math.abs(x) - .15) / .49));
    axes[index] = Math.sign(x) * amount;
    el.dataset.side = amount ? (x < 0 ? 'left' : 'right') : 'neutral';
    el.style.setProperty('--dx', x * k * 46 + '%');
    el.style.setProperty('--dy', y * k * 30 + '%');
}

function wirePad(index, jump, power = false) {
    const el = byId((power ? 'power' : jump ? 'jump' : 'stick') + (index + 1)), code = keys[index][power ? 3 : 2];

    function drag(e) {
        if (el._pointer !== e.pointerId || jump) return;
        const r = el.getBoundingClientRect();
        setStick(index, 2 * (e.clientX - r.left) / r.width - 1, 2 * (e.clientY - r.top) / r.height - 1);
    }

    el.addEventListener('pointerdown', e => {
        if (paused || game.phase === 'end' || e.button !== 0 || el._pointer != null || index >= game.humans.length) return;
        e.preventDefault();
        try {
            el.setPointerCapture(e.pointerId);
        } catch {
            return;
        }
        el._pointer = e.pointerId;
        touches.set(e.pointerId, el.id);
        if (jump) {
            if (power) attempt(index); else taps.add(code);
            el.classList.add('down');
        } else drag(e);
    });
    el.addEventListener('pointermove', drag);

    function release(e) {
        if (el._pointer !== e.pointerId) return;
        touches.delete(e.pointerId);
        el._pointer = null;
        if (jump) {
            el.classList.remove('down');
            if (e.type !== 'pointerup') taps.delete(code);
        } else setStick(index, 0, 0);
    }

    for (const event of ['pointercancel', 'pointerup', 'lostpointercapture']) el.addEventListener(event, release);
}

for (let i = 0; i < 2; i++) {
    wirePad(i, false);
    wirePad(i, true);
    wirePad(i, true, true);
}

function input() {
    const a = [], pressed = c => held.has(c) || taps.has(c);
    for (const [i, id] of game.humans.entries()) {
        const single = game.humans.length === 1;
        const get = (n, f) => f(keys[i][n]) || (single && f(keys[1][n]));
        const keyboard = Number(get(1, pressed)) - Number(get(0, pressed));
        a[id] = {x: keyboard || axes[i], jump: get(2, k => taps.has(k)), special: taps.has(keys[i][3])};
    }
    taps.clear();
    return a;
}

window.addEventListener('blur', clearInput);
window.addEventListener('pagehide', clearInput);
window.addEventListener('orientationchange', () => {
    clearInput();
    requestAnimationFrame(viewportChanged);
});
main.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => {
    clearInput();
    last = performance.now();
    bank = 0;
    if (document.hidden) pause(true);
});
window.addEventListener('resize', () => {
    clearInput();
    viewportChanged();
});
window.visualViewport?.addEventListener('resize', () => {
    clearInput();
    viewportChanged();
});
new ResizeObserver(viewportChanged).observe(main);
new ResizeObserver(() => art.resize()).observe(byId('arena'));

function frame(now) {
    const dt = Math.max(0, now - last);
    last = now;
    if (!document.hidden && !paused && game.phase !== 'end') {
        if (dt > 1000 && game.phase === 'ready') clearInput();
        if (dt > 1000 && game.phase === 'play') {
            pause(true);
            requestAnimationFrame(frame);
            return;
        }
        bank += Math.min(dt, 1000);
        while (bank + 1e-7 >= 1000 / 60) {
            const phase = game.phase, actions = input();
            if (phase === 'ready' && game.humans.length === 2) {
                // Use seat order. Co-op seats control actors 0 and 2.
                const presses = game.humans.map(id => actions[id]?.jump);
                if (!pairStart.update(now, presses)) {
                    bank = 0;
                    break;
                }
                clearInput();
                game.phase = 'play';
                game.step([]);
            } else game.step(actions);
            bank -= 1000 / 60;
            for (const e of game.events) {
                if (e.type === 'denied' && game.humans.includes(e.id)) blocked(game.humans.indexOf(e.id));
                art.effects(e);
            }
            if (phase !== game.phase) {
                if (game.phase === 'end') clearInput();
                settings();
            }
            if (game.phase !== 'play') {
                bank = 0;
                break;
            }
        }
        if (now - drawn >= (game.phase === 'ready' ? 32 : 14) || game.phase === 'end') {
            hud();
            art.paint(now, Math.min((now - drawn) / 1000, .1));
            drawn = now;
        }
    }
    requestAnimationFrame(frame);
}

settings();
viewportChanged();
art.resize();
requestAnimationFrame(frame);
