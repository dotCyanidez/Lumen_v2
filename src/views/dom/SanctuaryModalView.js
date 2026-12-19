import {
  ABILITY_SYNERGIES,
  ABILITY_TALENT_GROUPS,
  ABILITY_TALENTS_BY_ID,
  ECLIPSE_RELICS,
  MILESTONES,
  SANCTUARY_UPGRADES,
  SPIRIT_ASPECTS,
  SPIRIT_PALETTES,
  SPIRIT_TRAILS,
  getAbilityInfo,
} from '../../core/Constants.js';
import {
  ABILITY_CARD_EMBLEMS,
  ABILITY_ICONS,
  TALENT_GLYPHS,
  TAROT_ASTROLABE_SVG,
  TAROT_STAR_SVG,
  hexToCss,
} from './DomIcons.js';

const SLOT_POS = {
  root: { xPct: 50, yPct: 52 },
  leftMid: { xPct: 29, yPct: 36 },
  leftCap: { xPct: 13, yPct: 60 },
  rightMid: { xPct: 71, yPct: 36 },
  rightCap: { xPct: 87, yPct: 60 },
};

const CONSTELLATION_CURVES = [
  { from: 'root', to: 'leftMid', d: 'M 500 260 Q 400 185 290 180' },
  { from: 'leftMid', to: 'leftCap', d: 'M 290 180 Q 175 190 130 300' },
  { from: 'root', to: 'rightMid', d: 'M 500 260 Q 600 185 710 180' },
  { from: 'rightMid', to: 'rightCap', d: 'M 710 180 Q 825 190 870 300' },
];

