import type { Metadata } from 'next';
import { SITE, LOCAL_ID, metaDesc } from './seo';
import { FOOD_PLANS, STAY_PLANS } from './photo-pricing';
import { PHOTO_TYPES, type PhotoPortfolio, type PhotoType } from './photo-portfolios';

export const PHOTO_UPDATED = '2026-09-23';
export function photoMetadata(path: string, title: string, rawDescription: string, image: string, ogTitle: string = title): Metadata {
  const url = SITE.base + path;
  const description = metaDesc(rawDescription); // 80자 넘으면 빌드에서 멈춘다 (meta-length.ts)
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'ko_KR', siteName: '하랑마케팅', title: ogTitle, description, url, images: [{ url: image, alt: title }] },
    twitter: { card: 'summary_large_image', title: ogTitle, description, images: [image] },
  };
}

export function portfolioSummary(portfolio: PhotoPortfolio) {
  const gifs = portfolio.images.filter((image) => image.src.endsWith('.gif')).length;
  const photos = portfolio.images.length - gifs;
  const media = gifs ? `사진 ${photos}장과 GIF ${gifs}개를` : `사진 ${photos}장을`;
  const subject = portfolio.description || `${PHOTO_TYPES[portfolio.type as PhotoType].label} 촬영`;
  return `${portfolio.name}의 ${subject} 사례입니다. ${media} 확인하고 촬영 구성과 가격을 비교할 수 있습니다.`;
}

export function photoGalleryLd(portfolio: PhotoPortfolio) {
  const url = `${SITE.base}/services/photo/${portfolio.type}/${portfolio.id}`;
  return {
    '@context': 'https://schema.org', '@type': 'ImageGallery', '@id': url + '#webpage', url,
    name: portfolio.name + ' 촬영 포트폴리오', description: portfolioSummary(portfolio),
    inLanguage: 'ko-KR', dateModified: PHOTO_UPDATED,
    mainEntity: {
      '@type': 'ItemList', numberOfItems: portfolio.images.length,
      itemListElement: portfolio.images.map((image, index) => ({
        '@type': 'ListItem', position: index + 1, item: {
          '@type': 'ImageObject', '@id': url + '#image-' + (index + 1),
          contentUrl: SITE.base + image.src, url: SITE.base + image.src,
          name: portfolio.name + ' 촬영 사진 ' + (index + 1),
          width: image.width, height: image.height,
          encodingFormat: image.src.endsWith('.gif') ? 'image/gif' : image.src.endsWith('.png') ? 'image/png' : image.src.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
        },
      })),
    },
  };
}

const priceList = (plans: typeof FOOD_PLANS) => plans.map((plan) => (plan.price / 10000) + '만 원').join(', ');
export const PHOTO_FAQ = [
  { q: '음식점 메뉴 사진촬영 가격은 얼마인가요?', a: `음식점 촬영은 ${priceList(FOOD_PLANS)}의 세 가지 구성입니다. 부가세는 별도이며 제공 컷과 촬영 시간은 상품마다 다릅니다.` },
  { q: '시설과 숙박 공간 촬영 가격은 얼마인가요?', a: `시설과 숙박 촬영은 ${priceList(STAY_PLANS)}입니다. 부가세는 별도이며 모델 유무와 시설 면적에 따라 구성이 달라집니다.` },
  { q: '촬영 시간과 작업 기간은 어떻게 되나요?', a: '음식점 촬영은 기본과 표준 구성이 90분 이내, 프리미엄은 300분입니다. 작업 기간은 기본과 표준 5일, 프리미엄 7일입니다. 시설 촬영은 상품별 180분부터 300분, 작업 기간은 5일부터 9일입니다.' },
  { q: '사진 보정과 수정은 포함되나요?', a: '음식점 촬영은 보정 작업을 진행하며 시설 촬영은 A컷을 보정합니다. 수정은 각 상품에 2회 포함됩니다.' },
];

