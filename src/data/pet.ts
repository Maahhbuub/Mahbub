export default {
	enabled: true,
	// The pets visitors can choose by right-clicking (or long-pressing) the pet.
	// Each id needs a sprite at public/oneko/oneko-<id>.gif. The first one is the default.
	variants: [
		{ id: 'classic', name: 'Cat' },
		{ id: 'tora', name: 'Tabby cat' },
		{ id: 'dog', name: 'Dog' },
	],
};
