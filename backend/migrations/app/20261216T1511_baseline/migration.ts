#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/f6801ec11b6b2920ff1310fc6f22fe9ee2dadcba8f58af3571a92a1a019eb606/contract';
import endContract from '../../snapshots/f6801ec11b6b2920ff1310fc6f22fe9ee2dadcba8f58af3571a92a1a019eb606/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey, unique } from '@prisma/orm-mysql/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'foods',
        columns: [
          col('carbs', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('fats', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('image_url', 'varchar(2048)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 2048 } },
          }),
          col('name', 'varchar(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('proteins', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('user_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        table: 'meals',
        columns: [
          col('eaten_on', 'date', { notNull: true, codecRef: { codecId: 'mysql/date-string@1' } }),
          col('food_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('grams', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('user_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        table: 'nutrition_days',
        columns: [
          col('eaten_on', 'date', { notNull: true, codecRef: { codecId: 'mysql/date-string@1' } }),
          col('good_rate', 'double', { notNull: true, codecRef: { codecId: 'mysql/double@1' } }),
          col('id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('objective_carbs', 'double', {
            notNull: true,
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('objective_fats', 'double', {
            notNull: true,
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('objective_proteins', 'double', {
            notNull: true,
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('user_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('very_good_rate', 'double', {
            notNull: true,
            codecRef: { codecId: 'mysql/double@1' },
          }),
        ],
        constraints: [primaryKey(['id']), unique(['user_id', 'eaten_on'], { name: 'user_day' })],
      }),
      this.createTable({
        table: 'sessions',
        columns: [
          col('token', 'char(64)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 64 } },
          }),
          col('user_id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['token'])],
      }),
      this.createTable({
        table: 'users',
        columns: [
          col('good_rate', 'double', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('id', 'char(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 36 } },
          }),
          col('mail', 'varchar(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('objective_carbs', 'double', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('objective_fats', 'double', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('objective_proteins', 'double', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'mysql/double@1' },
          }),
          col('password_hash', 'char(64)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 64 } },
          }),
          col('password_salt', 'char(32)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 32 } },
          }),
          col('very_good_rate', 'double', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'mysql/double@1' },
          }),
        ],
        constraints: [primaryKey(['id']), unique(['mail'], { name: 'users_mail_key' })],
      }),
      this.createIndex({ table: 'foods', index: 'user_id', columns: ['user_id'] }),
      this.createIndex({ table: 'meals', index: 'food_id', columns: ['food_id'] }),
      this.createIndex({ table: 'meals', index: 'user_id', columns: ['user_id'] }),
      this.createIndex({ table: 'sessions', index: 'user_id', columns: ['user_id'] }),
      this.addForeignKey({
        table: 'foods',
        name: 'foods_user_id_fkey',
        columns: ['user_id'],
        references: { table: 'users', columns: ['id'] },
      }),
      this.addForeignKey({
        table: 'meals',
        name: 'meals_food_id_fkey',
        columns: ['food_id'],
        references: { table: 'foods', columns: ['id'] },
      }),
      this.addForeignKey({
        table: 'meals',
        name: 'meals_user_id_fkey',
        columns: ['user_id'],
        references: { table: 'users', columns: ['id'] },
      }),
      this.addForeignKey({
        table: 'nutrition_days',
        name: 'nutrition_days_user_id_fkey',
        columns: ['user_id'],
        references: { table: 'users', columns: ['id'] },
      }),
      this.addForeignKey({
        table: 'sessions',
        name: 'sessions_user_id_fkey',
        columns: ['user_id'],
        references: { table: 'users', columns: ['id'] },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