export function photoOffersLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Service',
    '@id': SITE.base + '/services/photo#service', name: '매장 사진촬영',
    url: SITE.base + '/services/photo', provider: { '@id': LOCAL_ID },
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: '음식점 및 시설 촬영 구성',
      itemListElement: ([['food', FOOD_PLANS], ['stay', STAY_PLANS]] as const).flatMap(([type, plans]) => plans.map((plan) => ({
        '@type': 'Offer', name: PHOTO_TYPES[type].label + ' ' + plan.name,
        url: SITE.base + '/services/photo/price#' + type + '-' + plan.code.toLowerCase(),
        priceSpecification: { '@type': 'UnitPriceSpecification', price: plan.price, priceCurrency: 'KRW', valueAddedTaxIncluded: false },
        itemOffered: { '@type': 'Service', name: plan.name, description: [plan.description, ...plan.includes, '촬영 시간 ' + plan.time, '작업 기간 ' + plan.days, '수정 2회', ...(plan.model ? ['모델 ' + plan.model, '시설 면적 ' + plan.area] : [])].join('. ') },
      }))),
    },
  };
}

/** 숙소 촬영 쪽 (/services/photo/stay) 에만 쓰는 글. 2026-12-25 루미 초안 · 값은 STAY_PLANS 와 같다 */
export const STAY_NOTES = [
  { title: '숙소 사진은 예약 전에 보는 방입니다', body: '손님은 방을 직접 보지 못한 채 예약을 정합니다. 그래서 숙소 사진은 예쁜 것보다 궁금한 것에 답하는 순서로 찍습니다. 방 전체, 침대와 창, 욕실, 주방, 바깥 풍경, 밤의 모습을 빠짐없이 담습니다. 촬영은 협력 촬영팀이 맡고, 하랑마케팅은 어떤 장면이 필요한지 정리하고 찍은 사진을 어디에 쓸지 함께 정합니다.' },
  { title: '찍은 사진은 여러 곳에 씁니다', body: '사진 한 벌이면 네이버 플레이스와 구글 지도, 예약 페이지, 인스타그램, 블로그 글, 홈페이지에 나눠 쓸 수 있습니다. 채널마다 화면 비율이 달라 가로와 세로를 함께 챙깁니다. 숙소를 알리는 글이나 광고가 필요하면 사진을 받은 뒤에 따로 정하시면 됩니다.' },
];
const [stayBasic, stayDeluxe, stayPremium] = STAY_PLANS;
export const STAY_FAQS = [
  { q: '숙소 사진촬영 가격은 얼마인가요?', a: `시설과 숙박 촬영은 ${priceList(STAY_PLANS)} 세 가지입니다. 부가세는 별도입니다. 기본은 모델 없이 공간만 찍고, 표준과 프리미엄은 모델이 함께합니다.` },
  { q: '사진은 몇 장을 받나요?', a: `기본은 ${stayBasic.cuts}, 표준은 ${stayDeluxe.cuts}, 프리미엄은 ${stayPremium.cuts}입니다. 보정은 A컷에 들어갑니다.`.replaceAll(' + ', '과 ') },
  { q: '촬영은 얼마나 걸리나요?', a: `기본은 ${stayBasic.time}, 표준은 ${stayDeluxe.time}, 프리미엄은 ${stayPremium.time}입니다. 사진을 받기까지는 구성에 따라 ${stayBasic.days}에서 ${stayPremium.days}이 걸립니다.` },
  { q: '숙소가 넓어도 같은 가격인가요?', a: `기본과 표준은 ${stayBasic.area}, 프리미엄은 ${stayPremium.area} 시설에 맞춘 구성입니다. 객실이 여러 개라면 면적과 객실 수를 먼저 알려 주세요.` },
  { q: '촬영 전에 무엇을 준비하나요?', a: '침구와 수건을 새것으로 바꾸고 충전기와 청소 도구처럼 보이면 안 되는 물건을 치워 주세요. 조명은 모두 켜지는지 미리 확인해 주시면 촬영 시간을 아낄 수 있습니다.' },
  { q: '펜션이나 풀빌라 마케팅도 함께 되나요?', a: '됩니다. 플레이스 정보 정리, 블로그 글, 인스타그램 운영, 검색 광고 가운데 필요한 것만 고르시면 됩니다. 어디부터 할지는 지금 숙소가 검색에서 어떻게 보이는지 확인한 뒤 말씀드립니다.' },
];
