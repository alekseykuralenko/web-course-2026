import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { FILTERS, SORTS } from '../../src/constants.js';

Given('список задач:', function (dataTable) {
  this.todos = dataTable.hashes().map((row) => ({
    id: row['текст'],
    text: row['текст'],
    completed: row['выполнена'] === 'да',
    createdAt: Number(row['создана']),
  }));
});

When('я выбираю фильтр {string} и сортировку {string}', function (filterLabel, sortLabel) {
  const filter = FILTERS.find((f) => f.label === filterLabel);
  const sort = SORTS.find((s) => s.label === sortLabel);
  assert.ok(filter, `нет фильтра «${filterLabel}»`);
  assert.ok(sort, `нет сортировки «${sortLabel}»`);
  // так же, как в App.jsx: сначала сортировка, потом фильтр
  this.visible = [...this.todos].sort(sort.compare).filter(filter.predicate);
});

Then('в списке задачи: {string}', function (expected) {
  assert.equal(this.visible.map((t) => t.text).join(', '), expected);
});

Then('список пуст', function () {
  assert.equal(this.visible.length, 0);
});
