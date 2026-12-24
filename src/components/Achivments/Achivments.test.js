import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Achivments from './Achivments';
import { technologyIcons } from '../Splash/technologyIcons';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: key => key }) }));

let frames;
let observed;
let visibility;
let preference;

beforeEach(() => {
  frames = new Map();
  observed = null;
  visibility = null;
  preference = new EventTarget();
  preference.matches = false;
  window.matchMedia = jest.fn(() => preference);
  window.IntersectionObserver = class {
    constructor(callback, options) {
      if (options) observed = { elements: [], callback, options };
      else visibility = callback;
    }
    observe = jest.fn(element => {
      if (element.id === 'achievements') visibility([{ isIntersecting: true }]);
      else observed.elements.push(element);
    });
    unobserve = jest.fn();
    disconnect = jest.fn();
  };
  let frameId = 0;
  jest.spyOn(performance, 'now').mockReturnValue(0);
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    const id = ++frameId;
    frames.set(id, callback);
    return id;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => frames.delete(id));
});

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

const advance = time => act(() => {
  performance.now.mockReturnValue(time);
  const callbacks = [...frames.values()];
  frames.clear();
  callbacks.forEach(callback => callback(time));
});

const shownNumbers = () => [...document.querySelectorAll('[class*="metricNumber"]')]
  .map(element => element.textContent);
const finalNumbers = ['2', '6', '11', String(technologyIcons.length), '11', '2+'];

test('each row reveals and starts counting only when it reaches the viewport', () => {
  const { unmount } = render(<Achivments />);
  const section = screen.getByRole('region', { name: 'achivements.label' });
  expect(section).toHaveAttribute('data-revealed', 'false');
  expect(shownNumbers()).toEqual(['0', '0', '0', '0', '0', '0+']);
  const slots = [...section.querySelectorAll('[class*="achievementSlot"]')];
  expect(observed.elements).toEqual(slots);
  expect(observed.options.threshold).toBe(.24);
  expect(observed.options.rootMargin).toBe(`0px 0px -${Math.round(window.innerHeight * .18)}px 0px`);

  act(() => observed.callback([{ target: slots[0], isIntersecting: true, intersectionRatio: .1, boundingClientRect: { height: 240 } }]));
  expect(section).toHaveAttribute('data-revealed', 'false');
  expect(frames.size).toBe(0);
  act(() => observed.callback(slots.slice(0, 3).map(target => ({ target, isIntersecting: true, intersectionRatio: .3 }))));
  expect(section).toHaveAttribute('data-revealed', 'true');
  expect(slots.map(slot => slot.dataset.revealed)).toEqual(['true', 'true', 'true', 'false', 'false', 'false']);
  advance(1100);
  expect(shownNumbers()).toEqual(['1', '2', '4', '0', '0', '0+']);
  advance(2480);
  expect(shownNumbers()).toEqual(['2', '6', '11', '0', '0', '0+']);
  expect(frames.size).toBe(0);
  act(() => observed.callback(slots.slice(3).map(target => ({ target, isIntersecting: true, intersectionRatio: .3 }))));
  advance(3580);
  expect(shownNumbers()).toEqual(['2', '6', '11', String(Math.floor(technologyIcons.length / 2)), '4', '0+']);
  advance(5000);
  expect(shownNumbers()).toEqual(finalNumbers);
  expect(frames.size).toBe(0);
  expect(screen.getByRole('img', { name: `${technologyIcons.length} achivements.technologies.statLabel` })).toBeInTheDocument();
  const completed = observed;
  act(() => window.dispatchEvent(new Event('resize')));
  expect(observed).toBe(completed);
  unmount();
  expect(frames.size).toBe(0);
});

test('counters stop when covered or offscreen and catch up without replaying on return', () => {
  const { rerender } = render(<Achivments />);
  act(() => observed.callback(observed.elements.map(target => ({ target, isIntersecting: true, intersectionRatio: .5 }))));
  advance(500);
  expect(frames.size).toBe(1);
  act(() => visibility([{ isIntersecting: false }]));
  expect(frames.size).toBe(0);
  advance(1400);
  act(() => visibility([{ isIntersecting: true }]));
  advance(1500);
  expect(shownNumbers()[0]).toBe('1');
  rerender(<Achivments active={false} />);
  expect(frames.size).toBe(0);
  advance(3000);
  rerender(<Achivments active />);
  advance(3016);
  expect(shownNumbers()).toEqual(finalNumbers);
  expect(frames.size).toBe(0);
  act(() => visibility([{ isIntersecting: false }]));
  act(() => visibility([{ isIntersecting: true }]));
  expect(frames.size).toBe(0);
});

test('reduced motion shows final values without counting frames', () => {
  preference.matches = true;
  render(<Achivments />);
  const keys = ['studies', 'projects', 'courses', 'technologies', 'internship', 'experience'];
  screen.getAllByRole('article').forEach((card, index) => {
    expect(card).toHaveTextContent(`achivements.${keys[index]}.title`);
    expect(card).toHaveTextContent(`achivements.${keys[index]}.description`);
    expect(card).toHaveTextContent(`achivements.${keys[index]}.statLabel`);
  });
  expect(shownNumbers()).toEqual(finalNumbers);
  expect(observed).toBeNull();
  expect(frames.size).toBe(0);
});

test('switching to reduced motion completes all reveals and stops unfinished counters', () => {
  const { container } = render(<Achivments />);
  act(() => observed.callback([{ target: observed.elements[0], isIntersecting: true, intersectionRatio: .3 }]));
  advance(800);
  act(() => { preference.matches = true; preference.dispatchEvent(new Event('change')); });
  expect(shownNumbers()).toEqual(finalNumbers);
  expect([...container.querySelectorAll('[class*="achievementSlot"]')].every(el => el.dataset.revealed === 'true')).toBe(true);
  expect(frames.size).toBe(0);
});
