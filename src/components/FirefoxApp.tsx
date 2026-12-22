import React, { useEffect, useReducer, useRef, useState } from "react";
import minimize from "../assets/img/minimize.png";
import maximize from "../assets/img/maximize.png";
import close from "../assets/img/close.png";
import FirefoxPage from "./FirefoxPage";
import FirefoxToolbar from "./FirefoxToolbar";
import { browserReducer, getAddress, getTitle, INITIAL_BROWSER_STATE, parseAddress } from "../utils/browser";

interface AppProps {
	windowX: string;
	windowY: string;
	isOpen: boolean;
	isTopWindow: boolean;
	closeApp: () => void;
	setTopWindow: () => void;
}

const FirefoxApp: React.FC<AppProps> = ({ windowX, windowY, isOpen, isTopWindow, closeApp, setTopWindow }) => {
	const [state, dispatch] = useReducer(browserReducer, INITIAL_BROWSER_STATE);
	const [isMaximized, setIsMaximized] = useState(false);
	const windowRef = useRef<HTMLDivElement>(null);
	const activeTab = state.tabs.find((tab) => tab.id === state.activeId) ?? state.tabs[0];

	useEffect(() => {
		function onBlur() {
			if (document.activeElement instanceof HTMLIFrameElement && windowRef.current?.contains(document.activeElement)) {
				setTopWindow();
			}
		}

		window.addEventListener("blur", onBlur);
		return () => window.removeEventListener("blur", onBlur);
	}, [setTopWindow]);

	function navigate(input: string) {
		dispatch({ type: "navigate", address: parseAddress(input) });
	}

	function quit() {
		dispatch({ type: "reset" });
		setIsMaximized(false);
		closeApp();
	}

	function closeTab(id: number) {
		if (state.tabs.length === 1) {
			quit();
		} else {
			dispatch({ type: "closeTab", id });
		}
	}

	return (
		<div id="firefox" ref={windowRef} className={`firefoxApp ${isOpen ? "show" : "hide"} ${isMaximized ? "maximized" : ""}`} style={{ top: isMaximized ? "32px" : windowY, left: isMaximized ? "70px" : windowX, zIndex: isTopWindow ? "3" : "1" }} onClick={setTopWindow}>
			<div className="app-header" onDoubleClick={(e) => e.target === e.currentTarget && setIsMaximized(!isMaximized)}>
				<div className="firefoxTabs">
					{state.tabs.map((tab) => {
						const title = getTitle(getAddress(tab));
						return (
							<div key={tab.id} className={`firefoxTab ${tab.id === activeTab.id ? "activeFirefoxTab" : ""}`}>
								<button type="button" className="firefoxTabTitle" title={title} aria-pressed={tab.id === activeTab.id} onClick={() => dispatch({ type: "selectTab", id: tab.id })}>
									{title}
								</button>
								<button type="button" className="firefoxTabButton" aria-label={`Close ${title}`} onClick={() => closeTab(tab.id)}>
									×
								</button>
							</div>
						);
					})}
					<button type="button" className="firefoxTabButton" aria-label="New tab" title="New tab" onClick={() => dispatch({ type: "newTab" })}>
						+
					</button>
				</div>
				<div className="app-buttons">
					<img src={minimize} width="24px" height="24px" alt="Minimize" onClick={closeApp} draggable="false" />
					<img src={maximize} width="24px" height="24px" alt="Maximize" onClick={() => setIsMaximized(!isMaximized)} draggable="false" />
					<img src={close} width="24px" height="24px" alt="Close" onClick={quit} draggable="false" />
				</div>
			</div>
			<FirefoxToolbar key={`${activeTab.id}-${activeTab.position}-${getAddress(activeTab)}`} address={getAddress(activeTab)} canGoBack={activeTab.position > 0} canGoForward={activeTab.position < activeTab.history.length - 1} goBack={() => dispatch({ type: "back" })} goForward={() => dispatch({ type: "forward" })} reload={() => dispatch({ type: "reload" })} navigate={navigate} />
			<div className="app-content">
				{state.tabs.map((tab) => (
					<div key={tab.id} className="firefoxTabContent" hidden={tab.id !== activeTab.id}>
						<FirefoxPage key={`${tab.position}-${tab.reloads}-${getAddress(tab)}`} address={getAddress(tab)} navigate={navigate} />
					</div>
				))}
			</div>
		</div>
	);
};

export default FirefoxApp;
