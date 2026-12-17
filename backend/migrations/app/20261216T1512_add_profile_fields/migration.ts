#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0309c80f38fae6af23b2f521b45badb14dd650099967f4c846db68e241fb1e2e/contract';
import endContract from '../../snapshots/0309c80f38fae6af23b2f521b45badb14dd650099967f4c846db68e241fb1e2e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f6801ec11b6b2920ff1310fc6f22fe9ee2dadcba8f58af3571a92a1a019eb606/contract';
import startContract from '../../snapshots/f6801ec11b6b2920ff1310fc6f22fe9ee2dadcba8f58af3571a92a1a019eb606/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-mysql/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'users',
        column: col('birth_date', 'date', {
          notNull: true,
          default: lit('2000-01-01'),
          codecRef: { codecId: 'mysql/date-string@1' },
        }),
      }),
      this.addColumn({
        table: 'users',
        column: col('first_name', 'varchar(80)', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
        }),
      }),
      this.addColumn({
        table: 'users',
        column: col('last_name', 'varchar(80)', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
