import { describe, expect, it } from 'vitest';
import type { Todo } from './todo';
import { loadTodos, parseStoredTodos, saveTodos, STORAGE_KEY, type StorageLike } from './storage';

const seed = (): Todo[] => [{ id: 1, text: '测试任务', completed: false }];

function memoryStorage(initial: string | null = null) {
  let value = initial;
  return {
    storage: {
      getItem: (key: string) => (key === STORAGE_KEY ? value : null),
      setItem: (key: string, next: string) => {
        if (key === STORAGE_KEY) value = next;
      },
    } satisfies StorageLike,
    read: () => value,
  };
}

describe('parseStoredTodos', () => {
  it('returns an empty list for missing or empty data', () => {
    expect(parseStoredTodos(null)).toEqual([]);
    expect(parseStoredTodos('')).toEqual([]);
  });

  it('returns an empty list for invalid JSON and non-array JSON', () => {
    expect(parseStoredTodos('{broken')).toEqual([]);
    expect(parseStoredTodos('{"todos":[]}')).toEqual([]);
    expect(parseStoredTodos('"todo"')).toEqual([]);
  });

  it('filters invalid Todo entries from an array', () => {
    const raw = JSON.stringify([
      { id: 1, text: '合法', completed: false },
      { id: '2', text: '错误 id', completed: false },
      { id: 3, text: '   ', completed: false },
      { id: 4, text: '错误 completed', completed: 1 },
      null,
    ]);
    expect(parseStoredTodos(raw)).toEqual([{ id: 1, text: '合法', completed: false }]);
  });

  it('round-trips valid stored data', () => {
    expect(parseStoredTodos(JSON.stringify(seed()))).toEqual(seed());
  });
});

describe('storage access', () => {
  it('loads safely and writes the required key', () => {
    const memory = memoryStorage(JSON.stringify(seed()));
    expect(loadTodos(memory.storage)).toEqual(seed());
    saveTodos(seed(), memory.storage);
    expect(memory.read()).toBe('[{"id":1,"text":"测试任务","completed":false}]');
  });

  it('does not throw when reading or writing storage fails', () => {
    const failing: StorageLike = {
      getItem: () => {
        throw new Error('read blocked');
      },
      setItem: () => {
        throw new Error('write blocked');
      },
    };
    expect(loadTodos(failing)).toEqual([]);
    expect(() => saveTodos(seed(), failing)).not.toThrow();
  });
});
