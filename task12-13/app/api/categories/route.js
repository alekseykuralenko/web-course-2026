import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { readJson, validateCategory } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = db.prepare('SELECT id, name, type FROM categories ORDER BY id').all();
    return NextResponse.json(categories);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось получить категории' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { error, value } = validateCategory(await readJson(request));
    if (error) return NextResponse.json({ error }, { status: 400 });

    const sameType = db.prepare('SELECT name FROM categories WHERE type = ?').all(value.type);
    const isDuplicate = sameType.some((category) => category.name.toLowerCase() === value.name.toLowerCase());
    if (isDuplicate) return NextResponse.json({ error: 'Такая категория уже есть' }, { status: 400 });

    const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(value.name, value.type);
    return NextResponse.json({ id: Number(result.lastInsertRowid), ...value }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось создать категорию' }, { status: 500 });
  }
}
