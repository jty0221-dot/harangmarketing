import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ScrollProgressBar from "../../components/ScrollProgressBar";
import JsonLd from "../../components/JsonLd";
import { ArrowLeft, Clock, TrendingUp, CheckCircle2, ArrowRight, MessageCircle, BookOpen } from "lucide-react";
import { getAllPosts, getPostBySlug } from "../../lib/blog-posts";
import { BLOG_META } from "../../lib/blog-meta";
import { ogImage, fitDesc, updatedAt } from "../../lib/seo";

const POSTS: Record<string, {
  title: string;
  tag: string;
  tagColor: string;
  readTime: string;
  result: string;
  summary: string;
  sections: { heading: string; body: string; tips?: string[] }[];
  cta: string;
}> = {
  "naver-place-algorithm": {
    title: "2024 네이버 플레이스 정보 정비 알고리즘 완전 분석",
    tag: "플레이스 SEO",
    tagColor: "bg-blue-50 text-blue-600",
    readTime: "8분",
    result: "플레이스 순위를 결정하는 7가지 요소",
    summary: "리뷰 수, 답글률, 사진 개수, 저장 수 · 플레이스 순위를 결정하는 7가지 요소를 실제 데이터로 분석했습니다.",
    sections: [
      {
        heading: "플레이스 알고리즘, 어떻게 작동하나요?",
        body: "네이버 플레이스는 단순히 '오래된 매장'이나 '광고비를 많이 쓴 매장'을 상위에 올려주지 않습니다. 검색어와의 연관성, 사용자 반응, 콘텐츠 품질을 종합적으로 평가합니다. 하랑 대표가 10년 경력 동안 누적 500건 프로젝트를 통해 정리한 핵심 지표는 다음과 같습니다.",
        tips: [
          "리뷰 수 및 평점 · 별점 4.0 이상, 리뷰 50개 이상이 Top 10 진입의 기본 조건",
          "사장님 답글률 · 최근 30일 답글률 70% 이상이면 가산점",
          "저장(즐겨찾기) 수 · 실사용자 수요 지표로 최근 가중치 급증",
          "사진 업데이트 빈도 · 최근 30일 내 사진 3장 이상 추가 시 유리",
          "정보 완성도 · 영업시간·메뉴·주소가 100% 채워진 매장 우대",
          "클릭률 (CTR) · 검색 결과에서 얼마나 많이 클릭되는지",
          "방문자 리뷰(포토리뷰) 비중 · 사진이 붙은 리뷰를 우선해 요청한다",
        ],
      },
      {
        heading: "경쟁사와 비교해서 어디에 집중해야 하나요?",
        body: "플레이스 SEO는 절대 점수가 아니라 상대 점수입니다. '내 매장이 얼마나 좋은가'가 아니라 '경쟁 매장보다 얼마나 나은가'가 기준입니다. 우선 경쟁사 3~5곳의 리뷰 수, 평점, 사진 수를 조사하세요. 그 중간값보다 20% 이상 높으면 진입이 가능합니다.",
        tips: [
          "경쟁사 리뷰 100개 → 내 매장 목표 120개 이상",
          "경쟁사 사진 50장 → 내 매장 목표 최소 동수 이상 + 최신성",
          "경쟁사 답글률 50% → 내 매장 80% 이상 목표",
        ],
      },
      {
        heading: "지금 바로 할 수 있는 3가지",
        body: "알고리즘을 이해해도 실행하지 않으면 의미 없습니다. 오늘 당장 할 수 있는 세 가지 액션을 정리했습니다.",
        tips: [
          "플레이스 관리자 로그인 → 사진 최소 5장 추가 (실내, 메뉴, 외관 골고루)",
          "최근 3개월 미답글 리뷰 전부 답글 달기 (감사 인사 + 재방문 유도)",
          "주요 메뉴·서비스 키워드로 플레이스 소개글 업데이트",
        ],
      },
    ],
    cta: "플레이스 SEO 전략 상담하기",
  },
  "cafe-blog-keywords": {
    title: "카페 사장님이 꼭 써야 하는 블로그 키워드 30선",
    tag: "블로그 마케팅",
    tagColor: "bg-blue-50 text-blue-700",
    readTime: "6분",
    result: "카페 블로그 키워드 30선 · 글쓰기 5단계",
    summary: "지역명+카페, 분위기 카페, 데이트 카페 등 실제 검색량 높은 키워드 목록과 글쓰기 공식을 공개합니다.",
    sections: [
      {
        heading: "왜 키워드가 카페 마케팅의 핵심인가요?",
        body: "카페를 찾는 사람들은 대부분 네이버에서 '지역명+카페'로 검색합니다. 이 검색어에 내 블로그 글이 노출되면 광고비 없이 방문객을 늘릴 수 있습니다. 핵심은 검색량이 높으면서 경쟁이 낮은 '틈새 키워드'를 찾는 것입니다.",
        tips: [],
      },
      {
        heading: "검색량 높은 카페 키워드 30선",
        body: "하랑마케팅이 실제 프로젝트에서 효과를 확인한 키워드들입니다. 지역명을 앞에 붙여서 활용하세요.",
        tips: [
          "지역명+카페 추천 / 지역명+분위기좋은카페",
          "지역명+데이트카페 / 지역명+혼자카페",
          "지역명+스터디카페 / 지역명+작업하기좋은카페",
          "지역명+창가자리카페 / 지역명+뷰맛집",
          "지역명+베이글카페 / 지역명+크로플카페",
          "지역명+애견카페 / 지역명+루프탑카페",
          "지역명+조용한카페 / 지역명+인테리어예쁜카페",
          "지역명+24시카페 / 지역명+야경카페",
          "지역명+주차가능카페 / 지역명+단체모임카페",
          "지역명+아이와함께카페 / 지역명+키즈존카페",
        ],
      },
      {
        heading: "블로그 글쓰기 5단계 공식",
        body: "키워드를 정했다면 이제 글을 써야 합니다. 검색 상위에 오르는 블로그 글의 구조는 단순합니다.",
        tips: [
          "제목: [지역명+키워드] 형태로 제목에 키워드 포함 (예: '지역명 분위기좋은카페 추천 TOP5')",
          "서론: 이 글을 읽으면 무엇을 알 수 있는지 2~3줄로 요약",
          "본문: 카페 소개, 메뉴 사진 + 가격, 분위기·인테리어 설명",
          "꿀팁: 주차, 영업시간, 웨이팅 정보 등 실용 정보 포함",
          "마무리: 네이버 플레이스 링크, 인스타그램 태그 삽입",
        ],
      },
    ],
    cta: "블로그 마케팅 상담하기",
  },
  "review-vs-experience": {
    title: "체험단 vs 일반 리뷰 · 뭐가 더 효과적인가?",
    tag: "체험단·리뷰",
    tagColor: "bg-blue-50 text-blue-600",
    readTime: "5분",
    result: "업종별 체험단·리뷰 비중 · 시작 전 점검표",
    summary: "체험단은 빠르고 리뷰는 신뢰도가 높습니다. 업종별로 어느 방식에 무게를 둘지 판단하는 기준을 정리했습니다.",
    sections: [
      {
        heading: "체험단과 일반 리뷰, 무엇이 다른가요?",
        body: "체험단은 하랑마케팅 같은 대행사가 모집한 '리뷰어'가 방문 후 후기를 남기는 방식입니다. 일반 리뷰는 실제 결제 고객이 자발적으로 남기는 후기입니다. 두 방식은 속도, 비용, 신뢰도 측면에서 완전히 다릅니다.",
        tips: [
          "체험단 · 빠름(2~4주), 사진 품질 높음, 키워드 삽입 가능, 비용 높음",
          "일반 리뷰 · 느림, 신뢰도 높음, 알고리즘 가중치 높음, 비용 낮음",
        ],
      },
      {
        heading: "업종별 최적 조합",
        body: "10년 경력 동안 쌓은 데이터로 업종별로 어느 방식이 더 효과적인지 분석했습니다. 정답은 '둘 다 필요하지만 비중이 다르다'입니다.",
        tips: [
          "카페·베이커리 · 체험단 60% + 리뷰 유도 40% (비주얼 콘텐츠 중요)",
          "음식점·배달 · 리뷰 유도 70% + 체험단 30% (배달앱 자발 리뷰 가중치 큼)",
          "미용·네일 · 체험단 50% + 인스타그램 연동 50% (비포/애프터 효과 극대화)",
          "병원·의원 · 체험단 없이 실제 방문 리뷰만 (의료법 제56조 제2항 주의)",
        ],
      },
      {
        heading: "리뷰 마케팅 시작 전 체크리스트",
        body: "리뷰 마케팅을 시작하기 전 반드시 확인해야 할 사항입니다.",
        tips: [
          "플레이스 기본 정보(영업시간, 사진, 메뉴) 완성 여부",
          "현재 평점 3.5점 이상인지 확인 (낮으면 리뷰보다 서비스 개선 먼저)",
          "리뷰에 답글 달 수 있는 시간 확보 (답글률이 순위에 영향)",
          "허위 리뷰 구매 절대 금지 (네이버 제재로 전체 삭제 위험)",
          "대가를 받고 쓴 글에는 그 사실을 표시해야 합니다 (표시광고법)",
        ],
      },
    ],
    cta: "체험단 모집 대행 문의하기",
  },
  "instagram-reels-beauty": {
    title: "미용실·네일 인스타그램 릴스 실전 가이드",
    tag: "SNS 마케팅",
    tagColor: "bg-blue-50 text-blue-700",
    readTime: "7분",
    result: "릴스 기획 · 촬영 · 해시태그 · 업로드 시간대",
    summary: "릴스 한 편이 어떤 구조로 만들어지는지 정리했습니다. 어떤 내용을, 어떻게 촬영하고, 무슨 해시태그를 달지 단계별로 공개합니다.",
    sections: [
      {
        heading: "왜 릴스가 미용·네일 업종에 효과적인가요?",
        body: "미용과 네일은 시각적 변화가 극적입니다. 비포/애프터를 보여주는 짧은 영상 하나가 수천 명의 잠재 고객에게 도달합니다. 인스타그램 알고리즘은 팔로워 수와 관계없이 좋은 릴스를 추천 탭에 노출시킵니다.",
        tips: [
          "릴스 평균 시청 완료율이 높을수록 추천 탭 노출 증가",
          "저장 수가 좋아요보다 무겁게 잡힌다",
          "댓글 달리는 속도(첫 1시간)가 초기 노출 결정",
          "팔로워 수보다 콘텐츠 품질이 핵심",
        ],
      },
      {
        heading: "해시태그 전략",
        body: "무작정 많이 다는 것보다 '지역+업종' 조합이 핵심입니다. 지역명을 앞에 붙이는 해시태그 조합입니다.",
        tips: [
          "필수: #지역명네일 #지역명네일샵 #지역명네일아트 (지역 특화)",
          "확장: #네일일상 #젤네일 #네일추천 (업종 일반)",
          "트렌드: #봄네일 #오피스룩네일 (시즌별 트렌드)",
          "총 10~15개 이내, 댓글보다 본문에 포함",
        ],
      },
      {
        heading: "촬영 없이 시작하는 방법",
        body: "전문 카메라 없어도 됩니다. 스마트폰 후면 카메라 + 자연광이면 충분합니다.",
        tips: [
          "촬영: 창가 자연광 + 흰 배경지 (1만원 이하) + 스마트폰 거치대",
          "편집: 캡컷(무료) · 자막·음악·속도 조절 모두 가능",
          "업로드: 오전 11시~오후 1시, 저녁 7~9시 최적 시간대",
          "꾸준함: 주 3회 이상 업로드가 팔로워 증가의 핵심",
        ],
      },
    ],
    cta: "인스타그램 마케팅 상담하기",
  },
  "delivery-review-formula": {
    title: "음식점 배달앱 리뷰 마케팅 공식",
    tag: "업종별 전략",
    tagColor: "bg-indigo-50 text-indigo-700",
    readTime: "9분",
    result: "배달앱 리뷰 요청 · 답글 운영 · 이벤트 기준",
    summary: "배달앱에서 순위를 올리는 방법은 광고비가 아닙니다. 리뷰 수와 평점, 사장님 댓글이 핵심입니다. 4개월 동안 무엇을 순서대로 하는지 공개합니다.",
    sections: [
      {
        heading: "배달앱 알고리즘의 비밀",
        body: "배달의민족·쿠팡이츠·요기요는 모두 비슷한 기준으로 매장을 순위에 올립니다. 광고비(울트라콜, 오픈리스트)가 정보 정비에 도움이 되지만 리뷰 수와 평점이 더 장기적으로 중요합니다. 리뷰가 많은 매장은 광고비를 줄여도 노출이 유지됩니다.",
        tips: [
          "리뷰 수 · 동일 카테고리 상위 20%가 기본 조건",
          "평점 4.5 이상 유지 · 한 번 내려가면 되돌리는 데 오래 걸린다",
          "사장님 댓글률 · 배달의민족 알고리즘에서 활성 매장 가산점",
          "재주문율 · 배달앱 내 고객 충성도 지표로 순위에 영향",
        ],
      },
      {
        heading: "리뷰 이벤트 실행 방법",
        body: "리뷰를 늘리는 가장 효과적인 방법은 '리뷰 작성 고객에게 혜택 제공'입니다. 단, 배달앱 정책을 지키면서 진행해야 합니다.",
        tips: [
          "허용: '리뷰 작성 시 다음 주문 할인쿠폰' 문자 발송",
          "허용: 주문서에 '리뷰 부탁드립니다 + QR코드' 스티커 부착",
          "금지: 리뷰 내용 지정 요청, 별점 5점 요구",
          "금지: 허위 주문 후 자체 리뷰 작성 (배달앱 계정 정지 위험)",
        ],
      },
      {
        heading: "지금 바로 할 수 있는 3가지",
        body: "오늘 당장 배달앱 리뷰를 늘리기 위해 할 수 있는 실행 목록입니다.",
        tips: [
          "최근 30일 미답글 리뷰 전부 감사 댓글 달기 (20분 작업)",
          "주문서에 '소중한 리뷰 부탁드립니다 :)' 문구 손글씨 메모 추가",
          "평점 1~2점 악성 리뷰에 정중하고 전문적인 답글 달기 (신뢰도 상승)",
        ],
      },
    ],
    cta: "배달·음식점 마케팅 상담하기",
  },
  "small-budget-place-top": {
    title: "마케팅 예산 30만원, 플레이스에서 무엇부터 할까?",
    tag: "마케팅 비용",
    tagColor: "bg-blue-50 text-blue-600",
    readTime: "6분",
    result: "예산 구간별 채널 조합 · 우선순위",
    summary: "작은 예산으로 가장 효과적인 조합을 찾는 방법. 대표 10년 경력 누적 500건 프로젝트 데이터를 바탕으로 예산별 최적 전략을 제시합니다.",
    sections: [
      {
        heading: "월 30만원으로 할 수 있는 것",
        body: "30만원으로 1위를 약속할 수는 없습니다. 업종과 경쟁 강도에 따라 결과가 달라집니다. 핵심은 예산을 넓게 쓰지 않고 1~2개 채널에 집중하는 것입니다.",
        tips: [
          "플레이스 SEO 최적화 · 정보 · 사진 · 키워드를 한 번에 잡는 1회성 세팅",
          "블로그 포스팅 주 1회 · 지역+키워드 최적화, 편수는 상권 경쟁도에 맞춰 조정",
          "리뷰 답글 관리 → 직접 진행 권장 (비용 절감)",
        ],
      },
      {
        heading: "예산별 추천 전략",
        body: "예산에 따라 우선순위가 달라져야 합니다. 하랑마케팅의 예산별 권장 채널 조합입니다.",
        tips: [
          "월 30만원 이하: 플레이스 SEO 집중 (가장 ROI 높음)",
          "월 30~50만원: 플레이스 SEO + 블로그 주 1회",
          "월 50~100만원: 플레이스 + 블로그 주 2회 + 리뷰 마케팅",
          "월 100만원+: 멀티채널 (플레이스+블로그+SNS+체험단)",
        ],
      },
      {
        heading: "예산 낭비 없이 시작하는 방법",
        body: "마케팅 대행사에 맡기기 전에 먼저 직접 할 수 있는 것부터 시작하면 예산을 절약할 수 있습니다.",
        tips: [
          "플레이스 기본 정보(영업시간·메뉴·가격·사진)를 직접 100% 채우기",
          "리뷰 답글을 직접 달면 답글률이 올라가 순위에 유리",
          "직접 쓴 블로그 1개가 대행 5개보다 효과 없을 수 있음 · 전략 없이는 비추",
          "무료 상담에서 업종·경쟁사 분석 후 투자 우선순위 결정 권장",
        ],
      },
    ],
    cta: "예산별 마케팅 전략 상담하기",
  },
  "momcafe-viral-guide": {
    title: "맘카페 바이럴 마케팅 완전 가이드",
    tag: "업종별 전략",
    tagColor: "bg-indigo-50 text-indigo-700",
    readTime: "7분",
    result: "맘카페 게시 원칙 · 업종별 콘텐츠 · 금지 행위",
    summary: "맘카페는 '구매 결정권을 가진 주부'가 모이는 최고의 로컬 마케팅 채널입니다. 자연스럽게 입소문을 내면서 효과를 내는 방법을 공개합니다.",
    sections: [
      {
        heading: "왜 맘카페인가요?",
        body: "맘카페는 네이버 카페 중에서도 지역 기반 주부 커뮤니티입니다. '동네 맛집 어디가 좋아요?', '어린이집 어디가 좋아요?'처럼 실생활 구매 결정을 하는 곳입니다. 이 채널의 가장 큰 장점은 신뢰도입니다. 광고가 아닌 '이웃의 추천'으로 받아들여지기 때문에 거부감이 적습니다.",
        tips: [
          "카페·음식점·학원·키즈 업종과 잘 맞는 채널",
          "주부 타겟 고객이 많은 뷰티·네일 업종에 맞는 채널",
          "게시글 하나가 같은 동네 회원에게 바로 닿는 고밀도 채널",
        ],
      },
      {
        heading: "맘카페 바이럴의 핵심 원칙",
        body: "맘카페 마케팅이 실패하는 가장 큰 이유는 '광고처럼 보이는 것'입니다. 맘카페 회원들은 광고 게시물을 귀신같이 감지합니다. 성공하는 맘카페 바이럴의 3가지 원칙은 다음과 같습니다.",
        tips: [
          "대가를 받고 쓴 글에는 그 사실을 표시해야 합니다 (표시광고법)",
          "구체적인 경험 서술 · '맛있었어요'가 아닌 '2시에 갔더니 대기 20분이었고 떡볶이가...'",
          "자연스러운 질문글 활용 · '이 근처 카페 어디 좋아요?' 답변으로 삽입",
          "게시판의 홍보 허용 규정과 광고·협찬 표시를 확인한 뒤 합의한 일정으로 게시",
        ],
      },
      {
        heading: "업종별 맘카페 콘텐츠 전략",
        body: "업종마다 맘카페에서 어필해야 하는 포인트가 다릅니다. 하랑마케팅이 실제 프로젝트에서 검증한 업종별 전략입니다.",
        tips: [
          "학원 · '아이가 다니고 있는데 선생님이...' 형태의 후기가 가장 효과적. 결과보다 분위기·선생님 친절도 강조",
          "카페 · '아이 데리고 가기 좋아요' + 키즈 공간 사진. 주차 정보 필수 포함",
          "음식점 · '가족 외식으로 갔는데' 스토리 + 아이 메뉴 언급. 반찬 넉넉함·위생 강조",
          "네일·뷰티 · '빠른 예약 가능', '아이 맡기고 다녀올 수 있는 시간' 등 엄마 입장의 편의성 강조",
          "피부과·한의원 · 맘카페 바이럴을 권하지 않습니다. 병원 명의 블로그와 플레이스에서 진료 정보를 안내합니다",
        ],
      },
      {
        heading: "주의해야 할 것들",
        body: "맘카페 바이럴은 잘못하면 역효과가 납니다. 특히 다음 세 가지는 절대 하지 마세요.",
        tips: [
          "가입 후 바로 홍보글 올리기 · 신규 계정은 광고로 인식됨. 최소 2주 이상 활동 후 진행",
          "같은 내용 여러 카페에 동시 게시 · 카페 간 교류로 바로 발각됨",
          "가격 직접 언급 · '가성비 대박' 등 상업적 표현은 삭제되거나 신뢰도 하락",
          "하루에 집중해서 올리기 · 주 2~3건 이내로 분산",
        ],
      },
    ],
    cta: "맘카페 바이럴 전략 상담하기",
  },
  "naver-place-review-100": {
    title: "네이버 플레이스 리뷰 100개 만들기 · 실전 로드맵",
    tag: "리뷰 마케팅",
    tagColor: "bg-blue-50 text-blue-700",
    readTime: "8분",
    result: "리뷰 100개까지 3개월 로드맵 · 요청 문구",
    summary: "리뷰가 없으면 순위가 없고, 순위가 없으면 방문객이 없습니다. 리뷰를 안전하게 쌓는 3개월 로드맵을 공개합니다.",
    sections: [
      {
        heading: "왜 리뷰 100개가 기준선인가요?",
        body: "네이버 플레이스 알고리즘에서 리뷰 수는 가장 직관적인 신뢰 지표입니다. 100개가 '마법의 숫자'는 아니지만, 대부분의 업종에서 심리적 신뢰 임계점이 되는 기준입니다.",
        tips: [
          "리뷰 50개 미만 · 검색 정보 정비 불리, 신규 방문객 전환율 낮음",
          "리뷰 50~100개 · 경쟁사 대비 기본 신뢰 확보, Top 10~20 가능",
          "리뷰 100개 이상 · 신규 고객의 '여기 믿어도 되겠다' 심리 자동 형성",
          "리뷰 200개+ · 지역 대표 매장 포지션, 광고 없이도 꾸준한 유입",
        ],
      },
      {
        heading: "리뷰 100개 로드맵 · 3개월 플랜",
        body: "리뷰는 단기 집중이 아닌 꾸준한 누적이 핵심입니다. 급격히 늘어나면 플랫폼 필터링에 걸릴 수 있습니다. 월별 목표를 나눠 안전하게 쌓는 로드맵입니다.",
        tips: [
          "1개월차 목표: 20~30개 · 기존 단골 고객에게 직접 요청 (문자·카카오 안내문)",
          "2개월차 목표: 40~50개 추가 · 네이버 예약·주문 연동 후 자동 리뷰 요청 기능 활용",
          "3개월차 목표: 30~40개 추가 · 체험단 소규모 진행 (업종에 따라 5~10명)",
          "매달 말 답글률 100% 유지 · 답글이 없으면 리뷰 작성 동기 떨어짐",
        ],
      },
      {
        heading: "리뷰 요청 문자 템플릿",
        body: "손님에게 직접 부탁하는 것이 가장 효과적이지만, 어색하게 느껴질 수 있습니다. 자연스럽게 요청하는 문자 템플릿을 공개합니다.",
        tips: [
          "기본형: '[매장명]을 이용해주셔서 감사합니다. 다음 방문 시 할인쿠폰 드릴게요! 네이버 리뷰 한 줄만 남겨주시면 큰 도움이 됩니다 → (플레이스 링크)'",
          "구체형: '오늘 [메뉴명] 드셨는데 맛있으셨나요? 솔직한 후기를 남겨주시면 다음에 음료 한 잔 드리겠습니다 :)'",
          "부담 줄이는 멘트: '별점만 눌러주셔도 됩니다. 글 없어도 괜찮아요!'",
          "시기: 방문 직후~12시간 이내가 응답률 가장 높음",
        ],
      },
      {
        heading: "사장님 답글 · 리뷰 유도의 숨겨진 공식",
        body: "리뷰를 쓴 고객에게 정성스러운 답글을 달면 주변 지인도 리뷰를 씁니다. 답글이 새로운 리뷰를 만드는 선순환 구조입니다. 답글 작성 시 핵심 포인트를 정리했습니다.",
        tips: [
          "고객 이름 또는 리뷰 내용을 언급 · '오늘 아메리카노 주문하셨군요, 감사합니다!'",
          "재방문 유도 멘트 포함 · '다음에 또 오시면 신메뉴 꼭 드셔보세요'",
          "키워드 자연 삽입 · '지역명 카페' '주차 편한 카페' 등 SEO 키워드 1~2개",
          "답글 길이: 2~4줄이 가장 자연스럽고 플레이스 알고리즘에도 유리",
        ],
      },
      {
        heading: "피해야 할 실수 3가지",
        body: "리뷰를 빠르게 늘리다 보면 역효과가 나는 실수를 범하기 쉽습니다. 하랑 대표가 10년 동안 본 실패 패턴을 정리했습니다.",
        tips: [
          "가족·지인 리뷰 집중 · IP·패턴 감지로 삭제될 수 있음, 실제 고객 위주로 진행",
          "단기 집중 (일주일 안에 50개) · 비정상 패턴으로 분류, 분산이 안전",
          "답글 복붙 · 모든 리뷰에 같은 답글은 성의 없어 보이고 SEO에도 불리",
        ],
      },
    ],
    cta: "리뷰 마케팅 전략 상담하기",
  },
  "kakaomap-marketing-guide": {
    title: "카카오맵 마케팅 완전 가이드",
    tag: "카카오맵",
    tagColor: "bg-yellow-50 text-yellow-700",
    readTime: "7분",
    result: "카카오맵 정보 등록 · 리뷰 · 트렌드 랭킹",
    summary: "네이버만 신경 쓰다가 카카오맵을 놓치는 사장님이 많습니다. 카카오맵 트렌드 랭킹 상위 진입 전략을 공개합니다.",
    sections: [
      {
        heading: "왜 카카오맵을 놓치면 안 되나요?",
        body: "네이버 지도만 쓰는 사람이 있고 카카오맵만 쓰는 사람이 있습니다. 네이버 플레이스에만 집중하면 카카오맵으로 검색하는 고객은 경쟁사에게 넘어갑니다. 두 곳은 정보도 리뷰도 따로 관리해야 합니다.",
        tips: [
          "카카오맵 '내 주변 검색' 기능 사용률 · 특히 음식점·카페 업종에서 높음",
          "카카오맵 리뷰는 네이버 리뷰와 별개 관리 필요",
          "카카오맵 트렌드 랭킹 · 검색량 증가 매장을 자동 추천",
        ],
      },
      {
        heading: "카카오맵 트렌드 랭킹이란?",
        body: "카카오맵에는 '트렌드 랭킹'이라는 기능이 있습니다. 최근 급격히 검색이 늘어난 매장을 자동으로 추천 상단에 노출시켜주는 알고리즘입니다. 이 랭킹에 진입하면 광고비 없이도 지역 상위에 노출될 수 있습니다. 진입 조건은 단기간 내 검색량·저장·리뷰가 동시에 증가하는 것입니다.",
        tips: [
          "트렌드 랭킹은 짧은 기간에 검색·저장·리뷰가 함께 늘어난 매장을 잡아 올린다",
          "리뷰에 키워드 포함 여부가 검색 노출에 영향",
          "영업시간·메뉴·사진이 100% 완성된 매장이 유리",
          "카카오맵 '매장 관리' 채널 개설 필수 (무료)",
        ],
      },
      {
        heading: "트렌드 랭킹을 노리는 2개월 실행 순서",
        body: "카카오맵을 처음 세팅하는 매장이 두 달 동안 무엇을 순서대로 하는지 정리했습니다.",
        tips: [
          "1주차: 매장 관리 채널 개설 + 정보 100% 완성 (메뉴·영업시간·대표번호·사진 10장 이상)",
          "2주차: 기존 단골 고객에게 카카오맵 리뷰 요청 (문자 또는 구두) · 목표 20개",
          "3~4주차: 체험단 10명 모집 → 카카오맵 리뷰 작성 요청. 대가를 받고 쓴 글에는 그 사실을 표시해야 합니다",
          "5~6주차: 리뷰 답글 100% + 저장 이벤트 (저장하면 음료 한 잔 제공 등)",
          "7~8주차: 트렌드 랭킹 모니터링 + 성과 확인",
        ],
      },
      {
        heading: "리뷰 작성 유도 멘트 · 카카오맵 특화",
        body: "카카오맵 리뷰는 별점과 텍스트로 구성됩니다. 구체적인 텍스트 리뷰가 있을수록 검색 노출에 유리합니다. 고객에게 자연스럽게 요청하는 멘트를 정리했습니다.",
        tips: [
          "기본형: '카카오맵에도 저희 매장 있어요! 리뷰 남겨주시면 커피 한 잔 드릴게요 :)'",
          "QR 활용: 테이블에 카카오맵 리뷰 QR 코드 부착 · 스캔하면 바로 리뷰 작성 화면",
          "포장 봉투: '다음 방문 시 카카오맵 리뷰 보여주시면 XXX 드립니다' 스티커",
          "영수증: 리뷰 링크 QR 코드 + 한 줄 멘트 인쇄",
        ],
      },
      {
        heading: "네이버 vs 카카오맵 · 같이 해야 하는 이유",
        body: "네이버 플레이스와 카카오맵은 서로 다른 고객층을 커버합니다. 한쪽만 하면 다른 쪽으로 검색하는 고객이 통째로 빠집니다.",
        tips: [
          "네이버 플레이스 · 검색창에 바로 쳐서 찾는 고객이 많다",
          "카카오맵 · 지도를 열어 주변을 훑는 고객이 많다",
          "두 플랫폼 리뷰 수 격차 최소화 전략 필요",
          "사진·메뉴 정보는 두 플랫폼 동일하게 업데이트",
        ],
      },
    ],
    cta: "카카오맵 마케팅 전략 상담하기",
  },
  "clinic-marketing-guide": {
    title: "의원·한의원 마케팅 완전 가이드 · 의료법 안에서 신뢰를 쌓는 6개월 전략",
    tag: "업종별 전략",
    tagColor: "bg-indigo-50 text-indigo-700",
    readTime: "8분",
    result: "의료법 안에서 할 수 있는 것만 · 6개월 로드맵",
    summary: "병원·한의원 마케팅은 신뢰 구축이 핵심입니다. 원장님 전문성을 블로그로 쌓고, 진료 과정과 장비를 사실 그대로 알리고, 플레이스 SEO까지 이어가는 실전 6개월 로드맵을 공개합니다.",
    sections: [
      {
        heading: "왜 병원·한의원 마케팅은 다를까요?",
        body: "일반 음식점이나 카페는 '맛있다', '분위기 좋다'로 선택되지만, 의원·한의원은 '믿을 수 있는가'가 첫 번째 선택 기준입니다. 환자는 첫 방문을 정하기 전에 검색 결과와 후기를 여러 곳에서 확인합니다. 블로그 콘텐츠, 리뷰 수, 플레이스 정보 완성도가 신뢰도를 결정합니다.",
        tips: [
          "환자 의사결정 3단계: 검색 → 후기 확인 → 예약 전화",
          "블로그는 원장님 전문성·경험 위주 콘텐츠가 신뢰를 만든다",
          "1성~2성 리뷰 답글이 오히려 신뢰도를 높이는 경우 많음 · 성실한 대응이 핵심",
          "플레이스 사진은 진료실 내부, 원장님 사진, 대기실 순으로 효과적",
        ],
      },
      {
        heading: "블로그 콘텐츠 전략 · 신뢰를 쌓는 주제 공식",
        body: "병원·한의원 블로그에서 가장 효과적인 콘텐츠는 '원장님이 직접 쓴 것처럼 느껴지는 전문성 콘텐츠'입니다. 광고성 홍보가 아닌 정보 제공형 글이 검색 유입과 신뢰 모두 잡습니다.",
        tips: [
          "증상 설명형: '이런 증상이라면 OO일 수 있어요 · 피부과 원장이 직접 설명'",
          "전후 사진을 쓸 때는 시술명·시술일자·부작용 경고를 같이 적어야 합니다 (의료법 제56조 제2항 제7호). 환자 동의만으로는 부족합니다",
          "오해 바로잡기형: 'OO 시술에 대한 잘못된 상식 5가지'",
          "계절 연계형: '봄철 피부 트러블 · 피부과에서 꼭 받아야 할 관리'",
          "지역 키워드 삽입 필수: '지역명 피부과', '동이름 피부과' 등",
        ],
      },
      {
        heading: "후기 관리 · 의료법 테두리 안에서",
        body: "의료·한의원은 과장 광고·허위 사실 기재가 의료법으로 엄격히 규제됩니다. 대가를 주고 후기를 쓰게 하면 소개·알선·유인을 사주한 것이 될 수 있어 병원에는 체험단을 권하지 않습니다. 하랑 대표의 10년 경력을 바탕으로 의료법 안에서 할 수 있는 것만 씁니다.",
        tips: [
          "금지: 효능·효과 과장, 완치 보장, '최고' '1등' 표현",
          "허용: 원장님 명의 진료 정보, 주차·대기시간·진료 시간 같은 비진료 안내, 시설 사진",
          "환자 후기를 광고에 옮겨 싣지 않습니다. 의학적 판단·결과 단정도 쓰지 않습니다",
          "리뷰 작성 내용은 병원이 정하지 않습니다 · 문제 리뷰는 답글과 플랫폼 신고 절차로 대응",
          "병원 후기는 대가를 표시해도 쓰지 않습니다 · 대가 표시 의무의 근거는 표시광고법 추천·보증 심사지침",
        ],
      },
      {
        heading: "6개월 로드맵 · 지금 바로 시작할 수 있는 단계",
        body: "어디서부터 시작해야 할지 막막하다면 아래 순서대로 진행해보세요. 의원·한의원에서 순서대로 밟는 6개월 로드맵입니다.",
        tips: [
          "1개월: 플레이스 정보 완성 (사진 15장 이상, 진료과목, 주차, 예약 방법 포함)",
          "2개월: 블로그 개설 + 주 2회 정기 포스팅 (지역 키워드 포함)",
          "3개월: 자연 발생 리뷰 답글 기준 정리 · 대가를 건 체험단과 후기 요청은 병원에서 쓰지 않습니다",
          "4개월: 리뷰 답글 전수 작성 + 환자 재방문 유도 콘텐츠 제작",
          "5개월: 인스타그램 계정 정비 + 전문성 콘텐츠 릴스 3개 이상",
          "6개월: 전체 지표 분석 + 다음 분기 전략 재수립",
        ],
      },
    ],
    cta: "의원·한의원 마케팅 전략 상담하기",
  },
  "beauty-instagram-follower": {
    title: "미용실·네일 인스타그램 계정 키우는 법",
    tag: "SNS 마케팅",
    tagColor: "bg-pink-50 text-pink-600",
    readTime: "7분",
    result: "콘텐츠 설계 · 3개월 운영 · 예약 전환 동선",
    summary: "미용 업종은 비포애프터 한 장이 설명 열 줄보다 강합니다. 어떻게 찍고, 어떻게 올리고, 팔로워를 예약으로 전환하는지 실전 전략을 공개합니다.",
    sections: [
      {
        heading: "미용 업종에서 인스타그램이 왜 중요한가?",
        body: "미용실·네일·피부샵은 '눈으로 보는' 업종입니다. 완성된 헤어스타일, 네일 아트, 피부 결과물은 설명보다 사진 한 장이 훨씬 설득력 있습니다. 인스타그램은 이 업종에서 가장 비용 효율적인 채널입니다.",
        tips: [
          "비포애프터 사진 · 계정에서 가장 많이 저장되는 콘텐츠",
          "릴스 · 팔로워 밖으로 나가는 유일한 형식",
          "해시태그 · 지역명+업종 조합이 지역 고객 유입에 최적",
          "스토리 · 예약 슬롯 공지·마감 알림에 효과적",
        ],
      },
      {
        heading: "팔로워 0명에서 시작하는 3개월 로드맵",
        body: "처음 팔로워가 없을 때 가장 빠른 방법은 체험단입니다. 무료 시술 대신 릴스·포스팅·스토리 업로드를 조건으로 걸면 초기 콘텐츠가 동시에 쌓입니다.",
        tips: [
          "1개월: 체험단 5명 · 기본 피드 15개 확보. 대가를 받고 쓴 글에는 그 사실을 표시해야 합니다",
          "2개월: 릴스 주 2회 업로드 · 시술 과정 타임랩스·비포애프터·Q&A",
          "3개월: 예약 현황 스토리 공지 → 문의 동선 정리 → DM 예약 안내",
        ],
      },
      {
        heading: "예약으로 전환하는 CTA 설계",
        body: "팔로워가 늘었는데 예약이 안 늘면 전환 경로가 막힌 것입니다. 링크인바이오 설정과 DM 자동응답 설정이 핵심입니다.",
        tips: [
          "링크인바이오: 카카오 채널 예약 링크를 최상단에 배치",
          "DM 자동응답: '예약 문의하기' 키워드 설정 → 가격표·시술 목록 자동 발송",
          "스토리 슬라이드: 예약 가능한 날짜를 그대로 보여주기",
          "하이라이트: '가격 안내' '시술 후기' '예약 방법' 고정",
        ],
      },
    ],
    cta: "뷰티·네일 마케팅 상담하기",
  },
  "google-maps-seo": {
    title: "구글 지도에서 우리 매장을 찾는 손님을 위한 점검법",
    tag: "플레이스 SEO",
    tagColor: "bg-blue-50 text-blue-600",
    readTime: "2분",
    result: "매장 위치와 연락처 확인",
    summary: "구글 지도에서 길찾기를 누르면 매장 입구에 도착할까요? 방문 전 손님이 보는 위치, 영업시간, 사진과 리뷰를 차례로 점검해 보세요.",
    sections: [
      {
        heading: "매장 앞에서 길찾기를 눌러 보세요",
        body: "주소가 맞아도 지도 핀이 건물 뒤편을 가리키면 처음 오는 손님은 헤맬 수 있습니다. 휴대폰에서 상호와 지역을 함께 검색해 보세요.",
        tips: ["도착 위치와 실제 출입구 비교", "이전 주소나 같은 이름의 지점이 함께 뜨는지 확인", "출장 전문 업체는 고객이 방문할 수 없는 주소를 숨기고 서비스 지역 확인"],
      },
      {
        heading: "오늘 문을 여는지, 어디로 전화할지 확인하세요",
        body: "공휴일에 영업시간이 달라지면 평소 시간표만 보고 찾아온 손님이 헛걸음할 수 있습니다.",
        tips: ["휴일 영업시간과 임시 휴무 확인", "전화 버튼에 연결된 지점 번호 대조", "웹사이트 링크에서 해당 지점의 예약 화면까지 이동"],
      },
      {
        heading: "사진과 리뷰에서 자주 나오는 질문을 찾아보세요",
        body: "주차장 위치를 묻는 전화가 반복된다면 차가 들어오는 방향에서 찍은 사진이 도움이 됩니다.",
        tips: ["간판과 주변 건물이 함께 보이는 외관 사진 준비", "실제 방문 고객에게 솔직한 후기 요청", "개인정보를 드러내지 않고 문의 내용에 답변"],
      },
    ],
    cta: "구글 비즈니스 프로필 관리가 필요하세요?",
  },
  "keyword-research-local": {
    title: "소상공인을 위한 로컬 키워드 발굴 완전 가이드",
    tag: "블로그 마케팅",
    tagColor: "bg-blue-50 text-blue-700",
    readTime: "8분",
    result: "키워드 3단계 분류 · 무료 발굴법 · 업종별 예시",
    summary: "키워드를 잘못 고르면 글을 100개 써도 손님이 안 옵니다. 검색량은 많지만 경쟁이 낮은 '틈새 키워드'를 찾는 방법을 단계별로 공개합니다.",
    sections: [
      {
        heading: "왜 키워드가 전부인가?",
        body: "블로그 글을 열심히 써도 유입이 없다면 '아무도 검색하지 않는 키워드'나 '경쟁이 너무 높은 키워드'를 고른 것입니다. 키워드 선정에서 대부분이 갈립니다.",
        tips: [
          "대형 키워드 (예: '카페') · 검색량 많지만 경쟁이 극도로 높아 진입 불가",
          "중형 키워드 (예: '지역명 카페') · 현실적 목표, 3~6개월 소요",
          "롱테일 키워드 (예: '지역명 분위기 좋은 카페 데이트') · 경쟁 낮고 전환율 높음",
        ],
      },
      {
        heading: "무료로 키워드 찾는 방법",
        body: "유료 도구 없이도 좋은 키워드를 찾을 수 있습니다. 네이버 자동완성과 연관검색어가 가장 강력한 무료 도구입니다.",
        tips: [
          "네이버 검색창 자동완성 · '지역명+업종'을 입력하면 실제 검색어가 나옴",
          "연관검색어 하단 리스트 · 실제 사용자가 이어서 찾는 키워드",
          "네이버 VIEW 탭 · 정보 정비된 블로그 제목에서 키워드 역추적",
          "경쟁사 블로그 태그·카테고리 분석 · 그들이 쓰는 키워드 체크",
        ],
      },
      {
        heading: "업종별 키워드 예시 30선",
        body: "이론보다 실전 예시가 빠릅니다. 업종별로 즉시 써먹을 수 있는 키워드 조합입니다.",
        tips: [
          "카페: '지역명+분위기카페', '지역명+혼자가기좋은카페', '지역명+애견카페'",
          "음식점: '지역명+혼밥', '지역명+가족외식', '지역명+주차되는맛집'",
          "미용실: '지역명+남자컷', '지역명+클리닉', '지역명+펌잘하는곳'",
          "학원: '지역명+초등영어', '지역명+입시미술', '지역명+성인필라테스'",
          "병원: '지역명+피부과추천', '지역명+한의원침', '지역명+정형외과비수술'",
        ],
      },
    ],
    cta: "블로그 키워드 전략 상담하기",
  },
  "review-response-templates": {
    title: "사장님 답글 공식 20선 · 리뷰별 맞춤 템플릿 완전판",
    tag: "리뷰 마케팅",
    tagColor: "bg-blue-50 text-blue-700",
    readTime: "5분",
    result: "별점별 · 상황별 답글 템플릿 20선",
    summary: "리뷰에 답글 달기가 귀찮은 가장 큰 이유는 뭐라고 써야 할지 모르기 때문입니다. 별점별·상황별 답글 20가지 템플릿을 공개합니다.",
    sections: [
      {
        heading: "왜 답글이 순위에 영향을 주나요?",
        body: "답글이 달린 매장은 살아 있는 매장으로 읽힙니다. 손님이 다음에 올지 말지를 답글 하나로 정하기도 합니다. 5분이면 되는데 안 하는 매장이 많습니다.",
        tips: [
          "답글률 목표: 최소 70%, 이상적으로 95% 이상",
          "답글 시점: 리뷰 작성 24시간 내가 가장 효과적",
          "길이: 2~4문장, 너무 짧거나 길면 효과 감소",
          "키워드 포함: 자연스럽게 업종·지역 키워드 1~2개 삽입",
        ],
      },
      {
        heading: "별점별 답글 템플릿",
        body: "별점에 따라 다른 톤과 내용이 필요합니다. 5점은 감사, 4점은 더 잘하겠다는 다짐, 3점 이하는 구체적인 해결 의지가 핵심입니다.",
        tips: [
          "5점: '소중한 후기 감사드립니다! {구체적 언급} 이 부분이 마음에 드셨군요. 다음에 또 오시면 더 만족스러운 경험 드리겠습니다 :)'",
          "4점: '감사합니다! 말씀해 주신 {개선점}은 꼭 개선하도록 하겠습니다. 다음 방문 때 더 나은 모습 보여드릴게요.'",
          "3점 이하: '불편하셨던 점 진심으로 죄송합니다. {구체적 사과 + 해결책} 직접 연락 주시면 최선을 다해 도와드리겠습니다.'",
        ],
      },
      {
        heading: "상황별 답글 템플릿",
        body: "상황에 따라 다른 답글이 필요합니다. 자주 쓰는 상황별 템플릿을 저장해두면 5분 만에 답글을 달 수 있습니다.",
        tips: [
          "첫 방문 후기: '처음 방문해 주셨는데 좋게 봐주셔서 너무 감사합니다. 다음에도 편하게 들러주세요!'",
          "단골 후기: '{고객이 언급한 메뉴/서비스}를 사랑해주셔서 항상 힘이 납니다. 다음에 오시면 인사드릴게요!'",
          "불만 후기: '소중한 말씀 감사합니다. {문제} 부분을 즉시 개선 조치했습니다. 다음 방문 때 더 나은 경험 드리겠습니다.'",
          "사진 포함 후기: '예쁘게 찍어주셔서 감사해요! 저희 {공간/음식} 을 이렇게 기록해주시다니 너무 행복합니다.'",
        ],
      },
    ],
    cta: "리뷰·플레이스 마케팅 상담하기",
  },
  "academy-marketing-guide": {
    title: "학원 마케팅 실전 가이드 · 맘카페부터 블로그까지",
    tag: "업종별 전략",
    tagColor: "bg-indigo-50 text-indigo-700",
    readTime: "8분",
    result: "학부모 채널 3곳 · 원장 블로그 운영법",
    summary: "학원 마케팅은 학부모를 설득하는 일입니다. 학부모가 가는 채널(맘카페, 네이버 플레이스, 블로그)에 집중해 상담 문의로 잇는 3개월 실전 과정을 공개합니다.",
    sections: [
      {
        heading: "학원 마케팅의 결정적 채널 3가지",
        body: "학부모가 학원을 선택하는 과정은 정해져 있습니다. 네이버 검색 → 블로그 후기 확인 → 맘카페 추천 여부 확인 → 전화 상담. 이 세 채널을 모두 잡아야 합니다.",
        tips: [
          "네이버 플레이스: '지역명+학원' 검색 시 정보 정비이 첫 관문",
          "블로그: 원장님 전문성을 드러내는 교육 철학·수업 방식 콘텐츠",
          "맘카페: 학부모가 '우리 동네 학원 추천' 글에서 내 학원이 언급되어야 함",
        ],
      },
      {
        heading: "맘카페 바이럴 실전 전략",
        body: "맘카페 바이럴은 '광고처럼 보이지 않는 것'이 핵심입니다. 너무 노골적인 홍보는 오히려 역효과가 납니다.",
        tips: [
          "1단계: 해당 지역 맘카페에 정보성 글 먼저 올리기 (학습 팁, 교육 정보)",
          "2단계: 다른 학부모 질문에 성실하게 답글 → 신뢰 쌓기",
          "3단계: 체험 수업 이벤트를 후기 요청과 연계",
          "금지: 직접 학원 홍보 글 → 광고로 신고·삭제됨",
        ],
      },
      {
        heading: "원장님 블로그로 신뢰 쌓기",
        body: "학부모는 원장님의 전문성을 먼저 확인합니다. 블로그에 교육 철학, 수업 방식, 성과 사례를 정기적으로 올리면 '이 원장님은 다르다'는 인식을 줍니다.",
        tips: [
          "주 1~2회 포스팅 · 학습 팁, 시험 대비 전략 등 실용 정보",
          "수강생 성장 사례 (익명) · 직접 광고보다 거부감이 적다",
          "원장님 인터뷰·교육 철학 글 · 1,500자 이상 심층 글이 검색 노출 유리",
        ],
      },
    ],
    cta: "학원 마케팅 상담하기",
  },
};

