import logo from "../assets/img/logo.png";

function SmallScreen() {
	return (
		<main className="smallScreen">
			<img src={logo} width="96px" height="96px" alt="" draggable="false" />
			<h1>Your screen is too small</h1>
			<p>Linux Clone is a desktop, so it needs more room than this. Open it on a computer, or make this window bigger.</p>
		</main>
	);
}

export default SmallScreen;
