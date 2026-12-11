import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { SELECT_TRANSACTIONS, findTransaction } from '@/lib/queries';
import { buildTransactionFilters, readJson, validateTransaction } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = buildTransactionFilters(Object.fromEntries(searchParams));
    if (filters.error) return NextResponse.json({ error: filters.error }, { status: 400 });

    const whereSql = filters.where.length > 0 ? `WHERE ${filters.where.join(' AND ')}` : '';
    const rows = db
      .prepare(`${SELECT_TRANSACTIONS} ${whereSql} ORDER BY t.date DESC, t.id DESC`)
      .all(...filters.params);
    return NextResponse.json(rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось получить операции' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { error, value } = validateTransaction(await readJson(request));
    if (error) return NextResponse.json({ error }, { status: 400 });

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(value.amount, value.category_id, value.date, value.comment);
    return NextResponse.json(findTransaction(Number(result.lastInsertRowid)), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось создать операцию' }, { status: 500 });
  }
}
