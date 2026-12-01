export default {
	enabled: true,
	// The pets, in the order they take turns: a different one each day (changing at the visitor's
	// local midnight). Visitors can pick another for the day by right-clicking (or long-pressing) it.
	// Each id needs a sprite at public/oneko/oneko-<id>.gif.
	variants: [
		{ id: 'classic', name: 'Cat' },
		{ id: 'tora', name: 'Tora' },
		{ id: 'dog', name: 'Dog' },
	],
};
