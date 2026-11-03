/*
 * Dropdown behavior — ES module, dependency-free.
 * Markup contract (styles in ../css/components.css):
 *   <div data-flz-dropdown>
 *     <button class="flz-dropdown-trigger" aria-haspopup="menu">…</button>
 *     <div class="flz-dropdown" role="menu" hidden>
 *       <button class="flz-dropdown-option" role="menuitem" aria-selected="true">…</button>
 *     </div>
 *   </div>
 *
 * A `.flz-menu` panel is the same shape with rows that act rather than choose;
 * its `.flz-menu-item` rows close the panel the same way an option does.
 * The panel carries `hidden` in the markup, so a page whose JavaScript never
 * arrives shows the trigger and nothing dangling below it.
 *
 * Choosing is the site's business — the option's own click handler does it.
 * This module owns only opening, closing, and the keyboard.
 *
 * Every listener is delegated from the container, so a framework may replace
 * the trigger, the panel or the options underneath it without the dropdown
 * going dead.
 */

// Which containers are already wired. A WeakSet rather than a DOM attribute,
// because a framework that re-renders the markup would strip the attribute and
// this would bind a second set of listeners to the same element.
const bound = new WeakSet();

/** Wires every dropdown under `root` — or `root` itself, when it is one. */
export function initDropdowns(root = document) {
  const containers = root.matches?.('[data-flz-dropdown]')
    ? [root]
    : root.querySelectorAll('[data-flz-dropdown]');

  for (const container of containers) {
    if (bound.has(container)) continue;
    bound.add(container);
    setup(container);
  }
}

function setup(container) {
  const trigger = () => container.querySelector('.flz-dropdown-trigger');
  const panel = () => container.querySelector('.flz-dropdown');
  const options = () => [...container.querySelectorAll('.flz-dropdown-option')];
  const isOpen = () => panel() && !panel().hidden;

  // `at` is an index into the options, or null to land on the chosen one —
  // which is where a pointer user expects the list to start.
  const open = (at = null) => {
    panel().hidden = false;
    trigger().setAttribute('aria-expanded', 'true');
    const items = options();
    if (!items.length) return;
    const target =
      at === null
        ? (items.find((o) => o.getAttribute('aria-checked') === 'true') ?? items[0])
        : items.at(at);
    target.focus();
  };

  const close = ({ refocus = false } = {}) => {
    panel().hidden = true;
    trigger().setAttribute('aria-expanded', 'false');
    if (refocus) trigger().focus();
  };

  trigger()?.setAttribute('aria-haspopup', 'menu');
  trigger()?.setAttribute('aria-expanded', String(isOpen()));

  container.addEventListener('click', (event) => {
    if (event.target.closest('.flz-dropdown-trigger')) {
      isOpen() ? close() : open();
    } else if (event.target.closest('.flz-dropdown-option, .flz-menu-item')) {
      close({ refocus: true });
    }
  });

  container.addEventListener('keydown', (event) => {
    if (event.target.closest('.flz-dropdown-trigger')) {
      const at = { ArrowDown: 0, ArrowUp: -1 }[event.key];
      if (at === undefined) return;
      event.preventDefault();
      open(at);
      return;
    }

    if (!event.target.closest('.flz-dropdown')) return;

    const items = options();
    const i = items.indexOf(document.activeElement);
    const next = {
      ArrowDown: items[(i + 1) % items.length],
      ArrowUp: items[(i - 1 + items.length) % items.length],
      Home: items[0],
      End: items[items.length - 1],
    }[event.key];

    if (next) {
      event.preventDefault();
      next.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close({ refocus: true });
    } else if (event.key === 'Tab') {
      close();
    }
  });

  document.addEventListener('click', (event) => {
    if (isOpen() && !container.contains(event.target)) close();
  });
}
