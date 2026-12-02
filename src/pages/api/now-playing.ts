import type { APIRoute } from 'astro';
import {
	SPOTIFY_CLIENT_ID,
	SPOTIFY_CLIENT_SECRET,
	SPOTIFY_REFRESH_TOKEN,
} from 'astro:env/server';

// Runs on the server (the rest of the site is static), so the Spotify keys never reach the browser.
export const prerender = false;

export interface NowPlaying {
	isPlaying: boolean;
	title: string;
	artists: string;
	url: string;
}

interface SpotifyTrack {
	type?: string;
	name: string;
	artists: { name: string }[];
	external_urls: { spotify: string };
}

const TIMEOUT_MS = 5000;

// Reused across requests while the function instance stays warm; Spotify tokens last an hour.
let token: { value: string; expiresAt: number } | null = null;

async function accessToken(): Promise<string> {
	if (token && token.expiresAt > Date.now() + 30_000) return token.value;
	const res = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: {
			Authorization: `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`,
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: new URLSearchParams({
			grant_type: 'refresh_token',
			refresh_token: SPOTIFY_REFRESH_TOKEN!,
		}),
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);
	const data = (await res.json()) as { access_token: string; expires_in: number };
	token = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
	return token.value;
}

async function spotify(path: string, auth: string): Promise<Response> {
	return fetch(`https://api.spotify.com/v1${path}`, {
		headers: { Authorization: `Bearer ${auth}` },
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
}

function toNowPlaying(track: SpotifyTrack, isPlaying: boolean): NowPlaying {
	return {
		isPlaying,
		title: track.name,
		artists: track.artists.map((a) => a.name).join(', '),
		url: track.external_urls.spotify,
	};
}

async function nowPlaying(): Promise<NowPlaying | null> {
	const auth = await accessToken();

	// What's playing right now (204 = nothing). Podcasts and ads have no track, so they fall through.
	// A paused track counts as the last one played: Spotify only adds a track to its
	// recently-played list after it finishes, so that list would show the one before it.
	const current = await spotify('/me/player/currently-playing', auth);
	if (current.status === 200) {
		const data = (await current.json()) as { is_playing: boolean; item: SpotifyTrack | null };
		if (data.item && data.item.type === 'track') return toNowPlaying(data.item, data.is_playing);
	} else if (current.status !== 204) {
		throw new Error(`Spotify currently-playing failed: ${current.status}`);
	}

	// Otherwise the last track played
	const recent = await spotify('/me/player/recently-played?limit=1', auth);
	if (!recent.ok) throw new Error(`Spotify recently-played failed: ${recent.status}`);
	const data = (await recent.json()) as { items: { track: SpotifyTrack }[] };
	const last = data.items[0]?.track;
	return last ? toNowPlaying(last, false) : null;
}

export const GET: APIRoute = async () => {
	if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
		return new Response(null, { status: 204 });
	}
	try {
		const track = await nowPlaying();
		if (!track) return new Response(null, { status: 204, headers: cache(60) });
		return new Response(JSON.stringify(track), {
			headers: { 'Content-Type': 'application/json', ...cache(track.isPlaying ? 30 : 60) },
		});
	} catch (error) {
		// A failure, not "nothing to show": the browser keeps the track it has, and the CDN doesn't cache it
		console.error(error);
		return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
	}
};

// Browsers always ask again; the CDN answers repeat requests for a short while so Spotify isn't hit by every visitor.
function cache(seconds: number): Record<string, string> {
	return {
		'Cache-Control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds}`,
	};
}