export async function generateStaticParams() {
  const dynamicSlugs = getAllPosts().map((p) => ({ slug: p.slug }));
  const staticSlugs = Object.keys(POSTS).map((slug) => ({ slug }));
  return [...dynamicSlugs, ...staticSlugs];
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const dynamicPost = getPostBySlug(slug);
  if (dynamicPost) {
    return {
      title: `${dynamicPost.title} · 하랑마케팅 블로그`,
      description: fitDesc(dynamicPost.excerpt),
      keywords: ["소상공인 마케팅", "하랑마케팅", "마케팅 노하우", dynamicPost.title],
      authors: [{ name: "하랑마케팅" }],
      alternates: { canonical: `https://www.harangmarketing.com/blog/${slug}` },
      openGraph: {
        title: dynamicPost.title,
        description: fitDesc(dynamicPost.excerpt),
        url: `https://www.harangmarketing.com/blog/${slug}`,
        type: "article",
        publishedTime: dynamicPost.date,
        authors: ["하랑마케팅"],
        tags: ["소상공인 마케팅", "네이버 플레이스", "블로그 마케팅"],
        images: [ogImage(dynamicPost.title)],
      },
    };
  }
  const post = POSTS[slug];
  if (!post) return { title: "포스트를 찾을 수 없습니다" };
  const meta = BLOG_META.find((m) => m.slug === slug);
  return {
    title: `${post.title} · 하랑마케팅 블로그`,
    // 내린 글은 URL 은 살아 있으나 검색엔진에 올리지 않는다 (H-0081)
    robots: meta?.unlisted ? { index: false, follow: false } : undefined,
    // 검색 결과 설명은 80자 안 (2026-10-28 · 네이버 서치어드바이저). 요약을 문장 경계에서 자르고, 남는 자리에만 주제 한 줄을 붙인다
    description: fitDesc(post.summary, `${post.tag} 실무 노하우를 하랑마케팅이 정리했습니다.`),
    keywords: ["소상공인 마케팅", "하랑마케팅", post.tag, "마케팅 노하우", post.title],
    authors: [{ name: "하랑마케팅" }],
    alternates: { canonical: `https://www.harangmarketing.com/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: fitDesc(post.summary),
      url: `https://www.harangmarketing.com/blog/${slug}`,
      type: "article",
      publishedTime: meta?.date,
      authors: ["하랑마케팅"],
      tags: ["소상공인 마케팅", post.tag, "네이버 마케팅"],
      images: [ogImage(post.title)],
    },
  };
}

