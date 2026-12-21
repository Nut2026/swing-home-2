import { useEffect, useMemo, useRef } from 'react';
import rawMosaicSvg from '../assets/images/pixel-mosaic.svg?raw';
import rawMosaicE2eggSvg from "../assets/images/pixel-mosaic-e2egg.svg?raw";
import { consumeTextboxDismissed } from '../textbox/dismissClickGuard';
import './obstacle.css';

const COLOURS = ['#2B5E3C', '#16301F', '#5A2D6E'];

type OriginalFill = {
  styleFill: string;
  attrFill: string | null;
};

type SquareMemory = {
  active: Map<number, string>;
  broken: Set<number>;
};

function prepareSvgMarkup(svgString: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg) return svgString;

  svg.style.removeProperty('width');
  svg.style.removeProperty('height');

  if (!svg.hasAttribute('viewBox')) {
    const rawW = parseFloat(svg.getAttribute('width') || '0');
    const rawH = parseFloat(svg.getAttribute('height') || '0');
    if (rawW > 0 && rawH > 0) {
      svg.setAttribute('viewBox', `0 0 ${rawW} ${rawH}`);
    }
  }

  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

  return svg.outerHTML;
}

interface ObstacleMosaicProps {
  unlocked?: boolean;
}

export function ObstacleMosaic({ unlocked = false }: ObstacleMosaicProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const memoryRef = useRef<Record<string, SquareMemory>>({});
  const preparedSvg = useMemo(() => prepareSvgMarkup(unlocked ? rawMosaicE2eggSvg : rawMosaicSvg), [unlocked]);

  useEffect(() => {
    const svg = containerRef.current?.querySelector('svg');
    if (!svg) return;

    const backgroundKey = unlocked ? 'e2egg' : 'normal';
    const memory = memoryRef.current[backgroundKey] ?? {
      active: new Map<number, string>(),
      broken: new Set<number>(),
    };
    memoryRef.current[backgroundKey] = memory;

    const originalFills = new WeakMap<SVGGraphicsElement, OriginalFill>();
    const activeSquares = new WeakSet<SVGGraphicsElement>();
    const squares = Array.from(svg.querySelectorAll<SVGGraphicsElement>('rect, path'));

    squares.forEach((square, index) => {
      square.style.cursor = 'pointer';
      originalFills.set(square, {
        styleFill: square.style.fill,
        attrFill: square.getAttribute('fill'),
      });

      const savedColour = memory.active.get(index);
      if (savedColour) {
        square.style.fill = savedColour;
        square.setAttribute('fill', savedColour);
        square.setAttribute('data-active', 'true');
        activeSquares.add(square);
      }

      if (memory.broken.has(index)) {
        square.setAttribute('data-broken', 'true');
      }
    });

    const handleClick = (event: MouseEvent) => {
      if (consumeTextboxDismissed()) return;

      const target = event.target as Element | null;
      const square = target?.closest<SVGGraphicsElement>('rect, path');
      if (!square || !svg.contains(square)) return;

      const index = squares.indexOf(square);
      if (index === -1) return;

      if (activeSquares.has(square)) {
        const initial = originalFills.get(square);
        square.style.fill = initial?.styleFill ?? '';
        if (initial?.attrFill !== null && initial?.attrFill !== undefined) {
          square.setAttribute('fill', initial.attrFill);
        } else {
          square.removeAttribute('fill');
        }
        square.removeAttribute('data-active');
        activeSquares.delete(square);
        memory.active.delete(index);
      } else {
        const randomColor = COLOURS[Math.floor(Math.random() * COLOURS.length)];
        square.style.fill = randomColor;
        square.setAttribute('fill', randomColor);
        square.setAttribute('data-active', 'true');
        activeSquares.add(square);
        memory.active.set(index, randomColor);
      }
    };

    svg.addEventListener('click', handleClick);
    return () => svg.removeEventListener('click', handleClick);
  }, [preparedSvg, unlocked]);

  return (
    <div
      ref={containerRef}
      className="obstacle-mosaic"
      dangerouslySetInnerHTML={{ __html: preparedSvg }}
    />
  );
}
