/**
 * AnnadataAI - UI Helpers, Notifications, Markdown Formatting & Mobile Menu
 */

const ui = {
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  },

  /**
   * Safely formats assistant markdown (**bold**, *italic*, bullets, newlines) into crisp HTML
   */
  formatChatMarkdown(rawText) {
    if (!rawText) return '';
    let safe = this.escapeHtml(rawText);
    // Bold **text**
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic *text*
    safe = safe.replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
    // Line breaks
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  },

  showToast(message, type = 'success', durationMs = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = '✔';
    if (type === 'error') icon = '✖';
    if (type === 'warning') icon = '⚠';
    if (type === 'info') icon = 'ℹ';

    toast.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.6rem;">
        <span style="font-weight: bold;">${icon}</span>
        <span>${this.escapeHtml(message)}</span>
      </div>
      <button onclick="this.parentElement.remove()" style="background: none; border: none; cursor: pointer; color: inherit; font-size: 1.15rem; line-height: 1;">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, durationMs);
  },

  showLoading(message = null) {
    const resolvedMsg = message || (typeof window.t === 'function' ? window.t('ui_processing') : 'Processing request...');
    let loader = document.getElementById('global-loading-overlay');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'global-loading-overlay';
      loader.className = 'loading-overlay';
      document.body.appendChild(loader);
    }

    loader.innerHTML = `
      <div class="spinner spinner-primary" style="width: 48px; height: 48px; margin-bottom: 1rem;"></div>
      <h3 style="color: var(--primary-dark); font-weight: 700; margin-bottom: 0.25rem;">AnnadataAI</h3>
      <p style="color: var(--text-muted); font-size: 0.95rem;">${this.escapeHtml(resolvedMsg)}</p>
    `;
    loader.style.display = 'flex';
  },

  hideLoading() {
    const loader = document.getElementById('global-loading-overlay');
    if (loader) {
      loader.style.display = 'none';
    }
  },

  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  renderConfidenceBadge(tier, score) {
    const tierStr = String(tier || '').toUpperCase();
    const pct = (Number(score || 0) * 100).toFixed(1);
    const pick = window.i18n ? window.i18n.pick : (m => m.en);
    if (tierStr === 'HIGH' || tierStr === 'DEFINITIVE_PREDICTION') {
      const label = pick({ en: 'High Confidence', hi: 'उच्च विश्वसनीयता', hl: 'Zyada Bharosa' });
      return `<span class="badge badge-success">${label} (${pct}%)</span>`;
    } else if (tierStr === 'MEDIUM' || tierStr === 'UNCERTAIN_PREDICTION' || tierStr === 'UNCERTAIN') {
      const label = pick({ en: 'Moderate Confidence', hi: 'मध्यम विश्वसनीयता', hl: 'Darmiyani Bharosa' });
      return `<span class="badge badge-warning">${label} (${pct}%)</span>`;
    } else {
      const label = pick({ en: 'Low Confidence', hi: 'कम विश्वसनीयता', hl: 'Kam Bharosa' });
      return `<span class="badge badge-danger">${label} (${pct}%)</span>`;
    }
  },

  renderSeverityBadge(category, pct) {
    const cat = String(category || '').toLowerCase();
    const formattedPct = typeof pct === 'number' ? `${pct.toFixed(1)}%` : '';
    const pick = window.i18n ? window.i18n.pick : (m => m.en);
    if (cat === 'low') {
      const label = pick({ en: 'Low Severity', hi: 'हल्की गंभीरता', hl: 'Kam Gambhirta' });
      return `<span class="badge badge-success">${label} (${formattedPct})</span>`;
    } else if (cat === 'moderate') {
      const label = pick({ en: 'Moderate Severity', hi: 'मध्यम गंभीरता', hl: 'Darmiyani Gambhirta' });
      return `<span class="badge badge-warning">${label} (${formattedPct})</span>`;
    } else if (cat === 'high') {
      const label = pick({ en: 'High Severity', hi: 'उच्च गंभीरता', hl: 'Zyada Gambhirta' });
      return `<span class="badge badge-danger">${label} (${formattedPct})</span>`;
    } else {
      const label = pick({ en: 'Healthy Crop', hi: 'स्वस्थ फसल', hl: 'Swasth Fasal' });
      return `<span class="badge badge-info">${label}</span>`;
    }
  },

  // Notification Subsystem Helpers
  notificationsCache: [],
  unreadNotificationsCount: 0,

  async fetchNotifications() {
    if (!api.getToken()) return;
    try {
      const res = await api.get('/api/notifications?limit=10');
      this.notificationsCache = res.notifications || [];
      this.unreadNotificationsCount = res.unreadCount || 0;
      this.updateNotificationBadge();
      this.renderNotificationList();
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    }
  },

  updateNotificationBadge() {
    const badge = document.getElementById('notification-badge');
    if (!badge) return;
    if (this.unreadNotificationsCount > 0) {
      badge.textContent = this.unreadNotificationsCount > 99 ? '99+' : this.unreadNotificationsCount;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  },

  toggleNotifications() {
    const dropdown = document.getElementById('notification-dropdown');
    if (!dropdown) return;
    if (dropdown.style.display === 'block') {
      dropdown.style.display = 'none';
    } else {
      dropdown.style.display = 'block';
      this.renderNotificationList();
    }
  },

  renderNotificationList() {
    const listContainer = document.getElementById('notification-items-container');
    if (!listContainer) return;

    if (!this.notificationsCache || this.notificationsCache.length === 0) {
      const emptyNotif = window.i18n ? window.i18n.pick({
        en: 'No notifications at this time',
        hi: 'इस समय कोई सूचना नहीं है',
        hl: 'Abhi koi notification nahi hai'
      }) : 'No notifications at this time';
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 0.5rem; color: var(--text-muted); font-size: 0.85rem;">
          🔔 ${emptyNotif}
        </div>
      `;
      return;
    }

    listContainer.innerHTML = this.notificationsCache.map(n => {
      let icon = '📢';
      if (n.type === 'expert_assignment') icon = '👨‍🔬';
      if (n.type === 'info_requested') icon = '❓';
      if (n.type === 'review_completed') icon = '✅';
      if (n.type === 'weather_alert') icon = '🌦';

      const unreadStyle = !n.isRead ? 'background: var(--primary-surface); font-weight: 600;' : 'background: transparent;';
      return `
        <div onclick="ui.handleNotificationClick('${n._id}', '${n.referenceId || ''}', '${n.type}')" 
             style="padding: 0.65rem 0.75rem; border-bottom: 1px solid var(--border-color); border-radius: var(--radius-sm); cursor: pointer; transition: background 0.2s; ${unreadStyle}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;">
            <div style="display: flex; gap: 0.5rem; align-items: flex-start;">
              <span style="font-size: 1.1rem;">${icon}</span>
              <div>
                <div style="font-size: 0.85rem; color: var(--text-main);">${this.escapeHtml(n.title)}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.15rem;">${this.escapeHtml(n.message)}</div>
              </div>
            </div>
            ${!n.isRead ? '<span style="width: 8px; height: 8px; border-radius: 50%; background: var(--primary); margin-top: 4px; flex-shrink: 0;"></span>' : ''}
          </div>
          <div style="font-size: 0.7rem; color: var(--text-muted); text-align: right; margin-top: 0.25rem;">
            ${ui.formatDate(n.createdAt)}
          </div>
        </div>
      `;
    }).join('');
  },

  async handleNotificationClick(notificationId, referenceId, type) {
    try {
      await api.put(`/api/notifications/${notificationId}/read`, {});
      this.unreadNotificationsCount = Math.max(0, this.unreadNotificationsCount - 1);
      this.updateNotificationBadge();
    } catch (e) {
      console.warn(e);
    }

    const dropdown = document.getElementById('notification-dropdown');
    if (dropdown) dropdown.style.display = 'none';

    if (referenceId) {
      if (type === 'review_completed' || type === 'info_requested' || type === 'expert_assignment') {
        const user = auth.getUser();
        if (user && user.role === 'expert') {
          window.location.href = `expert-review.html?id=${referenceId}`;
        } else {
          window.location.href = `history.html`;
        }
      }
    }
  },

  async markAllNotificationsRead() {
    try {
      await api.put('/api/notifications/read-all', {});
      this.unreadNotificationsCount = 0;
      this.notificationsCache.forEach(n => n.isRead = true);
      this.updateNotificationBadge();
      this.renderNotificationList();
      this.showToast(
        window.i18n
          ? window.i18n.pick({
              en: 'All notifications marked as read',
              hi: 'सभी सूचनाओं को पढ़ा हुआ चिह्नित किया गया',
              hl: 'Saari notifications read mark ho gayi hain'
            })
          : 'All notifications marked as read',
        'success'
      );
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }
};

function toggleMobileMenu() {
  const menu = document.querySelector('.nav-menu');
  if (menu) {
    menu.classList.toggle('mobile-open');
  }
}

window.toggleMobileMenu = toggleMobileMenu;
window.ui = ui;

ui.replaceDecorativeEmojis = function () {
  const iconByEmoji = new Map([
    ['➕', 'plus'], ['⏳', 'hourglass'], ['↗', 'arrow-up-right'], ['☰', 'menu'],
    ['✔', 'check'], ['✓', 'check'], ['✖', 'close'], ['❓', 'help'],
    ['✅', 'check-circle'], ['❌', 'x-circle'], ['⚠', 'warning'], ['ℹ', 'info'],
    ['🌦', 'weather'], ['🌧', 'rain'], ['🌱', 'sprout'], ['🌽', 'corn'],
    ['🌾', 'wheat'], ['🌿', 'leaf'], ['🍃', 'leaf'], ['🍅', 'tomato'],
    ['🍎', 'apple'], ['🥔', 'potato'], ['🎉', 'sparkles'], ['🎤', 'mic'],
    ['🎯', 'target'], ['🏛', 'building'], ['🏠', 'home'], ['🐛', 'bug'],
    ['👥', 'users'], ['👨‍🌾', 'users'], ['👨‍🔬', 'microscope'], ['🤖', 'robot'],
    ['💊', 'pill'], ['💡', 'bulb'], ['📅', 'calendar'], ['📈', 'chart-line'],
    ['📊', 'chart-bar'], ['📌', 'pin'], ['📍', 'pin'], ['📚', 'book'],
    ['📜', 'history'], ['📝', 'note'], ['📞', 'phone'], ['📢', 'megaphone'],
    ['📨', 'send'], ['📩', 'inbox'], ['📬', 'inbox'], ['📷', 'camera'],
    ['📸', 'camera'], ['🔇', 'volume-off'], ['🔊', 'volume'], ['🔍', 'search'],
    ['🔐', 'lock'], ['🔓', 'lock'], ['🔔', 'bell'], ['🔬', 'microscope'],
    ['🔴', 'record'], ['🖼', 'image'], ['🗑', 'trash'], ['🗣', 'speech'],
    ['🙏', 'hands'], ['🛡', 'shield'], ['🟡', 'warning'], ['🦠', 'microbe'],
    ['🧪', 'flask'], ['🪱', 'worm'], ['⏹', 'close']
  ]);
  const excludedSelector = [
    'script', 'style', 'textarea', 'input', 'select', 'option',
    '[contenteditable="true"]', '.bot-bubble', '.user-bubble', '.cw-bubble',
    '[data-user-content]'
  ].join(',');
  const emojiPattern = /[\p{Extended_Pictographic}\u2630\u2197\u23F9\u2713](?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D[\p{Extended_Pictographic}\u2630\u2197\u23F9\u2713](?:\uFE0F|\p{Emoji_Modifier})?)*/gu;

  const makeIcon = (iconName) => {
    const wrapper = document.createElement('span');
    wrapper.className = 'ui-emoji-icon';
    wrapper.setAttribute('aria-hidden', 'true');

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('ui-emoji-svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('focusable', 'false');

    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    const iconHref = `images/annadata-icons.svg#${iconName}`;
    use.setAttribute('href', iconHref);
    use.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', iconHref);
    svg.appendChild(use);
    wrapper.appendChild(svg);
    return wrapper;
  };

  const replaceInTextNode = (textNode) => {
    const parent = textNode.parentElement;
    if (!parent || parent.closest(excludedSelector) || !emojiPattern.test(textNode.nodeValue)) {
      emojiPattern.lastIndex = 0;
      return;
    }

    emojiPattern.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    let match;
    while ((match = emojiPattern.exec(textNode.nodeValue)) !== null) {
      if (match.index > cursor) {
        fragment.appendChild(document.createTextNode(textNode.nodeValue.slice(cursor, match.index)));
      }
      const normalizedEmoji = match[0].replace(/\uFE0F/g, '');
      fragment.appendChild(makeIcon(iconByEmoji.get(match[0]) || iconByEmoji.get(normalizedEmoji) || 'sparkles'));
      cursor = match.index + match[0].length;
    }
    if (cursor < textNode.nodeValue.length) {
      fragment.appendChild(document.createTextNode(textNode.nodeValue.slice(cursor)));
    }
    textNode.parentNode.replaceChild(fragment, textNode);
    emojiPattern.lastIndex = 0;
  };

  const replaceInSubtree = (root) => {
    if (root.nodeType === Node.TEXT_NODE) {
      replaceInTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(excludedSelector)) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let textNode;
    while ((textNode = walker.nextNode())) textNodes.push(textNode);
    textNodes.forEach(replaceInTextNode);
  };

  replaceInSubtree(document.body);
  const observer = new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'characterData') {
        replaceInSubtree(record.target);
      } else {
        record.addedNodes.forEach(replaceInSubtree);
      }
    });
  });
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ui.replaceDecorativeEmojis, { once: true });
} else {
  ui.replaceDecorativeEmojis();
}
