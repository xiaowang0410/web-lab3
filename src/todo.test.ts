import { describe, expect, it } from 'vitest';
import { addTodo, removeTodo, toggleTodo, type Todo } from './todo';

const seed = (): Todo[] => [{ id: 1, text: 'read', completed: false }];

describe('addTodo', () => {
  it('adds trimmed text immutably', () => {
    const before = seed();
    const after = addTodo(before, '  learn react  ');
    expect(after).toEqual([...before, { id: 2, text: 'learn react', completed: false }]);
    expect(before).toHaveLength(1);
  });

  it('rejects empty and whitespace-only text', () => {
    expect(addTodo(seed(), '')).toEqual(seed());
    expect(addTodo(seed(), '   ')).toEqual(seed());
  });

  it('rejects non-string and overlong text', () => {
    expect(addTodo(seed(), null)).toEqual(seed());
    expect(addTodo(seed(), 'x'.repeat(121))).toEqual(seed());
  });

  it('allows duplicate text with a new id', () => {
    const after = addTodo(addTodo([], 'read'), 'read');
    expect(after.map((t) => t.id)).toEqual([1, 2]);
  });
});

describe('toggleTodo', () => {
  it('flips completed without mutating the input', () => {
    const before = seed();
    const after = toggleTodo(before, 1);
    expect(after[0].completed).toBe(true);
    expect(before[0].completed).toBe(false);
    expect(toggleTodo(after, 1)[0].completed).toBe(false);
  });

  it('ignores unknown or unsafe ids', () => {
    expect(toggleTodo(seed(), 999)).toEqual(seed());
    expect(toggleTodo(seed(), 1.5)).toEqual(seed());
  });
});

describe('removeTodo', () => {
  it('removes only the matching item', () => {
    const two = addTodo(seed(), 'write');
    expect(removeTodo(two, 1)).toEqual([{ id: 2, text: 'write', completed: false }]);
    expect(removeTodo(two, 404)).toEqual(two);
  });
});
