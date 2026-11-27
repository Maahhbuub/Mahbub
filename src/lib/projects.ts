import { existsSync } from 'node:fs';
import { join } from 'node:path';
import raw from '../../data/projects.json';

export interface CaseStudy {
	slug: string;
	title: string;
	subtitle?: string;
	year?: string;
	result: string; // one line, real figures only
	problem: string;
	role: string;
	approach: string[];
	outcome: string[];
	architecture: { layer: string; detail: string }[];
	techStack: string[];
	liveUrl?: string | null;
	github: { label: string; short: string; href: string }[];
	image?: string; // only set when the file exists in /public
	achievement?: string;
}

/*
 * Case-study copy. Problem, approach and outcome are drawn from data/projects.json.
 * `role` is NOT in the data: it is inferred (repo ownership, project type) and should be
 * confirmed by Mahbub before publishing.
 */
const copy: Record<string, { result: string; problem: string; role: string; outcome: string[] }> = {
	Zippify: {
		result: 'Cut redirect latency by 39% with a Redis cache layer',
		problem:
			'A URL shortener lives or dies on redirect speed, and a public one has to survive abuse. I set out to build one the way a production service is built: collision-safe short codes, real authentication, rate limiting and measured performance.',
		role: 'Built it end to end: React frontend, Express API, PostgreSQL schema, Redis caching and the Vercel + Render deployment.',
		outcome: [
			'Redirect latency down 39%, from 286ms to 176ms, with a cache-aside Redis layer.',
			'About 290 requests per second at 187ms with zero errors under 20 concurrent connections (autocannon load test).',
			'JWT access and refresh tokens with independently revocable multi-device sessions.',
			'Live in production at zippify.vercel.app.',
		],
	},
	Wanderlust: {
		result: 'Shipped a live rental platform with maps, reviews and image uploads',
		problem:
			'Travelers need a simple way to discover places to stay and share honest reviews, and hosts need a way to list and manage their properties.',
		role: 'Built it end to end: server-rendered EJS views, the Express MVC backend, MongoDB schemas and the Cloudinary and Mapbox integrations.',
		outcome: [
			'Deployed and live on Render.',
			'Listings stored as GeoJSON and shown on an interactive Mapbox map.',
			'Session auth with ownership checks on every listing and review route.',
			'Image uploads resized and delivered through Cloudinary’s CDN.',
		],
	},
	DirectEdge: {
		result: 'Won 2nd place at the UIU CSE Project Show (Summer 2025)',
		problem:
			'Agricultural supply chains pass through many middlemen, so farmers earn less and logistics cost more. DirectEdge lets farmers sell directly to distributors and retailers.',
		role: 'Developer on a university team, working across the PHP views, the Python API and the MySQL schema.',
		outcome: [
			'1st Runner-Up (2nd place) at the UIU CSE Project Show, Summer 2025.',
			'Multi-role dashboards for agents, shop owners and warehouses.',
			'Hosted SSLCommerz checkout with IPN payment confirmation.',
			'A Python demand-forecasting prototype feeding the shop-owner dashboard.',
		],
	},
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const projects: CaseStudy[] = raw
	.filter((p) => copy[p.title])
	.map((p) => {
		const c = copy[p.title];
		const github: { label: string; short: string; href: string }[] = [];
		if (p.repo) github.push({ label: 'GitHub', short: 'Code', href: p.repo });
		if (p.repos)
			for (const [k, v] of Object.entries(p.repos))
				github.push({ label: `GitHub (${k})`, short: k[0].toUpperCase() + k.slice(1), href: v });
		const image = p.image && existsSync(join(process.cwd(), 'public', p.image)) ? p.image : undefined;
		return {
			slug: slugify(p.title),
			title: p.title,
			subtitle: p.subtitle,
			year: p.year,
			result: c.result,
			problem: c.problem,
			role: c.role,
			approach: p.features ?? [],
			outcome: c.outcome,
			architecture: p.architecture ?? [],
			techStack: p.techStack,
			liveUrl: p.liveUrl,
			github,
			image,
			achievement: p.achievement,
		};
	});
