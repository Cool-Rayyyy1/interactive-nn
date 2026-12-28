export type CourseLink = { title: string; url: string };
type CourseSection = { title: string; url?: string; items: CourseLink[] };

export const home = { title: 'Home', url: '/' };
export const about = { title: 'About', url: '/about' };

export const interactiveVisualization = {
	title: 'Interactive Visualization',
	network: { title: 'Neural Network', url: '/overview' },
	training: { title: 'Training and Backpropagation', url: '/classification' }
};

export const courseSections: CourseSection[] = [
	{
		title: 'Getting Started',
		url: '/getting-started',
		items: [
			{ title: 'What is a Neural Network?', url: '/getting-started#what-is-a-neural-network' },
			{ title: 'Perceptrons', url: '/getting-started#perceptrons' },
			{ title: 'Activation Functions', url: '/getting-started#activation-function' },
			{ title: 'Neural Networks', url: '/getting-started#building-on-perceptrons' },
			{ title: 'How Does a Neural Network Learn?', url: '/getting-started#loss-function' }
		]
	},
	{
		title: interactiveVisualization.title,
		items: [interactiveVisualization.network, interactiveVisualization.training]
	},
	{
		title: 'Underlying Math',
		url: '/calculus',
		items: [
			{ title: 'Motivation', url: '/calculus/motivation' },
			{ title: 'Derivatives', url: '/calculus/derivatives' },
			{ title: 'Derivatives of Activation Functions', url: '/calculus/derivatives-of-activation-functions' },
			{ title: 'Derivative Playground', url: '/derivative' },
			{ title: 'Gradient Descent', url: '/calculus/gradient-descent' },
			{ title: 'Backpropagation', url: '/calculus/backpropagation' },
			{ title: 'Backpropagation Playground', url: '/backpropagationPlay' }
		]
	}
];

const archivedLessons: CourseSection[] = [
	{
		title: 'One Dimension Perceptrons', url: '/one-input-perceptrons',
		items: [
			{ title: 'One Layer', url: '/one-input-perceptrons/one-layer-perceptron-new' },
			{ title: 'Two Layer', url: '/one-input-perceptrons/two-layer-perceptron' }
		]
	},
	{
		title: 'Two Dimension Perceptrons', url: '/two-input-perceptrons',
		items: [
			{ title: 'One Layer', url: '/two-input-perceptrons/one-layer-perceptron' },
			{ title: 'Two Layer', url: '/two-input-perceptrons/two-layer-perceptron' },
			{ title: 'Two Layer with Four Neurons', url: '/two-input-perceptrons/four-neuron-perceptron' }
		]
	}
];

const lessonAnchors: Record<string, string> = {
	'#network-diagram': '#building-on-perceptrons',
	'#perceptron-diagram': '#perceptrons',
	'#perceptron-example': '#perceptrons',
	'#rain-forecast': '#perceptrons'
};

export function courseTrail(pathname: string, hash: string): { title: string; url?: string }[] {
	const path = pathname.replace(/\/+$/, '') || '/';
	if (path === home.url) return [home];
	if (path === about.url) return [home, about];

	const page = path === '/playground' ? interactiveVisualization.training.url : path;
	const sectionUrl = page + (page === '/getting-started' ? (lessonAnchors[hash] ?? hash) : '');
	for (const section of [...courseSections, ...archivedLessons]) {
		const item = section.items.find(link => link.url === sectionUrl);
		if (item) return [home, section, item];
		if (section.url === page) return [home, section];
	}
	return [home, { title: 'Page Not Found' }];
}
