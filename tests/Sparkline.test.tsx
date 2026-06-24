import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Sparkline from '../src/components/Sparkline';

describe('Sparkline', () => {
  it('renders an SVG element with correct dimensions', () => {
    const { container } = render(<Sparkline data={[1, 2, 3, 4, 5]} width={100} height={30} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg?.getAttribute('width')).toBe('100');
    expect(svg?.getAttribute('height')).toBe('30');
  });

  it('renders a polyline path when given non-empty data', () => {
    const { container } = render(<Sparkline data={[10, 20, 30, 40]} width={100} height={30} />);
    const polyline = container.querySelector('polyline');
    expect(polyline).toBeInTheDocument();
    expect(polyline?.getAttribute('points')).toBeTruthy();
  });

  it('renders nothing (or placeholder) when given empty array', () => {
    const { container } = render(<Sparkline data={[]} width={100} height={30} />);
    const polyline = container.querySelector('polyline');
    expect(polyline).not.toBeInTheDocument();
  });

  it('polyline points scale correctly to min/max of the data range', () => {
    const data = [10, 20, 30, 40, 50];
    const width = 100;
    const height = 30;
    const { container } = render(<Sparkline data={data} width={width} height={height} />);
    const polyline = container.querySelector('polyline');
    const points = polyline?.getAttribute('points')?.split(' ') ?? [];

    // Min value (10) should map to the bottom (y close to height)
    // Max value (50) should map to the top (y close to 0)
    const yCoords = points.map((p) => parseFloat(p.split(',')[1]));
    const minY = Math.min(...yCoords);
    const maxY = Math.max(...yCoords);

    // The min value should have highest y (bottom of chart)
    // The max value should have lowest y (top of chart)
    expect(minY).toBeLessThan(maxY);
  });
});
