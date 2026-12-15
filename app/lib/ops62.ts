export const stages=["접수","답변 준비","연락 완료","상담 예약","제안 전달","대표 대기","계약","종료","연락 금지"];
export const proofs=["미확인","주소 필요","캡처 확인","비교 완료","해당 없음"];
export const reasons=["없음","가격·조건","자료 공개","범위·일정","민원","기타"];
export const choices=["검토 중","제안 채택","보류","별도 협의"];
export const policies=["운영 시험 문의 1건 · 알림과 캡처 확인","첫 응대 · 평일 10~18시 30분 이내, 그 외 다음 영업일 11시까지","미응답 · 요청 범위에서 다음 영업일 한 번 확인","사례 공개 · 익명화 및 건별 허락 후 사용","가격표 외 할인·계약·환불은 대표 검토","계약 고객만 30일 단위 추적 · 보관 기한 별도 결정","홈페이지 관리자 통합 운영"];
export type Record62={id:number;v:number;stage:string;proof:string;reason:string;due:string;amount?:number|null;cost?:number|null};
export type Row62=Record62 & {restricted?:boolean;created:string;status:string;source:string};
export function closed(s:string){return ["종료","연락 금지","과거 완료"].includes(s)}
export function valid(x:Record62){
 if(!x||!Number.isSafeInteger(x.id)||!x.id||!Number.isInteger(x.v)||x.v<0||x.v>=2147483647)return false;
 if([x.amount,x.cost].some(n=>n!=null&&(!Number.isSafeInteger(n)||n<0||n>99999999999)))return false;
 if(x.cost!=null&&x.amount==null)return false;
 if(x.id<0)return x.id>=-policies.length&&choices.includes(x.stage);
 if(!stages.includes(x.stage)||!proofs.includes(x.proof)||!reasons.includes(x.reason)||typeof x.due!=="string")return false;
 if(x.stage==="대표 대기"&&x.reason==="없음")return false;
 if(closed(x.stage))return x.due==="";
 if(!/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(x.due))return false;
 const n=Date.parse(x.due+"Z");
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,16)===x.due;
}
