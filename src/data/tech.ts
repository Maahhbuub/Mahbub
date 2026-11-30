import {
	siReact, siNodedotjs, siTypescript, siJavascript, siPostgresql, siRedis, siMongodb,
	siPrisma, siExpress, siTailwindcss, siDocker, siPython, siCplusplus, siMysql, siGit,
	siFirebase, siSupabase, siPhp, siEjs, siCloudinary, siBootstrap, siPostman, siC,
	siOpenjdk, siHtml5, siCss, siMongoose, siGithub, siLeetcode, siCodeforces, siX,
} from 'simple-icons';

export interface Glyph {
	title: string;
	path: string;
	hex: string;
}

export const linkedin: Glyph = {
	title: 'LinkedIn',
	hex: '0A66C2',
	path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};
export const github: Glyph = siGithub;
export const leetcode: Glyph = siLeetcode;
export const codeforces: Glyph = siCodeforces;
export const x: Glyph = siX;

const byName: Record<string, Glyph> = {
	React: siReact,
	'React Native': siReact,
	'Node.js': siNodedotjs,
	TypeScript: siTypescript,
	JavaScript: siJavascript,
	PostgreSQL: siPostgresql,
	Redis: siRedis,
	MongoDB: siMongodb,
	Prisma: siPrisma,
	'Express.js': siExpress,
	'Tailwind CSS': siTailwindcss,
	Docker: siDocker,
	Python: siPython,
	'C++': siCplusplus,
	C: siC,
	Java: siOpenjdk,
	MySQL: siMysql,
	Git: siGit,
	GitHub: siGithub,
	Firebase: siFirebase,
	Supabase: siSupabase,
	PHP: siPhp,
	EJS: siEjs,
	Cloudinary: siCloudinary,
	Bootstrap: siBootstrap,
	Postman: siPostman,
	HTML: siHtml5,
	CSS: siCss,
	Mongoose: siMongoose,
};

export const glyph = (name: string): Glyph | undefined => byName[name];

export const skills = {
	languages: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'PHP'],
	frontend: ['React', 'React Native', 'HTML', 'CSS', 'Tailwind CSS'],
	backend: ['Node.js', 'Express.js'],
	databases: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'],
	ormOdm: ['Prisma', 'Mongoose'],
	backendAsAService: ['Firebase', 'Supabase'],
	tools: ['Git', 'GitHub', 'Docker', 'Postman'],
	concepts: ['Data Structures & Algorithms', 'REST APIs', 'OOP'],
	algorithmicStrengths: ['Dynamic Programming', 'Graph Algorithms', 'Number Theory'],
};
