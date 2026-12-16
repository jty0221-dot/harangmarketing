"use client";

import { useState } from "react";
import Link from "next/link";
import p from "../../components/persuasion.module.css";
import { attributionLabel } from "../../lib/attribution";
import { submitInquiry } from "../../lib/inquiry-submission";

/*
 * 무료 구성 진단 신청 · 기존 상담 API(/api/contact)를 그대로 쓴다. 자동 생성 기능은 없다 (대표 결재 후보).
 * 저장 · 알림 · 과다 요청 방지 · 봇 트랩(website)은 API 쪽 규칙을 따른다.
 */
export default function PersuasionForm() {
  const [links,setLinks]=useState({channel:"",homepage:"",keyword:""});
  const [subject, setSubject] = useState("");
  const [points, setPoints] = useState("");
  const [name, setName] = useState("");
  const [receiptRequested, setReceipt] = useState(false);
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "fail">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    const via=attributionLabel();
    const result = await submitInquiry({
      receiptRequested,
      name,
      phone,
      industry: "구성 진단 (상세페이지 · 홈페이지)",
      message: `상품명 또는 업체명: ${subject}\n특징: ${points}`,
      business: subject.trim(), ...links, source: via ? "persuasion · "+via : "web · persuasion",
      website,
    });
    if (!result.ok) setError(result.error);
    setState(result.ok ? "done" : "fail");
  }

  if (state === "done") return <p className={p.done} role="status">접수됐습니다. 하랑 대표가 확인하고 연락드립니다.</p>;

  return (
    <form className={p.form} onSubmit={submit}>
      <label>
        상품명 또는 업체명
        <span className={p.hint}>입력한 이름으로 공개 검색 결과를 조회하고 상담 전후 비교용으로 저장합니다.</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={40} />
      </label>
      <label>
        특징 몇 줄
        <span className={p.hint}>어떤 점을 내세우고 싶은지, 손님이 자주 묻는 것이 무엇인지 적어 주세요.</span>
        <textarea value={points} onChange={(e) => setPoints(e.target.value)} maxLength={1500} />
      </label>
      <details className="my-3 text-sm"><summary className="cursor-pointer font-bold">매장 주소와 검색어 추가 (선택)</summary>
{(['channel','homepage','keyword'] as const).map((k,i)=><label key={k} className="block my-2">{['네이버 플레이스 주소','홈페이지 주소','대표 검색어'][i]}<input className="block w-full border rounded-lg p-3 text-base" maxLength={i===2?60:500} value={links[k]} onChange={e=>setLinks({...links,[k]:e.target.value})}/></label>)}</details>
<p className="text-xs text-gray-600">상담 전후 비교를 위해 공개 플레이스와 홈페이지 화면을 캡처해 내부 보관합니다. 비공개 주소는 입력하지 마세요.</p><div className={p.pair}>
        <label>
          이름 또는 담당자
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoComplete="name" />
        </label>
        <label>
          연락처
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} inputMode="tel" autoComplete="tel" />
        </label>
      </div>
      <div className={p.trap} aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <p className={p.note}>
        남겨 주신 연락처는 이 상담 연락에만 씁니다. <Link href="/privacy">개인정보처리방침</Link>
      </p>
      {state === "fail" && (
        <p className={p.fail} role="alert">{error}</p>
      )}
      {process.env.NEXT_PUBLIC_RECEIPT_OPTION==="yes" && <label className="flex items-start gap-2 text-sm py-3"><input type="checkbox" checked={receiptRequested} onChange={e=>setReceipt(e.target.checked)}/> (선택) 상담 접수 안내 문자 1회 받기 · 본인 번호만 입력해 주세요.</label>}
                  <button type="submit" className={p.submit} disabled={state === "sending"}>
        {state === "sending" ? "보내는 중" : "무료 구성 진단 신청"}
      </button>
    </form>
  );
}
