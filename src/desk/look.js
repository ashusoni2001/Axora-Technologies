/* How the Clear Desk design looks. vite.config.js writes both on <html>; desk.css and stage/colours.js follow them.

   data-look="frost"   Frost Aurora, the pale blue of the light site (the owner's choice of 2026-12-28).
                       Missing with VITE_CLEAR_DESK_THEME=green: the first colours, pale green.
   data-glass="on"     the box on the services page and the AirRAG panel are made of glass (an experiment of 2026-12-28).
                       Missing with VITE_CLEAR_DESK_GLASS=off: as they were before.

   Only in `npm run dev`: ?look=frost, ?look=desk, ?glass=on and ?glass=off show the other one without a restart, for as
   long as the tab is open. */
if (import.meta.env.DEV) {
  const url = new URL(location.href);
  for (const [name, values] of [["look", ["frost", "desk"]], ["glass", ["on", "off"]]]) {
    const asked = url.searchParams.get(name);
    if (values.includes(asked)) {
      sessionStorage.setItem(`axora-${name}`, asked);
      url.searchParams.delete(name);
      history.replaceState(history.state, "", url);
    }
    const now = sessionStorage.getItem(`axora-${name}`);
    if (now) document.documentElement.dataset[name] = now;
  }
}
