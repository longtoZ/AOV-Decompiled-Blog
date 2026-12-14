interface TermEntry {
  term: string;
  def: string;
  exactCase?: boolean;
}

const TERM_LIST: TermEntry[] = [
  { term: 'XAPK', def: 'An Android game package that bundles the base installer (.apk) together with gigabytes of extra art and map files (.obb).' },
  { term: 'OBB', def: 'Opaque Binary Blob — large expansion files Android games use to store 3D models, maps, skins, and audio outside the main app.' },
  { term: 'IL2CPP', def: 'Unity’s compiler that translates C# game scripts into fast, stripped native C++ machine instructions.' },
  { term: 'AOT', exactCase: true, def: 'Ahead-of-Time compilation: code is compiled into native machine instructions before release, making it fast and harder to read.' },
  { term: 'JIT', exactCase: true, def: 'Just-in-Time compilation: code is compiled on the fly while the app launches.' },
  { term: 'Oodle', def: 'A high-speed data compression format made by RAD Game Tools, commonly used in modern video games.' },
  { term: 'CRC32', def: 'A 32-bit digital fingerprint used to verify that extracted files have zero corruption.' },
  { term: 'libil2cpp.so', def: 'The compiled 180 MB native library holding all of Arena of Valor’s game logic.' },
  { term: 'global-metadata.dat', def: 'The 41 MB dictionary file that maps stripped machine offsets back to readable class and method names.' },
  { term: 'GhidraMCP', def: 'A bridge plugin that lets AI coding assistants query and decompile functions directly inside Ghidra.' },
  { term: 'Ghidra', def: 'A free reverse-engineering tool created by the NSA that turns raw machine code back into readable C-like code.' },
  { term: 'Databin', def: 'Compact binary configuration tables (.bytes) storing hero stats, item prices, and skill cooldown scaling.' },
  { term: 'TDR', exactCase: true, def: 'Tencent Data Representation — a tight binary format where numbers sit back-to-back without text labels.' },
  { term: 'AssetBundle', def: 'A Unity container (.assetbundle) packing 2D portraits, 3D hero models, and map textures together.' },
  { term: 'Lockstep', def: 'A multiplayer sync model where phones trade tiny button-press commands and run the exact same simulation locally.' },
  { term: 'CalcuBattleHash', def: 'AoV’s 33-second sync check that hashes 82 battle values to confirm all 10 phones match.' },
  { term: 'UDP', exactCase: true, def: 'User Datagram Protocol — a fast internet protocol that sends packets without waiting for slow retransmissions.' },
  { term: 'TCP', exactCase: true, def: 'Transmission Control Protocol — a reliable internet connection that guarantees every byte arrives in order.' },
  { term: 'BEGINLOAD', def: 'The match-start network packet carrying the map ID, match ID, and all 10 players’ names, heroes, and teams.' },
  { term: 'Navmesh', def: 'Navigation Mesh — an invisible floor plan made of 956 triangles that keeps heroes inside walkable lanes and slides them along walls.' },
  { term: 'LActorRoot', def: 'The core unit container in memory for every hero, tower, minion, and jungle monster.' },
  { term: 'LGameActorMgr', def: 'The battle engine’s master registry tracking every active unit on the map.' },
  { term: 'ValuePropertyComponent', def: 'The component attached to a unit that holds live HP, max HP, mana, shields, level, and gold.' },
  { term: 'LSkillComponent', def: 'The component attached to a hero that holds all active skill slots, cooldowns, and charges.' },
  { term: 'SkillSlot', def: 'A single ability slot (S1, S2, S3, Heal, or Spell) storing level, millisecond cooldown, and stacks.' },
  { term: 'iSightR', def: 'A hero’s configured sight radius in raw map units (7,000 for 215 of 218 heroes).' },
  { term: 'Fog of War', def: 'The visibility rules that hide unseen enemies on your screen and minimap while your phone still simulates them in RAM.' },
  { term: 'CrypticInt32', def: 'A 64-bit memory wrapper that XOR-scrambles numbers like HP and gold so simple memory scanners only see noise.' },
  { term: 'XOR', exactCase: true, def: 'Exclusive OR — a fast bitwise math operation used to mask and unmask numbers in memory.' },
  { term: 'ptrace', def: 'An Android/Linux debugging interface used to attach to running apps; anti-cheat systems actively watch for and block it.' },
  { term: 'anogs', def: 'One of the native anti-cheat security libraries inside Arena of Valor that detects hooks, debuggers, and emulators.' },
  { term: 'Frida', def: 'A dynamic instrumentation toolkit used to inject custom JavaScript hooks into running mobile apps.' },
  { term: 'RAM', exactCase: true, def: 'Random Access Memory — the fast working memory where a running game stores live hero positions, HP, and cooldowns.' },
  { term: 'JSONL', exactCase: true, def: 'JSON Lines — a lightweight streaming text format with one compact JSON object per line.' },
  { term: 'pread', def: 'A Linux system call that reads bytes from a specific memory offset without changing the file position or pausing the app.' },
  { term: '/proc/<pid>/mem', def: 'A virtual Linux/Android file that lets a root process read another app’s RAM passively without attaching a debugger.' },
  { term: 'Unicorn', def: 'A lightweight CPU emulator framework used in our earlier tests to run AoV’s compiled ARM64 walking code on a PC.' },
  { term: 'QEMU', def: 'A full-system/user-mode emulator we tested to boot libil2cpp.so directly inside WSL2.' },
  { term: 'YOLO', exactCase: true, def: 'You Only Look Once — a fast real-time object detection AI model tested for spotting heroes from screen captures.' },
];

