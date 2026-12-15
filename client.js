window.__ModuleLoader__.load({
  id: 'dsh-openkodo-quota',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'openkodo-quota';
    const STATE_URL = '/api/openkodo-quota/state';
    const REFRESH_URL = '/api/openkodo-quota/refresh';
    const ACCOUNTS_URL = '/api/openkodo-quota/accounts';
    const DELETE_URL = '/api/openkodo-quota/accounts/delete';
    const MODELS_URL = '/api/openkodo-quota/models/refresh';
    const CONSOLE_URL = '/api/openkodo-quota/console';
    const CONSOLE_USAGE_URL = '/api/openkodo-quota/console/usage';
    const CONSOLE_PERSONAL_URL = '/api/openkodo-quota/console/personal-usage';
    const CONSOLE_SESSION_URL = '/api/openkodo-quota/console/session';
    const CONSOLE_DISCONNECT_URL = '/api/openkodo-quota/console/disconnect';

    const EN = {
      title: 'OpenKodo quota',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      manageKeys: 'Manage keys',
      done: 'Done',
      loading: 'Loading OpenKodo quota…',
      empty: 'No OpenKodo API key configured yet. Add one below, or set OPENKODO_API_KEY in the DSH credential store.',
      remaining: 'Remaining',
      included: 'Plan allowance',
      leftLabel: 'left',
      resets: 'Resets',
      window5h: '5-hour window',
      window7d: 'Weekly window',
      windowPlan: 'Monthly window',
      requests5h: 'Requests / 5h',
      modelGuardrail: 'Requests / 5h by model',
      updated: 'Updated',
      unavailable: 'Quota unavailable',
      defaultLabel: 'Default key',
      keyAccount: 'OpenKodo key',
      noPlan: 'No active plan',
      labelLabel: 'Label (optional)',
      labelPlaceholder: 'e.g. Personal',
      keyLabel: 'API key',
      add: 'Add key',
      saving: 'Saving…',
      removing: 'Removing…',
      remove: 'Remove',
      keyRequired: 'Enter an OpenKodo API key.',
      keyStorageHint: 'Keys are stored in the local DSH credential store and never sent back to this page.',
      manageHint: 'Add one key per OpenKodo account. Keys on the same account share one quota.',
      loadFailed: 'Could not load quota:',
      requestFailed: 'Request failed:',
      retry: 'Retry',
      models: 'Models',
      syncModels: 'Sync models',
      syncingModels: 'Syncing models…',
      modelSyncFailed: 'Model sync failed:',
      noKeyShort: 'Not set',
      loadingShort: 'Loading…',
      unavailableShort: 'Unavailable',
      openQuota: 'Open OpenKodo quota',
      close: 'Close',
      short5h: '5h',
      shortWeekly: 'Week',
      shortMonthly: 'Month',
      teamConsole: 'Console usage (API keys / Team)',
      teamConnect: 'Connect console',
      teamReconnect: 'Reconnect',
      teamConnecting: 'Connecting…',
      teamDisconnecting: 'Disconnecting…',
      teamDisconnect: 'Disconnect',
      teamCookieLabel: 'OpenKodo console Cookie header',
      teamCookiePlaceholder: 'Paste the Cookie request header (not an API key)',
      teamCookieHowto: 'Sign in at openkodo.ai, open DevTools → Network, open an /api/user/teams request, then copy its Cookie request header.',
      teamConnectIntro: 'Connect the OpenKodo console to see per-API-key spend and Team shared pool usage.',
      teamOpenConsole: 'Open OpenKodo console',
      teamCookieRequired: 'Paste the Cookie request header from openkodo.ai.',
      teamCookieWarning: 'This is a console session, not an API key: it grants full console access and may expire. It is stored in the local DSH credential store and is never sent back to this page. The plugin only reads account, Team, personal usage export and Team usage data.',
      teamLoading: 'Loading OpenKodo console…',
      teamNoTeams: 'This console account is not in a Team yet.',
      teamSelect: 'Team',
      teamDays: 'Period',
      teamDays7: '7 days',
      teamDays30: '30 days',
      teamDays90: '90 days',
      teamPool: 'Shared pool',
      teamPoolOff: 'Not enabled',
      teamPoolOffHint: "Team keys use the owner's plan allowance.",
      teamMonthlyBudget: 'This month',
      teamNoCap: 'No cap',
      teamMembers: 'Members',
      teamPaused: 'Paused',
      teamPoolNote: 'The shared pool has one balance. The rows below show per-key spend only.',
      teamCost: 'Spend',
      teamRequests: 'Requests',
      teamTokens: 'Tokens',
      teamByKey: 'Usage by API key',
      teamShare: 'Share',
      teamLastUsed: 'Last used',
      teamKeyFallback: 'Unnamed key',
      personalTitle: 'Personal API key spend',
      personalNote: 'From the console usage export, grouped by API key. The account quota remains shared; this is spend, not a remaining limit.',
      personalNoUsage: 'No personal API key usage in this period.',
      teamNoUsage: 'No API key usage in this period.',
      teamLoadingUsage: 'Loading team usage…',
      teamLoadFailed: 'Could not load team usage:',
      teamExpired: 'The console session has expired. Sign in again and update the Cookie header.',
    };

    const ZH = {
      title: 'OpenKodo 额度',
      refresh: '刷新',
      refreshing: '刷新中…',
      manageKeys: '管理密钥',
      done: '完成',
      loading: '正在读取 OpenKodo 额度…',
      empty: '还没有配置 OpenKodo API Key。请在下方添加，或在 DSH 凭据库中设置 OPENKODO_API_KEY。',
      remaining: '剩余额度',
      included: '套餐额度',
      leftLabel: '剩余',
      resets: '重置',
      window5h: '5 小时窗口',
      window7d: '周额度',
      windowPlan: '月度额度',
      requests5h: '5 小时请求',
      modelGuardrail: '按模型的 5 小时请求',
      updated: '更新于',
      unavailable: '额度暂不可用',
      defaultLabel: '默认密钥',
      keyAccount: 'OpenKodo 密钥',
      noPlan: '当前没有生效套餐',
      labelLabel: '备注（可选）',
      labelPlaceholder: '例如：个人',
      keyLabel: 'API Key',
      add: '添加密钥',
      saving: '保存中…',
      removing: '移除中…',
      remove: '移除',
      keyRequired: '请输入 OpenKodo API Key。',
      keyStorageHint: '密钥只保存在本机 DSH 凭据库，不会回传给页面。',
      manageHint: '每个 OpenKodo 账号添加一个 Key；同一账号下的 Key 共用同一份额度。',
      loadFailed: '无法加载额度：',
      requestFailed: '请求失败：',
      retry: '重试',
      models: '模型列表',
      syncModels: '同步模型列表',
      syncingModels: '正在同步模型列表…',
      modelSyncFailed: '模型同步失败：',
      noKeyShort: '未配置',
      loadingShort: '加载中…',
      unavailableShort: '额度不可用',
      openQuota: '打开 OpenKodo 额度',
      close: '关闭',
      short5h: '5小时',
      shortWeekly: '周',
      shortMonthly: '月',
      teamConsole: '控制台用量（API Key / Team）',
      teamConnect: '连接控制台',
      teamReconnect: '重新连接',
      teamConnecting: '连接中…',
      teamDisconnecting: '断开中…',
      teamDisconnect: '断开',
      teamCookieLabel: 'OpenKodo 控制台 Cookie 请求头',
      teamCookiePlaceholder: '粘贴 Cookie 请求头（不是 API Key）',
      teamCookieHowto: '在 openkodo.ai 登录后打开开发者工具 → Network → 点开一个 /api/user/teams 请求 → 复制它的 Cookie 请求头。',
      teamConnectIntro: '连接 OpenKodo 控制台后，可查看按 API Key 拆分的已用金额和 Team 共享池用量。',
      teamOpenConsole: '打开 OpenKodo 控制台',
      teamCookieRequired: '请粘贴 openkodo.ai 的 Cookie 请求头。',
      teamCookieWarning: '这是控制台会话，不是 API Key：它拥有控制台完整权限，也可能过期。只保存在本机 DSH 凭据库，不会回传给页面。插件只读取账号、Team、个人用量导出和 Team 用量。',
      teamLoading: '正在读取 OpenKodo 控制台…',
      teamNoTeams: '这个控制台账号还没有加入任何 Team。',
      teamSelect: 'Team',
      teamDays: '周期',
      teamDays7: '7 天',
      teamDays30: '30 天',
      teamDays90: '90 天',
      teamPool: '共享额度池',
      teamPoolOff: '未启用',
      teamPoolOffHint: 'Team Key 使用 owner 的套餐额度。',
      teamMonthlyBudget: '本月',
      teamNoCap: '未设预算',
      teamMembers: '成员',
      teamPaused: '已暂停',
      teamPoolNote: '共享池只有一份余额；下面按 Key 只列出已用金额。',
      teamCost: '花费',
      teamRequests: '请求',
      teamTokens: 'Tokens',
      teamByKey: '按 API Key 的已用',
      teamShare: '占比',
      teamLastUsed: '最后使用',
      teamKeyFallback: '未命名 Key',
      personalTitle: '个人 API Key 已用',
      personalNote: '来自控制台用量导出，按 API Key 分组。账号额度仍然共享；这里只是已用金额，不是独立剩余额度。',
      personalNoUsage: '这个周期内没有个人 API Key 的用量记录。',
      teamNoUsage: '这个周期内没有按 API Key 的用量记录。',
      teamLoadingUsage: '正在读取 Team 用量…',
      teamLoadFailed: '无法读取 Team 用量：',
      teamExpired: '控制台会话已过期，请重新登录并更新 Cookie 请求头。',
    };

    const WINDOW_LABELS = { '5h': 'window5h', '7d': 'window7d', plan: 'windowPlan' };
    const SHORT_WINDOW_LABELS = { '5h': 'short5h', '7d': 'shortWeekly', plan: 'shortMonthly' };

    function GaugeIcon(props) {
      return h('svg', {
        className: props.className,
        viewBox: '0 0 24 24',
        width: 20,
        height: 20,
        fill: 'none',
        'aria-hidden': true,
      },
        h('circle', { cx: 12, cy: 12, r: 8.5, stroke: 'currentColor', strokeWidth: 1.6, opacity: 0.35 }),
        h('path', { d: 'M12 12l4.2-3.6', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('circle', { cx: 12, cy: 12, r: 1.8, fill: 'currentColor' })
      );
    }

    function formatUsd(micros) {
      const value = (Number(micros) || 0) / 1000000;
      try {
        return '$' + value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      } catch {
        return '$' + value.toFixed(2);
      }
    }

    function formatPercent(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
      const pct = Math.min(100, Math.max(0, value));
      if (pct >= 99.995) return '100%';
      if (pct > 0 && pct < 0.05) return '<0.1%';
      const floored = Math.floor(pct * 10 + 1e-9) / 10;
      return floored.toFixed(1) + '%';
    }

    function formatCount(value) {
      const number = Number(value) || 0;
      try {
        return number.toLocaleString();
      } catch {
        return String(number);
      }
    }

    function formatTime(iso) {
      if (!iso) return '';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '';
      try {
        return date.toLocaleString(undefined, {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
        });
      } catch {
        return date.toISOString().slice(5, 16).replace('T', ' ');
      }
    }

    function toneOf(pct) {
      if (typeof pct !== 'number' || !Number.isFinite(pct)) return 'idle';
      if (pct < 10) return 'low';
      if (pct < 30) return 'warn';
      return 'ok';
    }

    async function requestJson(url, options) {
      const response = await fetch(url, { credentials: 'same-origin', ...(options || {}) });
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }
      if (!response.ok) {
        const message = data && typeof data.error === 'string' ? data.error : 'HTTP ' + response.status;
        throw new Error(message);
      }
      if (data === null || typeof data !== 'object') throw new Error('Unexpected response');
      return data;
    }

const CSS = `
.okq-chip {
  box-sizing: border-box; flex: 0 0 auto; width: 100%; min-width: 0;
  display: flex; flex-direction: column; gap: 7px;
  margin: 0 0 4px; padding: 9px 10px;
  border: 1px solid transparent; border-radius: 10px; background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; text-align: left; cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
}
.okq-chip:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l1); }
.okq-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.okq-chip:active { transform: scale(0.985); }
.okq-chip-rail {
  width: 36px; height: 36px; padding: 0; margin: 0 0 4px;
  border-radius: 9px; justify-content: center; align-items: center;
  flex-direction: row; flex: none; position: relative;
}
.okq-chip-top { display: flex; align-items: center; gap: 5px; min-width: 0; }
.okq-chip-icon { width: 18px; height: 18px; flex: none; color: var(--dsw-alias-label-secondary); }
.okq-chip-name {
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600;
  line-height: 16px; letter-spacing: -0.01em;
}
.okq-chip-badge {
  flex: none; white-space: nowrap; padding: 0 5px; border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
  font-size: 10px; font-weight: 600; line-height: 15px;
}
.okq-chip-spacer { flex: 1; min-width: 0; }
.okq-chip-status {
  flex: none; white-space: nowrap; color: var(--dsw-alias-label-secondary);
  font-size: 10.5px; font-weight: 600; line-height: 16px;
}
.okq-chip-status-warn { color: var(--dsw-alias-state-warn-primary); }
.okq-chip-status-low { color: var(--dsw-alias-state-error-primary); }
.okq-chip-rail .okq-chip-dot {
  position: absolute; right: 6px; bottom: 6px; width: 6px; height: 6px;
  border: 1.5px solid var(--dsw-alias-bg-base); box-sizing: content-box;
}
.okq-chip-hero { display: flex; align-items: baseline; gap: 5px; min-width: 0; font-variant-numeric: tabular-nums; }
.okq-chip-hero-value {
  color: var(--dsw-alias-label-primary); font-size: 17px; font-weight: 600;
  line-height: 20px; letter-spacing: -0.025em;
}
.okq-chip-hero-label { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 15px; }
.okq-chip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(68px, 1fr)); gap: 6px 8px; min-width: 0; }
.okq-chip-cell { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.okq-chip-head { display: flex; align-items: baseline; gap: 4px; min-width: 0; font-variant-numeric: tabular-nums; }
.okq-chip-label {
  flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 13px;
}
.okq-chip-pct {
  flex: none; color: var(--dsw-alias-label-primary); text-align: right;
  font-size: 10px; font-weight: 600; line-height: 13px;
}
.okq-chip-pct-warn { color: var(--dsw-alias-state-warn-primary); }
.okq-chip-pct-low { color: var(--dsw-alias-state-error-primary); }
.okq-chip-bar { display: block; height: 3px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.okq-chip-fill {
  display: block; height: 100%; border-radius: 999px; background: var(--dsw-alias-brand-primary);
  transition: width 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
.okq-chip-fill-warn { background: var(--dsw-alias-state-warn-primary); }
.okq-chip-fill-low { background: var(--dsw-alias-state-error-primary); }
.okq-pop {
  position: fixed; z-index: 10000; box-sizing: border-box;
  display: flex; flex-direction: column; gap: 10px;
  padding: 12px; overflow: auto; overscroll-behavior: contain;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px;
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  font-size: 12.5px; line-height: 1.35;
  max-height: min(72vh, calc(100vh - 16px));
}
.okq-pop:focus { outline: none; }
.okq-pop *, .okq-pop *::before, .okq-pop *::after { box-sizing: border-box; }
.okq-pop-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.okq-pop .okq-cards { flex-direction: column; flex-wrap: nowrap; }
.okq-pop .okq-card { flex: 0 0 auto; max-width: none; min-width: 0; }
.okq-pop .okq-account-name, .okq-pop .okq-email { max-width: 260px; }
.okq-pop .okq-windows { grid-template-columns: repeat(auto-fit, minmax(94px, 1fr)); }
.okq-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.okq-title-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.okq-dot { width: 8px; height: 8px; border-radius: 999px; flex: none; background: var(--dsw-alias-state-idle-primary); }
.okq-dot-ok { background: var(--dsw-alias-state-success-primary); }
.okq-dot-warn { background: var(--dsw-alias-state-warn-primary); }
.okq-dot-low { background: var(--dsw-alias-state-error-primary); }
.okq-title { font-weight: 600; white-space: nowrap; }
.okq-count { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.okq-actions { display: flex; align-items: center; gap: 6px; }
.okq-btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 26px; padding: 2px 9px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 11.5px; cursor: pointer; white-space: nowrap;
}
.okq-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.okq-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.okq-btn:disabled { opacity: 0.55; cursor: default; }
.okq-btn-primary { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.okq-cards { display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; }
.okq-card {
  display: flex; flex-direction: column; gap: 6px;
  flex: 1 1 260px; min-width: 230px; max-width: 420px;
  padding: 10px 12px; border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.okq-card-error { border-color: var(--dsw-alias-state-error-primary); }
.okq-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; }
.okq-account { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.okq-account-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 230px; }
.okq-email { font-size: 11px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 230px; }
.okq-badges { display: flex; align-items: center; gap: 4px; flex: none; }
.okq-badge {
  display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary); font-size: 10.5px; white-space: nowrap;
}
.okq-remaining { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.okq-remaining-main { display: flex; align-items: baseline; gap: 5px; min-width: 0; flex-wrap: wrap; }
.okq-remaining-label { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.okq-remaining-value { font-size: 21px; font-weight: 650; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
.okq-remaining-pct { font-size: 12px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.okq-bar { height: 6px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.okq-bar-fill { height: 100%; border-radius: 999px; background: var(--dsw-alias-state-success-primary); transition: width 0.2s ease; }
.okq-bar-fill.okq-warn { background: var(--dsw-alias-state-warn-primary); }
.okq-bar-fill.okq-low { background: var(--dsw-alias-state-error-primary); }
.okq-bar-fill.okq-idle { background: var(--dsw-alias-state-idle-primary); }
.okq-sub { font-size: 11px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.okq-windows { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.okq-window { min-width: 0; padding: 5px 7px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1); }
.okq-window-label { font-size: 10.5px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.okq-window-value { font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.okq-window-sub { font-size: 10px; line-height: 1.25; color: var(--dsw-alias-label-secondary); white-space: normal; overflow-wrap: anywhere; }
.okq-models { display: flex; flex-direction: column; gap: 2px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.okq-model-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; min-width: 0; }
.okq-model-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.okq-model-value { white-space: nowrap; font-variant-numeric: tabular-nums; }
.okq-error { color: var(--dsw-alias-state-error-primary); font-size: 11.5px; overflow-wrap: anywhere; }
.okq-empty {
  display: flex; flex-direction: column; gap: 8px;
  padding: 10px 12px; border-radius: 12px;
  border: 1px dashed var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
}
.okq-manage { display: flex; flex-direction: column; gap: 6px; }
.okq-hint { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.okq-form { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.okq-field { display: flex; flex-direction: column; gap: 3px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.okq-input {
  height: 28px; min-width: 150px; padding: 0 8px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 12px;
}
.okq-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.8; }
.okq-input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 0; }
.okq-form-error { font-size: 11.5px; color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
.okq-footer { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.okq-link { padding: 3px 6px; border: 0; border-radius: 6px; background: none; color: var(--dsw-alias-state-error-primary); font: inherit; font-size: 11px; cursor: pointer; white-space: nowrap; }
.okq-link:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.okq-link:disabled { opacity: 0.55; cursor: default; }
.okq-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.okq-visually-hidden {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
.okq-team { display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); }
.okq-team-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.okq-team-heading { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.okq-team-title { font-size: 12.5px; font-weight: 600; }
.okq-team-user { max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.okq-personal { display: flex; flex-direction: column; gap: 6px; padding-bottom: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.okq-personal-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.okq-team-intro { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.okq-team-form { display: flex; flex-direction: column; gap: 6px; }
.okq-team-cookie-field { width: 100%; }
.okq-team-cookie-input { width: 100%; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.okq-team-form-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.okq-team-controls { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.okq-team-controls .okq-field { flex: 1 1 140px; min-width: 0; }
.okq-select { width: 100%; min-width: 0; }
.okq-segment { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
.okq-seg { min-height: 22px; padding: 2px 8px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10.5px; white-space: nowrap; cursor: pointer; }
.okq-seg:hover { color: var(--dsw-alias-label-primary); }
.okq-seg-active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.okq-seg:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.okq-team-summary { display: flex; flex-direction: column; gap: 7px; }
.okq-team-name-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; min-width: 0; }
.okq-team-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; }
.okq-team-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 6px; }
.okq-team-stat { min-width: 0; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
.okq-team-stat-label { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); }
.okq-team-stat-value { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.okq-team-stat-sub { display: block; font-size: 10px; line-height: 1.3; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.okq-team-usage { display: flex; flex-direction: column; gap: 6px; }
.okq-team-usage-title { font-size: 11px; font-weight: 600; }
.okq-team-totals { display: flex; flex-wrap: wrap; gap: 3px 10px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.okq-team-keys { display: flex; flex-direction: column; gap: 5px; }
.okq-team-link { align-self: flex-start; font-size: 11px; color: var(--dsw-alias-label-primary); text-decoration: underline; text-underline-offset: 2px; }
.okq-team-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.okq-team-key { display: flex; flex-direction: column; gap: 3px; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
.okq-team-key-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; min-width: 0; }
.okq-team-key-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 600; }
.okq-team-key-cost { flex: none; font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.okq-team-key-meta { display: flex; flex-wrap: wrap; gap: 2px 8px; font-size: 10px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.okq-team-key-bar { display: block; height: 3px; border-radius: 999px; overflow: hidden; background: var(--dsw-alias-bg-layer-2); }
.okq-team-key-bar > span { display: block; height: 100%; border-radius: 999px; background: var(--dsw-alias-brand-primary); }
`;

    function TeamUsageSection(props) {
      const t = props.t;
      const refreshToken = props.refreshToken || 0;
      const [info, setInfo] = React.useState(null);
      const [loading, setLoading] = React.useState(true);
      const [error, setError] = React.useState(null);
      const [formOpen, setFormOpen] = React.useState(false);
      const [cookieValue, setCookieValue] = React.useState('');
      const [saving, setSaving] = React.useState(false);
      const [saveError, setSaveError] = React.useState(null);
      const [disconnecting, setDisconnecting] = React.useState(false);
      const [selectedTeamId, setSelectedTeamId] = React.useState('');
      const [days, setDays] = React.useState(30);
      const [usage, setUsage] = React.useState(null);
      const [usageLoading, setUsageLoading] = React.useState(false);
      const [usageError, setUsageError] = React.useState(null);
      const [usageTick, setUsageTick] = React.useState(0);
      const [personal, setPersonal] = React.useState(null);
      const [personalLoading, setPersonalLoading] = React.useState(false);
      const [personalError, setPersonalError] = React.useState(null);
      const [personalDays, setPersonalDays] = React.useState(30);
      const [personalTick, setPersonalTick] = React.useState(0);
      const mountedRef = React.useRef(true);

      React.useEffect(() => {
        mountedRef.current = true;
        return () => {
          mountedRef.current = false;
        };
      }, []);

      const loadConsole = React.useCallback(async () => {
        setLoading(true);
        try {
          const data = await requestJson(CONSOLE_URL);
          if (!mountedRef.current) return;
          const teams = Array.isArray(data.teams) ? data.teams : [];
          setInfo({ ...data, teams });
          setError(null);
          setSelectedTeamId(previous => {
            if (previous && teams.some(team => team.id === previous)) return previous;
            return teams.length ? teams[0].id : '';
          });
        } catch (err) {
          if (mountedRef.current) setError(err instanceof Error ? err.message : String(err));
        } finally {
          if (mountedRef.current) setLoading(false);
        }
      }, []);

      React.useEffect(() => {
        loadConsole();
      }, [loadConsole, refreshToken]);

      React.useEffect(() => {
        if (!info || info.configured !== true || !selectedTeamId) {
          setUsage(null);
          setUsageError(null);
          setUsageLoading(false);
          return undefined;
        }
        let alive = true;
        setUsageLoading(true);
        setUsageError(null);
        const url = CONSOLE_USAGE_URL
          + '?team=' + encodeURIComponent(selectedTeamId)
          + '&days=' + days;
        requestJson(url)
          .then(data => {
            if (!alive) return;
            setUsage(data && data.teamId === selectedTeamId && data.days === days ? data : null);
          })
          .catch(err => {
            if (!alive) return;
            setUsage(null);
            setUsageError(err instanceof Error ? err.message : String(err));
          })
          .finally(() => {
            if (alive) setUsageLoading(false);
          });
        return () => {
          alive = false;
        };
      }, [info, selectedTeamId, days, usageTick]);

      React.useEffect(() => {
        if (!info || info.configured !== true || info.error) {
          setPersonal(null);
          setPersonalError(null);
          setPersonalLoading(false);
          return undefined;
        }
        let alive = true;
        setPersonalLoading(true);
        setPersonalError(null);
        requestJson(CONSOLE_PERSONAL_URL + '?days=' + personalDays)
          .then(data => {
            if (!alive) return;
            setPersonal(data && data.days === personalDays ? data : null);
          })
          .catch(err => {
            if (!alive) return;
            setPersonal(null);
            setPersonalError(err instanceof Error ? err.message : String(err));
          })
          .finally(() => {
            if (alive) setPersonalLoading(false);
          });
        return () => {
          alive = false;
        };
      }, [info, personalDays, personalTick]);

      const connectConsole = React.useCallback(async event => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (saving) return;
        if (!cookieValue.trim()) {
          setSaveError(t('teamCookieRequired'));
          return;
        }
        setSaving(true);
        setSaveError(null);
        try {
          await requestJson(CONSOLE_SESSION_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ cookie: cookieValue }),
          });
          if (!mountedRef.current) return;
          setCookieValue('');
          setFormOpen(false);
          await loadConsole();
        } catch (err) {
          if (mountedRef.current) setSaveError(err instanceof Error ? err.message : String(err));
        } finally {
          if (mountedRef.current) setSaving(false);
        }
      }, [cookieValue, saving, t, loadConsole]);

      const disconnectConsole = React.useCallback(async () => {
        if (disconnecting) return;
        setDisconnecting(true);
        setError(null);
        try {
          await requestJson(CONSOLE_DISCONNECT_URL, { method: 'POST' });
          if (!mountedRef.current) return;
          setInfo({ configured: false, user: null, teams: [] });
          setSelectedTeamId('');
          setUsage(null);
          setUsageError(null);
          setPersonal(null);
          setPersonalError(null);
          setFormOpen(false);
          setCookieValue('');
          setSaveError(null);
        } catch (err) {
          if (mountedRef.current) setError(err instanceof Error ? err.message : String(err));
        } finally {
          if (mountedRef.current) setDisconnecting(false);
        }
      }, [disconnecting]);

      const connected = Boolean(info && info.configured === true);
      const teams = info && Array.isArray(info.teams) ? info.teams : [];
      const activeTeam = teams.find(team => team.id === selectedTeamId) || teams[0] || null;
      const user = info && info.user ? info.user : null;
      const userLabel = user ? (user.email || user.name || '') : '';
      const problem = info && info.error
        ? (info.status === 401 ? t('teamExpired') : info.error)
        : error;

      const renderKeyRows = (rows, totalCostMicros) => h('div', { className: 'okq-team-keys' }, rows.map((key, index) => {
        const share = totalCostMicros > 0
          ? Math.min(100, (key.costMicros / totalCostMicros) * 100)
          : 0;
        const keyLabel = key.keyName || t('teamKeyFallback');
        return h('div', { key: key.keyId || (keyLabel + ':' + index), className: 'okq-team-key' },
          h('div', { className: 'okq-team-key-head' },
            h('span', { className: 'okq-team-key-name', title: keyLabel }, keyLabel),
            h('span', { className: 'okq-team-key-cost' }, formatUsd(key.costMicros))
          ),
          h('div', { className: 'okq-team-key-meta' },
            h('span', null, t('teamRequests') + ' ' + formatCount(key.requests)),
            h('span', null, t('teamShare') + ' ' + formatPercent(share)),
            key.lastUsedAt
              ? h('span', null, t('teamLastUsed') + ' ' + formatTime(key.lastUsedAt))
              : null
          ),
          h('div', { className: 'okq-team-key-bar', 'aria-hidden': 'true' },
            h('span', { style: { width: share + '%' } })
          )
        );
      }));

      let personalBlock = null;
      if (info && info.configured === true && !info.error) {
        let personalBody = null;
        if (personalLoading) {
          personalBody = h('div', { className: 'okq-hint' }, t('teamLoadingUsage'));
        } else if (personalError) {
          personalBody = h(React.Fragment, null,
            h('div', { className: 'okq-error', role: 'alert' }, t('teamLoadFailed') + ' ' + personalError),
            h('button', {
              className: 'okq-btn',
              type: 'button',
              onClick: () => setPersonalTick(value => value + 1),
            }, t('retry'))
          );
        } else if (personal && personal.usage) {
          const totals = personal.usage;
          const rows = Array.isArray(personal.byKey) ? personal.byKey : [];
          personalBody = h(React.Fragment, null,
            h('div', { className: 'okq-team-totals' },
              h('span', null, t('teamCost') + ': ' + formatUsd(totals.costMicros)),
              h('span', null, t('teamRequests') + ': ' + formatCount(totals.requests)),
              h('span', null, t('teamTokens') + ': ' + formatCount((totals.inputTokens || 0) + (totals.outputTokens || 0)))
            ),
            rows.length > 0
              ? renderKeyRows(rows, totals.costMicros)
              : h('div', { className: 'okq-hint' }, t('personalNoUsage')),
            h('div', { className: 'okq-hint' }, t('personalNote'))
          );
        }
        personalBlock = h('div', { className: 'okq-personal' },
          h('div', { className: 'okq-personal-head' },
            h('span', { className: 'okq-team-usage-title' }, t('personalTitle')),
            h('div', { className: 'okq-segment', role: 'group', 'aria-label': t('teamDays') },
              [7, 30, 90].map(value => h('button', {
                key: value,
                type: 'button',
                className: 'okq-seg' + (personalDays === value ? ' okq-seg-active' : ''),
                'aria-pressed': personalDays === value,
                onClick: () => setPersonalDays(value),
              }, t('teamDays' + value)))
            )
          ),
          personalBody
        );
      }

      const connectForm = h('form', { className: 'okq-team-form', onSubmit: connectConsole },
        h('label', { className: 'okq-field okq-team-cookie-field' }, t('teamCookieLabel'),
          h('input', {
            className: 'okq-input okq-team-cookie-input',
            type: 'password',
            value: cookieValue,
            onChange: event => setCookieValue(event.target.value),
            placeholder: t('teamCookiePlaceholder'),
            maxLength: 8192,
            autoComplete: 'off',
            spellCheck: false,
          })
        ),
        saveError ? h('div', { className: 'okq-form-error', role: 'alert' }, saveError) : null,
        h('div', { className: 'okq-team-form-actions' },
          h('button', { className: 'okq-btn okq-btn-primary', type: 'submit', disabled: saving },
            saving ? t('teamConnecting') : t('teamConnect')),
          h('button', {
            className: 'okq-btn',
            type: 'button',
            disabled: saving,
            onClick: () => {
              setFormOpen(false);
              setSaveError(null);
              setCookieValue('');
            },
          }, t('done'))
        ),
        h('div', { className: 'okq-hint' }, t('teamCookieHowto')),
        h('div', { className: 'okq-hint' }, t('teamCookieWarning')),
        h('a', {
          className: 'okq-team-link',
          href: 'https://openkodo.ai/dashboard/teams',
          target: '_blank',
          rel: 'noreferrer',
        }, t('teamOpenConsole'))
      );

      const header = h('div', { className: 'okq-team-head' },
        h('div', { className: 'okq-team-heading' },
          h('span', { className: 'okq-team-title' }, t('teamConsole')),
          connected && userLabel
            ? h('span', { className: 'okq-team-user', title: userLabel }, userLabel)
            : null
        ),
        connected
          ? h('button', {
              className: 'okq-link',
              type: 'button',
              onClick: disconnectConsole,
              disabled: disconnecting,
            }, disconnecting ? t('teamDisconnecting') : t('teamDisconnect'))
          : null
      );

      let content;
      if (loading && !info) {
        content = h('div', { className: 'okq-hint' }, t('teamLoading'));
      } else if (!info) {
        content = h('div', { className: 'okq-team-intro' },
          h('div', { className: 'okq-error', role: 'alert' }, t('teamLoadFailed') + ' ' + (error || '')),
          h('button', { className: 'okq-btn', type: 'button', onClick: loadConsole }, t('retry'))
        );
      } else if (!connected) {
        content = formOpen
          ? connectForm
          : h('div', { className: 'okq-team-intro' },
              h('div', { className: 'okq-hint' }, t('teamConnectIntro')),
              h('button', {
                className: 'okq-btn okq-btn-primary',
                type: 'button',
                onClick: () => {
                  setSaveError(null);
                  setFormOpen(true);
                },
              }, t('teamConnect'))
            );
      } else if (problem) {
        content = h(React.Fragment, null,
          h('div', { className: 'okq-error', role: 'alert' }, problem),
          formOpen
            ? connectForm
            : h('div', { className: 'okq-team-intro' },
                h('button', {
                  className: 'okq-btn okq-btn-primary',
                  type: 'button',
                  onClick: () => {
                    setSaveError(null);
                    setFormOpen(true);
                  },
                }, t('teamReconnect'))
              )
        );
      } else if (!activeTeam) {
        content = h(React.Fragment, null,
          personalBlock,
          h('div', { className: 'okq-hint' }, t('teamNoTeams'))
        );
      } else {
        const controls = h('div', { className: 'okq-team-controls' },
          h('label', { className: 'okq-field' }, t('teamSelect'),
            h('select', {
              className: 'okq-input okq-select',
              value: activeTeam.id,
              onChange: event => setSelectedTeamId(event.target.value),
            }, teams.map(team => h('option', { key: team.id, value: team.id }, team.name)))
          ),
          h('div', { className: 'okq-field' }, t('teamDays'),
            h('div', { className: 'okq-segment', role: 'group', 'aria-label': t('teamDays') },
              [7, 30, 90].map(value => h('button', {
                key: value,
                type: 'button',
                className: 'okq-seg' + (days === value ? ' okq-seg-active' : ''),
                'aria-pressed': days === value,
                onClick: () => setDays(value),
              }, t('teamDays' + value)))
            )
          )
        );

        const statCells = [
          h('div', { key: 'pool', className: 'okq-team-stat' },
            h('span', { className: 'okq-team-stat-label' }, t('teamPool')),
            h('span', { className: 'okq-team-stat-value' },
              activeTeam.creditPoolEnabled ? formatUsd(activeTeam.creditBalanceMicros) : t('teamPoolOff')),
            activeTeam.creditPoolEnabled
              ? null
              : h('span', { className: 'okq-team-stat-sub' }, t('teamPoolOffHint'))
          ),
          h('div', { key: 'budget', className: 'okq-team-stat' },
            h('span', { className: 'okq-team-stat-label' }, t('teamMonthlyBudget')),
            h('span', { className: 'okq-team-stat-value' },
              formatUsd(activeTeam.spentMicros)
                + (activeTeam.monthlyBudgetMicros > 0 ? ' / ' + formatUsd(activeTeam.monthlyBudgetMicros) : '')),
            activeTeam.monthlyBudgetMicros > 0
              ? null
              : h('span', { className: 'okq-team-stat-sub' }, t('teamNoCap'))
          ),
        ];
        if (activeTeam.memberCount > 0) {
          statCells.push(h('div', { key: 'members', className: 'okq-team-stat' },
            h('span', { className: 'okq-team-stat-label' }, t('teamMembers')),
            h('span', { className: 'okq-team-stat-value' }, formatCount(activeTeam.memberCount))
          ));
        }

        const summary = h('div', { className: 'okq-team-summary' },
          h('div', { className: 'okq-team-name-row' },
            h('span', { className: 'okq-team-name', title: activeTeam.name }, activeTeam.name),
            activeTeam.role ? h('span', { className: 'okq-badge' }, activeTeam.role) : null,
            activeTeam.pausedAt ? h('span', { className: 'okq-badge' }, t('teamPaused')) : null
          ),
          h('div', { className: 'okq-team-stats' }, statCells),
          h('div', { className: 'okq-hint' }, t('teamPoolNote'))
        );

        let usageBlock = null;
        if (usageLoading) {
          usageBlock = h('div', { className: 'okq-hint' }, t('teamLoadingUsage'));
        } else if (usageError) {
          usageBlock = h(React.Fragment, null,
            h('div', { className: 'okq-error', role: 'alert' }, t('teamLoadFailed') + ' ' + usageError),
            h('button', { className: 'okq-btn', type: 'button', onClick: () => setUsageTick(value => value + 1) }, t('retry'))
          );
        } else if (usage && usage.usage) {
          const totals = usage.usage;
          const rows = Array.isArray(usage.byKey) ? usage.byKey : [];
          usageBlock = h('div', { className: 'okq-team-usage' },
            h('div', { className: 'okq-team-usage-title' }, t('teamByKey')),
            h('div', { className: 'okq-team-totals' },
              h('span', null, t('teamCost') + ': ' + formatUsd(totals.costMicros)),
              h('span', null, t('teamRequests') + ': ' + formatCount(totals.requests)),
              h('span', null, t('teamTokens') + ': ' + formatCount((totals.inputTokens || 0) + (totals.outputTokens || 0)))
            ),
            rows.length === 0
              ? h('div', { className: 'okq-hint' }, t('teamNoUsage'))
              : renderKeyRows(rows, totals.costMicros)
          );
        }

        content = h(React.Fragment, null, personalBlock, controls, summary, usageBlock);
      }

      return h('section', { className: 'okq-team', 'aria-label': t('teamConsole') }, header, content);
    }

    function QuotaPanel(props) {
      const t = props.t;
      const locale = props.locale;
      const [snapshot, setSnapshot] = React.useState(null);
      const [loading, setLoading] = React.useState(true);
      const [error, setError] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [manage, setManage] = React.useState(false);
      const [label, setLabel] = React.useState('');
      const [keyValue, setKeyValue] = React.useState('');
      const [formError, setFormError] = React.useState(null);
      const [saving, setSaving] = React.useState(false);
      const [removing, setRemoving] = React.useState('');
      const [syncingModels, setSyncingModels] = React.useState(false);
      const [refreshTick, setRefreshTick] = React.useState(0);
      const [open, setOpen] = React.useState(false);
      const [pos, setPos] = React.useState(null);
      const buttonRef = React.useRef(null);
      const panelRef = React.useRef(null);
      const [, forceLocale] = React.useReducer(count => count + 1, 0);
      const wide = props.wide !== false;
      const DocumentPortal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null;

      React.useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined;
        return locale.subscribe(forceLocale);
      }, [locale]);

      React.useEffect(() => {
        let alive = true;
        const load = async () => {
          try {
            const data = await requestJson(STATE_URL);
            if (!alive) return;
            setSnapshot(data);
            setError(null);
          } catch (err) {
            if (alive) setError(err instanceof Error ? err.message : String(err));
          } finally {
            if (alive) setLoading(false);
          }
        };
        load();
        const timer = setInterval(load, 60000);
        const early = [setTimeout(load, 4000), setTimeout(load, 10000)];
        return () => {
          alive = false;
          clearInterval(timer);
          early.forEach(id => clearTimeout(id));
        };
      }, []);

      const place = React.useCallback(() => {
        const node = buttonRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
        const vh = window.innerHeight || document.documentElement.clientHeight || 768;
        const width = Math.max(280, Math.min(400, vw - 16));
        const left = Math.max(8, Math.min(rect.right + 8, vw - width - 8));
        const bottom = Math.max(8, vh - rect.bottom + 6);
        setPos({ left, bottom, width });
      }, []);

      React.useLayoutEffect(() => {
        if (open) place();
      }, [open, place]);

      React.useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            setOpen(false);
          }
        };
        const onPointerDown = event => {
          if (panelRef.current && panelRef.current.contains(event.target)) return;
          if (buttonRef.current && buttonRef.current.contains(event.target)) return;
          setOpen(false);
        };
        const onReposition = () => place();
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('mousedown', onPointerDown, true);
        window.addEventListener('resize', onReposition);
        window.addEventListener('scroll', onReposition, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('mousedown', onPointerDown, true);
          window.removeEventListener('resize', onReposition);
          window.removeEventListener('scroll', onReposition, true);
        };
      }, [open, place]);

      React.useEffect(() => {
        if (!open) return undefined;
        const panel = panelRef.current;
        if (panel && typeof panel.focus === 'function') panel.focus();
        return () => {
          const active = document.activeElement;
          const focusWasInside = active && panel && (active === panel || panel.contains(active));
          if ((!active || active === document.body || focusWasInside) && buttonRef.current && typeof buttonRef.current.focus === 'function') {
            buttonRef.current.focus();
          }
        };
      }, [open]);

      const refresh = React.useCallback(async () => {
        if (busy) return;
        setBusy(true);
        try {
          const data = await requestJson(REFRESH_URL, { method: 'POST' });
          setSnapshot(data);
          setError(null);
          setRefreshTick(value => value + 1);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setBusy(false);
        }
      }, [busy]);

      const syncModels = React.useCallback(async () => {
        if (syncingModels) return;
        setSyncingModels(true);
        try {
          const data = await requestJson(MODELS_URL, { method: 'POST' });
          setSnapshot(data);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setSyncingModels(false);
        }
      }, [syncingModels]);

      const addKey = React.useCallback(async event => {
        event.preventDefault();
        if (saving) return;
        const trimmedKey = keyValue.trim();
        if (!trimmedKey) {
          setFormError(t('keyRequired'));
          return;
        }
        setSaving(true);
        setFormError(null);
        try {
          const data = await requestJson(ACCOUNTS_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ label: label.trim(), key: trimmedKey }),
          });
          setSnapshot(data);
          setError(null);
          setKeyValue('');
          setLabel('');
        } catch (err) {
          setFormError(err instanceof Error ? err.message : String(err));
        } finally {
          setSaving(false);
        }
      }, [keyValue, label, saving, t]);

      const removeKey = React.useCallback(async id => {
        if (removing) return;
        setRemoving(id);
        try {
          const data = await requestJson(DELETE_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id }),
          });
          setSnapshot(data);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setRemoving('');
        }
      }, [removing]);

      const accounts = snapshot && Array.isArray(snapshot.accounts) ? snapshot.accounts : [];
      const hasAccounts = accounts.length > 0;
      const minPct = accounts.reduce(
        (min, account) => (typeof account.remainingPercent === 'number' ? Math.min(min, account.remainingPercent) : min),
        Infinity,
      );
      let overall = 'idle';
      if (accounts.some(account => account.ok === false)) overall = 'low';
      else if (minPct !== Infinity) overall = toneOf(minPct);
      if (error && !snapshot) overall = 'low';
      const modelState = snapshot && snapshot.models && typeof snapshot.models === 'object' ? snapshot.models : null;
      const summaryAccount = accounts.find(account => account.ok !== false) || null;
      const summaryWindows = summaryAccount && Array.isArray(summaryAccount.windows) ? summaryAccount.windows : [];
      const summaryPlan = summaryAccount && summaryAccount.plan ? summaryAccount.plan : '';
      let chipStatusText = '';
      if (error && !snapshot) chipStatusText = t('unavailableShort');
      else if (loading && !snapshot) chipStatusText = t('loadingShort');
      else if (!hasAccounts) chipStatusText = t('noKeyShort');
      else if (!summaryAccount) chipStatusText = t('unavailableShort');
      const railLabel = t('openQuota') + (summaryAccount
        ? ' · ' + formatPercent(summaryAccount.remainingPercent)
          + (typeof summaryAccount.remainingMicros === 'number' ? ' · ' + formatUsd(summaryAccount.remainingMicros) : '')
        : (chipStatusText ? ' · ' + chipStatusText : ''));
      const toggleOpen = () => {
        if (!open) place();
        setOpen(value => !value);
      };

      const renderAddForm = () => h('form', { className: 'okq-form', onSubmit: addKey },
        h('label', { className: 'okq-field' }, t('labelLabel'),
          h('input', {
            className: 'okq-input',
            type: 'text',
            value: label,
            onChange: event => setLabel(event.target.value),
            placeholder: t('labelPlaceholder'),
            maxLength: 60,
            autoComplete: 'off',
            spellCheck: false,
          })
        ),
        h('label', { className: 'okq-field' }, t('keyLabel'),
          h('input', {
            className: 'okq-input',
            type: 'password',
            value: keyValue,
            onChange: event => setKeyValue(event.target.value),
            placeholder: 'ok_live_…',
            maxLength: 512,
            autoComplete: 'off',
            spellCheck: false,
            style: { minWidth: '210px' },
          })
        ),
        h('button', { className: 'okq-btn okq-btn-primary', type: 'submit', disabled: saving }, saving ? t('saving') : t('add'))
      );

      const renderAccountBody = account => {
        const pct = account.remainingPercent;
        const width = typeof pct === 'number' ? Math.min(100, Math.max(0, pct)) : 0;
        const tone = toneOf(pct);
        const windows = Array.isArray(account.windows) ? account.windows : [];
        const models = Array.isArray(account.modelWindows) ? account.modelWindows : [];
        const five = account.requests && account.requests.fiveHour ? account.requests.fiveHour : null;
        const blocks = [];

        blocks.push(
          h('div', { key: 'remaining', className: 'okq-remaining' },
            h('div', { className: 'okq-remaining-main' },
              h('span', { className: 'okq-remaining-label' }, t('remaining')),
              h('span', { className: 'okq-remaining-value' }, formatUsd(account.remainingMicros))
            ),
            h('span', { className: 'okq-remaining-pct' }, formatPercent(pct))
          ),
          h('div', {
            key: 'bar',
            className: 'okq-bar',
            role: 'progressbar',
            'aria-label': t('remaining'),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(width),
          }, h('div', { className: 'okq-bar-fill okq-' + tone, style: { width: width + '%' } })),
          h('div', { key: 'sub', className: 'okq-sub' },
            account.includedMicros > 0 ? t('included') + ' ' + formatUsd(account.includedMicros) : t('noPlan')
          )
        );

        if (windows.length > 0) {
          blocks.push(h('div', { key: 'windows', className: 'okq-windows' }, windows.map(win => {
            const labelKey = WINDOW_LABELS[win.key] || 'windowPlan';
            const reset = win.resetsAt ? t('resets') + ' ' + formatTime(win.resetsAt) : '';
            const amount = typeof win.remainingMicros === 'number' ? formatUsd(win.remainingMicros) : '';
            const details = [amount, reset].filter(Boolean).join(' · ');
            return h('div', { key: win.key, className: 'okq-window', title: details || undefined },
              h('div', { className: 'okq-window-label' }, t(labelKey)),
              h('div', { className: 'okq-window-value' }, formatPercent(win.remainingPercent) + ' ' + t('leftLabel')),
              h('div', { className: 'okq-window-sub' }, details)
            );
          })));
        }

        if (models.length > 0) {
          blocks.push(h('div', { key: 'models', className: 'okq-models' },
            h('div', { className: 'okq-hint' }, t('modelGuardrail')),
            models.map(model => h('div', { key: 'model:' + model.model, className: 'okq-model-row' },
              h('span', { className: 'okq-model-name', title: model.model }, model.model),
              h('span', { className: 'okq-model-value' }, model.used + ' / ' + model.limit)
            ))
          ));
        }

        if (five && (five.used > 0 || five.limit > 0)) {
          blocks.push(h('div', { key: 'requests', className: 'okq-sub' },
            t('requests5h') + ': ' + five.used + (five.limit > 0 ? ' / ' + five.limit : '')
          ));
        }

        return h(React.Fragment, null, blocks);
      };

      const renderCard = account => {
        const title = account.label || account.email || (account.source === 'credential' ? t('defaultLabel') : t('keyAccount'));
        const subtitle = account.email && account.email !== title ? account.email : '';
        const isOk = account.ok !== false;
        return h('article', { key: account.id, className: 'okq-card' + (isOk ? '' : ' okq-card-error') },
          h('div', { className: 'okq-card-head' },
            h('div', { className: 'okq-account' },
              h('span', { className: 'okq-account-name', title }, title),
              subtitle ? h('span', { className: 'okq-email', title: subtitle }, subtitle) : null
            ),
            h('div', { className: 'okq-badges' },
              isOk && account.plan ? h('span', { className: 'okq-badge' }, account.plan) : null,
              manage && account.source === 'stored'
                ? h('button', {
                    type: 'button',
                    className: 'okq-link',
                    onClick: () => removeKey(account.id),
                    disabled: Boolean(removing),
                  }, removing === account.id ? t('removing') : t('remove'))
                : null
            )
          ),
          isOk
            ? renderAccountBody(account)
            : h('div', { className: 'okq-error' }, t('unavailable') + ': ' + (account.error || ''))
        );
      };

      let body;
      if (loading && !snapshot) {
        body = h('div', { className: 'okq-empty' }, t('loading'));
      } else if (error && !snapshot) {
        body = h('div', { className: 'okq-empty' },
          h('div', { className: 'okq-error' }, t('loadFailed') + ' ' + error),
          h('button', { type: 'button', className: 'okq-btn', onClick: refresh }, t('retry'))
        );
      } else {
        const chunks = [];
        if (!hasAccounts) {
          chunks.push(h('div', { key: 'empty', className: 'okq-empty' }, t('empty')));
        } else {
          chunks.push(h('div', { key: 'cards', className: 'okq-cards' }, accounts.map(renderCard)));
        }
        if (!hasAccounts || manage) {
          chunks.push(h('div', { key: 'manage', className: 'okq-manage' },
            hasAccounts ? h('div', { className: 'okq-hint' }, t('manageHint')) : null,
            renderAddForm(),
            formError ? h('div', { className: 'okq-form-error' }, formError) : null,
            h('div', { className: 'okq-hint' }, t('keyStorageHint'))
          ));
        }
        chunks.push(h(TeamUsageSection, { key: 'team', t, refreshToken: refreshTick }));
        body = h(React.Fragment, null, chunks);
      }

      const footer = snapshot
        ? h('div', { className: 'okq-footer' },
            snapshot.updatedAt ? h('span', null, t('updated') + ' ' + formatTime(snapshot.updatedAt)) : null,
            modelState && modelState.state === 'ok'
              ? h('span', null, t('models') + ' ' + modelState.count + ' · ' + t('updated') + ' ' + formatTime(modelState.updatedAt))
              : null,
            modelState && modelState.state === 'syncing'
              ? h('span', null, t('syncingModels'))
              : null,
            modelState && modelState.state === 'error'
              ? h('span', { className: 'okq-error' }, t('modelSyncFailed') + ' ' + (modelState.error || ''))
              : null,
            hasAccounts
              ? h('button', {
                  type: 'button',
                  className: 'okq-btn',
                  onClick: syncModels,
                  disabled: syncingModels,
                }, syncingModels ? t('syncingModels') : t('syncModels'))
              : null,
            hasAccounts
              ? h('button', {
                  type: 'button',
                  className: 'okq-btn',
                  onClick: () => setManage(value => !value),
                  'aria-expanded': manage,
                }, manage ? t('done') : t('manageKeys'))
              : null
          )
        : null;

      const panel = h('div', {
        ref: panelRef,
        className: 'okq-pop',
        role: 'dialog',
        'aria-label': t('title'),
        tabIndex: -1,
        style: pos
          ? { left: pos.left + 'px', bottom: pos.bottom + 'px', width: pos.width + 'px' }
          : { left: '8px', bottom: '8px', width: 'min(380px, calc(100vw - 16px))' },
      },
        h('div', { className: 'okq-pop-head' },
          h('div', { className: 'okq-title-row' },
            h('span', { className: 'okq-dot okq-dot-' + overall, 'aria-hidden': true }),
            h('span', { className: 'okq-title' }, t('title')),
            accounts.length > 1
              ? h('span', { className: 'okq-count' }, accounts.filter(account => account.ok !== false).length + ' / ' + accounts.length)
              : null
          ),
          h('div', { className: 'okq-actions' },
            h('button', { type: 'button', className: 'okq-btn', onClick: refresh, disabled: busy },
              busy ? t('refreshing') : t('refresh')
            ),
            h('button', {
              type: 'button',
              className: 'okq-btn',
              onClick: () => setOpen(false),
              'aria-label': t('close'),
            }, t('close'))
          )
        ),
        error && snapshot
          ? h('div', { className: 'okq-error', role: 'alert' }, t('requestFailed') + ' ' + error)
          : null,
        body,
        footer
      );

      const chip = wide
        ? h('button', {
            ref: buttonRef,
            type: 'button',
            className: 'okq-chip',
            onClick: toggleOpen,
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            title: t('openQuota'),
          },
            h('span', { className: 'okq-chip-top' },
              h(GaugeIcon, { className: 'okq-chip-icon' }),
              h('span', { className: 'okq-chip-name' }, 'OpenKodo'),
              summaryPlan ? h('span', { className: 'okq-chip-badge' }, summaryPlan) : null,
              accounts.length > 1 ? h('span', { className: 'okq-chip-badge' }, '×' + accounts.length) : null,
              h('span', { className: 'okq-chip-spacer' }),
              chipStatusText
                ? h('span', {
                    className: 'okq-chip-status' + (overall === 'warn' ? ' okq-chip-status-warn' : overall === 'low' ? ' okq-chip-status-low' : ''),
                  }, chipStatusText)
                : h('span', { className: 'okq-chip-dot okq-dot okq-dot-' + overall, 'aria-hidden': true })
            ),
            summaryAccount
              ? h('span', { className: 'okq-chip-hero' },
                  h('span', { className: 'okq-chip-hero-value' }, formatUsd(summaryAccount.remainingMicros)),
                  h('span', { className: 'okq-chip-hero-label' }, t('remaining'))
                )
              : null,
            summaryWindows.length > 0
              ? h('span', {
                  className: 'okq-chip-grid',
                }, summaryWindows.slice(0, 3).map(win => {
                  const labelKey = SHORT_WINDOW_LABELS[win.key] || 'shortMonthly';
                  const percent = typeof win.remainingPercent === 'number' ? win.remainingPercent : null;
                  const tone = toneOf(percent);
                  const details = [
                    typeof win.remainingMicros === 'number' ? formatUsd(win.remainingMicros) : '',
                    win.resetsAt ? t('resets') + ' ' + formatTime(win.resetsAt) : '',
                  ].filter(Boolean).join(' · ');
                  return h('span', { key: win.key, className: 'okq-chip-cell', title: details || undefined },
                    h('span', { className: 'okq-chip-head' },
                      h('span', { className: 'okq-chip-label' }, t(labelKey)),
                      h('span', {
                        className: 'okq-chip-pct' + (tone === 'warn' ? ' okq-chip-pct-warn' : tone === 'low' ? ' okq-chip-pct-low' : ''),
                      }, formatPercent(percent))
                    ),
                    h('span', { className: 'okq-chip-bar' },
                      h('span', {
                        className: 'okq-chip-fill' + (tone === 'warn' ? ' okq-chip-fill-warn' : tone === 'low' ? ' okq-chip-fill-low' : ''),
                        style: { width: (percent === null ? 0 : Math.min(100, Math.max(0, percent))) + '%' },
                      })
                    )
                  );
                }))
              : null
          )
        : h('button', {
            ref: buttonRef,
            type: 'button',
            className: 'okq-chip okq-chip-rail',
            onClick: toggleOpen,
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            'aria-label': railLabel,
            title: t('title'),
          },
            h(GaugeIcon, { className: 'okq-chip-icon' }),
            h('span', { className: 'okq-chip-dot okq-dot okq-dot-' + overall, 'aria-hidden': true })
          );

      const overlay = open ? (DocumentPortal ? h(DocumentPortal, null, panel) : panel) : null;
      return h(React.Fragment, null, h('style', null, CSS), chip, overlay);
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, 'en', EN),
          'openkodo-quota: English dictionary',
        );
        ctx.effect(
          () => ctx.locale.register(NS, 'zh', ZH),
          'openkodo-quota: Chinese dictionary',
        );
        // Every page load (each DSH start) refreshes the OpenKodo chat models.
        // This request is handled outside the Host's HMR transaction, so the
        // config edit it triggers is safe; failures are retried by the manual
        // Sync models action and by the next page load.
        if (typeof fetch === 'function') {
          fetch(MODELS_URL, { method: 'POST', credentials: 'same-origin' }).catch(() => {});
        }
        const t = ctx.locale.bind(NS);
        const Panel = props => h(QuotaPanel, { ...props, t, locale: ctx.locale });
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'openkodo-quota',
          order: 2,
        }, Panel));
      },
    };
  },
});
