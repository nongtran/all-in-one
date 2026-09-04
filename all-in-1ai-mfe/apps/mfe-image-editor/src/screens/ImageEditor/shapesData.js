import { jsx as _jsx } from "react/jsx-runtime";
export const SHAPE_DEFINITIONS = [
    {
        id: 'rectangle',
        name: 'Rectangle',
        shapeType: 'rectangle',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("rect", { x: "4", y: "4", width: "92", height: "92", rx: "4", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='4' y='4' width='92' height='92' rx='4' fill='${color}'/></svg>`,
        pathD: 'M4 4 H96 V96 H4 Z',
    },
    {
        id: 'rounded-rectangle',
        name: 'Rounded Rectangle',
        shapeType: 'rounded-rectangle',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("rect", { x: "4", y: "4", width: "92", height: "92", rx: "20", ry: "20", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='4' y='4' width='92' height='92' rx='20' ry='20' fill='${color}'/></svg>`,
    },
    {
        id: 'circle',
        name: 'Circle',
        shapeType: 'circle',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("circle", { cx: "50", cy: "50", r: "46", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='${color}'/></svg>`,
    },
    {
        id: 'oval',
        name: 'Oval',
        shapeType: 'oval',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("ellipse", { cx: "50", cy: "50", rx: "46", ry: "30", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><ellipse cx='50' cy='50' rx='46' ry='30' fill='${color}'/></svg>`,
    },
    {
        id: 'triangle',
        name: 'Triangle',
        shapeType: 'triangle',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("polygon", { points: "50,6 94,94 6,94", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,6 94,94 6,94' fill='${color}'/></svg>`,
        pathD: 'M50 6 L94 94 L6 94 Z',
    },
    {
        id: 'star',
        name: 'Star',
        shapeType: 'star',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("polygon", { points: "50,4 64,36 98,36 71,57 81,94 50,71 19,94 29,57 2,36 36,36", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 64,36 98,36 71,57 81,94 50,71 19,94 29,57 2,36 36,36' fill='${color}'/></svg>`,
        pathD: 'M50 4 L64 36 L98 36 L71 57 L81 94 L50 71 L19 94 L29 57 L2 36 L36 36 Z',
    },
    {
        id: 'diamond',
        name: 'Diamond',
        shapeType: 'diamond',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("polygon", { points: "50,4 96,50 50,96 4,50", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,50 50,96 4,50' fill='${color}'/></svg>`,
        pathD: 'M50 4 L96 50 L50 96 L4 50 Z',
    },
    {
        id: 'heart',
        name: 'Heart',
        shapeType: 'heart',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("path", { d: "M50 88.9L16.7 55.6C7.2 46.1 7.2 30.9 16.7 21.4C26.2 11.9 41.4 11.9 50.9 21.4L50 22.3L49.1 21.4C58.6 11.9 73.8 11.9 83.3 21.4C92.8 30.9 92.8 46.1 83.3 55.6L50 88.9Z", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 88.9L16.7 55.6C7.2 46.1 7.2 30.9 16.7 21.4C26.2 11.9 41.4 11.9 50.9 21.4L50 22.3L49.1 21.4C58.6 11.9 73.8 11.9 83.3 21.4C92.8 30.9 92.8 46.1 83.3 55.6L50 88.9Z' fill='${color}'/></svg>`,
        pathD: 'M50 88.9L16.7 55.6C7.2 46.1 7.2 30.9 16.7 21.4C26.2 11.9 41.4 11.9 50.9 21.4L50 22.3L49.1 21.4C58.6 11.9 73.8 11.9 83.3 21.4C92.8 30.9 92.8 46.1 83.3 55.6L50 88.9Z',
    },
    {
        id: 'arrow',
        name: 'Arrow Right',
        shapeType: 'arrow',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("path", { d: "M6 36 H52 V16 L94 50 L52 84 V64 H6 Z", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M6 36 H52 V16 L94 50 L52 84 V64 H6 Z' fill='${color}'/></svg>`,
        pathD: 'M6 36 H52 V16 L94 50 L52 84 V64 H6 Z',
    },
    {
        id: 'arrow-up',
        name: 'Arrow Up',
        shapeType: 'arrow-up',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("path", { d: "M36 94 V48 H16 L50 6 L84 48 H64 V94 Z", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M36 94 V48 H16 L50 6 L84 48 H64 V94 Z' fill='${color}'/></svg>`,
        pathD: 'M36 94 V48 H16 L50 6 L84 48 H64 V94 Z',
    },
    {
        id: 'pentagon',
        name: 'Pentagon',
        shapeType: 'pentagon',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("polygon", { points: "50,4 96,38 78,96 22,96 4,38", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,38 78,96 22,96 4,38' fill='${color}'/></svg>`,
        pathD: 'M50 4 L96 38 L78 96 L22 96 L4 38 Z',
    },
    {
        id: 'hexagon',
        name: 'Hexagon',
        shapeType: 'hexagon',
        viewBox: '0 0 100 100',
        render: (color) => _jsx("polygon", { points: "50,4 96,28 96,72 50,96 4,72 4,28", fill: color }),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,28 96,72 50,96 4,72 4,28' fill='${color}'/></svg>`,
        pathD: 'M50 4 L96 28 L96 72 L50 96 L4 72 L4 28 Z',
    },
    {
        id: 'speech-bubble',
        name: 'Speech Bubble',
        shapeType: 'speech-bubble',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("path", { d: "M8 18 C8 10 16 4 26 4 H74 C84 4 92 10 92 18 V60 C92 68 84 74 74 74 H36 L18 90 V74 H26 C16 74 8 68 8 60 Z", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M8 18 C8 10 16 4 26 4 H74 C84 4 92 10 92 18 V60 C92 68 84 74 74 74 H36 L18 90 V74 H26 C16 74 8 68 8 60 Z' fill='${color}'/></svg>`,
        pathD: 'M8 18 C8 10 16 4 26 4 H74 C84 4 92 10 92 18 V60 C92 68 84 74 74 74 H36 L18 90 V74 H26 C16 74 8 68 8 60 Z',
    },
    {
        id: 'cloud',
        name: 'Cloud',
        shapeType: 'cloud',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("path", { d: "M25 75 A18 18 0 0 1 20 42 A24 24 0 0 1 65 32 A20 20 0 0 1 85 55 A16 16 0 0 1 78 75 Z", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M25 75 A18 18 0 0 1 20 42 A24 24 0 0 1 65 32 A20 20 0 0 1 85 55 A16 16 0 0 1 78 75 Z' fill='${color}'/></svg>`,
        pathD: 'M25 75 A18 18 0 0 1 20 42 A24 24 0 0 1 65 32 A20 20 0 0 1 85 55 A16 16 0 0 1 78 75 Z',
    },
    {
        id: 'shield',
        name: 'Shield',
        shapeType: 'shield',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("path", { d: "M50 6 L88 20 V50 C88 74 50 94 50 94 C50 94 12 74 12 50 V20 Z", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 6 L88 20 V50 C88 74 50 94 50 94 C50 94 12 74 12 50 V20 Z' fill='${color}'/></svg>`,
        pathD: 'M50 6 L88 20 V50 C88 74 50 94 50 94 C50 94 12 74 12 50 V20 Z',
    },
    {
        id: 'plus',
        name: 'Cross / Plus',
        shapeType: 'plus',
        viewBox: '0 0 100 100',
        render: (color) => (_jsx("polygon", { points: "36,4 64,4 64,36 96,36 96,64 64,64 64,96 36,96 36,64 4,64 4,36 36,36", fill: color })),
        svgDataUri: (color = '%237C3AED') => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='36,4 64,4 64,36 96,36 96,64 64,64 64,96 36,96 36,64 4,64 4,36 36,36' fill='${color}'/></svg>`,
        pathD: 'M36 4 H64 V36 H96 V64 H64 V96 H36 V64 H4 V36 H36 Z',
    },
];
export const DEFAULT_SHAPES = SHAPE_DEFINITIONS.map((def) => ({
    id: def.id,
    name: def.name,
    src: def.svgDataUri(),
    type: 'svg',
    shapeType: def.shapeType,
}));
export const getShapeDefinition = (shapeKeyOrName, fallbackName) => {
    const candidates = [shapeKeyOrName, fallbackName].filter(Boolean);
    if (candidates.length === 0)
        return SHAPE_DEFINITIONS[0];
    for (const candidate of candidates) {
        const raw = candidate.toLowerCase().trim();
        const normalized = raw.replace(/[\s_]+/g, '-');
        // 1. Exact match by id or shapeType
        let found = SHAPE_DEFINITIONS.find((s) => s.id === normalized || s.shapeType === normalized);
        if (found)
            return found;
        // 2. Exact match by name
        found = SHAPE_DEFINITIONS.find((s) => s.name.toLowerCase() === raw);
        if (found)
            return found;
        // 3. Normalized name match (e.g. "cross / plus" -> "plus")
        found = SHAPE_DEFINITIONS.find((s) => s.name.toLowerCase().replace(/[\s_]+/g, '-') === normalized);
        if (found)
            return found;
        // 4. Token/Word match (e.g. "arrow right" contains "arrow", "star" in "star")
        found = SHAPE_DEFINITIONS.find((s) => {
            const sId = s.id.toLowerCase();
            return (normalized === sId ||
                normalized.startsWith(sId + '-') ||
                normalized.endsWith('-' + sId) ||
                (sId.length >= 4 && normalized.includes(sId)));
        });
        if (found)
            return found;
    }
    return SHAPE_DEFINITIONS[0];
};
export const renderShapeSvg = (shapeKeyOrName, color = '#7C3AED', fallbackName) => {
    const shapeDef = getShapeDefinition(shapeKeyOrName, fallbackName);
    return (_jsx("svg", { viewBox: shapeDef.viewBox, preserveAspectRatio: "none", style: {
            width: '100%',
            height: '100%',
            display: 'block',
        }, children: shapeDef.render(color) }));
};
//# sourceMappingURL=shapesData.js.map