const BASE = "https://www.harangmarketing.com";

function blogPostingLd(slug: string, title: string, excerpt: string, tag: string, date?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": title,
    "description": excerpt,
    "url": `${BASE}/blog/${slug}`,
    "datePublished": date ?? "2024-11-01",
    "dateModified": updatedAt(`/blog/${slug}`, date ?? "2024-11-01"),
    "author": {
      "@type": "Organization",
      "name": "하랑마케팅",
      "url": `${BASE}/about`,
    },
    "publisher": {
      "@type": "Organization",
      "name": "하랑마케팅",
      "url": BASE,
      "logo": { "@type": "ImageObject", "url": `${BASE}/harang-logo-square.png`, "width": 512, "height": 512 },
    },
    "image": `${BASE}/og-image.png`,
    "inLanguage": "ko-KR",
    "isPartOf": { "@type": "Blog", "name": "하랑마케팅 블로그", "url": `${BASE}/blog` },
    "keywords": ["소상공인 마케팅", tag, "네이버 플레이스", "블로그 마케팅", "하랑마케팅"],
    "articleSection": tag,
    "about": { "@type": "Thing", "name": tag },
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "홈", "item": BASE },
        { "@type": "ListItem", "position": 2, "name": "마케팅 인사이트", "item": `${BASE}/blog` },
        { "@type": "ListItem", "position": 3, "name": title, "item": `${BASE}/blog/${slug}` },
      ],
    },
  };
}