const TERM_MAP = new Map(TERM_LIST.map((t) => [t.term.toLowerCase(), t]));
const SORTED_TERMS = [...TERM_LIST].sort((a, b) => b.term.length - a.term.length);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let tooltipEl: HTMLElement | null = null;
let globalBound = false;

function getTooltip(): HTMLElement {
  if (!tooltipEl || !tooltipEl.isConnected) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'jargon-tooltip';
    tooltipEl.setAttribute('role', 'tooltip');
    tooltipEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tooltipEl);
  }
  return tooltipEl;
}

function hideTooltip() {
  if (!tooltipEl) return;
  tooltipEl.classList.remove('is-open');
  tooltipEl.setAttribute('aria-hidden', 'true');
}

function showTooltip(target: HTMLElement) {
  const key = target.getAttribute('data-jargon-term')?.toLowerCase() || '';
  const entry = TERM_MAP.get(key);
  if (!entry) return;

  const tip = getTooltip();
  tip.innerHTML = `<strong class="jargon-tooltip-title">${entry.term}</strong><span>${entry.def}</span>`;
  tip.classList.add('is-open');
  tip.setAttribute('aria-hidden', 'false');

  const rect = target.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();

  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  left = Math.max(12, Math.min(window.innerWidth - tipRect.width - 12, left));

  let top = rect.top - tipRect.height - 10;
  if (top < 64) {
    top = rect.bottom + 10;
  }

  tip.style.left = `${left.toFixed(1)}px`;
  tip.style.top = `${top.toFixed(1)}px`;
}

function annotateTextNode(node: Text, seenInBlock: Set<string>) {
  const text = node.nodeValue;
  if (!text || !text.trim()) return;

  let earliestIdx = -1;
  let earliestLen = 0;
  let matchedEntry: TermEntry | null = null;

  for (const entry of SORTED_TERMS) {
    const key = entry.term.toLowerCase();
    if (seenInBlock.has(key)) continue;
    const flags = entry.exactCase ? '' : 'i';
    const re = new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(entry.term)}(?![A-Za-z0-9_])`, flags);
    const m = re.exec(text);
    if (m && (earliestIdx === -1 || m.index < earliestIdx)) {
      earliestIdx = m.index;
      earliestLen = m[0].length;
      matchedEntry = entry;
    }
  }

  if (!matchedEntry || earliestIdx === -1) return;

  seenInBlock.add(matchedEntry.term.toLowerCase());
  const before = text.slice(0, earliestIdx);
  const match = text.slice(earliestIdx, earliestIdx + earliestLen);
  const after = text.slice(earliestIdx + earliestLen);

  const frag = document.createDocumentFragment();
  if (before) frag.appendChild(document.createTextNode(before));

  const span = document.createElement('span');
  span.className = 'jargon';
  span.tabIndex = 0;
  span.setAttribute('data-jargon-term', matchedEntry.term);
  span.textContent = match;
  frag.appendChild(span);

  if (after) {
    const afterNode = document.createTextNode(after);
    frag.appendChild(afterNode);
    node.parentNode?.replaceChild(frag, node);
    annotateTextNode(afterNode, seenInBlock);
  } else {
    node.parentNode?.replaceChild(frag, node);
  }
}

export function initJargonTooltips() {
  hideTooltip();

  if (!globalBound) {
    globalBound = true;
    window.addEventListener('scroll', hideTooltip, { passive: true });
    document.addEventListener('astro:before-swap', hideTooltip);
    document.addEventListener('click', (e) => {
      if (!(e.target as Element)?.closest('.jargon')) hideTooltip();
    });
  }

  const prose = document.querySelector('.prose');
  if (!prose || prose.hasAttribute('data-jargon-done')) return;
  prose.setAttribute('data-jargon-done', '1');

  const blocks = prose.querySelectorAll('p, li, td, blockquote');
  for (const block of blocks) {
    if (block.closest('.arch-fig, .img-slot-fig, .stat-strip, .pager')) continue;
    const seen = new Set<string>();

    // Annotate matching inline <code> tags first
    for (const code of block.querySelectorAll('code')) {
      const txt = code.textContent?.trim() || '';
      const entry = TERM_MAP.get(txt.toLowerCase());
      if (entry && !seen.has(entry.term.toLowerCase())) {
        seen.add(entry.term.toLowerCase());
        code.classList.add('jargon');
        code.setAttribute('tabindex', '0');
        code.setAttribute('data-jargon-term', entry.term);
      }
    }

    // Walk plain text nodes (skipping links, code, and already-annotated spans)
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const parent = n.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest('a, code, svg, .jargon')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes: Text[] = [];
    let cur = walker.nextNode();
    while (cur) {
      textNodes.push(cur as Text);
      cur = walker.nextNode();
    }

    for (const tn of textNodes) {
      annotateTextNode(tn, seen);
    }
  }

  for (const el of prose.querySelectorAll('.jargon')) {
    const target = el as HTMLElement;
    target.addEventListener('mouseenter', () => showTooltip(target));
    target.addEventListener('mouseleave', hideTooltip);
    target.addEventListener('focus', () => showTooltip(target));
    target.addEventListener('blur', hideTooltip);
    target.addEventListener('click', (e) => {
      e.stopPropagation();
      showTooltip(target);
    });
  }
}
