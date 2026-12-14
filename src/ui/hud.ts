import type { DayItinerary, NearbyCategory, StopItem, TimePeriod } from '../data/itinerary';
import type { DogId } from '../voxel/dogs';

export interface HudCallbacks {
  onSelectDay: (dayIndex: number) => void;
  onSelectStop: (stopIndex: number) => void;
  onToggleTour: () => void;
  onToggleSound: () => void;
  onToggleTopDown: () => void;
  onToggleRealMap: () => void;
  onPetDog: (dogId: DogId) => void;
  onFocusDogs: () => void;
}

const PERIOD_META: Record<TimePeriod, { icon: string; label: string }> = {
  morning: { icon: '🌤️', label: '上午' },
  noon: { icon: '☀️', label: '中午' },
  afternoon: { icon: '⛅', label: '下午' },
  sunset: { icon: '🌅', label: '黃昏' },
  evening: { icon: '🌆', label: '傍晚' },
  night: { icon: '🌙', label: '夜晚' }
};

const CATEGORY_META: Record<NearbyCategory, { icon: string; label: string; color: string }> = {
  food: { icon: '🍜', label: '小吃美食', color: '#ff8b60' },
  spot: { icon: '📸', label: '必拍景點', color: '#5cc8ff' },
  cafe: { icon: '☕', label: '咖啡甜點', color: '#f2c14e' },
  shop: { icon: '🛍️', label: '逛街採買', color: '#c77dff' }
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class Hud {
  private root: HTMLElement;
  private bubbleLayer: HTMLElement;
  private callbacks: HudCallbacks;

  private corgiBubble: HTMLElement;
  private frenchieBubble: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer = 0;
  private countdownTimer: number | null = null;
  private tourDeadline = 0;
  private tourDurationMs = 4600;

  private mobileTimelineOpen = false;
  private mobileInfoOpen = window.innerWidth > 900;
  private bubbleCache = new WeakMap<HTMLElement, string>();
  private state: {
    days: DayItinerary[];
    dayIndex: number;
    stopIndex: number;
    tourPlaying: boolean;
    tourDurationMs: number;
    tourKey: number;
    soundEnabled: boolean;
    topDownMode: boolean;
    realMapMode: boolean;
    bubbleTextCorgi: string;
    bubbleTextFrenchie: string;
    activeBubbleDog: DogId | 'both';
  };

  constructor(root: HTMLElement, bubbleLayer: HTMLElement, days: DayItinerary[], callbacks: HudCallbacks) {
    this.root = root;
    this.bubbleLayer = bubbleLayer;
    this.callbacks = callbacks;

    this.state = {
      days,
      dayIndex: 0,
      stopIndex: 0,
      tourPlaying: false,
      tourDurationMs: 4600,
      tourKey: 0,
      soundEnabled: false,
      topDownMode: false,
      realMapMode: false,
      bubbleTextCorgi: days[0].stops[0].corgiLine,
      bubbleTextFrenchie: days[0].stops[0].frenchieLine,
      activeBubbleDog: 'corgi'
    };

    this.corgiBubble = document.createElement('div');
    this.corgiBubble.className = 'dog-bubble dog-bubble-corgi';
    this.frenchieBubble = document.createElement('div');
    this.frenchieBubble.className = 'dog-bubble dog-bubble-frenchie';
    this.bubbleLayer.append(this.corgiBubble, this.frenchieBubble);

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'mc-toast';
    document.body.appendChild(this.toastEl);

    this.render();
  }

  updateState(partial: Partial<typeof this.state>) {
    const prevKey = this.state.tourKey;
    const prevPlaying = this.state.tourPlaying;
    Object.assign(this.state, partial);
    if (this.state.tourPlaying && (!prevPlaying || this.state.tourKey !== prevKey)) {
      this.tourDurationMs = this.state.tourDurationMs;
      this.tourDeadline = performance.now() + this.tourDurationMs;
    }
    this.syncCountdownTimer();
    this.render();
    this.updateCountdownText();
  }

  private syncCountdownTimer() {
    if (this.state.tourPlaying && this.countdownTimer === null) {
      this.countdownTimer = window.setInterval(() => this.updateCountdownText(), 200);
    } else if (!this.state.tourPlaying && this.countdownTimer !== null) {
      window.clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  private updateCountdownText() {
    if (!this.state.tourPlaying) return;
    const remainSec = Math.max(1, Math.ceil((this.tourDeadline - performance.now()) / 1000));
    const label = `⏳ ${remainSec}s`;
    this.root.querySelectorAll<HTMLElement>('.tour-countdown-sec').forEach((el) => {
      el.textContent = label;
    });
  }

  updateBubbles(
    corgiPos: { x: number; y: number; visible: boolean },
    frenchiePos: { x: number; y: number; visible: boolean }
  ) {
    const showCorgi = this.state.activeBubbleDog === 'corgi' || this.state.activeBubbleDog === 'both';
    const showFrenchie = this.state.activeBubbleDog === 'frenchie' || this.state.activeBubbleDog === 'both';

    this.positionBubble(
      this.corgiBubble,
      corgiPos,
      showCorgi,
      `🐕 肥肥柯基`,
      this.state.bubbleTextCorgi
    );
    this.positionBubble(
      this.frenchieBubble,
      frenchiePos,
      showFrenchie,
      `🐶 白法鬥`,
      this.state.bubbleTextFrenchie
    );
  }

  private positionBubble(
    el: HTMLElement,
    pos: { x: number; y: number; visible: boolean },
    show: boolean,
    speaker: string,
    text: string
  ) {
    if (!show || !pos.visible || pos.x < 20 || pos.x > window.innerWidth - 20 || pos.y < 55 || pos.y > window.innerHeight - 60) {
      el.style.opacity = '0';
      return;
    }
    el.style.opacity = '1';
    const clampedX = Math.max(115, Math.min(window.innerWidth - 115, pos.x));
    const clampedY = Math.max(88, Math.min(window.innerHeight - 130, pos.y));
    el.style.transform = `translate(${clampedX}px, ${clampedY}px) translate(-50%, -100%)`;
    const cacheKey = `${speaker}|${text}`;
    if (this.bubbleCache.get(el) !== cacheKey) {
      this.bubbleCache.set(el, cacheKey);
      el.innerHTML = `<div class="bubble-speaker">${speaker}</div><div class="bubble-text">${escapeHtml(text)}</div>`;
    }
  }

  private showToast(msg: string) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 1800);
  }

  private render() {
    const day = this.state.days[this.state.dayIndex];
    const stop: StopItem = day.stops[this.state.stopIndex];
    const pMeta = PERIOD_META[stop.period];

    const dayTabsHtml = this.state.days
      .map(
        (d, idx) => `
        <button class="mc-tab ${idx === this.state.dayIndex ? 'active' : ''}" data-day="${idx}">
          <span class="tab-day">D${d.dayNumber}</span>
          <span class="tab-route">${escapeHtml(d.themeEmoji)} ${escapeHtml(d.dateLabel.slice(5))}</span>
        </button>`
      )
      .join('');

    const timelineHtml = day.stops
      .map((s, idx) => {
        const pm = PERIOD_META[s.period];
        const active = idx === this.state.stopIndex;
        return `
        <button class="timeline-item ${active ? 'active' : ''}" data-stop="${idx}">
          <div class="timeline-dot" style="background:${s.badgeColor}"></div>
          <div class="timeline-body">
            <div class="timeline-time-row">
              <span class="timeline-time">${pm.icon} ${escapeHtml(s.timeLabel)}</span>
              ${s.isSuggestedTime ? '<span class="tag-suggested">建議時間</span>' : ''}
              ${active && this.state.tourPlaying ? '<span class="tour-countdown-sec">⏳ 5s</span>' : ''}
            </div>
            <div class="timeline-name">${s.icon} ${escapeHtml(s.name)}</div>
          </div>
          ${
            active && this.state.tourPlaying
              ? `<div class="tour-progress-track"><div class="tour-progress-fill" style="animation-duration:${this.state.tourDurationMs}ms"></div></div>`
              : ''
          }
        </button>`;
      })
      .join('');

    const nearbyHtml = stop.nearbySpots
      .map((np) => {
        const cm = CATEGORY_META[np.category];
        return `
        <div class="nearby-card">
          <div class="nearby-head">
            <span class="nearby-cat" style="border-color:${cm.color};color:${cm.color}">${cm.icon} ${cm.label}</span>
            <span class="nearby-dist">${escapeHtml(np.distance)}</span>
          </div>
          <div class="nearby-name">${escapeHtml(np.name)}</div>
          <div class="nearby-kr">
            <span>${escapeHtml(np.koreanName)}</span>
            <button class="copy-btn" data-copy="${escapeHtml(np.koreanName)}" title="複製韓文店名">複製</button>
          </div>
          <div class="nearby-note">${escapeHtml(np.note)}</div>
          <div class="map-links">
            <a class="mc-link-btn gmap" href="${np.googleMapsUrl}" target="_blank" rel="noopener noreferrer">Google Map</a>
            <a class="mc-link-btn nmap" href="${np.naverMapUrl}" target="_blank" rel="noopener noreferrer">Naver Map</a>
          </div>
        </div>`;
      })
      .join('');

    this.root.innerHTML = `
      <header class="hud-topbar mc-panel">
        <div class="brand">
          <span class="brand-badge">BUSAN 3D</span>
          <span class="brand-title">肥肥柯基 × 白法鬥 釜山方塊遊</span>
        </div>
        <nav class="day-tabs" aria-label="切換每日行程">${dayTabsHtml}</nav>
        <div class="top-actions">
          <button class="mc-btn ${this.state.realMapMode ? 'btn-active' : ''}" id="btn-realmap" title="切換 OpenStreetMap 真實街道地圖與 3D 方塊世界">
            ${this.state.realMapMode ? '🧊 3D 方塊' : '🧭 真實地圖'}
          </button>
          ${
            this.state.realMapMode
              ? ''
              : `<button class="mc-btn ${this.state.topDownMode ? 'btn-active' : ''}" id="btn-topdown" title="切換俯視平面地圖模式（隱藏 3D 建築）">
                  ${this.state.topDownMode ? '🧊 3D 模式' : '🗺️ 俯視模式'}
                </button>`
          }
          <button class="mc-btn" id="btn-find-dogs" title="鏡頭拉近特寫肥肥柯基與白法鬥">
            🎯 找狗狗
          </button>
          <button class="mc-btn ${this.state.tourPlaying ? 'btn-active' : ''}" id="btn-tour" title="自動巡禮播放當日行程">
            ${this.state.tourPlaying ? '⏸ 暫停巡禮' : '▶ 自動巡禮'}
          </button>
          <button class="mc-btn ${this.state.soundEnabled ? 'btn-active' : ''}" id="btn-sound" title="切換 8-bit 音效">
            ${this.state.soundEnabled ? '🔊 音效開' : '🔇 靜音'}
          </button>
        </div>
      </header>

      <aside class="hud-timeline mc-panel ${this.mobileTimelineOpen ? 'mobile-open' : ''}">
        <div class="panel-header">
          <div>
            <div class="day-kicker">DAY ${day.dayNumber} · ${escapeHtml(day.dateLabel)} (${day.weekday})</div>
            <div class="day-title">${day.themeEmoji} ${escapeHtml(day.routeLabel)}</div>
          </div>
          <button class="mobile-toggle" id="toggle-timeline">${this.mobileTimelineOpen ? '收合' : '時段'}</button>
        </div>
        <div class="timeline-list">${timelineHtml}</div>
        <div class="dog-quick-bar">
          <button class="dog-pill" data-pet="corgi">🐕 摸肥肥柯基</button>
          <button class="dog-pill" data-pet="frenchie">🐶 摸白法鬥</button>
        </div>
      </aside>

      <aside class="hud-info mc-panel ${this.mobileInfoOpen ? 'mobile-open' : ''}">
        <div class="panel-header">
          <div>
          <div class="stop-period">
            ${pMeta.icon} ${pMeta.label} · ${escapeHtml(stop.timeLabel)}
            ${stop.isSuggestedTime ? '<span class="tag-suggested">建議時間</span>' : ''}
            ${this.state.tourPlaying ? '<span class="tour-countdown-sec">⏳ 5s</span>' : ''}
          </div>
          <div class="stop-title">${stop.icon} ${escapeHtml(stop.name)}</div>
          <div class="stop-kr">${escapeHtml(stop.koreanName)}</div>
          ${
            this.state.tourPlaying
              ? `<div class="tour-progress-track info-progress"><div class="tour-progress-fill" style="animation-duration:${this.state.tourDurationMs}ms"></div></div>`
              : ''
          }
          </div>
          <div class="info-head-actions">
            <button class="mc-btn stop-step-btn" id="btn-prev-stop" title="上一站">◀</button>
            <button class="mc-btn stop-step-btn" id="btn-next-stop" title="下一站">▶</button>
            <button class="mobile-toggle" id="toggle-info">${this.mobileInfoOpen ? '收合' : '圖鑑'}</button>
          </div>
        </div>
        <div class="info-scroll">
          <p class="stop-desc">${escapeHtml(stop.description)}</p>
          <div class="map-links main-links">
            <a class="mc-link-btn gmap" href="${stop.googleMapsUrl}" target="_blank" rel="noopener noreferrer">📍 Google Maps</a>
            <a class="mc-link-btn nmap" href="${stop.naverMapUrl}" target="_blank" rel="noopener noreferrer">🗺️ Naver Map</a>
          </div>
          ${stop.droneShow ? '<div class="drone-banner">✨ 無人機燈光秀啟動中！抬頭看廣安大橋上空吧</div>' : ''}
          <div class="section-label">🎒 附近知名景點 / 必吃小吃</div>
          <div class="nearby-list">${nearbyHtml}</div>
        </div>
      </aside>

      <div class="hud-hint">
        <span>N↑ 北</span>
        <span class="hint-sep">|</span>
        <span class="metro-dot" style="background:#ff7b00"></span>1號線
        <span class="metro-dot" style="background:#00a86b"></span>2號線
        <span class="metro-dot" style="background:#8338ec"></span>輕軌
        <span class="hint-sep">|</span>
        <span>WASD 移動 · Space 找狗狗 · 拖曳旋轉 · 滾輪縮放</span>
      </div>
    `;

    // Wire events
    this.root.querySelectorAll<HTMLButtonElement>('[data-day]').forEach((btn) => {
      btn.addEventListener('click', () => this.callbacks.onSelectDay(Number(btn.dataset.day)));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mobileTimelineOpen = false;
        this.mobileInfoOpen = true;
        this.callbacks.onSelectStop(Number(btn.dataset.stop));
      });
    });
    this.root.querySelector('#btn-realmap')?.addEventListener('click', () => this.callbacks.onToggleRealMap());
    this.root.querySelector('#btn-topdown')?.addEventListener('click', () => this.callbacks.onToggleTopDown());
    this.root.querySelector('#btn-find-dogs')?.addEventListener('click', () => this.callbacks.onFocusDogs());
    this.root.querySelector('#btn-tour')?.addEventListener('click', () => this.callbacks.onToggleTour());
    this.root.querySelector('#btn-sound')?.addEventListener('click', () => this.callbacks.onToggleSound());
    this.root.querySelectorAll<HTMLButtonElement>('[data-pet]').forEach((btn) => {
      btn.addEventListener('click', () => this.callbacks.onPetDog(btn.dataset.pet as DogId));
    });
    this.root.querySelector('#btn-prev-stop')?.addEventListener('click', () => {
      const len = this.state.days[this.state.dayIndex].stops.length;
      const prev = (this.state.stopIndex - 1 + len) % len;
      this.callbacks.onSelectStop(prev);
    });
    this.root.querySelector('#btn-next-stop')?.addEventListener('click', () => {
      const len = this.state.days[this.state.dayIndex].stops.length;
      const next = (this.state.stopIndex + 1) % len;
      this.callbacks.onSelectStop(next);
    });
    this.root.querySelector('#toggle-timeline')?.addEventListener('click', () => {
      this.mobileTimelineOpen = !this.mobileTimelineOpen;
      if (this.mobileTimelineOpen) this.mobileInfoOpen = false;
      this.render();
    });
    this.root.querySelector('#toggle-info')?.addEventListener('click', () => {
      this.mobileInfoOpen = !this.mobileInfoOpen;
      if (this.mobileInfoOpen) this.mobileTimelineOpen = false;
      this.render();
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copy ?? '';
        try {
          await navigator.clipboard.writeText(text);
          this.showToast(`已複製：${text}`);
        } catch {
          this.showToast(text);
        }
      });
    });
  }
}
