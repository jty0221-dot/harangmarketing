import { getSql } from "./db";

/** 프로그램 의견 저장 (서버 전용). 상담 문의(inquiries)와 섞지 않는다. 광고 전환 · 상담 통계가 틀어진다. */

export const FEEDBACK_KINDS = ["오류", "불편한 점", "넣어 주세요", "기타"] as const;

export type FeedbackInput = { kind: string; version: string; message: string; contact: string };
export type FeedbackRow = FeedbackInput & { id: string; program: string; created_at: string };

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\ufeff]/g, "").trim().slice(0, max) : "";

export function validateFeedback(body: unknown): { ok: true; value: FeedbackInput } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const kind = clean(b.kind, 20);
  const message = clean(b.message, 4000);
  if (!(FEEDBACK_KINDS as readonly string[]).includes(kind)) return { ok: false, error: "어떤 의견인지 골라 주세요." };
  if (message.length < 5) return { ok: false, error: "내용을 조금만 더 적어 주세요." };
  return { ok: true, value: { kind, message, version: clean(b.version, 20), contact: clean(b.contact, 100) } };
}

let tableReady = false;

async function ensureTable() {
  if (tableReady) return;
  await getSql()`
    create table if not exists program_feedback (
      id         bigserial primary key,
      program    text not null,
      kind       text not null,
      version    text not null default '',
      message    text not null,
      contact    text not null default '',
      created_at timestamptz not null default now()
    )
  `;
  tableReady = true;
}

export async function saveFeedback(program: string, f: FeedbackInput): Promise<void> {
  await ensureTable();
  await getSql()`
    insert into program_feedback (program, kind, version, message, contact)
    values (${program}, ${f.kind}, ${f.version}, ${f.message}, ${f.contact})
  `;
}

export async function listFeedback(): Promise<FeedbackRow[]> {
  await ensureTable();
  // shortcut: 최근 200건만 보여 준다, 그보다 쌓이면 쪽 넘기기를 붙인다
  return (await getSql()`
    select id::text, program, kind, version, message, contact, created_at::text
    from program_feedback order by id desc limit 200
  `) as FeedbackRow[];
}
