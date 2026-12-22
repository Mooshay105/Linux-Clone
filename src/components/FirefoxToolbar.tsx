import { useState } from "react";
import type { KeyboardEvent, SubmitEvent } from "react";
import { NEW_TAB } from "../utils/browser";

/** Props for the browser's navigation bar. */
interface FirefoxToolbarProps {
	address: string;
	canGoBack: boolean;
	canGoForward: boolean;
	goBack: () => void;
	goForward: () => void;
	reload: () => void;
	/** Called with the text typed in the address bar. */
	navigate: (input: string) => void;
}

/** SVG path of each toolbar icon, drawn in a 16 by 16 box. */
const ICONS = {
	back: "M8 3 3 8l5 5M3 8h10",
	forward: "M8 3l5 5-5 5M13 8H3",
	reload: "M13 8a5 5 0 1 1-1.5-3.5L13 6M13 2.5V6H9.5",
	home: "M2.5 8 8 3l5.5 5M4 7v6h8V7",
	external: "M7 3H3v10h10V9M9.5 3H13v3.5M13 3 7.5 8.5",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d={ICONS[name]} />
		</svg>
	);
}

function FirefoxToolbar({ address, canGoBack, canGoForward, goBack, goForward, reload, navigate }: FirefoxToolbarProps) {
	const [input, setInput] = useState(address);

	function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		navigate(input);
	}

	function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
		if (e.key === "Escape") setInput(address);
	}

	return (
		<div className="firefoxToolbar">
			<button type="button" aria-label="Go back" title="Go back" disabled={!canGoBack} onClick={goBack}>
				<Icon name="back" />
			</button>
			<button type="button" aria-label="Go forward" title="Go forward" disabled={!canGoForward} onClick={goForward}>
				<Icon name="forward" />
			</button>
			<button type="button" aria-label="Reload" title="Reload" disabled={address === NEW_TAB} onClick={reload}>
				<Icon name="reload" />
			</button>
			<button type="button" aria-label="Home" title="Home" onClick={() => navigate("")}>
				<Icon name="home" />
			</button>
			<form onSubmit={handleSubmit}>
				<input type="text" aria-label="Address bar" placeholder="Search with Google or enter address" value={input} onChange={(e) => setInput(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleKeyDown} spellCheck={false} autoComplete="off" autoCapitalize="off" />
			</form>
			<button type="button" aria-label="Open in a real browser tab" title="Open in a real browser tab" disabled={address === NEW_TAB} onClick={() => window.open(address, "_blank", "noopener")}>
				<Icon name="external" />
			</button>
		</div>
	);
}

export default FirefoxToolbar;
