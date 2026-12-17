#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0309c80f38fae6af23b2f521b45badb14dd650099967f4c846db68e241fb1e2e/contract';
import startContract from '../../snapshots/0309c80f38fae6af23b2f521b45badb14dd650099967f4c846db68e241fb1e2e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/958e1710b0f2ea95bfb79d5dfa8198de76867937a7bc4ea1ba69f8095112a8ff/contract';
import endContract from '../../snapshots/958e1710b0f2ea95bfb79d5dfa8198de76867937a7bc4ea1ba69f8095112a8ff/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-mysql/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropForeignKey({ table: 'meals', name: 'meals_food_id_fkey' }),
      this.createTable({
        table: 'meal_items',
        columns: [
          col('food_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('grams', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('meal_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({ table: 'meal_items', index: 'food_id', columns: ['food_id'] }),
      this.createIndex({ table: 'meal_items', index: 'meal_id', columns: ['meal_id'] }),
      this.addForeignKey({
        table: 'meal_items',
        name: 'meal_items_food_id_fkey',
        columns: ['food_id'],
        references: { table: 'foods', columns: ['id'] },
      }),
      this.addForeignKey({
        table: 'meal_items',
        name: 'meal_items_meal_id_fkey',
        columns: ['meal_id'],
        references: { table: 'meals', columns: ['id'] },
        onDelete: 'cascade',
      }),
      this.dropIndex({ table: 'meals', index: 'food_id' }),
      this.dropColumn({ table: 'meals', column: 'grams' }),
      this.dropColumn({ table: 'meals', column: 'food_id' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
