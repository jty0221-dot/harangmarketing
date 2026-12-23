import data from '../../content/rank-sets.json';

export type RankSet = { id: number; kind: string; medical: boolean; src: string; w: number; h: number; rank: number[] | null };

/**
 * 병 · 의원 세트 (치과 · 피부과 · 정형외과) 를 화면에 낼지.
 * 2026-12-23 진우 판정 (TR-0512) : 병 · 의원 세트는 날짜와 순위 두 줄만 남긴 그림이어야 하고 (리뷰 수 · 월 검색량 · 업체 수 · 마지막지수 줄 없음),
 * 같은 화면의 문장은 아래 RANK_LINES 의 지난 기록 문장을 쓴다. 운영 반영은 대표 승인 뒤 민수가 한다.
 * 바꿀 때 public 의 영상 여섯 개 (harang-hero-sets 셋 · rank-sets.mp4 · rank-sets-m.mp4 · rank-sets.jpg) 와
 * public/rank-sets 의 병 · 의원 그림 11장도 같은 판으로 맞춘다. 순서는 홈페이지공장\시네틱\harang-rank-wall\README.md.
 */
export const SHOW_MEDICAL_SETS = true;

/**
 * 세트 영상의 첫 장면 · 끝 장면 문장. 영상 안 글자 (wall_film.py 의 TXT c0 · e1 · e2) 와 같아야 한다.
 * 병 · 의원이 같이 나오면 「어떤 업종이든 가능합니다」 「순위는 올랐습니다」 가 병원에 대한 약속으로 읽혀 지난 기록 문장으로 적는다 (진우 TR-0512).
 * 첫 문장은 대표 말씀 (2026-12-23 「어떤 업종이든 가능하다라는 것으로 어필해야지」) 과 닿아 있어 이 한 줄만 바꾸면 되게 모아 둔다.
 */
export const RANK_LINES = SHOW_MEDICAL_SETS
  ? { lead: '여러 업종을 맡아 왔습니다', close: '업종이 다른 매장들에서 잰 기록입니다', screen: '실제 순위 추적 화면을 보여드립니다', hidden: '지역 · 주소 · 업체 이름은 가렸고, 병 · 의원 세트는 날짜와 순위만 남겼습니다' }
  : { lead: '어떤 업종이든 가능합니다', close: '업종은 달라도 순위는 올랐습니다', screen: '실제 순위 추적 화면을 그대로 보여드립니다', hidden: '지역 · 주소 · 업체 이름만 가렸습니다' };

export const RANK_SETS = (data.sets as RankSet[]).filter((s) => SHOW_MEDICAL_SETS || !s.medical);
