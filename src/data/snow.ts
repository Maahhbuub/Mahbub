export default {
	// Set to false to turn the snowfall off. When off it isn't rendered and its script isn't shipped.
	enabled: true,
	// How many flakes, as a multiplier: 1 is about 230 on a 1920×1080 window (fewer on smaller
	// screens, never under 40 or over 320). Try 0.5 for a light flurry or 1.5 for a storm.
	density: 1,
	// Flakes swirl away from the mouse pointer (or a finger) and drift as the page scrolls.
	interactive: true,
};
