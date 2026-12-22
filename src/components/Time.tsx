import { useState, useEffect } from "react";

function formatDateTime(date: Date) {
	const dateString = date.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
	const timeString = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }).toUpperCase();
	return `${dateString} ${timeString}`;
}

function Time() {
	const [time, setTime] = useState(() => formatDateTime(new Date()));

	useEffect(() => {
		const intervalId = setInterval(() => setTime(formatDateTime(new Date())), 1000);
		return () => clearInterval(intervalId);
	}, []);

	return <p className="barfield">{time}</p>;
}

export default Time;
