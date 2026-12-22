/** One tab of the browser. An empty address in the history stands for the new tab page. */
export interface BrowserTab {
	id: number;
	/** Every address visited in this tab, oldest first. */
	history: string[];
	/** Position in `history` of the page being shown. */
	position: number;
	/** Goes up by one on every reload, so the page is loaded again. */
	reloads: number;
}

/** The open tabs and which one is showing. */
export interface BrowserState {
	/** Always holds at least one tab. */
	tabs: BrowserTab[];
	activeId: number;
	nextId: number;
}

/** Everything that can happen to the browser's tabs. */
export type BrowserAction = { type: "navigate"; address: string } | { type: "back" } | { type: "forward" } | { type: "reload" } | { type: "newTab" } | { type: "selectTab"; id: number } | { type: "closeTab"; id: number } | { type: "reset" };

/** A site shown as a tile on the new tab page. */
export interface Shortcut {
	name: string;
	address: string;
	colour: string;
}

/** The address of the new tab page. */
export const NEW_TAB = "";

/** The browser as it is when first opened. */
export const INITIAL_BROWSER_STATE: BrowserState = {
	tabs: [{ id: 1, history: [NEW_TAB], position: 0, reloads: 0 }],
	activeId: 1,
	nextId: 2,
};

/** Sites on the new tab page. All of them allow being shown inside another page. */
export const SHORTCUTS: Shortcut[] = [
	{ name: "Google", address: "https://www.google.com/webhp?igu=1", colour: "#4285f4" },
	{ name: "Wikipedia", address: "https://en.wikipedia.org/wiki/Main_Page", colour: "#5f6368" },
	{ name: "Internet Archive", address: "https://archive.org/", colour: "#a8323e" },
	{ name: "Malcolm", address: "https://malcolmjh.com/", colour: "#e95420" },
];

/** Popular sites that refuse to be shown inside another page. Subdomains are included. */
const BLOCKED_SITES = [
	"archlinux.org",
	"chatgpt.com",
	"claude.ai",
	"debian.org",
	"developer.mozilla.org",
	"discord.com",
	"duckduckgo.com",
	"facebook.com",
	"firefox.com",
	"github.com",
	"instagram.com",
	"kernel.org",
	"linkedin.com",
	"mail.google.com",
	"mozilla.org",
	"netflix.com",
	"news.ycombinator.com",
	"reddit.com",
	"stackoverflow.com",
	"twitch.tv",
	"ubuntu.com",
	"x.com",
	"youtube.com",
];

/** Matches text that starts with a host name, such as `example.com/page` or `localhost:3000`. */
const HOST_PATTERN = /^(localhost|\d{1,3}(\.\d{1,3}){3}|([\p{L}\p{N}-]+\.)+\p{L}{2,})(:\d+)?([/?#]|$)/iu;

/**
 * Turns what was typed in the address bar into an address to load.
 * @param input The typed text.
 * @returns A web address, a Google search for the text, or the new tab page if the text is blank.
 */
export function parseAddress(input: string): string {
	const text = input.trim();
	if (text === "") return NEW_TAB;

	const hasScheme = /^https?:\/\//i.test(text);
	if (hasScheme || HOST_PATTERN.test(text)) {
		const scheme = /^localhost\b/i.test(text) ? "http" : "https";
		const candidate = hasScheme ? text : `${scheme}://${text}`;
		if (URL.canParse(candidate)) return toEmbeddable(new URL(candidate));
	}
	return `https://www.google.com/search?igu=1&q=${encodeURIComponent(text)}`;
}

/**
 * Adds the parameter Google needs before its home and search pages can be shown inside another page.
 * @param url The address to load.
 * @returns The address to use, unchanged for every other page.
 */
function toEmbeddable(url: URL): string {
	const isGoogle = url.hostname === "google.com" || url.hostname === "www.google.com";
	if (isGoogle && ["/", "/webhp", "/search"].includes(url.pathname)) {
		url.hostname = "www.google.com";
		if (url.pathname === "/") url.pathname = "/webhp";
		url.searchParams.set("igu", "1");
	}
	return url.href;
}

/**
 * Checks whether a site is known to refuse being shown inside another page.
 * @param address The address to check.
 * @returns True if the site is known to refuse.
 */
export function isBlocked(address: string): boolean {
	if (!URL.canParse(address)) return false;
	const { hostname } = new URL(address);
	return BLOCKED_SITES.some((site) => hostname === site || hostname.endsWith(`.${site}`));
}

/**
 * Gets the title to show for an address.
 * @param address The address, or the new tab page.
 * @returns The search text for a Google search, otherwise the site's host name.
 */
export function getTitle(address: string): string {
	if (address === NEW_TAB) return "New Tab";
	const url = new URL(address);
	const query = url.searchParams.get("q");
	if (url.hostname === "www.google.com" && url.pathname === "/search" && query) return `${query} - Google Search`;
	return url.hostname.replace(/^www\./, "");
}

/**
 * Gets the address a tab is showing.
 * @param tab The tab.
 * @returns The tab's current address.
 */
export function getAddress(tab: BrowserTab): string {
	return tab.history[tab.position];
}

/**
 * Works out the browser's next state. Closing the only tab leaves a fresh one in its place.
 * @param state The current state.
 * @param action What happened.
 * @returns The new state.
 */
export function browserReducer(state: BrowserState, action: BrowserAction): BrowserState {
	function updateActive(update: (tab: BrowserTab) => BrowserTab): BrowserState {
		return { ...state, tabs: state.tabs.map((tab) => (tab.id === state.activeId ? update(tab) : tab)) };
	}

	switch (action.type) {
		case "navigate":
			return updateActive((tab) => {
				if (getAddress(tab) === action.address) return { ...tab, reloads: tab.reloads + 1 };
				const history = [...tab.history.slice(0, tab.position + 1), action.address];
				return { ...tab, history, position: history.length - 1 };
			});
		case "back":
			return updateActive((tab) => ({ ...tab, position: Math.max(tab.position - 1, 0) }));
		case "forward":
			return updateActive((tab) => ({ ...tab, position: Math.min(tab.position + 1, tab.history.length - 1) }));
		case "reload":
			return updateActive((tab) => ({ ...tab, reloads: tab.reloads + 1 }));
		case "newTab":
			return {
				tabs: [...state.tabs, { id: state.nextId, history: [NEW_TAB], position: 0, reloads: 0 }],
				activeId: state.nextId,
				nextId: state.nextId + 1,
			};
		case "selectTab":
			return { ...state, activeId: action.id };
		case "closeTab": {
			const index = state.tabs.findIndex((tab) => tab.id === action.id);
			if (index === -1) return state;
			if (state.tabs.length === 1) return browserReducer(state, { type: "reset" });
			const tabs = state.tabs.filter((tab) => tab.id !== action.id);
			const activeId = action.id === state.activeId ? tabs[Math.min(index, tabs.length - 1)].id : state.activeId;
			return { ...state, tabs, activeId };
		}
		case "reset":
			return {
				tabs: [{ id: state.nextId, history: [NEW_TAB], position: 0, reloads: 0 }],
				activeId: state.nextId,
				nextId: state.nextId + 1,
			};
	}
}