function buildTrailPreviewHtml(trailId) {
  const styles = {
    mist: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <path d="M12 36 Q 58 14, 102 28 T 164 22" stroke="#5ff7eb" stroke-width="11" stroke-linecap="round" opacity="0.22"/>
      <path d="M12 36 Q 58 14, 102 28 T 164 22" stroke="#8dfaf2" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>
      <circle cx="48" cy="22" r="2.2" fill="#b8fff9" opacity="0.75"/><circle cx="96" cy="34" r="2.6" fill="#5ff7eb" opacity="0.8"/>
      <circle cx="136" cy="18" r="2" fill="#fff" opacity="0.85"/><circle cx="164" cy="22" r="5.5" fill="#fff"/>
    </svg>`,
    stardust: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <path d="M12 36 Q 60 12, 106 28 T 164 22" stroke="#7de8ff" stroke-width="8" stroke-linecap="round" opacity="0.2"/>
      <path d="M12 36 Q 60 12, 106 28 T 164 22" stroke="#e4faff" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/>
      <path d="M44 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/><path d="M98 24l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#ffe699"/>
      <path d="M138 14l1.4 3.5 3.5 1.4-3.5 1.4-1.4 3.5-1.4-3.5-3.5-1.4 3.5-1.4z" fill="#fff"/>
      <circle cx="164" cy="22" r="5.5" fill="#fff"/>
    </svg>`,
    prism: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <defs><linearGradient id="pvPrismG" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#5ff7eb"/><stop offset="50%" stop-color="#c87dff"/><stop offset="100%" stop-color="#ffe699"/></linearGradient></defs>
      <path d="M12 36 Q 58 10, 102 30 T 164 22" stroke="url(#pvPrismG)" stroke-width="12" stroke-linecap="round" opacity="0.28"/>
      <path d="M12 36 Q 58 10, 102 30 T 164 22" stroke="url(#pvPrismG)" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M14 36 Q 58 10, 102 30 T 164 22" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>
      <circle cx="164" cy="22" r="5.5" fill="#fff"/>
    </svg>`,
    solar: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <defs><linearGradient id="pvSolarG" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ff6b4a"/><stop offset="55%" stop-color="#ffc857"/><stop offset="100%" stop-color="#fff8d6"/></linearGradient></defs>
      <path d="M12 36 Q 58 14, 102 28 T 164 22" stroke="url(#pvSolarG)" stroke-width="13" stroke-linecap="round" opacity="0.32"/>
      <path d="M12 36 Q 58 14, 102 28 T 164 22" stroke="url(#pvSolarG)" stroke-width="4.4" stroke-linecap="round"/>
      <circle cx="52" cy="17" r="2.8" fill="#ffe699"/><circle cx="88" cy="36" r="2.4" fill="#ff9457"/>
      <circle cx="128" cy="16" r="2.6" fill="#fff3ba"/><circle cx="164" cy="22" r="6" fill="#fff"/>
    </svg>`,
    void_ribbon: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <defs><linearGradient id="pvVoidG" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4e1d8c"/><stop offset="55%" stop-color="#b86bff"/><stop offset="100%" stop-color="#9ef7ff"/></linearGradient></defs>
      <path d="M12 36 Q 58 10, 104 32 T 164 22" stroke="url(#pvVoidG)" stroke-width="13" stroke-linecap="round" opacity="0.32"/>
      <path d="M12 36 Q 58 10, 104 32 T 164 22" stroke="url(#pvVoidG)" stroke-width="4" stroke-linecap="round"/>
      <path d="M16 32 Q 62 18, 106 24 T 164 22" stroke="#e4b8ff" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round" opacity="0.8"/>
      <circle cx="164" cy="22" r="5.5" fill="#fff"/>
    </svg>`,
    aurora: `<svg class="look-trail-svg" viewBox="0 0 180 54" fill="none">
      <defs><linearGradient id="pvAuroraG" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#42f59e"/><stop offset="50%" stop-color="#5df7eb"/><stop offset="100%" stop-color="#ffe699"/></linearGradient></defs>
      <path d="M12 38 Q 56 12, 102 28 T 164 22" stroke="url(#pvAuroraG)" stroke-width="14" stroke-linecap="round" opacity="0.28"/>
      <path d="M12 38 Q 56 12, 102 28 T 164 22" stroke="url(#pvAuroraG)" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M18 30 Q 62 20, 108 34 T 164 22" stroke="#b8ffda" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
      <circle cx="164" cy="22" r="5.5" fill="#fff"/>
    </svg>`,
  };
  return `<div class="look-preview look-preview--trail">${styles[trailId] || styles.mist}</div>`;
}

function buildPalettePreviewHtml(colorHex, accentHex) {
  const c1 = hexToCss(colorHex || 0x5ff7eb);
  const c2 = hexToCss(accentHex || colorHex || 0xffe699);
  return `
    <div class="look-preview look-preview--palette" style="--pal-a:${c1};--pal-b:${c2}">
      <div class="look-orb-ring"></div>
      <div class="look-orb-core"></div>
      <div class="look-palette-bar"></div>
    </div>
  `;
}

function buildSpiritPreviewHtml(sp) {
  const c1 = hexToCss(sp.colorHex || 0x5ff7eb);
  const c2 = hexToCss(sp.accentHex || sp.colorHex || 0xffe699);
  const dashDots = Array.from(
    { length: sp.dashCharges || 2 },
    () => `<span class="look-spirit-dash-dot"></span>`
  ).join('');
  return `
    <div class="look-preview look-preview--spirit" style="--pal-a:${c1};--pal-b:${c2}">
      ${TAROT_ASTROLABE_SVG.replace('blessing-astrolabe', 'look-spirit-astrolabe')}
      <div class="look-orb-ring"></div>
      <div class="look-orb-core"></div>
      <div class="look-spirit-dashes" title="${sp.dashCharges || 2} Solar Dashes">${dashDots}</div>
      <div class="look-palette-bar"></div>
    </div>
    <div class="spirit-mini-stats">
      <span><b>${sp.maxHealth}</b> HP</span>
      <span><b>${sp.dashCharges}</b> Dash</span>
      <span><b>${Math.round((sp.speedMul || 1) * 100)}%</b> Spd</span>
      <span><b>${Math.round((sp.magnetMul || 1) * 100)}%</b> Mag</span>
    </div>
  `;
}

export function makeSanctuaryCard({
  title,
  desc,
  badge = '',
  swatches = [],
  visualHtml = '',
  pips = null,
  btnText,
  disabled = false,
  equipped = false,
  onAction,
}) {
  const card = document.createElement('div');
  const affordable = !disabled && !equipped;
  card.className = `sanctuary-item${equipped ? ' is-equipped' : ''}${affordable ? ' is-affordable' : ''}`;
  if (visualHtml) {
    card.insertAdjacentHTML('beforeend', visualHtml);
  }

  const head = document.createElement('div');
  head.className = 'sanctuary-item-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'sanctuary-item-titlewrap';
  for (const hex of swatches) {
    const dot = document.createElement('span');
    dot.className = 'sanctuary-swatch';
    dot.style.background = hexToCss(hex);
    dot.style.boxShadow = `0 0 8px ${hexToCss(hex)}`;
    titleWrap.appendChild(dot);
  }
  const nameEl = document.createElement('span');
  nameEl.className = 'sanctuary-item-name';
  nameEl.textContent = title;
  titleWrap.appendChild(nameEl);
  head.appendChild(titleWrap);

  if (badge) {
    const badgeEl = document.createElement('span');
    badgeEl.className = 'sanctuary-item-badge';
    badgeEl.textContent = badge;
    head.appendChild(badgeEl);
  }

  const descEl = document.createElement('div');
  descEl.className = 'sanctuary-item-desc';
  descEl.textContent = desc;

  const foot = document.createElement('div');
  foot.className = 'sanctuary-item-foot';
  if (pips) {
    if (pips.total > 8) {
      const barWrap = document.createElement('div');
      barWrap.className = 'sanctuary-bar-wrap';
      const pct = Math.min(100, Math.round((pips.filled / pips.total) * 100));
      barWrap.innerHTML = `
        <div class="sanctuary-bar"><span class="sanctuary-bar-fill" style="width:${pct}%"></span></div>
        <span class="sanctuary-bar-label">${pips.filled}/${pips.total}</span>
      `;
      foot.appendChild(barWrap);
    } else {
      const pipRow = document.createElement('div');
      pipRow.className = 'sanctuary-pips';
      for (let i = 0; i < pips.total; i++) {
        const p = document.createElement('span');
        p.className = `sanctuary-pip${i < pips.filled ? ' filled' : ''}`;
        pipRow.appendChild(p);
      }
      foot.appendChild(pipRow);
    }
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `sanctuary-buy-btn${equipped ? ' is-active' : ''}`;
  btn.textContent = btnText;
  btn.disabled = disabled;
  if (!disabled) {
    btn.addEventListener('click', onAction);
  }
  foot.appendChild(btn);

  card.append(head, descEl, foot);
  return card;
}

export function renderTalentsTree(container, sanctuaryVM, payload = {}, callbacks = {}) {
  if (!container) return;
  const {
    luminance = 0,
    selectedStartAbility = 'resonant_volley',
    unlockedStartAbilities = ['resonant_volley'],
    talentRanks = {},
  } = payload;

  const curGroup = sanctuaryVM.selectedTalentAbility.value;
  const groupId = ABILITY_TALENT_GROUPS.has(curGroup)
    ? curGroup
    : ABILITY_TALENT_GROUPS.keys().next().value;
  sanctuaryVM.selectedTalentAbility.value = groupId;
  const groupNodes = ABILITY_TALENT_GROUPS.get(groupId) || [];
  if (!groupNodes.some((n) => n.id === sanctuaryVM.selectedTalentId.value)) {
    sanctuaryVM.selectedTalentId.value = groupNodes[0]?.id || null;
  }
  const selectedTalentId = sanctuaryVM.selectedTalentId.value;

  const layout = document.createElement('div');
  layout.className = 'fork-tree-layout';

  // 1. Left Column: TALENT GROUPS
  const groupsCol = document.createElement('section');
  groupsCol.className = 'fork-col fork-groups-col';
  groupsCol.innerHTML = `<div class="fork-col-heading">TALENT GROUPS</div>`;
  const groupsList = document.createElement('div');
  groupsList.className = 'fork-groups-list';

  for (const [abId, nodes] of ABILITY_TALENT_GROUPS.entries()) {
    const info = getAbilityInfo(abId);
    const investedRanks = nodes.reduce(
      (sum, n) => sum + Math.max(0, Number(talentRanks?.[n.id]) || 0),
      0
    );
    const totalPossible = nodes.reduce((sum, n) => sum + (n.maxLevel || n.costs.length), 0);
    const hasAny = investedRanks > 0;
    const isStart = selectedStartAbility === abId;
    const isGroupSelected = abId === groupId;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.groupId = abId;
    btn.className = `fork-group-btn${isGroupSelected ? ' is-selected' : ''}${hasAny ? ' is-active' : ''}${isStart ? ' is-start' : ''}`;
    btn.setAttribute('aria-pressed', String(isGroupSelected));
    btn.innerHTML = `
      <span class="fork-group-icon">${ABILITY_ICONS[abId] || ABILITY_ICONS.resonant_volley}</span>
      <span class="fork-group-name">${info?.name || abId}</span>
      <span class="fork-group-meta">${isStart ? '<span class="fork-group-star" title="Start Ability">★</span>' : ''}<span>${investedRanks}/${totalPossible}</span></span>
    `;
    btn.addEventListener('click', () => {
      callbacks.onUIClick?.();
      sanctuaryVM.selectAbilityGroup(abId);
      renderTalentsTree(container, sanctuaryVM, payload, callbacks);
    });
    groupsList.appendChild(btn);
  }
  groupsCol.appendChild(groupsList);

  // 2. Right Hero Workspace: Constellation Star-Chart + Bottom Inspector Bar
  const rightCol = document.createElement('div');
  rightCol.className = 'fork-constellation-col';

  const treeCol = document.createElement('section');
  treeCol.className = 'fork-col fork-tree-col';
  const groupInfo = getAbilityInfo(groupId);
  const groupName = groupInfo?.name || groupId;
  const canStart = unlockedStartAbilities.includes(groupId);
  const isStartGroup = selectedStartAbility === groupId;

  const stage = document.createElement('div');
  stage.className = 'fork-tree-stage';

  const headRow = document.createElement('div');
  headRow.className = 'fork-col-headrow fork-stage-topbar';
  headRow.innerHTML = `<div class="fork-col-heading">${groupName.toUpperCase()} · STAR CONSTELLATION</div>`;
  if (canStart) {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = `sanctuary-start-btn${isStartGroup ? ' is-active' : ''}`;
    startBtn.textContent = isStartGroup ? '★ START ABILITY' : 'SET START';
    startBtn.disabled = isStartGroup;
    startBtn.addEventListener('click', () => callbacks.onSelectStartAbility?.(groupId));
    headRow.appendChild(startBtn);
  } else {
    const lockNote = document.createElement('span');
    lockNote.className = 'sanctuary-start-lock';
    lockNote.textContent = 'Talent unlocks Start';
    headRow.appendChild(lockNote);
  }

  const bySlot = Object.fromEntries(groupNodes.map((n) => [n.slot, n]));
  const curvePaths = CONSTELLATION_CURVES.map((c) => {
    const fromNode = bySlot[c.from];
    const toNode = bySlot[c.to];
    const fromRank = fromNode ? Math.max(0, Number(talentRanks?.[fromNode.id]) || 0) : 0;
    const toRank = toNode ? Math.max(0, Number(talentRanks?.[toNode.id]) || 0) : 0;
    const parentMet = fromNode ? fromRank >= (fromNode.maxLevel || 1) : false;
    const toMaxed = toNode ? toRank >= (toNode.maxLevel || 1) : false;
    const cls = toMaxed ? 'is-maxed' : parentMet && toRank > 0 ? 'is-active' : parentMet ? 'is-unlocked' : '';
    return `<path class="fork-constellation-path ${cls}" d="${c.d}" vector-effect="non-scaling-stroke" />`;
  }).join('');

  stage.innerHTML = `
    <span class="fork-stage-corner tl">${TAROT_STAR_SVG}</span>
    <span class="fork-stage-corner tr">${TAROT_STAR_SVG}</span>
    <span class="fork-stage-corner bl">${TAROT_STAR_SVG}</span>
    <span class="fork-stage-corner br">${TAROT_STAR_SVG}</span>
    <div class="fork-stage-backdrop">${TAROT_ASTROLABE_SVG.replace('blessing-astrolabe', 'fork-stage-astrolabe')}</div>
    <svg class="fork-tree-svg" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${curvePaths}</svg>
    <div class="fork-wing-label" style="left:14%;top:88%">✦ Left Branch</div>
    <div class="fork-wing-label" style="left:86%;top:88%">Right Branch ✦</div>
  `;
  stage.prepend(headRow);

  for (const t of groupNodes) {
    const pos = SLOT_POS[t.slot] || SLOT_POS.root;
    const maxLevel = t.maxLevel || t.costs.length;
    const level = Math.max(0, Math.min(maxLevel, Number(talentRanks?.[t.id]) || 0));
    const maxed = level >= maxLevel;
    const reqNode = t.requires ? ABILITY_TALENTS_BY_ID[t.requires] : null;
    const reqRank = reqNode ? Math.max(0, Number(talentRanks?.[reqNode.id]) || 0) : 0;
    const needed = reqNode ? reqNode.maxLevel : 0;
    const prereqMet = !reqNode || reqRank >= needed;
    const isSelected = t.id === selectedTalentId;
    const isRoot = t.slot === 'root';
    const isCap = t.slot.includes('Cap');
    const rawGlyph = isRoot
      ? (ABILITY_CARD_EMBLEMS[groupId] || ABILITY_ICONS[groupId] || ABILITY_ICONS.resonant_volley).replace(
          'blessing-emblem-svg',
          'fork-node-glyph'
        )
      : (TALENT_GLYPHS[t.glyph] || ABILITY_ICONS[groupId] || ABILITY_ICONS.resonant_volley).replace(
          '<svg ',
          '<svg class="fork-node-glyph" '
        );
    const pipsHtml = Array.from(
      { length: maxLevel },
      (_, i) => `<span class="fork-star-pip${i < level ? ' is-lit' : ''}"></span>`
    ).join('');

    const nodeBtn = document.createElement('button');
    nodeBtn.type = 'button';
    nodeBtn.dataset.talentId = t.id;
    nodeBtn.dataset.slot = t.slot;
    nodeBtn.style.left = `${pos.xPct}%`;
    nodeBtn.style.top = `${pos.yPct}%`;
    nodeBtn.className = `fork-tree-node${isRoot ? ' is-root' : ''}${isCap ? ' is-cap' : ''}${isSelected ? ' is-selected' : ''}${level > 0 ? ' is-unlocked' : ''}${maxed ? ' is-active is-maxed' : ''}${!prereqMet ? ' is-locked-node' : ''}`;
    nodeBtn.setAttribute('aria-pressed', String(isSelected));
    nodeBtn.innerHTML = `
      <div class="fork-node-orb">${rawGlyph}</div>
      <div class="fork-node-name">${t.name}</div>
      <div class="fork-star-pips">${pipsHtml}</div>
      <div class="fork-node-level">LV ${level} / ${maxLevel}</div>
    `;
    nodeBtn.addEventListener('click', () => {
      callbacks.onUIClick?.();
      sanctuaryVM.selectTalentNode(t.id);
      renderTalentsTree(container, sanctuaryVM, payload, callbacks);
    });
    stage.appendChild(nodeBtn);
  }
  treeCol.appendChild(stage);
  rightCol.appendChild(treeCol);

  // 3. Bottom Horizontal Inspector Bar: SELECTED TALENT
  const detailCol = document.createElement('section');
  detailCol.className = 'fork-col fork-detail-col fork-inspector-bar';

  const sel = groupNodes.find((n) => n.id === selectedTalentId) || groupNodes[0];
  if (sel) {
    const maxLevel = sel.maxLevel || sel.costs.length;
    const level = Math.max(0, Math.min(maxLevel, Number(talentRanks?.[sel.id]) || 0));
    const maxed = level >= maxLevel;
    const reqNode = sel.requires ? ABILITY_TALENTS_BY_ID[sel.requires] : null;
    const reqRank = reqNode ? Math.max(0, Number(talentRanks?.[reqNode.id]) || 0) : 0;
    const needed = reqNode ? reqNode.maxLevel : 0;
    const prereqMet = !reqNode || reqRank >= needed;
    const nextCost = maxed ? 0 : sel.costs[level];
    const canBuy = !maxed && prereqMet && luminance >= nextCost;

    const statusText = maxed
      ? 'MAXED'
      : !prereqMet
        ? 'LOCKED'
        : level > 0
          ? `LEVEL ${level} / ${maxLevel}`
          : 'AVAILABLE';
    const statusCls = maxed ? 'is-active' : level > 0 ? 'is-unlocked' : '';
    const shortfall =
      !maxed && prereqMet && luminance < nextCost
        ? ` Need ${(nextCost - luminance).toLocaleString()} more LUM.`
        : '';

    let nextLine;
    if (maxed) {
      nextLine = `Active (MAX): ${sel.rankText(maxLevel)}`;
    } else if (!prereqMet) {
      nextLine = `Requires ${reqNode.name} LV ${needed} (${reqRank}/${needed}) · Next: ${sel.rankText(level + 1)}`;
    } else {
      const startNote =
        sel.slot === 'root' && level === 0 ? ` · Unlocks ${groupName} as Start Ability` : '';
      nextLine = `Next (LV ${level + 1}): ${sel.rankText(level + 1)}${startNote}${shortfall}`;
    }

    const infoDiv = document.createElement('div');
    infoDiv.className = 'fork-inspector-info';
    infoDiv.innerHTML = `
      <div class="fork-detail-head">
        <span class="fork-detail-group">✦ ${groupName.toUpperCase()}</span>
        <span class="fork-detail-status ${statusCls}">${statusText}</span>
      </div>
      <h3 class="fork-detail-title">${sel.name}</h3>
      <p class="fork-detail-desc">${sel.desc}</p>
      <div class="fork-detail-next-line">${nextLine}</div>
    `;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `sanctuary-buy-btn fork-detail-action${maxed ? ' is-active' : ''}`;
    actionBtn.textContent = maxed
      ? '★ MAXED'
      : !prereqMet
        ? `LOCKED (${reqNode.name} Lv ${needed})`
        : `AWAKEN · ${nextCost.toLocaleString()} LUM`;
    actionBtn.disabled = !canBuy;
    if (canBuy) {
      actionBtn.addEventListener('click', () => callbacks.onTalentAction?.(sel.id));
    }
    detailCol.append(infoDiv, actionBtn);
  }
  rightCol.appendChild(detailCol);

  layout.append(groupsCol, rightCol);
  container.innerHTML = '';
  container.appendChild(layout);
}

export function renderSanctuary(elements, sanctuaryVM, payload = {}, callbacks = {}) {
  const {
    luminance = 0,
    lifetimeLuminance = luminance,
    selectedSpirit = 'wisp',
    selectedStartAbility = 'resonant_volley',
    unlockedStartAbilities = ['resonant_volley'],
    selectedTrail = 'mist',
    selectedPalette = 'default',
    upgrades = {},
    talentRanks = {},
    unlockedTrails = ['mist'],
    unlockedPalettes = ['default'],
    highScore = 0,
    bestTime = 0,
    totalElitesDefeated = 0,
    runHistory = [],
    claimedMilestones = [],
  } = payload;

  sanctuaryVM.luminance.value = luminance;
  sanctuaryVM.lifetimeLuminance.value = lifetimeLuminance;

  elements.panelEl?.classList.toggle('is-tree-mode', sanctuaryVM.activeTab.value === 'talents');
  if (elements.lumBadgeEl) {
    elements.lumBadgeEl.textContent = `${luminance.toLocaleString()} LUM`;
  }

  if (elements.upgradesEl) {
    elements.upgradesEl.innerHTML = '';
    for (const u of SANCTUARY_UPGRADES) {
      const rank = Math.max(0, Number(upgrades?.[u.id]) || 0);
      const maxed = rank >= u.costs.length;
      const cost = maxed ? 0 : u.costs[rank];
      const canBuy = !maxed && luminance >= cost;
      elements.upgradesEl.appendChild(
        makeSanctuaryCard({
          title: u.name,
          desc: u.desc,
          badge: rank > 0 ? u.effectLabel(rank) : `RANK 0/${u.costs.length}`,
          pips: { total: u.costs.length, filled: rank },
          btnText: maxed ? 'MAXED' : `${cost.toLocaleString()} LUM`,
          disabled: maxed || !canBuy,
          equipped: maxed,
          onAction: () => callbacks.onUpgradeSanctuary?.(u.id),
        })
      );
    }
  }

  if (elements.talentsEl) {
    renderTalentsTree(
      elements.talentsEl,
      sanctuaryVM,
      {
        luminance,
        selectedStartAbility,
        unlockedStartAbilities,
        talentRanks,
      },
      callbacks
    );
  }

  if (elements.trailsEl) {
    elements.trailsEl.innerHTML = '';
    for (const tr of SPIRIT_TRAILS) {
      const unlocked = unlockedTrails.includes(tr.id);
      const equipped = selectedTrail === tr.id;
      const canBuy = unlocked || luminance >= tr.cost;
      elements.trailsEl.appendChild(
        makeSanctuaryCard({
          title: tr.name,
          desc: tr.desc,
          visualHtml: buildTrailPreviewHtml(tr.id),
          btnText: equipped ? '✦ EQUIPPED' : unlocked ? 'EQUIP' : `${tr.cost} LUM`,
          disabled: equipped || !canBuy,
          equipped,
          onAction: () => callbacks.onSelectTrail?.(tr.id),
        })
      );
    }
  }

  if (elements.palettesEl) {
    elements.palettesEl.innerHTML = '';
    for (const pal of SPIRIT_PALETTES) {
      const unlocked = unlockedPalettes.includes(pal.id);
      const equipped = selectedPalette === pal.id;
      const canBuy = unlocked || luminance >= pal.cost;
      const c1 = pal.colorHex || 0x5df7eb;
      const c2 = pal.accentHex || (pal.colorHex ? pal.colorHex : 0xffe699);
      elements.palettesEl.appendChild(
        makeSanctuaryCard({
          title: pal.name,
          desc: pal.colorHex ? 'Spirit aura & bolts.' : 'Native Spirit hues.',
          visualHtml: buildPalettePreviewHtml(c1, c2),
          btnText: equipped ? '✦ EQUIPPED' : unlocked ? 'EQUIP' : `${pal.cost} LUM`,
          disabled: equipped || !canBuy,
          equipped,
          onAction: () => callbacks.onSelectPalette?.(pal.id),
        })
      );
    }
  }

  if (elements.spiritsEl) {
    const parent = elements.spiritsEl.parentElement;
    if (parent) {
      let progEl = parent.querySelector('.spirit-unlock-progress');
      if (!progEl) {
        progEl = document.createElement('div');
        progEl.className = 'spirit-unlock-progress';
        parent.insertBefore(progEl, elements.spiritsEl);
      }
      const nextLocked = SPIRIT_ASPECTS.find((s) => lifetimeLuminance < s.unlockLuminance);
      if (nextLocked) {
        const pct = Math.max(0, Math.min(100, Math.round((lifetimeLuminance / nextLocked.unlockLuminance) * 100)));
        progEl.classList.remove('is-complete');
        progEl.innerHTML = `
          <div class="spirit-unlock-head">
            <span>NEXT SPIRIT: <strong>${nextLocked.name.toUpperCase()}</strong></span>
            <span>${Math.floor(lifetimeLuminance).toLocaleString()} / ${nextLocked.unlockLuminance.toLocaleString()} LIFETIME LUM (${pct}%)</span>
          </div>
          <div class="spirit-unlock-track"><div class="spirit-unlock-fill" style="width:${pct}%"></div></div>
        `;
      } else {
        progEl.classList.add('is-complete');
        progEl.innerHTML = `<div class="spirit-unlock-head"><span>✦ ALL SPIRIT ASPECTS AWAKENED</span><span>${Math.floor(lifetimeLuminance).toLocaleString()} LIFETIME LUM</span></div>`;
      }
    }
    elements.spiritsEl.innerHTML = '';
    for (const sp of SPIRIT_ASPECTS) {
      const unlocked = lifetimeLuminance >= sp.unlockLuminance;
      const equipped = unlocked && selectedSpirit === sp.id;
      elements.spiritsEl.appendChild(
        makeSanctuaryCard({
          title: sp.name,
          desc: sp.desc,
          badge: sp.tag,
          visualHtml: buildSpiritPreviewHtml(sp),
          btnText: equipped ? '✦ EQUIPPED' : unlocked ? 'EQUIP' : `🔒 ${sp.unlockLuminance} LIFE`,
          disabled: equipped || !unlocked,
          equipped,
          onAction: () => callbacks.onSelectSpirit?.(sp.id),
        })
      );
    }
  }

  if (elements.archiveEl) {
    renderArchivePane(elements.archiveEl, {
      highScore,
      bestTime,
      totalElitesDefeated,
      lifetimeLuminance,
      runHistory,
      claimedMilestones,
    });
  }

  if (elements.codexEl && !elements.codexEl.dataset.built) {
    elements.codexEl.dataset.built = '1';
    renderCodexPane(elements.codexEl);
  }
}

function formatArchiveTime(sec = 0) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function formatArchiveWhen(ts) {
  if (!ts) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const d = new Date(ts);
  return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}`;
}

function renderArchivePane(
  container,
  {
    highScore = 0,
    bestTime = 0,
    totalElitesDefeated = 0,
    lifetimeLuminance = 0,
    runHistory = [],
    claimedMilestones = [],
  }
) {
  container.innerHTML = '';

  const bestsGrid = document.createElement('div');
  bestsGrid.className = 'archive-bests';
  const bestItems = [
    { label: 'HIGH SCORE', value: Math.floor(highScore).toLocaleString(), tone: 'gold' },
    { label: 'LONGEST RUN', value: formatArchiveTime(bestTime), tone: 'cyan' },
    { label: 'ELITES PURGED', value: Math.floor(totalElitesDefeated).toLocaleString(), tone: 'rose' },
    { label: 'LIFETIME LUM', value: Math.floor(lifetimeLuminance).toLocaleString(), tone: 'gold' },
  ];
  for (const item of bestItems) {
    const card = document.createElement('div');
    card.className = `archive-best-card is-${item.tone}`;
    card.innerHTML = `<span class="archive-best-label">${item.label}</span><strong class="archive-best-val">${item.value}</strong>`;
    bestsGrid.appendChild(card);
  }
  container.appendChild(bestsGrid);

  const subhead = document.createElement('div');
  subhead.className = 'sanctuary-subhead';
  subhead.textContent = `✦ RECENT RUNS (${runHistory.length}/12)`;
  container.appendChild(subhead);

  if (!runHistory.length) {
    const empty = document.createElement('div');
    empty.className = 'archive-empty';
    empty.textContent = 'Complete a run to archive your score, build loadout, and top DPS ability here.';
    container.appendChild(empty);
  } else {
    const list = document.createElement('div');
    list.className = 'archive-list';
    const bestRunScore = Math.max(0, ...runHistory.map((r) => Number(r.score) || 0));

    for (const run of runHistory) {
      const isBest = bestRunScore > 0 && (Number(run.score) || 0) === bestRunScore;
      const row = document.createElement('div');
      row.className = `archive-row${isBest ? ' is-best' : ''}`;

      const left = document.createElement('div');
      left.className = 'archive-row-score';
      const scoreEl = document.createElement('strong');
      scoreEl.className = 'archive-score-num';
      scoreEl.textContent = Math.floor(run.score || 0).toLocaleString();
      left.appendChild(scoreEl);
      if (isBest) {
        const crown = document.createElement('span');
        crown.className = 'archive-best-tag';
        crown.textContent = '★ BEST';
        left.appendChild(crown);
      } else if (run.medalName) {
        const medal = document.createElement('span');
        medal.className = 'archive-medal-tag';
        medal.textContent = run.medalName.toUpperCase();
        left.appendChild(medal);
      }

      const mid = document.createElement('div');
      mid.className = 'archive-row-meta';
      const tags = document.createElement('div');
      tags.className = 'archive-tags';
      const modeLabel = (run.mode || 'arcade').toUpperCase();
      const diffLabel = (run.diffName || 'Normal').toUpperCase();
      const odTag = run.overdriveTier > 0 ? `OD+${run.overdriveTier}` : `PH ${run.phaseCode || '01'}`;
      tags.innerHTML = `
        <span class="archive-tag is-spirit">${run.spiritName || 'Lumen Wisp'}</span>
        <span class="archive-tag">${modeLabel} · ${diffLabel}</span>
        <span class="archive-tag is-cyan">${formatArchiveTime(run.time)} · ${odTag} · LV ${run.level || 1}</span>
      `;
      mid.appendChild(tags);

      if (run.topAbilityId || run.shrines > 0 || run.lum > 0) {
        const parts = [];
        if (run.topAbilityId) {
          const topInfo = getAbilityInfo(run.topAbilityId);
          parts.push(
            `Top DPS: ${topInfo?.name || run.topAbilityId}${run.topAbilityShare ? ` (${run.topAbilityShare}%)` : ''}`
          );
        }
        if (run.shrines > 0) {
          parts.push(`${run.shrines} Shrine${run.shrines > 1 ? 's' : ''}`);
        }
        if (run.lum > 0) {
          parts.push(`+${run.lum.toLocaleString()} LUM`);
        }
        const topLine = document.createElement('div');
        topLine.className = 'archive-top-dps';
        topLine.textContent = parts.join(' · ');
        mid.appendChild(topLine);
      }

      const build = document.createElement('div');
      build.className = 'archive-row-build';
      const abilities = Array.isArray(run.abilities) ? run.abilities : [];
      for (const [abId, rank] of abilities) {
        const info = getAbilityInfo(abId);
        const chip = document.createElement('span');
        chip.className = `archive-ab-chip${rank >= 10 ? ' is-supernova' : rank >= 5 ? ' is-ascended' : ''}`;
        chip.title = `${info?.name || abId} · LV ${rank}`;
        const col = hexToCss(info?.colorHex || 0x5df7eb);
        chip.style.setProperty('--ab-col', col);
        chip.innerHTML = `<span class="archive-ab-ico">${ABILITY_ICONS[abId] || ''}</span><span class="archive-ab-lv">${rank}</span>`;
        build.appendChild(chip);
      }

      const when = document.createElement('span');
      when.className = 'archive-when';
      when.textContent = formatArchiveWhen(run.ts);

      row.append(left, mid, build, when);
      list.appendChild(row);
    }

    container.appendChild(list);
  }

  // Milestones & Bounties Tracker
  const claimedSet = new Set(claimedMilestones || []);
  const mHead = document.createElement('div');
  mHead.className = 'sanctuary-subhead';
  mHead.textContent = `✦ SANCTUARY MILESTONES (${claimedSet.size}/${MILESTONES.length})`;
  container.appendChild(mHead);

  const mGrid = document.createElement('div');
  mGrid.className = 'codex-grid';
  for (const m of MILESTONES) {
    const done = claimedSet.has(m.id);
    const card = document.createElement('div');
    card.className = `codex-card${done ? ' is-gold' : ''}`;
    card.innerHTML = `
      <div class="codex-card-head">
        <strong class="codex-card-name">${done ? '✓ ' : ''}${m.name}</strong>
        <span class="codex-tag${done ? ' is-gold' : ''}">${done ? 'CLAIMED' : `+${m.reward} LUM`}</span>
      </div>
      <p class="codex-card-desc">${m.desc}</p>
    `;
    mGrid.appendChild(card);
  }
  container.appendChild(mGrid);
}

const CODEX_EVENTS = [
  { name: 'Solar Sanctum', tag: 'MAP SHRINE', tone: 'gold', desc: 'Hold inside for 2.6s: +45% HP heal, full Solar Dash refill, and 6.5s Solar Frenzy (+35% DMG & Haste).' },
  { name: 'Astral Obelisk', tag: 'MAP SHRINE', tone: 'cyan', desc: 'Hold inside for 2.6s: map-wide Mote, Star, Prism & Shard vacuum + +30 LUM & +650 score.' },
  { name: 'Tarot Reliquary', tag: 'MAP SHRINE', tone: 'violet', desc: 'Hold inside for 2.6s: instant Bonus Tarot Card Draft + +20 LUM.' },
  { name: 'Starfall Shower', tag: 'PHASE 3+ EVENT', tone: 'cyan', desc: 'Rains 14 golden Light Motes + 1 Radiant Prism around Lumen over 4.4s.' },
  { name: 'Void Rift', tag: 'ANOMALY PORTAL', tone: 'violet', desc: 'Solar Dash through the rift (or hold 1.8s) to trigger a Void Implosion, 2 Shards (+45 LUM) & +1,200 score.' },
];

const CODEX_ENEMIES = [
  { name: 'Eclipse Core', tag: 'APEX BOSS', tone: 'gold', desc: 'Protected by scaled shield petals. Void Parry its shockwave ring or Solar Dash through it to crack 1 full petal.' },
  { name: 'Void Harbinger', tag: 'ELITE', tone: 'violet', desc: 'Fires aimed void bolts & radial rings. Drops a Bonus Tarot Card. Spawns with Dreadnought past OD+10.' },
  { name: 'Abyssal Dreadnought', tag: 'ELITE', tone: 'rose', desc: 'Armored juggernaut with crimson shield fins & telegraphed ramming charges. Drops a Bonus Tarot Card.' },
  { name: 'Lancer', tag: 'INVULNERABLE HAZARD', tone: 'rose', desc: 'Untargetable railgun hazard! Read the crimson sightline and sidestep or Solar Dash across.' },
  { name: 'Stalker & Manta', tag: 'SWARM', tone: 'cyan', desc: 'Relentless chasers and sweeping flankers that pressure your kiting lane.' },
  { name: 'Sentinel & Warden', tag: 'HEAVY', tone: 'cyan', desc: 'High-HP anchors and shielded guardians that block corridors.' },
  { name: 'Spitter & Artillery', tag: 'RANGED', tone: 'violet', desc: 'Fires void orbs and telegraphed mortar zones to punish standing still.' },
  { name: 'Vortex', tag: 'GRAVITY', tone: 'violet', desc: 'Pulls Lumen inward with a gravity well — burn a Solar Dash to break free.' },
];

function renderCodexPane(container) {
  container.innerHTML = '';

  const synHead = document.createElement('div');
  synHead.className = 'sanctuary-subhead';
  synHead.textContent = `✦ SYNERGY RECIPES (${ABILITY_SYNERGIES.length} · LV 3 + LV 3)`;
  container.appendChild(synHead);

  const synGrid = document.createElement('div');
  synGrid.className = 'codex-grid';
  for (const s of ABILITY_SYNERGIES) {
    const [aId, bId] = s.pair || [];
    const aInfo = getAbilityInfo(aId);
    const bInfo = getAbilityInfo(bId);
    const aCol = hexToCss(aInfo?.colorHex || 0x5df7eb);
    const bCol = hexToCss(bInfo?.colorHex || 0xffe699);
    const card = document.createElement('div');
    card.className = 'codex-card is-synergy';
    card.innerHTML = `
      <div class="codex-card-head">
        <strong class="codex-card-name">◈ ${s.name}</strong>
        <span class="codex-pair-icons">
          <span class="codex-ab-pill" style="--ab-col:${aCol}">${ABILITY_ICONS[aId] || ''}<span>${aInfo?.name || aId}</span></span>
          <span class="codex-plus">+</span>
          <span class="codex-ab-pill" style="--ab-col:${bCol}">${ABILITY_ICONS[bId] || ''}<span>${bInfo?.name || bId}</span></span>
        </span>
      </div>
      <p class="codex-card-desc">${s.desc}</p>
    `;
    synGrid.appendChild(card);
  }
  container.appendChild(synGrid);

  const evHead = document.createElement('div');
  evHead.className = 'sanctuary-subhead';
  evHead.textContent = `✦ ECLIPSE BOSS RELICS (${ECLIPSE_RELICS.length} · STACKING PER CORE SHATTER)`;
  container.appendChild(evHead);

  const relGrid = document.createElement('div');
  relGrid.className = 'codex-grid';
  for (const rel of ECLIPSE_RELICS) {
    const card = document.createElement('div');
    card.className = 'codex-card is-gold';
    card.innerHTML = `
      <div class="codex-card-head">
        <strong class="codex-card-name">✦ ${rel.name}</strong>
        <span class="codex-tag is-gold">BOSS RELIC</span>
      </div>
      <p class="codex-card-desc">${rel.desc}</p>
    `;
    relGrid.appendChild(card);
  }
  container.appendChild(relGrid);

  const arenaHead = document.createElement('div');
  arenaHead.className = 'sanctuary-subhead';
  arenaHead.textContent = `✦ ARENA EVENTS & CELESTIAL SHRINES (${CODEX_EVENTS.length})`;
  container.appendChild(arenaHead);

  const evGrid = document.createElement('div');
  evGrid.className = 'codex-grid';
  for (const ev of CODEX_EVENTS) {
    const card = document.createElement('div');
    card.className = `codex-card is-${ev.tone}`;
    card.innerHTML = `
      <div class="codex-card-head">
        <strong class="codex-card-name">${ev.name}</strong>
        <span class="codex-tag is-${ev.tone}">${ev.tag}</span>
      </div>
      <p class="codex-card-desc">${ev.desc}</p>
    `;
    evGrid.appendChild(card);
  }
  container.appendChild(evGrid);

  const enHead = document.createElement('div');
  enHead.className = 'sanctuary-subhead';
  enHead.textContent = `✦ SHADOW BESTIARY & COUNTERPLAY`;
  container.appendChild(enHead);

  const enGrid = document.createElement('div');
  enGrid.className = 'codex-grid';
  for (const en of CODEX_ENEMIES) {
    const card = document.createElement('div');
    card.className = `codex-card is-${en.tone}`;
    card.innerHTML = `
      <div class="codex-card-head">
        <strong class="codex-card-name">${en.name}</strong>
        <span class="codex-tag is-${en.tone}">${en.tag}</span>
      </div>
      <p class="codex-card-desc">${en.desc}</p>
    `;
    enGrid.appendChild(card);
  }
  container.appendChild(enGrid);
}

export class SanctuaryModalView {
  constructor(elements, vm, callbacks = {}) {
    this.elements = elements;
    this.vm = vm;
    this.callbacks = callbacks;

    this.vm.activeTab.subscribe((activeTab) => {
      this.elements.panelEl?.classList.toggle('is-tree-mode', activeTab === 'talents');
      this.elements.panelEl?.classList.toggle(
        'is-looks-mode',
        activeTab === 'looks' ||
          activeTab === 'spirits' ||
          activeTab === 'archive' ||
          activeTab === 'codex'
      );
      for (const btn of this.elements.tabs || []) {
        btn.classList.toggle('active', btn.dataset.tab === activeTab);
      }
      for (const [key, pane] of Object.entries(this.elements.panes || {})) {
        if (!pane) continue;
        const on = key === activeTab;
        pane.classList.toggle('hidden', !on);
        pane.classList.toggle('active', on);
      }
    });
  }

  setTab(tabName) {
    this.vm.setTab(tabName || 'upgrades');
  }

  resetSelection() {
    this.vm.resetSelection();
  }

  renderSanctuary(payload = {}) {
    renderSanctuary(this.elements, this.vm, payload, this.callbacks);
  }
}
