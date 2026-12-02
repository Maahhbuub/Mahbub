// One-time helper: gets the SPOTIFY_REFRESH_TOKEN for the hero's "Now playing" row.
//
// 1. Create an app at https://developer.spotify.com/dashboard
//    - Redirect URI: http://127.0.0.1:8888/callback   (exactly this)
//    - API: Web API
// 2. Put its Client ID and Client secret in .env as SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET.
// 3. Run: npm run spotify:auth   and open the link it prints, logged in to your Spotify account.
// 4. Copy the printed SPOTIFY_REFRESH_TOKEN into .env (and into the host's environment variables).
//
// Only read access is requested: what you're playing now and what you played recently.

import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';

const PORT = 8888;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = ['user-read-currently-playing', 'user-read-recently-played'];

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
if (!clientId || !clientSecret) {
	console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env first (see the top of this file).');
	process.exit(1);
}

const state = randomBytes(16).toString('hex');
const authUrl =
	'https://accounts.spotify.com/authorize?' +
	new URLSearchParams({
		response_type: 'code',
		client_id: clientId,
		scope: SCOPES.join(' '),
		redirect_uri: REDIRECT_URI,
		state,
	});

const server = createServer(async (req, res) => {
	const url = new URL(req.url ?? '/', REDIRECT_URI);
	if (url.pathname !== '/callback') {
		res.writeHead(404).end();
		return;
	}
	const finish = (status, message) => {
		res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message);
		server.close();
	};
	if (url.searchParams.get('state') !== state) return finish(400, 'State mismatch. Run the script again.');
	const error = url.searchParams.get('error');
	if (error) {
		console.error(`Spotify said: ${error}`);
		return finish(400, `Spotify said: ${error}. You can close this tab.`);
	}

	const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: {
			Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			code: url.searchParams.get('code') ?? '',
			redirect_uri: REDIRECT_URI,
		}),
	});
	const data = await tokenRes.json();
	if (!tokenRes.ok || !data.refresh_token) {
		console.error('Token exchange failed:', data.error_description ?? data.error ?? tokenRes.status);
		return finish(500, 'Token exchange failed. See the terminal.');
	}

	console.log('\nDone. Add this line to .env and to your host\'s environment variables:\n');
	console.log(`SPOTIFY_REFRESH_TOKEN=${data.refresh_token}\n`);
	finish(200, 'Done. Your refresh token is in the terminal. You can close this tab.');
});

server.listen(PORT, '127.0.0.1', () => {
	console.log('Open this link, log in to Spotify and approve:\n');
	console.log(authUrl + '\n');
	console.log(`Waiting for Spotify to send you back to ${REDIRECT_URI} ...`);
});
