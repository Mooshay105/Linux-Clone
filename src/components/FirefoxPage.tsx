import { useState } from "react";
import type { SubmitEvent } from "react";
import firefox from "../assets/img/firefox.png";
import { getTitle, isBlocked, NEW_TAB, SHORTCUTS } from "../utils/browser";

/** Props for the page shown inside a tab. */
interface FirefoxPageProps {
	address: string;
	/** Called with the text typed in the search box, or the address of a shortcut. */
	navigate: (input: string) => void;
}

function FirefoxPage({ address, navigate }: FirefoxPageProps) {
	const [search, setSearch] = useState("");

	function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		if (search.trim() !== "") navigate(search);
	}

	if (address === NEW_TAB) {
		return (
			<div className="firefoxNewTab">
				<div className="firefoxLogo">
					<img src={firefox} width="64px" height="64px" alt="" draggable="false" />
					<p>Firefox</p>
				</div>
				<form onSubmit={handleSubmit}>
					<input type="text" aria-label="Search" placeholder="Search with Google or enter address" value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" />
				</form>
				<div className="firefoxShortcuts">
					{SHORTCUTS.map((shortcut) => (
						<button type="button" key={shortcut.address} onClick={() => navigate(shortcut.address)}>
							<span style={{ backgroundColor: shortcut.colour }}>{shortcut.name[0]}</span>
							{shortcut.name}
						</button>
					))}
				</div>
			</div>
		);
	}

	if (isBlocked(address)) {
		return (
			<div className="firefoxError">
				<h2>Firefox Can’t Open This Page</h2>
				<p>To protect your security, {getTitle(address)} will not allow Firefox to display the page if another site has embedded it. To see this page, you need to open it in a new window.</p>
				<button type="button" onClick={() => window.open(address, "_blank", "noopener")}>
					Open Site in New Window
				</button>
			</div>
		);
	}

	const isOwnSite = new URL(address).origin === window.location.origin;
	const sandbox = `allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox ${isOwnSite ? "" : "allow-same-origin"}`;

	return <iframe className="firefoxFrame" src={address} title={getTitle(address)} sandbox={sandbox} allow="fullscreen" />;
}

export default FirefoxPage;
