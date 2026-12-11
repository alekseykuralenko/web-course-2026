import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { findTransaction } from '@/lib/queries';
import { parseId, readJson, validateTransaction } from '@/lib/validation';

export const dynamic = 'force-dynamic';

const BAD_ID = { error: 'id должен быть целым числом больше 0' };
const NOT_FOUND = { error: 'Операция не найдена' };

export async function GET(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return NextResponse.json(BAD_ID, { status: 400 });

    const transaction = findTransaction(id);
    if (!transaction) return NextResponse.json(NOT_FOUND, { status: 404 });
    return NextResponse.json(transaction);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось получить операцию' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return NextResponse.json(BAD_ID, { status: 400 });
    if (!findTransaction(id)) return NextResponse.json(NOT_FOUND, { status: 404 });

    const { error, value } = validateTransaction(await readJson(request));
    if (error) return NextResponse.json({ error }, { status: 400 });

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(value.amount, value.category_id, value.date, value.comment, id);
    return NextResponse.json(findTransaction(id));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось обновить операцию' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!id) return NextResponse.json(BAD_ID, { status: 400 });

    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (result.changes === 0) return NextResponse.json(NOT_FOUND, { status: 404 });
    return NextResponse.json({ message: 'Операция удалена', id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось удалить операцию' }, { status: 500 });
  }
}
