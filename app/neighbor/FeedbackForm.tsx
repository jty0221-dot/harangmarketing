"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2 } from "lucide-react";

const field = "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-[var(--w-primary)] focus:outline-none";

export default function FeedbackForm({ kinds, version }: { kinds: readonly string[]; version: string }) {
  const [kind, setKind] = useState<string>(kinds[0]);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/neighbor/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, kind }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !out.ok) throw new Error(out.error);
      setState("done");
    } catch (err) {
      setError((err instanceof Error && err.message) || "보내지 못했습니다. 잠시 뒤 다시 보내 주세요.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-gray-200">
        <CheckCircle2 size={28} className="mx-auto text-[var(--w-primary)]" strokeWidth={2} aria-hidden />
        <p className="mt-3 text-base font-bold text-gray-900">의견 잘 받았습니다</p>
        <p className="mt-1 text-sm text-gray-600">읽고 다음 버전에 반영하겠습니다. 연락처를 남기셨다면 확인 뒤 답을 드립니다.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-4 min-h-11 rounded-xl px-5 text-sm font-bold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100">
          하나 더 보내기
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 md:p-6">
      <fieldset>
        <legend className="text-sm font-bold text-gray-900">어떤 의견인가요?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`min-h-11 rounded-xl px-3 text-sm font-bold transition ${
                kind === k ? "bg-[var(--w-primary)] text-white" : "bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="text-sm font-bold text-gray-900">내용</span>
        <textarea
          name="message"
          required
          minLength={5}
          maxLength={4000}
          rows={6}
          placeholder="무엇을 누르셨을 때 어떤 글이 나왔는지 적어 주시면 빨리 찾습니다"
          className={`${field} mt-2`}
        />
        <span className="mt-1.5 block text-xs leading-relaxed text-gray-500">
          오류라면 프로그램 폴더의 data 안에 있는 logs 폴더에서 그날 파일을 열어 내용을 붙여 주세요. 네이버 비밀번호는 적지 마세요.
        </span>
      </label>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-gray-900">쓰는 버전</span>
          <input name="version" maxLength={20} defaultValue={version} placeholder="프로그램 왼쪽 아래에 있습니다" className={`${field} mt-2`} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-gray-900">
            연락처 <span className="font-normal text-gray-500">(선택)</span>
          </span>
          <input name="contact" maxLength={100} placeholder="답을 받고 싶으실 때만 적어 주세요" className={`${field} mt-2`} />
        </label>
      </div>

      {/* 봇만 채우는 칸. 사람 눈과 화면 낭독기에는 안 보인다 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div aria-live="polite">{error && <p className="text-sm font-semibold text-red-600">{error}</p>}</div>

      <button
        type="submit"
        disabled={state === "sending"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--w-primary)] px-5 text-sm font-black text-white shadow-sm transition hover:opacity-90 disabled:opacity-60 md:w-auto"
      >
        <Send size={16} strokeWidth={2.2} aria-hidden />
        {state === "sending" ? "보내는 중" : "의견 보내기"}
      </button>
      <p className="text-xs leading-relaxed text-gray-500">
        적어 주신 연락처는 이 의견에 답을 드리는 데만 씁니다.{" "}
        <Link href="/privacy" className="font-semibold underline underline-offset-2">
          개인정보 처리방침
        </Link>
      </p>
    </form>
  );
}