/** 다음 글 셋. 늘 같은 앞 세 편만 걸면 나머지 글은 목록 말고는 들어올 길이 없다. 내린 글은 뺀다. */
function nextPosts(slug: string) {
  const all = Object.entries(POSTS).filter(([s]) => s === slug || BLOG_META.some((m) => m.slug === s && !m.unlisted));
  const at = all.findIndex(([s]) => s === slug);
  return [...all.slice(at + 1), ...all.slice(0, at)].slice(0, 3);
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // dynamic post (admin-written) takes priority
  const dynamicPost = getPostBySlug(slug);
  if (dynamicPost) {
    return (
      <>
        <JsonLd data={blogPostingLd(slug, dynamicPost.title, dynamicPost.excerpt, "마케팅 인사이트", dynamicPost.date)} />
        <ScrollProgressBar />
        <Header />
        <main className="pt-[104px] md:pt-[108px]">
          <section className="bg-[var(--w-blue-99)] py-12 md:py-20">
            <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
              <Link href="/blog" className="flex w-fit items-center gap-1.5 min-h-11 md:min-h-0 text-gray-600 hover:text-gray-900 text-xs mb-3 md:mb-6 transition-colors">
                <ArrowLeft size={13} /> 블로그 목록으로
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border mb-4 bg-blue-50 text-blue-700 border-blue-200">
                <BookOpen size={10} strokeWidth={2.5} /> 마케팅 인사이트
              </span>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-5">
                {dynamicPost.title}
              </h1>
              <div className="flex items-center gap-4 text-xs text-gray-600 mb-6">
                <span className="flex items-center gap-1.5">
                  <Clock size={12} strokeWidth={2} /> {dynamicPost.date}
                </span>
              </div>
              {dynamicPost.excerpt && (
                <p className="text-gray-700 text-base leading-relaxed">{dynamicPost.excerpt}</p>
              )}
            </div>
          </section>
          <article className="py-12 md:py-16 bg-white">
            <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
              <div
                className="prose prose-gray max-w-none prose-headings:font-black prose-a:text-blue-600"
                dangerouslySetInnerHTML={{ __html: dynamicPost.body }}
              />
              <div className="mt-12 bg-gray-50 border border-gray-100 rounded-2xl p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--w-primary)] flex items-center justify-center shrink-0 shadow-sm">
                  <span className="text-white font-black text-xl">하</span>
                </div>
                <div>
                  <p className="font-black text-gray-900 text-sm mb-0.5">하랑마케팅 콘텐츠팀</p>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    10년 경력 동안 현장에서 쌓은 마케팅 경험과 누적 500건 프로젝트 데이터를 업종별로 정리해 공유합니다.
                  </p>
                </div>
              </div>
            </div>
          </article>
          <section className="py-12 bg-[var(--w-primary)]">
            <div className="max-w-2xl mx-auto px-4 text-center">
              <h2 className="w-section-title text-white mb-3">글을 읽고 직접 적용이 어려우신가요?</h2>
              <p className="text-blue-100 text-sm mb-7">상담 비용 0원 · 업종 분석 무료 · 카카오톡 24시간 접수</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-blue-700 font-black text-sm hover:bg-blue-50 transition-colors shadow-sm"
                >
                  무료 상담 신청 <ArrowRight size={14} />
                </Link>
                <a
                  href="https://pf.kakao.com/_MuUkG/chat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-yellow-400 text-gray-900 font-black text-sm hover:bg-yellow-300 transition-colors"
                >
                  <MessageCircle size={15} /> 카카오 문의
                </a>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  const post = POSTS[slug];
  if (!post) notFound();

  const meta = BLOG_META.find((m) => m.slug === slug);

  return (
    <>
      <JsonLd data={blogPostingLd(slug, post.title, post.summary, post.tag, meta?.date)} />
      <ScrollProgressBar />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        {/* Hero */}
        <section className="bg-[var(--w-blue-99)] py-12 md:py-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
            <Link href="/blog" className="flex w-fit items-center gap-1.5 min-h-11 md:min-h-0 text-gray-600 hover:text-gray-900 text-xs mb-3 md:mb-6 transition-colors">
              <ArrowLeft size={13} /> 블로그 목록으로
            </Link>
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border mb-4 ${post.tagColor}`}>
              <BookOpen size={10} strokeWidth={2.5} /> {post.tag}
            </span>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-5">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 mb-6">
              <span className="flex items-center gap-1.5">
                <Clock size={12} strokeWidth={2} /> 읽는 시간 {post.readTime}
              </span>
              <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                <TrendingUp size={12} strokeWidth={2.5} /> {post.result}
              </span>
            </div>
            <p className="text-gray-700 text-base leading-relaxed">{post.summary}</p>
          </div>
        </section>

        {/* Content */}
        <article className="py-12 md:py-16 bg-white">
          <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="space-y-10">
              {post.sections.map((section, i) => (
                <section key={i}>
                  <h2 className="text-lg md:text-xl font-black text-gray-900 mb-4 flex items-start gap-2">
                    <span className="shrink-0 w-6 h-6 rounded-lg bg-[var(--w-primary)] flex items-center justify-center text-white text-[11px] font-black mt-0.5">
                      {i + 1}
                    </span>
                    {section.heading}
                  </h2>
                  <p className="text-gray-600 leading-relaxed text-[15px] mb-4">{section.body}</p>
                  {section.tips && section.tips.length > 0 && (
                    <ul className="space-y-2.5">
                      {section.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                          <CheckCircle2 size={14} className="text-blue-500 shrink-0 mt-0.5" strokeWidth={2.5} />
                          <span className="text-sm text-gray-700 leading-relaxed">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Author box */}
            <div className="mt-12 bg-gray-50 border border-gray-100 rounded-2xl p-6 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--w-primary)] flex items-center justify-center shrink-0 shadow-sm">
                <span className="text-white font-black text-xl">하</span>
              </div>
              <div>
                <p className="font-black text-gray-900 text-sm mb-0.5">하랑마케팅 콘텐츠팀</p>
                <p className="text-xs text-gray-500 leading-relaxed">
                  10년 경력 동안 현장에서 쌓은 마케팅 경험과 누적 500건 프로젝트 데이터를 업종별로 정리해 공유합니다.
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* CTA */}
        <section className="py-12 bg-[var(--w-primary)]">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="w-section-title text-white mb-3">{post.cta}</h2>
            <p className="text-blue-100 text-sm mb-7">상담 비용 0원 · 업종 분석 무료 · 카카오톡 24시간 접수</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={slug === "google-maps-seo" ? "/services/google-business-profile" : slug === "kakaomap-marketing-guide" ? "/services/kakaomap" : "/contact"}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-blue-700 font-black text-sm hover:bg-blue-50 transition-colors shadow-sm"
              >
                {slug === "google-maps-seo" ? "구글 지도 대행 범위 보기" : slug === "kakaomap-marketing-guide" ? "카카오맵 대행 범위 보기" : "무료 상담 신청"} <ArrowRight size={14} />
              </Link>
              <a
                href="https://pf.kakao.com/_MuUkG/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-yellow-400 text-gray-900 font-black text-sm hover:bg-yellow-300 transition-colors"
              >
                <MessageCircle size={15} /> 카카오 문의
              </a>
            </div>
          </div>
        </section>

        {/* More posts */}
        <section className="py-12 bg-gray-50 border-t border-gray-100">
          <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <p className="text-base font-black text-gray-900">다른 인사이트도 읽어보세요</p>
              <Link href="/blog" className="inline-flex items-center gap-1 min-h-11 md:min-h-0 text-blue-600 font-bold text-xs hover:underline">
                전체 보기 <ArrowRight size={11} />
              </Link>
            </div>
            <div className="space-y-3">
              {nextPosts(slug)
                .map(([s, p]) => (
                  <Link key={s} href={`/blog/${s}`}
                    className="flex items-start gap-3 bg-white border border-gray-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-sm transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-[var(--w-primary)] flex items-center justify-center shrink-0 shadow-sm">
                      <BookOpen size={13} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full border mb-1 ${p.tagColor}`}>{p.tag}</span>
                      <p className="text-sm font-black text-gray-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">{p.title}</p>
                      <p className="text-xs text-blue-500 font-semibold mt-1">{p.result}</p>
                    </div>
                    <ArrowRight size={13} className="text-gray-300 group-hover:text-blue-500 transition-colors shrink-0 mt-1" />
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
