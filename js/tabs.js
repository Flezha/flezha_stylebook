/*
 * Tabs behavior — ES module, dependency-free.
 * Markup contract (styles in ../css/components.css):
 *   <div data-flz-tabs>
 *     <div class="flz-tablist" role="tablist" aria-label="...">
 *       <button class="flz-tab" role="tab" id="t1" aria-controls="p1"
 *               aria-selected="true">…</button>
 *     </div>
 *     <div class="flz-tabpanel" role="tabpanel" id="p1" aria-labelledby="t1">…</div>
 *   </div>
 * The tab with aria-selected="true" in the markup is the initial tab; its
 * sibling panels must carry `hidden` in the markup so the un-enhanced page
 * is already correct without JS.
 */

export function initTabs(root = document) {
  for (const container of root.querySelectorAll('[data-flz-tabs]')) {
    setup(container);
  }
}

function setup(container) {
  const tabs = [...container.querySelectorAll('[role="tab"]')];

  const select = (tab, focus = false) => {
    for (const t of tabs) {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    }
    if (focus) tab.focus();
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const i = tabs.indexOf(tab);
      const target = {
        ArrowRight: tabs[(i + 1) % tabs.length],
        ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length],
        Home: tabs[0],
        End: tabs[tabs.length - 1],
      }[event.key];
      if (!target) return;
      event.preventDefault();
      select(target, true);
    });
  }

  // Normalize initial state: exactly one selected tab, its panel shown.
  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? tabs[0]);
}
