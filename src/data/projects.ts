import { existsSync } from 'node:fs';
import { join } from 'node:path';

export interface CaseStudy {
	slug: string;
	title: string;
	subtitle?: string;
	year?: string;
	result: string;
	problem: string;
	role: string;
	approach: string[];
	outcome: string[];
	architecture: { layer: string; detail: string }[];
	techStack: string[];
	liveUrl?: string | null;
	github: { label: string; short: string; href: string }[];
	image?: string;
	achievement?: string;
}

interface Project {
	title: string;
	subtitle?: string;
	year?: string;
	achievement?: string;
	features?: string[];
	architecture?: { layer: string; detail: string }[];
	techStack: string[];
	liveUrl?: string | null;
	repo?: string;
	repos?: Record<string, string>;
	image?: string;
	caseStudy?: { result: string; problem: string; role: string; outcome: string[] };
}

const data: Project[] = [
	{
		title: 'Zippify',
		subtitle: 'A URL Shortener',
		year: '2025',
		features: [
			'Base62-encoded URL shortening with collision-safe ID generation, custom aliases, deduplication, expiration, and CRUD management',
			'Redis cache-aside strategy that reduced redirect latency by 39% (286ms to 176ms) and sustained about 290 req/s at p99 187ms under load tests (autocannon)',
			'JWT authentication with access and refresh tokens, bcrypt passwords, Resend email verification, password reset, and independently revocable multi-device sessions',
			'Distributed Redis rate limiting keyed by IP and email for link creation, login, signup, email resend, and password reset',
			'Independent Vercel and Render deployments with edge rewrites that unify routing and resolve production CORS and route/short-code conflicts',
		],
		architecture: [
			{ layer: 'Frontend', detail: 'React SPA deployed on Vercel with edge rewrites for cross-service routing' },
			{
				layer: 'Backend',
				detail: 'Node.js and Express.js REST API deployed on Render with JWT authentication and independently revocable sessions',
			},
			{ layer: 'Cache', detail: 'Redis for cache-aside redirect acceleration and distributed, per-route rate limiting' },
			{
				layer: 'Database',
				detail: 'PostgreSQL via Prisma ORM with collision-safe Base62 short-code generation and per-user deduplication',
			},
		],
		techStack: ['React', 'Node.js', 'Express.js', 'JavaScript', 'PostgreSQL', 'Prisma', 'Redis'],
		liveUrl: 'https://zippify.vercel.app',
		repos: {
			frontend: 'https://github.com/Maahhbuub/zippify-web',
			backend: 'https://github.com/Maahhbuub/zippify-server',
		},
		image: '/projects/zippify.webp',
		caseStudy: {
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
	},
	{
		title: 'Wanderlust',
		subtitle: 'Full-Stack Property Rental Platform',
		year: '2025',
		features: [
			'Interactive map integration (Mapbox geocoding, listings stored as GeoJSON)',
			'Secure user authentication (Passport session auth, connect-mongo session store)',
			'Review and rating engine with cascading review deletion',
			'Media optimization with Cloudinary (image uploads and resized previews)',
			'REST APIs with server-side validation, error handling and route ownership checks',
			'DB seed script for demos',
		],
		architecture: [
			{ layer: 'Frontend', detail: 'Server-side rendered EJS templates with dynamic listing pages' },
			{ layer: 'Backend', detail: 'Express.js MVC server handling routes, middleware, and session auth' },
			{ layer: 'Database', detail: 'MongoDB with Mongoose ODM for flexible listing and review schemas' },
			{ layer: 'Media', detail: 'Cloudinary integration for image upload, transformation, and CDN delivery' },
		],
		techStack: ['EJS', 'Node.js', 'Express.js', 'MongoDB', 'Cloudinary', 'Bootstrap'],
		liveUrl: 'https://wanderlust-3r2u.onrender.com/',
		repo: 'https://github.com/Maahhbuub/Wanderlust',
		image: '/projects/wanderlust.webp',
		caseStudy: {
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
	},
	{
		title: 'DirectEdge',
		subtitle: 'Agricultural Supply Chain Management System',
		year: '2025',
		achievement: '1st Runner-Up, UIU CSE Project Show (Summer 2025)',
		features: [
			'Multi-role dashboard (agent / shop-owner / warehouse workflows)',
			'Inventory and batch tracking',
			'Order management lifecycle',
			'Automated invoicing',
			'Hosted payment and IPN checkout flow (SslCommerz)',
			'Python demand-forecasting prototype feeding the shop-owner dashboard',
			'Secure farmer onboarding, profile management and file uploads with server-side validation',
		],
		architecture: [
			{ layer: 'Frontend', detail: 'PHP-rendered views & vanilla JavaScript for interactive UI components' },
			{ layer: 'Backend', detail: 'Python REST API handling business logic and role-based access control' },
			{ layer: 'Database', detail: 'MySQL with normalized schema for farmers, distributors, and retailers' },
			{ layer: 'Auth', detail: 'Session-based authentication with role segregation per user type' },
		],
		techStack: ['Python', 'PHP', 'JavaScript', 'MySQL', 'Tailwind CSS'],
		liveUrl: null,
		repo: 'https://github.com/TashinParvez/direct-edge',
		image: '/projects/directedge.webp',
		caseStudy: {
			result: 'Won 2nd place at the UIU CSE Project Show (Summer 2025)',
			problem:
				'Agricultural supply chains pass through many middlemen, so farmers earn less and logistics cost more. DirectEdge lets farmers sell directly to distributors and retailers.',
			role: 'Backend developer on a university team, working on the Python API and the MySQL schema.',
			outcome: [
				'1st Runner-Up (2nd place) at the UIU CSE Project Show, Summer 2025.',
				'Multi-role dashboards for agents, shop owners and warehouses.',
				'Hosted SSLCommerz checkout with IPN payment confirmation.',
				'A Python demand-forecasting prototype feeding the shop-owner dashboard.',
			],
		},
	},
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const projects: CaseStudy[] = data
	.filter((p) => p.caseStudy)
	.map((p) => {
		const c = p.caseStudy!;
		const github: { label: string; short: string; href: string }[] = [];
		if (p.repo) github.push({ label: 'Code on GitHub', short: 'Code', href: p.repo });
		if (p.repos)
			for (const [k, v] of Object.entries(p.repos))
				github.push({ label: `${k[0].toUpperCase() + k.slice(1)} code`, short: k[0].toUpperCase() + k.slice(1), href: v });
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
