// 게임 데이터. 수치 조정은 대부분 이 파일에서 한다.
export const TICK = 20, DT = 1 / TICK;
import { ADJ } from './layout.ts';
export const R_MAP = 156, MAX_LEVEL = 20;

export type Mode = 'solo' | 'duo' | 'squad' | 'quad';
export const TEAM_SIZE: Record<Mode, number> = { solo: 1, duo: 2, squad: 3, quad: 4 };
export const MODE_NAME: Record<Mode, string> = { solo: '솔로', duo: '듀오', squad: '스쿼드', quad: '4인' };

export const MATS = ['유리조각','구리선','천','가죽','목재','고철','실','약초','얼음','석탄','종이','기름','렌즈','스프링','염료','자석','향료','수은','깃털','태엽'] as const;
export const MAT_ICON = ['◈','➰','▤','◪','▥','⚙','〰','☘','❄','◆','▭','◉','◎','⌇','✿','∩','♨','☿','❧','✹'];
export const isRareMat = (m: number) => m >= 12;
// 전설 재료: 20 균열 유리, 21 거수의 심장
export const LEG_GLASS = 20, LEG_HEART = 21;
const M = (s: string) => s.split(' ').map(x => { const i = (MATS as readonly string[]).indexOf(x); if (i < 0) throw new Error('재료 없음: ' + x); return i; });

/** 중간 부품: 기본 재료 두 개로 만들고, 영웅 장비에 하나씩 들어간다. 가방에서는 22번부터 센다 */
export const COMP = 22;
export const COMPS = ([['태엽 장치', '스프링 고철'], ['조준경', '유리조각 렌즈'], ['무두질 가죽', '가죽 석탄'], ['냉각관', '얼음 구리선'], ['겹판', '목재 종이'], ['누빔천', '천 실'], ['자석 축', '자석 기름'], ['물든 실타래', '실 염료'], ['향유', '향료 약초'], ['수은 저울', '수은 유리조각']] as const).map(([name, m], i) => ({ id: COMP + i, name, mats: M(m) }));
/** 이미 모으는 재료로 가장 많이 만들 수 있는 부품. 영웅 장비의 두 번째 부품이 동선을 늘리지 않게 한다 */
const near = (raw: number[], not: number, id: number) => COMPS.map((q, i) => ({ i: COMP + i, k: new Set(q.mats.filter(m => !raw.includes(m))).size * 20 + (i + id * 3) % 10 })).filter(q => q.i !== not).sort((x, y) => x.k - y.k)[0].i;
const cx = (s: string) => { const i = COMPS.findIndex(c => c.name === s); if (i < 0) throw new Error('부품 없음: ' + s); return COMP + i; };
export const matName = (m: number) => m === LEG_GLASS ? '균열 유리' : m === LEG_HEART ? '거수의 심장' : m >= COMP ? COMPS[m - COMP].name : MATS[m];
/** 부품을 기본 재료로 풀어 쓴다 */
export const rawOf = (m: number): number[] => m >= COMP ? COMPS[m - COMP].mats : [m];

export interface District { name: string; mats: number[]; color: number; accent: number; note: string }
const d = (name: string, mats: string, color: number, accent: number, note: string): District => ({ name, mats: M(mats), color, accent, note });
export const DISTRICTS: District[] = [
  d('종탑 광장','구리선 석탄 스프링 태엽 고철',0x4d6670,0xe0b04c,'종을 치면 주변 적이 드러나지만 내 위치도 알려집니다'),
  d('유리 온실','유리조각 약초 목재 향료 기름',0x4a7a5c,0x9be8c0,'유리벽은 비쳐 보이고 스킬로 깨집니다'),
  d('전차 차고','고철 구리선 기름 스프링 가죽',0x5f5a55,0xd8743c,'움직이는 전차가 길과 투사체를 막습니다'),
  d('인쇄소 거리','종이 고철 기름 염료 목재',0x6b5a4a,0xf0e0b8,'골목이 많아 매복하기 좋습니다'),
  d('얼음 창고','얼음 가죽 목재 수은 깃털',0x6b93a8,0xc8f0ff,'바닥이 미끄럽습니다'),
  d('야시장','천 가죽 향료 종이 실',0x6e4256,0xff8a5c,'시계탑 구매 가격이 20% 쌉니다'),
  d('증기 목욕탕','석탄 얼음 약초 구리선 천',0x5d7f80,0xe8f4f0,'주기적으로 증기가 시야를 가립니다'),
  d('염색 공방','천 실 염료 석탄 약초',0x594b7c,0xe05ca8,'염료 발자국이 10초간 남습니다'),
  d('지하 수로','고철 얼음 가죽 자석 석탄',0x37606b,0x52d0c0,'운하 가까이에서는 걸음이 빨라집니다'),
  d('옥상 정원','약초 깃털 목재 실 얼음',0x617a45,0xf2d65c,'높은 곳이라 더 멀리 보입니다'),
  d('천문대','유리조각 렌즈 종이 자석 구리선',0x3f4c7a,0x9cb4ff,'망원경으로 다른 구역을 엿봅니다'),
  d('폐극장','천 실 깃털 렌즈 유리조각',0x743e44,0xf0a0a0,'무대 장치로 분신을 세웁니다'),
  d('대시계','유리조각 기름 수은 태엽 종이',0x55616a,0xffd27a,'일곱 길이 만나는 도시 한복판입니다'),
];
export const CENTER = 12;
export const TOWERS = [2, 5, 8, 11, 12];
export const TRAMS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
/** 태엽 가판대가 서는 구역. 시계탑이 없는 곳을 채운다 */
export const STALLS = [0, 1, 3, 4, 6, 7, 9, 10];
/** 가판대와 시계탑에서 파는 물건: 소모품 번호나 전설 재료 */
export const GOODS: { cons?: number; leg?: 0 | 1; n: number; cost: number; from: number }[] = [{ cons: 0, n: 2, cost: 15, from: 0 }, { cons: 8, n: 1, cost: 20, from: 0 }, { cons: 7, n: 1, cost: 20, from: 0 }, { cons: 9, n: 1, cost: 30, from: 0 }, { leg: 0, n: 1, cost: 260, from: 600 }, { leg: 1, n: 1, cost: 260, from: 600 }];
export const WATCH_TIME = 75, WATCH_R = 17, TRAM_CD = 30;
/** 며칠째 낮인지 밤인지. 구역이 멈출 때마다 해가 지거나 뜬다 */
/** 날씨. 4분부터 5분마다 바뀌고 60초 전에 알린다 */
export const WEATHER = [
  { n: '갬', s: '빗방울이 공중에 멈춰 있습니다' }, { n: '쏟아지는 비', s: '소리가 절반 거리까지만 들리고 발자국이 남지 않습니다' },
  { n: '짙은 안개', s: '모두의 시야가 줄어듭니다' }, { n: '정전기', s: '대기시간이 빨리 줄지만 예고한 자리에 번개가 칩니다' },
  { n: '잿바람', s: '바람을 맞받아 걸으면 느리고 등지고 걸으면 빠릅니다. 건물 안은 잠잠합니다' }, { n: '볕뉘', s: '구름 틈으로 볕이 듭니다. 회복이 20% 늘고 짐승이 초를 더 떨어뜨립니다' }];
export const W_START = 240, W_LEN = 300;
export const dayAt = (T: { freeze: number[] }, t: number) => { const i = T.freeze.filter(q => t >= q).length; return { n: (i >> 1) + 1, night: i % 2 === 1, i }; };

export interface Stats { atk: number; hp: number; def: number; as: number; ms: number; haste: number; pen: number; ls: number; ten: number; ah: number; skill: number }
export const zeroStats = (): Stats => ({ atk: 0, hp: 0, def: 0, as: 0, ms: 0, haste: 0, pen: 0, ls: 0, ten: 0, ah: 0, skill: 0 });
export const STAT_NAME: Record<keyof Stats, string> = { atk: '공격력', hp: '체력', def: '방어력', as: '공격 속도', ms: '이동 속도', haste: '스킬 가속', pen: '방어 관통', ls: '피해 흡혈', ten: '기절 저항', ah: '회복 감소', skill: '스킬 피해' };
export const isPct = (k: keyof Stats) => ['as', 'pen', 'ls', 'ten', 'ah', 'skill'].includes(k);

export type Slot = 0 | 1 | 2 | 3 | 4;
export const SLOTS = 5, SLOT_NAME = ['무기', '머리', '겉옷', '장신구', '신발'];
export const TIER_NAME = ['일반', '희귀', '영웅', '전설'];
export const TIER_COLOR = ['#b8c4c4', '#5cb8e8', '#c98af0', '#ffc24a'];
/** 장비의 특별한 효과. splash 는 기본 공격이 주변까지, chill 은 기본 공격이 느리게, reach 는 사거리 */
export type Perk = 'splash' | 'chill' | 'reach';
export interface Item { id: number; name: string; slot: Slot; tier: number; line: number; br: number; mats: number[]; from: number; stats: Partial<Stats>; perk?: Perk }
export interface Branch { name: string; desc: string; stats: Partial<Stats>; perk?: Perk }
export interface Line { id: number; slot: Slot; kind: string; items: number[]; br?: Branch[] }
export const ITEMS: Item[] = [], LINES: Line[] = [];
const TIER_MUL = [0.3, 0.6, 1, 1.38];
const mul = (o: Partial<Stats>, k: number, into: Partial<Stats> = {}) => { for (const q in o) { const key = q as keyof Stats, v = (into[key] ?? 0) + o[key]! * k; into[key] = isPct(key) || q === 'ms' ? Math.round(v * 100) / 100 : Math.round(v); } return into; };
/** 무기는 희귀에서 두 갈래로 나뉜다. 방어구는 한 줄로 이어진다 */
function line(slot: Slot, kind: string, names: string, raw: string, comps: string, stats: Partial<Stats>, br?: [Branch, Branch]) {
  const [a, b, c] = M(raw), cs = comps.split(',').map(cx), id = LINES.length, l: Line = { id, slot, kind, items: [], br }, base = ITEMS.length, leg = slot === 0 || slot === 2 ? LEG_HEART : LEG_GLASS;
  names.split('/').forEach((name, i) => {
    const tier = br ? [0, 1, 2, 2, 3, 3][i] : i, k = br && i > 1 ? i % 2 : 0, from = i === 0 ? -1 : br ? base + [0, 0, 1, 1, 2, 3][i] : base + i - 1, s = mul(stats, TIER_MUL[tier]);
    if (br && tier > 1) mul(br[k].stats, tier === 3 ? 1.3 : 1, s);
    ITEMS.push({ id: ITEMS.length, name, slot, tier, line: id, br: k, mats: [[a, b], [c], [cs[k] ?? cs[0], near([a, b, c, ...COMPS[(cs[k] ?? cs[0]) - COMP].mats], cs[k] ?? cs[0], id), c], [leg]][tier], from, stats: s, perk: br && tier > 1 ? br[k].perk : undefined }); l.items.push(ITEMS.length - 1);
  });
  LINES.push(l);
}
export const WEAPONS = ['큰 망치', '방패', '장총', '석궁', '바늘검', '가위', '긴 솔', '쇠갈고리', '풍향계', '유리병', '우편 가방', '나팔', '닻', '작살', '사진기', '환등기', '대롱', '유리 구슬', '쇠부채', '종이등', '훈연기', '꿀단지', '시곗바늘', '태엽 톱'];
const B = (name: string, desc: string, stats: Partial<Stats>, perk?: Perk): Branch => ({ name, desc, stats, perk });
line(0, '큰 망치', '종추/놋쇠 종추/울림 망치/못 박는 망치/자정의 추/마지막 못', '고철 목재 태엽', '겹판,무두질 가죽', { atk: 60, hp: 170 }, [B('울림', '기본 공격이 주변 적에게도 35% 피해를 줍니다.', {}, 'splash'), B('못질', '한 명을 깊이 부숩니다. 방어 관통 +14%, 공격력 증가.', { pen: 0.14, atk: 6 })]);
line(0, '방패', '냄비 뚜껑/전차 문짝/자석 방벽/밀대 방패/멈추지 않는 문/첫차의 앞머리', '고철 가죽 자석', '자석 축,무두질 가죽', { atk: 46, hp: 150, def: 22 }, [B('방벽', '더 오래 버팁니다. 체력과 방어력 증가.', { hp: 110, def: 8 }), B('밀대', '기본 공격이 적을 1초간 20% 느리게 합니다. 공격력 증가.', { atk: 8 }, 'chill')]);
line(0, '장총', '놋쇠 대롱/신호총/긴 렌즈 총/갑판 관통총/새벽을 쏘는 총/안개를 뚫는 총', '고철 유리조각 종이', '조준경,태엽 장치', { atk: 71 }, [B('긴 총열', '사거리가 0.8 늘어납니다.', {}, 'reach'), B('관통탄', '갑옷을 뚫습니다. 방어 관통 +14%, 공격력 증가.', { pen: 0.14, atk: 4 })]);
line(0, '석궁', '새총/철사 석궁/깃 석궁/닻 석궁/천 개의 깃/가라앉은 닻', '목재 실 깃털', '누빔천,겹판', { atk: 62, as: 0.32 }, [B('가벼운 깃', '더 빨리 쏩니다. 공격 속도 +18%.', { as: 0.18 }), B('무거운 닻', '기본 공격이 적을 1초간 20% 느리게 합니다. 공격력 증가.', { atk: 6 }, 'chill')]);
line(0, '바늘검', '녹슨 바늘/달군 바늘/염색 바늘/붉은 송곳/그림자를 꿰는 바늘/목마른 송곳', '고철 석탄 염료', '물든 실타래,수은 저울', { atk: 70, haste: 12 }, [B('물든 날', '스킬이 강해집니다. 스킬 피해 +10%, 스킬 가속 +6.', { skill: 0.1, haste: 6 }), B('목마른 날', '피를 빨아들입니다. 피해 흡혈 +10%, 공격력 증가.', { ls: 0.1, atk: 6 })]);
line(0, '가위', '쪽가위/재단 가위/스프링 가위/큰 재단 가위/운명을 자르는 가위/막을 내리는 가위', '고철 천 스프링', '태엽 장치,누빔천', { atk: 62, as: 0.24 }, [B('잰 손', '더 빨리 벱니다. 공격 속도 +20%.', { as: 0.2 }), B('넓은 날', '기본 공격이 주변 적에게도 35% 피해를 줍니다.', { atk: 4 }, 'splash')]);
line(0, '긴 솔', '낡은 솔/철사 솔/불씨 솔/숯검정 솔/타오르는 굴뚝/재를 부르는 솔', '목재 구리선 석탄', '무두질 가죽,향유', { atk: 64, as: 0.2 }, [B('불씨', '더 빨리 휘두릅니다. 공격 속도 +18%.', { as: 0.18 }), B('숯검정', '기본 공격이 주변 적에게도 35% 피해를 줍니다.', {}, 'splash')]);
line(0, '쇠갈고리', '부지깽이/쇠갈고리/달군 갈고리/닻갈고리/붉은 갈고리/용광로의 손', '고철 석탄 가죽', '태엽 장치,자석 축', { atk: 68, hp: 120 }, [B('달군 쇠', '피해 흡혈 +10%.', { ls: 0.1 }), B('무거운 쇠', '기본 공격이 적을 1초간 20% 느리게 합니다.', { atk: 5 }, 'chill')]);
line(0, '풍향계', '바람개비/양철 풍향계/번개 풍향계/서리 풍향계/하늘을 가리키는 손/겨울을 부르는 수탉', '종이 고철 깃털', '조준경,냉각관', { atk: 66, haste: 14 }, [B('번개', '스킬 피해 +12%.', { skill: 0.12 }), B('서리', '기본 공격이 적을 1초간 20% 느리게 합니다. 스킬 가속 +8.', { haste: 8 }, 'chill')]);
line(0, '유리병', '빈 병/눈금 병/구름 병/천둥 병/갇힌 장마/갇힌 벼락', '유리조각 얼음 약초', '향유,수은 저울', { atk: 62, haste: 18 }, [B('장마', '스킬 가속 +14.', { haste: 14 }), B('벼락', '방어 관통 +15%.', { pen: 0.15 })]);
line(0, '우편 가방', '천 가방/가죽 가방/속달 가방/등기 가방/모든 편지의 집/돌아온 편지', '천 가죽 종이', '누빔천,겹판', { atk: 50, haste: 18, hp: 120 }, [B('속달', '이동 속도 +0.4.', { ms: 0.4 }), B('등기', '체력 +130, 방어력 +8.', { hp: 130, def: 8 })]);
line(0, '나팔', '양철 피리/우체부 나팔/집합 나팔/경고 나팔/온 도시를 깨우는 소리/마지막 호각', '구리선 종이 향료', '냉각관,물든 실타래', { atk: 56, haste: 16 }, [B('집합', '스킬 가속 +12.', { haste: 12 }), B('경고', '기본 공격이 적을 1초간 20% 느리게 합니다.', { atk: 4 }, 'chill')]);
line(0, '닻', '녹슨 갈고리/작은 닻/사슬 닻/가시 닻/바닥을 붙든 닻/배를 삼킨 닻', '고철 자석 가죽', '자석 축,겹판', { atk: 50, hp: 210, def: 10 }, [B('사슬', '기본 공격이 적을 1초간 20% 느리게 합니다. 체력 증가.', { hp: 70 }, 'chill'), B('가시', '기본 공격이 주변 적에게도 35% 피해를 줍니다. 공격력 증가.', { atk: 5 }, 'splash')]);
line(0, '작살', '뾰족한 장대/고래뼈 작살/물살 작살/톱니 작살/물길을 여는 창/마지막 고래잡이', '목재 고철 실', '누빔천,무두질 가죽', { atk: 60, hp: 120 }, [B('물살', '사거리가 0.8 늘어납니다.', {}, 'reach'), B('톱니', '피해 흡혈 +9%, 공격력 증가.', { ls: 0.09, atk: 4 })]);
line(0, '사진기', '바늘구멍 상자/접이 사진기/야간 사진기/신문사 사진기/어제를 찍는 사진기/특종을 놓치지 않는 눈', '종이 유리조각 가죽', '조준경,향유', { atk: 62, haste: 14 }, [B('야간', '스킬 피해 +11%.', { skill: 0.11 }), B('취재', '사거리가 0.8 늘어납니다. 이동 속도 +0.2.', { ms: 0.2 }, 'reach')]);
line(0, '환등기', '종이 상자등/양철 환등기/색유리 환등기/그림자 환등기/벽 너머의 극장/불 꺼진 상영관', '종이 구리선 기름', '향유,물든 실타래', { atk: 60, haste: 16 }, [B('색유리', '스킬 가속 +13.', { haste: 13 }), B('그림자', '기본 공격이 적을 1초간 20% 느리게 합니다. 공격력 증가.', { atk: 4 }, 'chill')]);
line(0, '대롱', '굽은 대롱/불대/붉은 불대/긴 숨 불대/숨을 불어넣는 자/꺼지지 않는 가마', '유리조각 석탄 목재', '향유,무두질 가죽', { atk: 66, haste: 12 }, [B('붉은 숨', '스킬 피해 +12%.', { skill: 0.12 }), B('긴 숨', '사거리가 0.8 늘어납니다.', { atk: 2 }, 'reach')]);
line(0, '유리 구슬', '흐린 구슬/맑은 구슬/불꽃 구슬/서리 구슬/별을 가둔 구슬/금 간 하늘', '유리조각 염료 얼음', '수은 저울,냉각관', { atk: 64, haste: 14 }, [B('불꽃', '방어 관통 +15%.', { pen: 0.15 }), B('서리', '스킬 가속 +10, 기본 공격이 적을 1초간 20% 느리게 합니다.', { haste: 10 }, 'chill')]);
line(0, '쇠부채', '종이 부챗살/철 부채/칼깃 부채/학날개 부채/바람을 접는 부채/막이 오르는 부채', '종이 고철 실', '누빔천,겹판', { atk: 62, as: 0.24 }, [B('칼깃', '더 빨리 벱니다. 공격 속도 +19%.', { as: 0.19 }), B('학날개', '기본 공격이 주변 적에게도 35% 피해를 줍니다.', { atk: 3 }, 'splash')]);
line(0, '종이등', '초롱 막대/기름종이등/꽃등/도깨비등/밤을 건너는 등/돌아오지 않는 등', '종이 기름 천', '향유,물든 실타래', { atk: 64, haste: 10, as: 0.1 }, [B('꽃등', '피해 흡혈 +10%.', { ls: 0.1 }), B('도깨비불', '스킬 피해 +10%, 스킬 가속 +5.', { skill: 0.1, haste: 5 })]);
line(0, '훈연기', '깡통 화로/양철 훈연기/쑥 훈연기/솔잎 훈연기/벌을 재우는 연기/산을 덮은 연기', '고철 약초 가죽', '향유,냉각관', { atk: 52, haste: 18, hp: 80 }, [B('쑥 연기', '스킬 가속 +13.', { haste: 13 }), B('솔잎 연기', '기본 공격이 적을 1초간 20% 느리게 합니다. 체력 증가.', { hp: 70 }, 'chill')]);
line(0, '꿀단지', '옹기 단지/꿀단지/밀랍 단지/토종꿀 단지/마르지 않는 꿀/여왕의 저장고', '약초 유리조각 향료', '누빔천,향유', { atk: 50, haste: 16, hp: 120 }, [B('밀랍', '체력 +120, 방어력 +9.', { hp: 120, def: 9 }), B('토종꿀', '스킬 피해 +10%.', { skill: 0.1 })]);
line(0, '시곗바늘', '휜 초침/강철 초침/얇은 분침/굵은 시침/일 초를 베는 바늘/열두 시의 칼', '고철 구리선 태엽', '태엽 장치,수은 저울', { atk: 68, haste: 10 }, [B('분침', '공격 속도 +16%, 스킬 가속 +4.', { as: 0.16, haste: 4 }), B('시침', '방어 관통 +14%, 공격력 증가.', { pen: 0.14, atk: 4 })]);
line(0, '태엽 톱', '이 빠진 톱/손태엽 톱/고속 태엽 톱/갈고리 태엽 톱/멈출 줄 모르는 톱/시간을 켜는 톱', '고철 태엽 기름', '겹판,태엽 장치', { atk: 64, hp: 90, as: 0.12 }, [B('고속', '공격 속도 +20%.', { as: 0.2 }), B('갈고리', '피해 흡혈 +10%, 공격력 증가.', { ls: 0.1, atk: 3 })]);
line(1, '철갑', '두꺼운 두건/화부의 투구/용접 가면/꺼진 별의 투구', '가죽 석탄 얼음', '수은 저울', { hp: 240, def: 22 });
line(1, '날붙이', '챙 모자/외눈 안경/사냥꾼의 눈가리개/노려보는 가면', '천 종이 렌즈', '조준경', { hp: 120, def: 8, atk: 14 });
line(1, '태엽', '털모자/전신 기사의 귀마개/생각하는 모자/하루를 미리 보는 관', '실 천 구리선', '누빔천', { hp: 160, def: 8, haste: 12 });
line(2, '철갑', '두꺼운 앞치마/화부의 외투/수은 갑옷/녹지 않는 갑옷', '가죽 석탄 고철', '수은 저울', { hp: 420, def: 32 });
line(2, '날붙이', '덧댄 조끼/유리날 조끼/염색 외투/핏빛 연미복', '천 유리조각 기름', '누빔천', { hp: 210, def: 12, atk: 18 });
line(2, '태엽', '얇은 겉옷/실내악 예복/누빈 망토/첫 바람의 망토', '실 천 깃털', '누빔천', { hp: 260, def: 16, haste: 13 });
line(3, '철갑', '목재 부적/얼린 부적/자석 부적/꺼지지 않는 부적', '목재 얼음 가죽', '자석 축', { hp: 240, def: 18 });
line(3, '날붙이', '유리 귀걸이/기름 등잔/외눈 렌즈/꿰뚫는 눈', '유리조각 고철 기름', '조준경', { atk: 24, pen: 0.12 });
line(3, '태엽', '종이 부채/약초 주머니/향료 회중시계/되감는 시계', '종이 약초 향료', '향유', { atk: 12, haste: 16, hp: 90 });
line(4, '철갑', '나무 신/광부 장화/용수철 장화/산을 밟는 장화', '목재 석탄 고철', '무두질 가죽', { hp: 220, def: 16, ms: 0.45 });
line(4, '날붙이', '가죽신/유리창 구두/수은 구두/칼날 구두', '가죽 유리조각 기름', '수은 저울', { atk: 18, ms: 0.6, hp: 60 });
line(4, '태엽', '천 신발/전선 신발/태엽 구두/멈추지 않는 구두', '천 구리선 태엽', '누빔천', { haste: 8, ms: 0.85, hp: 70 });
// 0.13에서 늘린 세 계열. 박자는 기본 공격, 붉은 실은 스킬과 흡혈, 우산은 버티며 팀을 돕는 장비
line(1, '박자', '귀덮개/박자 머리띠/메트로놈 관/쉬지 않는 박자', '실 스프링 고철', '태엽 장치', { atk: 8, as: 0.2, hp: 90 });
line(1, '붉은 실', '손수건 두건/붉은 베일/꿰맨 가면/울지 않는 인형의 얼굴', '천 염료 실', '물든 실타래', { atk: 10, ls: 0.06, skill: 0.05, hp: 90 });
line(1, '우산', '종이 고깔/기름종이 삿갓/검은 우산 모자/비가 비켜 가는 삿갓', '종이 기름 목재', '겹판', { hp: 210, def: 14, ten: 0.12 });
line(2, '박자', '멜빵/북 치는 이의 조끼/행진 외투/발맞추는 예복', '가죽 실 구리선', '무두질 가죽', { atk: 12, as: 0.22, hp: 170 });
line(2, '붉은 실', '낡은 숄/핏줄 자수 외투/붉은 실 망토/천 번 꿰맨 수의', '실 천 염료', '물든 실타래', { atk: 13, ls: 0.08, hp: 190, def: 6 });
line(2, '우산', '비옷/방수 외투/우산살 갑옷/장마를 견딘 외투', '기름 천 고철', '겹판', { hp: 330, def: 24, haste: 8 });
line(3, '박자', '깡통 방울/손목 북/태엽 메트로놈/심장보다 빠른 추', '고철 종이 스프링', '태엽 장치', { atk: 12, as: 0.26 });
line(3, '붉은 실', '골무/핏빛 실패/수은 바늘쌈/끊어지지 않는 실', '실 유리조각 염료', '수은 저울', { atk: 15, skill: 0.07, haste: 7 });
line(3, '우산', '우산 손잡이/접이 우산/강철 우산/하늘을 받친 우산', '목재 천 기름', '자석 축', { hp: 200, def: 10, ten: 0.15, haste: 6 });
line(4, '박자', '굽 닳은 구두/탭 구두/춤추는 장화/멈춘 거리의 무도화', '가죽 고철 스프링', '태엽 장치', { as: 0.18, ms: 0.6, hp: 50 });
line(4, '붉은 실', '버선/끈 묶은 단화/붉은 끈 구두/돌아오는 길을 아는 신', '천 실 염료', '물든 실타래', { atk: 10, ls: 0.04, ms: 0.6, hp: 60 });
line(4, '우산', '고무 덧신/물웅덩이 장화/갑판 장화/젖지 않는 장화', '기름 고철 가죽', '향유', { hp: 170, def: 10, ms: 0.65 });
// 1.3에서 늘린 두 계열. 유리는 스킬 피해와 관통, 등불은 빠른 발과 회복 음식에 어울리는 체력과 가속
line(1, '유리', '유리 머리핀/색안경/갈라진 유리관/별빛을 깎은 관', '유리조각 종이 염료', '수은 저울', { atk: 11, skill: 0.07, pen: 0.04, hp: 70 });
line(1, '등불', '손전등 모자/광부의 등모자/수호등 관/꺼진 적 없는 이마등', '구리선 가죽 기름', '냉각관', { hp: 170, haste: 9, ms: 0.15 });
line(2, '유리', '비즈 조끼/유리실 겉옷/스테인드글라스 망토/천 조각의 새벽', '유리조각 천 실', '향유', { atk: 15, skill: 0.08, hp: 160 });
line(2, '등불', '야광 띠/등지기 외투/기름 먹인 긴 외투/밤을 밝히는 외투', '천 기름 구리선', '냉각관', { hp: 280, def: 14, haste: 8, ms: 0.12 });
line(3, '유리', '유리 단추/물방울 목걸이/깨진 거울 조각/첫 햇살의 파편', '유리조각 실 향료', '수은 저울', { atk: 14, skill: 0.08, pen: 0.05 });
line(3, '등불', '성냥갑/휴대용 등/반딧불 병/꺼지지 않는 심지', '유리조각 기름 종이', '냉각관', { haste: 13, hp: 130, ms: 0.15 });
line(4, '유리', '유리구슬 샌들/수정 굽 구두/금 간 유리 구두/소리 없이 깨지는 구두', '유리조각 가죽 천', '향유', { atk: 11, skill: 0.05, ms: 0.55, hp: 40 });
line(4, '등불', '짚신/밤길 장화/등불 단 장화/새벽보다 빠른 장화', '목재 가죽 기름', '냉각관', { ms: 0.95, hp: 100, haste: 4 });
/** 한 계열에서 갈래를 정했을 때 일반부터 전설까지의 네 단계 */
export const chain = (l: number, br = 0): number[] => LINES[l].br ? [0, 1, 2 + br, 4 + br].map(i => LINES[l].items[i]) : LINES[l].items;
/** 지금 장비에서 다음에 만들 장비. 없으면 -1 */
export function nextItem(cur: number, l: number, br: number): number { if (cur < 0) return LINES[l].items[0]; const it = ITEMS[cur]; if (it.line !== l || it.tier === 3) return -1; return it.tier < 2 ? chain(l, br)[it.tier + 1] : ITEMS.find(q => q.from === cur)!.id; }

// 영웅 등급 이상에서 고르는 두 가지 조율
export const TUNES: { name: string; desc: string; stats: Partial<Stats> }[][] = [
  [{ name: '깊은 날', desc: '스킬 피해 +8%', stats: { skill: 0.08 } }, { name: '마른 날', desc: '피해 흡혈 +8%', stats: { ls: 0.08 } }],
  [{ name: '맑은 눈', desc: '스킬 가속 +8', stats: { haste: 8 } }, { name: '단단한 챙', desc: '방어력 +12', stats: { def: 12 } }],
  [{ name: '굳은 심지', desc: '기절 저항 +30%', stats: { ten: 0.3 } }, { name: '두꺼운 안감', desc: '체력 +130', stats: { hp: 130 } }],
  [{ name: '뚫는 추', desc: '방어 관통 +12%', stats: { pen: 0.12 } }, { name: '독 바른 추', desc: '회복 감소 40%', stats: { ah: 0.4 } }],
  [{ name: '가벼운 밑창', desc: '이동 속도 +0.35', stats: { ms: 0.35 } }, { name: '감긴 밑창', desc: '스킬 가속 +8', stats: { haste: 8 } }],
];

/** 소모품. 음식 여섯과 도구 넷. 단축 칸 다섯은 종류별로 묶는다 */
export const CONSUMABLES = [
  { name: '약초 떡', desc: '6초간 체력 320 회복', mats: M('약초 종이') },
  { name: '얼음 식혜', desc: '6초간 체력 260 회복, 이동 속도 증가', mats: M('얼음 약초') },
  { name: '화덕 고기', desc: '8초간 체력 460 회복', mats: M('가죽 석탄') },
  { name: '향신 꼬치', desc: '60초간 공격력 8% 증가', mats: M('목재 약초') },
  { name: '유리 사탕', desc: '60초간 스킬 가속 +14', mats: M('유리조각 얼음') },
  { name: '밤참 국수', desc: '60초간 방어력 +14', mats: M('실 약초') },
  { name: '기름 단지', desc: '바닥에 둔화 장판 설치', mats: M('기름 유리조각') },
  { name: '발목 덫', desc: '밟은 적을 1초간 묶는 덫. 90초간 남습니다', mats: M('고철 구리선') },
  { name: '감시등', desc: '90초간 주변 시야 제공', mats: M('천 기름') },
  { name: '연막 향', desc: '2.5초간 모습을 숨김', mats: M('석탄 종이') },
  { name: '약초 붕대', desc: '바로 체력 170 회복', mats: M('천 약초') },
  { name: '들깨 죽', desc: '10초간 체력 520 회복. 천천히 차오릅니다', mats: M('약초 석탄') },
  { name: '태엽 사탕', desc: '45초간 공격 속도 12% 증가', mats: M('구리선 유리조각') },
  { name: '섬광 전구', desc: '주변 적을 1.5초간 45% 느리게 하고 스킬 피해 90', mats: M('구리선 기름') },
  { name: '박하 병', desc: '둔화와 속박을 풀고 3초간 이동 속도 15% 증가', mats: M('약초 유리조각') },
  { name: '되감기 나사', desc: '스킬 Q, W, E의 대기시간이 3초 줄어듭니다', mats: M('고철 실') },
  { name: '벌꿀 과자', desc: '20초간 체력 420 회복. 싸우는 중에도 멈추지 않습니다', mats: M('향료 약초') },
  { name: '등대 사탕', desc: '60초간 스킬 피해가 6% 늘어납니다', mats: M('유리조각 향료') },
  { name: '유리 폭죽', desc: '주변 3.5m에 스킬 피해 130', mats: M('유리조각 석탄') },
  { name: '얼음 주머니', desc: '주변 적을 0.7초간 묶습니다', mats: M('얼음 천') },
];
export const QUICK: { name: string; ids: number[] }[] = [{ name: '회복 음식', ids: [11, 16, 2, 0, 1, 10] }, { name: '든든한 음식', ids: [3, 4, 17, 5, 12] }, { name: '던지고 까는 도구', ids: [7, 6, 18, 13] }, { name: '감시등', ids: [8] }, { name: '위급할 때', ids: [9, 19, 14, 15] }];

/** 보관함 안의 물건 번호. 재료와 부품은 그대로, 소모품은 100번부터 */
export const CONS_AT = 100, LOOT_MAX = 10, LOOT_STEP = 0.55;
export const lootName = (m: number) => m >= CONS_AT ? CONSUMABLES[m - CONS_AT].name : matName(m);
/** 보관함 열여섯 가지. fav 는 구역과 상관없이 자주 나오는 재료, cons 는 소모품, n 은 칸 수, T 는 여는 시간, rare 는 부품이 나올 확률 */
export interface Chest { name: string; verb: string; fav: number[]; cons: number[]; n: [number, number]; T: number; rare: number }
const K = (name: string, verb: string, fav: string, cons: number[], n: [number, number], T: number, rare = 0): Chest => ({ name, verb, fav: M(fav), cons, n, T, rare });
export const CHESTS: Chest[] = [
  K('나무 궤짝', '열기', '목재 고철', [6, 7], [4, 6], 1.1), K('사물함', '열기', '천 가죽 종이', [10, 13, 9], [4, 7], 0.9, 0.05), K('서랍장', '뒤지기', '실 종이 구리선', [15, 12, 8], [4, 7], 0.9, 0.05), K('옷장', '열기', '천 실 가죽 깃털', [10], [5, 8], 1.2, 0.08),
  K('냉장고', '열기', '얼음 약초', [0, 1, 2, 11, 19], [4, 7], 0.9), K('공구함', '뒤지기', '고철 구리선 스프링 기름', [7, 15, 6], [4, 7], 1, 0.12), K('책장', '살펴보기', '종이 염료 깃털', [4, 8], [4, 6], 1.2), K('우편함', '열기', '종이 천', [10, 14], [2, 4], 0.6),
  K('여행 가방', '열기', '가죽 천 향료', [10, 14, 5], [4, 7], 1, 0.05), K('자판기', '두드리기', '유리조각 구리선', [1, 4, 12, 14, 17], [3, 5], 1.3), K('쓰레기통', '뒤지기', '고철 종이 유리조각', [9], [2, 5], 0.8), K('약장', '열기', '약초 유리조각 향료 수은', [10, 14, 0], [4, 7], 1, 0.08),
  K('금고', '돌려 열기', '태엽 자석 수은 렌즈', [15], [4, 6], 3, 0.6), K('유리 진열장', '열기', '유리조각 렌즈 향료 염료', [4, 13, 18], [4, 7], 1.1, 0.12), K('찬장', '열기', '약초 석탄 향료', [2, 3, 5, 11, 16], [4, 7], 0.9), K('계산대', '열기', '종이 구리선 태엽', [12, 13], [3, 5], 0.9, 0.05),
];
/** 길가에 놓이는 보관함. 구역마다 어울리는 것이 다르다 */
export const STREET: number[][] = [[0, 7, 2], [0, 5, 10], [5, 0, 10], [7, 0, 10], [0, 8, 10], [9, 10, 8], [0, 8, 9], [0, 3, 10], [5, 10, 0], [0, 5, 8], [7, 0, 5], [8, 10, 9], [0, 8, 7, 9]];
/** 들어갈 수 있는 건물. w, h 는 격자 칸 수이고 한 칸은 1.5m. room 은 벽을 세우는 자리, box 는 안에 놓는 보관함, look 은 가구 */
export interface Hall { name: string; w: number; h: number; room: number; box: number[]; roof: 'gable' | 'flat' | 'barrel' | 'dome' | 'saw'; wall: number; top: number; floor: number; look: 'desk' | 'shelf' | 'table' | 'bed' | 'crate' | 'bench' | 'loom' | 'scope' }
const H = (name: string, w: number, h: number, room: number, box: number[], roof: Hall['roof'], wall: number, top: number, floor: number, look: Hall['look']): Hall => ({ name, w, h, room, box, roof, wall, top, floor, look });
export const HALLS: Hall[] = [
  H('시청 분소', 12, 9, 7, [1, 2, 2, 6, 12, 15], 'flat', 0x8b949c, 0x4a5a66, 0x7c6a54, 'desk'), H('구역 우체국', 11, 9, 0, [7, 7, 8, 2, 15, 1], 'gable', 0x9c5a48, 0x3f5468, 0x8a7258, 'shelf'), H('골목 약방', 10, 9, 6, [11, 11, 2, 13, 4], 'gable', 0x7c9484, 0x3c5c50, 0xa09a88, 'shelf'),
  H('밥집', 11, 9, 7, [4, 14, 14, 15, 9], 'gable', 0xa87c54, 0x6a3c34, 0x8c6a48, 'table'), H('전차 정비소', 12, 10, 0, [5, 5, 1, 1, 0, 10], 'saw', 0x6c7478, 0x3c444a, 0x5a5c5e, 'crate'), H('헌책방', 10, 9, 0, [6, 6, 6, 2, 15], 'gable', 0x7a5c48, 0x4a3a44, 0x74543c, 'shelf'),
  H('부두 창고', 12, 10, 0, [0, 0, 5, 1, 8, 12], 'barrel', 0x5c7078, 0x7a4c3c, 0x5e625f, 'crate'), H('만물 잡화점', 11, 9, 7, [13, 9, 15, 2, 4], 'flat', 0xa06a5a, 0x5a4452, 0x8e8474, 'shelf'), H('목욕탕 탈의실', 11, 9, 6, [1, 1, 1, 9, 3], 'dome', 0x86a0a0, 0x9a6844, 0x9ab0ac, 'bench'),
  H('양장점', 10, 9, 0, [3, 3, 2, 13, 15], 'gable', 0x7c6490, 0x4a3a60, 0x86705c, 'loom'), H('여관', 12, 9, 6, [3, 8, 8, 2, 14, 1], 'gable', 0x94805c, 0x57643c, 0x7e5e42, 'bed'), H('관측실', 10, 10, 0, [13, 6, 2, 12, 5], 'dome', 0x5c6890, 0x8a94c0, 0x545a70, 'scope'),
  H('분장실', 11, 9, 6, [3, 3, 13, 2, 8], 'barrel', 0x8c4c50, 0x4c2a34, 0x6c4a42, 'loom'), H('온실 쉼터', 10, 9, 0, [14, 5, 11, 0, 2], 'barrel', 0x7ea088, 0xa8d8c0, 0x7a8468, 'table'),
];
/** 위층과 지하. lv 1 은 2층, -1 은 지하. lay 는 방을 나누는 방식 */
export interface FloorDef { name: string; lv: 1 | -1; lay: 'rooms' | 'cross' | 'pillar' | 'aisle' | 'wind'; box: number[]; wall: number; floor: number; look: Hall['look']; lamp: number; rats: number }
const F = (name: string, lv: 1 | -1, lay: FloorDef['lay'], box: number[], wall: number, floor: number, look: Hall['look'], lamp: number, rats = 0): FloorDef => ({ name, lv, lay, box, wall, floor, look, lamp, rats });
export const FLOORS: FloorDef[] = [
  F('숙직실', 1, 'rooms', [1, 3, 2, 14, 12], 0x7c8894, 0x7c6448, 'bed', 0xffcf90), F('분류실', 1, 'aisle', [7, 7, 8, 15, 6], 0x946450, 0x84705a, 'shelf', 0xffc88a), F('약재 저장고', -1, 'wind', [11, 11, 4, 13, 0], 0x5c7468, 0x5a5f58, 'shelf', 0xa8f0c0),
  F('술 저장고', -1, 'aisle', [0, 14, 4, 0, 12], 0x745444, 0x54463c, 'crate', 0xffa860, 1), F('정비 통로', -1, 'wind', [5, 5, 1, 0, 12], 0x5a6468, 0x46494c, 'crate', 0xffb870, 2), F('고서 서고', 1, 'aisle', [6, 6, 6, 13, 2], 0x6c4c40, 0x6c4a38, 'shelf', 0xffc478),
  F('밀수 창고', -1, 'pillar', [0, 8, 5, 12, 1], 0x4c5c64, 0x4a4e4e, 'crate', 0xff9c60, 2), F('재고 다락', 1, 'cross', [0, 9, 2, 14, 8], 0x8c6458, 0x7c6c58, 'crate', 0xffd090), F('지하 재고실', -1, 'cross', [4, 0, 15, 5, 12], 0x585c6c, 0x4c4c50, 'shelf', 0xa8c8ff, 1),
  F('보일러실', -1, 'pillar', [5, 1, 10, 5, 12], 0x6a5850, 0x504a48, 'crate', 0xff8a4c, 1), F('재단실', 1, 'cross', [3, 3, 2, 13, 15], 0x7c6494, 0x76645a, 'loom', 0xffd0e0), F('객실 층', 1, 'rooms', [8, 3, 8, 2, 14, 1], 0x94805c, 0x74563e, 'bed', 0xffcc88),
  F('여관 식료 창고', -1, 'aisle', [4, 4, 14, 0, 12], 0x64584c, 0x4c463e, 'crate', 0xffb070, 1), F('별 지도실', 1, 'pillar', [6, 13, 2, 12, 6], 0x505c88, 0x484e64, 'scope', 0xa8b8ff), F('의상 창고', 1, 'wind', [3, 3, 3, 8, 13], 0x844850, 0x644640, 'loom', 0xffb0a8), F('뿌리 저장고', -1, 'cross', [14, 11, 0, 4, 5], 0x5c6c50, 0x504c3c, 'table', 0xc8f090, 2),
];
/** 건물 종류마다 딸린 층(FLOORS 번호) */
export const FLOOR_AT: number[][] = [[0], [1], [2], [3], [4], [5], [6], [7, 8], [9], [10], [11, 12], [13], [14], [15]];
/** 구역마다 서는 건물 */
export const HALL_AT: number[][] = [[0, 1], [13, 2], [4, 0], [5, 6], [6, 3], [3, 7], [8, 2], [9, 6], [4, 6], [10, 13], [11, 5], [12, 10], []];

export type Key = 'Q' | 'W' | 'E' | 'R' | 'D' | 'F';
export interface SkillDef { name: string; desc: string; cd: number[]; range: number; shape: 'line' | 'circle' | 'cone' | 'self'; w?: number }
export interface CharDef { id: number; name: string; title: string; role: string; line: string; hp: number; hpL: number; atk: number; atkL: number; def: number; defL: number; as: number; ms: number; range: number; weapons: number[]; color: number; passive: { name: string; desc: string }; skills: Record<'Q' | 'W' | 'E' | 'R', SkillDef>; build: number[][] }
export const CHARS: CharDef[] = [
  { id: 0, name: '도해온', title: '종지기', role: '근접 탱커', line: '마지막 종은 내가 친다.', hp: 800, hpL: 90, atk: 43, atkL: 3.8, def: 33, defL: 2.3, as: 0.78, ms: 6.3, range: 2.7, weapons: [0, 1], color: 0xd99a3c,
    passive: { name: '여운', desc: '스킬을 맞힐 때마다 울림이 쌓이고, 3개가 되면 보호막을 얻습니다.' },
    skills: { Q: { name: '타종', desc: '앞을 내리쳐 피해와 둔화를 줍니다.', cd: [7, 6.5, 6, 5.5, 5], range: 5.4, shape: 'line', w: 1.7 },
      W: { name: '공명', desc: '2초간 받는 피해를 줄이고, 끝날 때 주변에 피해를 줍니다.', cd: [14, 13, 12, 11, 10], range: 5, shape: 'self' },
      E: { name: '종줄', desc: '벽이나 적에게 줄을 걸어 몸을 끌어당깁니다. 적에게 닿으면 잠깐 기절시킵니다.', cd: [15, 14, 13, 12, 11], range: 11, shape: 'line', w: 0.9 },
      R: { name: '자정의 종', desc: '거대한 종을 떨어뜨려 범위 안의 적을 기절시킵니다.', cd: [70, 60, 50], range: 10, shape: 'circle', w: 4.2 } },
    build: [[24, 27, 30, 33], [24, 28, 30, 33], [24, 27, 32, 35], [38, 41, 44, 47]] },
  { id: 1, name: '리브', title: '등대지기', role: '원거리 딜러', line: '빛이 닿으면, 거긴 이미 내 사거리야.', hp: 765, hpL: 87, atk: 53, atkL: 5, def: 27, defL: 2.1, as: 0.86, ms: 6.3, range: 9.5, weapons: [2, 3], color: 0x58b8c8,
    passive: { name: '초점', desc: '멀리 있는 적일수록 기본 공격 피해가 최대 25% 커집니다.' },
    skills: { Q: { name: '광선', desc: '직선으로 관통하는 빛을 쏩니다.', cd: [7, 6.5, 6, 5.5, 5], range: 13, shape: 'line', w: 1.1 },
      W: { name: '반사경', desc: '거울을 세웁니다. 광선이 닿으면 가까운 적에게 꺾여 추가 피해를 줍니다.', cd: [14, 13, 12, 11, 10], range: 9, shape: 'circle', w: 1.2 },
      E: { name: '소등', desc: '조준한 방향으로 물러나고 2초간 빨라집니다.', cd: [16, 15, 14, 13, 12], range: 5.5, shape: 'line', w: 0.8 },
      R: { name: '등대', desc: '넓은 부채꼴을 훑는 빛으로 피해를 주고 적을 드러냅니다.', cd: [80, 70, 60], range: 17, shape: 'cone', w: 0.6 } },
    build: [[25, 28, 31, 34], [26, 29, 32, 35], [25, 29, 31, 35], [36, 39, 42, 45]] },
  { id: 2, name: '모란', title: '재봉사', role: '암살·제어', line: '끊어진 건 다시 꿰면 돼. 너는 빼고.', hp: 780, hpL: 88, atk: 49, atkL: 4.8, def: 30, defL: 2.1, as: 0.9, ms: 6.5, range: 2.4, weapons: [4, 5], color: 0xc84a78,
    passive: { name: '실밥', desc: '스킬에 맞은 적에게 실이 남습니다. 실이 있는 적을 기본 공격하면 추가 피해를 주고 체력을 조금 회복합니다.' },
    skills: { Q: { name: '시침질', desc: '바늘을 던져 피해를 주고 실을 남깁니다.', cd: [6, 5.5, 5, 4.5, 4], range: 9.5, shape: 'line', w: 0.9 },
      W: { name: '매듭', desc: '실이 이어진 두 적을 서로 끌어당깁니다. 한 명뿐이면 속박합니다.', cd: [15, 14, 13, 12, 11], range: 10, shape: 'self' },
      E: { name: '바늘귀', desc: '실이 있는 적의 뒤로 이동하며 피해를 줍니다. 실이 없으면 짧게 구릅니다.', cd: [13, 12, 11, 10, 9], range: 9.5, shape: 'line', w: 1.4 },
      R: { name: '마름질', desc: '주변 모든 실을 끊어, 잃은 체력에 비례한 피해를 줍니다.', cd: [70, 60, 50], range: 9, shape: 'self' } },
    build: [[25, 28, 31, 34], [25, 27, 31, 34], [26, 28, 32, 35], [37, 40, 43, 46]] },
  { id: 3, name: '이그나', title: '굴뚝 청소부', role: '근접 딜러', line: '막힌 건 뚫고, 식은 건 다시 데우면 돼.', hp: 790, hpL: 89, atk: 50, atkL: 4.7, def: 31, defL: 2.2, as: 0.88, ms: 6.4, range: 2.6, weapons: [6, 7], color: 0xe8662a,
    passive: { name: '그을음', desc: '공격과 스킬을 맞힐 때마다 열기가 쌓여 공격 속도가 최대 40% 빨라집니다. 싸움이 3초 끊기면 빠르게 식습니다.' },
    skills: { Q: { name: '쓸어내기', desc: '앞을 넓게 쓸어냅니다. 솔 끝에 맞은 적은 40% 더 아픕니다.', cd: [7, 6.5, 6, 5.5, 5], range: 4.4, shape: 'cone', w: 0.95 },
      W: { name: '재구름', desc: '재를 뿌려 4초간 구름을 만듭니다. 안에 있는 적은 시야가 크게 줄고 느려집니다.', cd: [16, 15, 14, 13, 12], range: 7.5, shape: 'circle', w: 3.2 },
      E: { name: '굴뚝 타기', desc: '앞으로 뛰어오릅니다. 얇은 벽은 넘어갑니다. 내려선 뒤 첫 공격이 바로 나갑니다.', cd: [15, 14, 13, 12, 11], range: 7, shape: 'line', w: 1 },
      R: { name: '역류', desc: '쌓인 열기를 모두 터뜨립니다. 열기가 많을수록 넓고 아픕니다.', cd: [70, 60, 50], range: 6.5, shape: 'self' } },
    build: [[25, 28, 31, 34], [25, 27, 31, 34], [26, 28, 32, 35], [36, 39, 42, 46]] },
  { id: 4, name: '오르벨', title: '기상 관측사', role: '마법 딜러', line: '우산 챙겼어? 곧 필요할 텐데.', hp: 745, hpL: 84, atk: 51, atkL: 4.9, def: 26, defL: 2.0, as: 0.8, ms: 6.25, range: 8, weapons: [8, 9], color: 0x6cb4e8,
    passive: { name: '기압', desc: '젖은 적에게 스킬을 맞히면 기압이 한 단계 오릅니다. 단계마다 스킬 피해가 8% 커지고 최대 3단계입니다. 비가 오는 날에는 모두가 젖어 있습니다.' },
    skills: { Q: { name: '소나기', desc: '고른 자리에 3초간 비를 내립니다. 안에 있는 적은 피해를 받고 젖습니다.', cd: [8, 7.5, 7, 6.5, 6], range: 9.5, shape: 'circle', w: 2.6 },
      W: { name: '번개표', desc: '잠시 뒤 벼락이 떨어집니다. 내 소나기에 떨어지면 비가 내리는 곳 전체로 번지고 잠깐 기절시킵니다.', cd: [12, 11, 10, 9, 8], range: 10.5, shape: 'circle', w: 1.8 },
      E: { name: '돌풍', desc: '적을 밀어내고, 길 위의 아군과 자신은 빨라집니다.', cd: [15, 14, 13, 12, 11], range: 7, shape: 'line', w: 2.6 },
      R: { name: '태풍의 눈', desc: '천천히 나아가는 폭풍을 부릅니다. 한가운데는 고요해서 피해를 받지 않습니다.', cd: [85, 75, 65], range: 8, shape: 'circle', w: 5 } },
    build: [[25, 29, 31, 35], [25, 28, 31, 34], [26, 29, 32, 35], [37, 29, 43, 35]] },
  { id: 5, name: '백서우', title: '우체부', role: '지원', line: '주소만 있으면 돼. 끝까지 가져다줄게.', hp: 800, hpL: 90, atk: 50, atkL: 4.6, def: 30, defL: 2.2, as: 0.84, ms: 6.45, range: 7.5, weapons: [10, 11], color: 0xd8505c,
    passive: { name: '배달 완료', desc: '스킬로 아군을 회복시키거나 보호하면 둘 다 2초간 15% 빨라집니다. 혼자일 때는 자신을 도와도 빨라집니다.' },
    skills: { Q: { name: '속달', desc: '편지를 던집니다. 지나간 적은 피해를 받고 아군은 회복합니다. 적에게 닿으면 답장이 와서 자신도 조금 회복합니다.', cd: [7, 6.5, 6, 5.5, 5], range: 11, shape: 'line', w: 1 },
      W: { name: '소포', desc: '상자를 둡니다. 아군이 다가가면 열려 보호막을 주고, 주변 적에게 피해와 둔화를 줍니다. 2개까지 놓을 수 있습니다.', cd: [14, 13, 12, 11, 10], range: 8, shape: 'circle', w: 2.6 },
      E: { name: '추신', desc: '14m 안의 마지막에 도운 아군 곁으로 달려갑니다. 없으면 조준한 쪽으로 짧게 달립니다. 도착하면 둘레의 적을 느리게 합니다.', cd: [15, 14, 13, 12, 11], range: 5, shape: 'line', w: 1 },
      R: { name: '긴급 전보', desc: '거리에 상관없이 팀 전체에 보호막을 주고 둔화와 속박을 풉니다. 받은 사람 둘레의 적은 피해를 입고 잠깐 멈춥니다.', cd: [90, 80, 70], range: 4, shape: 'self' } },
    build: [[25, 28, 31, 34], [24, 28, 30, 33], [26, 29, 32, 35], [38, 41, 44, 47]] },
  { id: 6, name: '강해무', title: '잠수부', role: '탱커·제어', line: '바닥은 생각보다 가까워. 겁먹지 마.', hp: 910, hpL: 99, atk: 49, atkL: 4.3, def: 37, defL: 2.7, as: 0.76, ms: 6.25, range: 2.6, weapons: [12, 13], color: 0x2f9aa8,
    passive: { name: '숨 고르기', desc: '적에게 맞으면 참았던 숨이 보호막이 됩니다. 12초마다 한 번 생기고, 스킬을 맞힐 때마다 1.5초 앞당겨집니다.' },
    skills: { Q: { name: '닻줄', desc: '닻을 던져 처음 닿은 적을 끌어오고 1초간 느리게 합니다.', cd: [12, 11, 10, 9, 8], range: 9, shape: 'line', w: 1.1 },
      W: { name: '잠수종', desc: '그 자리에 물방울 막을 3초간 칩니다. 안의 아군은 피해를 덜 받고, 적은 느려집니다. 막이 터지며 피해를 줍니다.', cd: [18, 17, 16, 15, 14], range: 3.6, shape: 'self' },
      E: { name: '밀물', desc: '물살을 타고 나아갑니다. 길에 있던 적은 옆으로 밀려나며 피해를 받습니다.', cd: [14, 13, 12, 11, 10], range: 6.5, shape: 'line', w: 1.6 },
      R: { name: '소용돌이', desc: '바닥에 소용돌이를 엽니다. 2.4초간 적을 가운데로 끌어당기고, 끝날 때 남은 적을 기절시킵니다.', cd: [85, 75, 65], range: 8, shape: 'circle', w: 4.6 } },
    build: [[24, 27, 30, 33], [38, 41, 44, 47], [49, 51, 53, 55], [24, 27, 32, 35]] },
  { id: 7, name: '서유안', title: '사진사', role: '원거리·제어', line: '움직이지 마. 한 장이면 끝나.', hp: 740, hpL: 82, atk: 51, atkL: 4.8, def: 25, defL: 1.9, as: 0.86, ms: 6.35, range: 7.8, weapons: [14, 15], color: 0xe0c060,
    passive: { name: '현상', desc: '스킬에 맞은 적이 필름에 담깁니다. 6초 안에 세 번 담긴 적은 사진이 현상되며 추가 피해를 받고 위치가 드러납니다.' },
    skills: { Q: { name: '셔터', desc: '앞을 향해 섬광을 터뜨립니다. 사진사를 바라보던 적은 1.2초간 눈이 부셔 시야가 줄고 느려집니다.', cd: [7, 6.5, 6, 5.5, 5], range: 8.5, shape: 'cone', w: 0.38 },
      W: { name: '빈 액자', desc: '바닥에 액자를 세워 둡니다. 적이 밟으면 사진에 갇혀 잠깐 움직이지 못합니다. 2개까지 놓을 수 있습니다.', cd: [15, 14, 13, 12, 11], range: 8, shape: 'circle', w: 1.4 },
      E: { name: '암실', desc: '짧게 물러나며 0.9초간 모습을 감추고 빨라집니다.', cd: [18, 17, 16, 15, 14], range: 5, shape: 'line', w: 1 },
      R: { name: '단체 사진', desc: '1초 동안 초점을 맞춘 뒤 큰 사진을 찍습니다. 안의 적은 피해를 받고 멈추며, 안의 아군은 보호막을 얻습니다.', cd: [90, 80, 70], range: 11, shape: 'circle', w: 5 } },
    build: [[25, 28, 31, 34], [48, 50, 52, 54], [26, 28, 32, 35], [49, 29, 53, 35]] },
  { id: 8, name: '차유리', title: '유리공예가', role: '마법·폭딜', line: '예쁘지? 만지면 다쳐.', hp: 730, hpL: 80, atk: 53, atkL: 5, def: 24, defL: 1.8, as: 0.82, ms: 6.3, range: 7.4, weapons: [16, 17], color: 0xf08aa8,
    passive: { name: '잔금', desc: '스킬에 맞은 적에게 금이 갑니다. 네 번째 금에서 깨지며 최대 체력에 비례한 피해를 줍니다.' },
    skills: { Q: { name: '달군 구슬', desc: '구슬을 던집니다. 닿거나 끝에 이르면 터지고, 바닥에 남은 조각이 1.8초간 밟은 적을 벱니다.', cd: [7.5, 7, 6.5, 6, 5.5], range: 10, shape: 'line', w: 1 },
      W: { name: '유리 껍질', desc: '2.5초간 보호막을 두릅니다. 깨지거나 시간이 다 되면 파편이 둘레의 적에게 튑니다.', cd: [16, 15, 14, 13, 12], range: 3.6, shape: 'self' },
      E: { name: '미끄러운 바닥', desc: '유리를 깔며 미끄러집니다. 지나온 길을 밟은 적은 느려집니다.', cd: [16, 15, 14, 13, 12], range: 5.5, shape: 'line', w: 1 },
      R: { name: '천 조각의 하늘', desc: '유리 조각 아홉 장을 부채꼴로 날렸다가 되돌아오게 합니다. 한 적에게 여러 장이 맞으면 두 번째부터는 피해가 줄어듭니다.', cd: [80, 70, 60], range: 10.5, shape: 'cone', w: 0.62 } },
    build: [[48, 50, 52, 54], [26, 28, 32, 35], [25, 50, 31, 34], [48, 50, 53, 55]] },
  { id: 9, name: '민연우', title: '무용수', role: '근접·연타', line: '박수는 아껴 둬. 아직 안 끝났어.', hp: 780, hpL: 88, atk: 49, atkL: 4.6, def: 30, defL: 2.1, as: 0.92, ms: 6.55, range: 2.4, weapons: [18, 19], color: 0xd84a6a,
    passive: { name: '박자', desc: '스킬과 기본 공격을 번갈아 쓰면 박자가 쌓입니다. 한 박자마다 공격 속도와 이동 속도가 오르고, 네 박자까지 쌓입니다. 4초 쉬면 사라집니다.' },
    skills: { Q: { name: '부채춤', desc: '앞으로 내디디며 부채로 벱니다. 3초 안에 한 번 더 쓸 수 있고, 두 번째는 더 넓습니다.', cd: [8, 7.5, 7, 6.5, 6], range: 4.6, shape: 'cone', w: 0.8 },
      W: { name: '맴돌기', desc: '1.2초간 돌며 둘레를 벱니다. 도는 동안 날아오는 것을 쳐 내고 피해를 덜 받습니다.', cd: [16, 15, 14, 13, 12], range: 3.2, shape: 'self' },
      E: { name: '발끝', desc: '가볍게 뛰어 적을 지나갑니다. 적을 스치면 대기시간의 절반이 돌아옵니다.', cd: [14, 13, 12, 11, 10], range: 5.5, shape: 'line', w: 1.2 },
      R: { name: '마지막 무대', desc: '3초간 무대를 끌고 다닙니다. 안의 적은 계속 베이고 자신은 빨라지며, 끝날 때 크게 돌아 한 번 더 벱니다.', cd: [80, 70, 60], range: 4, shape: 'self' } },
    build: [[36, 39, 42, 45], [25, 28, 31, 34], [37, 40, 43, 46], [36, 40, 43, 45]] },
  { id: 10, name: '윤하늬', title: '양봉가', role: '지원·지속 피해', line: '가만히 있어. 벌은 겁먹은 쪽을 알아봐.', hp: 790, hpL: 88, atk: 50, atkL: 4.6, def: 29, defL: 2.1, as: 0.84, ms: 6.4, range: 7.2, weapons: [20, 21], color: 0xe8b030,
    passive: { name: '꿀 모으기', desc: '벌이 적을 쏠 때마다 9m 안에서 가장 다친 아군이 조금 회복합니다.' },
    skills: { Q: { name: '벌떼', desc: '벌떼를 보냅니다. 닿은 적을 2.4초간 쏘고, 가까운 다른 적에게 한 번 옮겨 갑니다.', cd: [8, 7.5, 7, 6.5, 6], range: 10, shape: 'line', w: 1 },
      W: { name: '꿀 웅덩이', desc: '꿀을 쏟습니다. 4초 동안 적은 발이 묶이듯 느려지고 아군은 회복합니다.', cd: [15, 14, 13, 12, 11], range: 8.5, shape: 'circle', w: 3 },
      E: { name: '훈연', desc: '앞에 연기를 뿜습니다. 적은 시야가 줄고 느려지며, 자신과 연기 속 아군은 빨라집니다.', cd: [14, 13, 12, 11, 10], range: 6, shape: 'cone', w: 0.6 },
      R: { name: '여왕의 부름', desc: '그 자리에 벌집을 세웁니다. 5초 동안 둘레의 적을 셋까지 쏘고, 안의 아군은 피해를 덜 받습니다.', cd: [90, 80, 70], range: 7, shape: 'circle', w: 5.5 } },
    build: [[26, 29, 32, 35], [49, 51, 53, 55], [38, 41, 44, 47], [48, 51, 32, 35]] },
  { id: 11, name: '한시진', title: '시계 수리공', role: '암살·연계', line: '고칠 수 없는 시간은 떼어 내야지.', hp: 760, hpL: 86, atk: 51, atkL: 4.9, def: 28, defL: 2, as: 0.88, ms: 6.5, range: 2.4, weapons: [22, 23], color: 0x8a7ae0,
    passive: { name: '늦은 초침', desc: '스킬로 준 피해의 22%가 1초 뒤에 한 번 더 들어갑니다.' },
    skills: { Q: { name: '초침', desc: '앞을 길게 찌릅니다. 적을 맞히면 분침의 대기시간이 1.5초 줄어듭니다.', cd: [6.5, 6, 5.5, 5, 4.5], range: 5.6, shape: 'line', w: 1.1 },
      W: { name: '멈춘 회중시계', desc: '시계를 던집니다. 0.7초 뒤 그 자리의 시간이 잠깐 멈춰 적이 기절합니다.', cd: [16, 15, 14, 13, 12], range: 7.5, shape: 'circle', w: 1.9 },
      E: { name: '분침', desc: '짧게 자리를 옮기며 둘레를 벱니다. 4초 안에 다시 쓰면 떠난 자리로 되돌아갑니다.', cd: [17, 16, 15, 14, 13], range: 5.5, shape: 'line', w: 1 },
      R: { name: '자정 십 분 전', desc: '가까운 적에게 시한을 겁니다. 2.5초 뒤 피해를 주고, 그동안 그 적이 받은 피해의 일부가 한꺼번에 더 들어갑니다.', cd: [80, 70, 60], range: 7, shape: 'line', w: 1.6 } },
    build: [[25, 28, 31, 34], [37, 40, 43, 46], [48, 50, 52, 54], [25, 39, 42, 45]] },
];
export const WEAPON_SKILL: SkillDef[] = [
  { name: '땅울림', desc: '주변 땅을 울려 피해를 주고 느리게 합니다.', cd: [22], range: 4.6, shape: 'self' },
  { name: '밀어붙이기', desc: '돌진해 처음 부딪힌 적을 기절시킵니다.', cd: [24], range: 6.5, shape: 'line', w: 1.5 },
  { name: '조준 사격', desc: '아주 먼 곳까지 닿는 한 발을 쏩니다.', cd: [22], range: 19, shape: 'line', w: 0.8 },
  { name: '세 갈래 살', desc: '화살 세 발을 부채꼴로 쏩니다.', cd: [18], range: 10, shape: 'cone', w: 0.35 },
  { name: '꿰뚫기', desc: '앞으로 파고들며 지나간 적에게 피해를 줍니다.', cd: [18], range: 6, shape: 'line', w: 1.4 },
  { name: '가위춤', desc: '주변을 두 번 베고 체력을 회복합니다.', cd: [18], range: 3.6, shape: 'self' },
  { name: '불티 털기', desc: '솔을 털어 앞에 불티를 뿌립니다. 맞은 적은 3초간 조금씩 탑니다.', cd: [18], range: 5.5, shape: 'cone', w: 0.6 },
  { name: '걸어 당기기', desc: '갈고리를 던져 처음 맞은 적을 앞으로 끌어옵니다.', cd: [22], range: 8, shape: 'line', w: 0.9 },
  { name: '역풍', desc: '주변의 적을 밀어내고 2초간 빨라집니다.', cd: [22], range: 4, shape: 'self' },
  { name: '병 깨기', desc: '병을 던져 피해를 주고, 깨진 자리에 2초간 비를 내립니다.', cd: [18], range: 8.5, shape: 'circle', w: 2.2 },
  { name: '반송', desc: '가방을 휘둘러 앞의 적을 밀어내고 1초간 느리게 합니다.', cd: [20], range: 4.2, shape: 'cone', w: 0.95 },
  { name: '출발 신호', desc: '나팔을 불어 앞의 적에게 피해를 주고, 가까운 아군과 자신이 2.5초간 빨라집니다.', cd: [20], range: 6.5, shape: 'cone', w: 0.5 },
  { name: '닻 내리기', desc: '닻을 땅에 찍습니다. 둘레의 적이 1초간 묶이고 자신은 2초간 단단해집니다.', cd: [24], range: 3.6, shape: 'self' },
  { name: '작살 투척', desc: '작살을 멀리 던집니다. 맞은 적은 느려지고 위치가 드러납니다.', cd: [18], range: 12, shape: 'line', w: 1 },
  { name: '연속 촬영', desc: '섬광을 세 번 터뜨려 앞의 적에게 차례로 피해를 줍니다.', cd: [18], range: 7.5, shape: 'cone', w: 0.35 },
  { name: '그림자 극', desc: '커다란 그림자를 비춥니다. 닿은 적을 뒤로 밀고 느리게 합니다.', cd: [21], range: 8, shape: 'line', w: 2.4 },
  { name: '불길 숨', desc: '달군 숨을 내뿜어 앞을 태웁니다. 화상이 3초 남습니다.', cd: [18], range: 6.5, shape: 'cone', w: 0.42 },
  { name: '구슬 비', desc: '고른 자리에 구슬 다섯 개를 차례로 떨어뜨립니다.', cd: [20], range: 9, shape: 'circle', w: 2.6 },
  { name: '부채 폭풍', desc: '부채를 던집니다. 끝까지 날아갔다 돌아오며 두 번 벱니다.', cd: [18], range: 7.5, shape: 'line', w: 1.4 },
  { name: '도깨비불', desc: '세 개의 불이 가까운 적을 쫓아가 태우고 체력을 조금 되찾습니다.', cd: [20], range: 8, shape: 'self' },
  { name: '연막 숨기', desc: '둘레에 연기를 채웁니다. 적은 시야가 줄고, 가까운 아군과 자신은 1.2초간 모습을 감춥니다.', cd: [28], range: 4, shape: 'self' },
  { name: '달콤한 약', desc: '자신과 가장 다친 아군을 회복시키고, 둘의 둔화를 풉니다.', cd: [22], range: 9, shape: 'self' },
  { name: '빠른 바늘', desc: '세 번 연달아 찌릅니다. 마지막 찌르기가 가장 아픕니다.', cd: [17], range: 4.2, shape: 'line', w: 1.4 },
  { name: '톱니 돌리기', desc: '1.5초간 톱을 돌리며 앞을 켭니다. 그동안 느려지지만 맞힐 때마다 회복합니다.', cd: [20], range: 3.8, shape: 'cone', w: 0.7 },
];
export const GADGETS: SkillDef[] = [
  { name: '되감기', desc: '2초 전 위치로 돌아갑니다.', cd: [70], range: 0, shape: 'self' },
  { name: '가속', desc: '3초간 이동 속도가 35% 증가합니다.', cd: [55], range: 0, shape: 'self' },
  { name: '보호막', desc: '2.5초간 보호막을 얻습니다.', cd: [65], range: 0, shape: 'self' },
  { name: '정지 덫', desc: '밟은 적을 속박하는 덫을 놓습니다.', cd: [45], range: 6, shape: 'circle', w: 1.6 },
];
export const CORES = [
  { name: '첫 타격', desc: '싸움을 먼저 걸면 4초간 피해 8% 증가' },
  { name: '버티기', desc: '체력 35% 이하에서 보호막 (60초마다)' },
  { name: '추격자', desc: '적을 처치하면 체력 18% 회복, 4초간 가속' },
  { name: '장인', desc: '희귀 장비를 처음 만들 때마다 15초 획득' },
  { name: '사냥꾼', desc: '짐승에게 주는 피해 15% 증가' },
  { name: '잠수부', desc: '정지 게이지가 25% 느리게 참' },
  { name: '질긴 신경', desc: '기절과 속박 시간 25% 감소' },
  { name: '허기', desc: '적에게 준 피해의 6% 회복' },
  { name: '끈질긴 추', desc: '같은 적을 네 번째 때릴 때마다 추가 피해' },
  { name: '동료애', desc: '구조가 40% 빠르고, 적을 처치하면 보호막' },
  { name: '밤길', desc: '싸우지 않을 때 이동 속도 8%, 시야 +1' },
  { name: '늦게 피는 꽃', desc: '12레벨부터 공격력과 최대 체력 8% 증가' },
];
export const SUBS = [
  { name: '빠른 손', desc: '상자를 40% 빨리 엽니다' }, { name: '밝은 눈', desc: '시야 +1.5' }, { name: '정기권', desc: '전차 준비 시간 1.5초' },
  { name: '좋은 식성', desc: '소모품 회복량 +30%' }, { name: '기름칠', desc: '도구 대기시간 25% 감소' }, { name: '단골', desc: '시계탑 재료 10% 할인' },
];
/** route: 직접 짠 동선(비어 있으면 추천 동선). cos: 염색, 칭호, 명패 */
export interface Loadout { char: number; weapon: number; core: number; sub: number; gadget: number; lines: number[]; start: number; tunes: number[]; br: number; route?: number[]; cos?: [number, number, number] }
/** 놀이 규칙: 생존, 종 쟁탈전, 결투장, 밤샘 경비, 연습장 */
export type Rule = 'std' | 'brawl' | 'bells' | 'arena' | 'night' | 'lab';
export const RULES: Record<Rule, { name: string; desc: string; time: string; sizes: Mode[] }> = {
  std: { name: '생존', desc: '재료를 모아 장비를 만들고 마지막까지 남습니다.', time: '20~34분', sizes: ['solo', 'duo', 'squad'] },
  brawl: { name: '떠돌이 종 난투', desc: '4대4로 바로 싸웁니다. 무작위로 나온 캐릭터 가운데 골라, 자리를 옮겨 다니는 종을 지키고 300점을 먼저 모으면 이깁니다.', time: '약 7분', sizes: ['quad'] },
  bells: { name: '종 쟁탈전', desc: '두 팀이 종 세 개를 차지합니다. 100점을 먼저 모으면 이깁니다.', time: '약 8분', sizes: ['squad'] },
  arena: { name: '결투장', desc: '완성된 장비로 바로 겨룹니다. 세 판을 먼저 이기면 끝납니다.', time: '2~5분', sizes: ['solo', 'duo', 'squad'] },
  night: { name: '밤샘 경비', desc: '함께 등불을 지킵니다. 짐승 떼를 여덟 번 막으면 아침이 옵니다.', time: '약 5분', sizes: ['solo', 'duo', 'squad'] },
  lab: { name: '연습장', desc: '인형을 상대로 스킬과 장비를 마음껏 시험합니다.', time: '제한 없음', sizes: ['solo'] },
};
export const teamsOf = (rule: Rule, mode: Mode) => rule === 'std' ? 24 / TEAM_SIZE[mode] : rule === 'bells' || rule === 'arena' || rule === 'brawl' ? 2 : 1;
/** 등불 야간 경비의 파도: 짐승 종류와 수 (한 사람 기준) */
export const WAVES: [number, number][][] = [[[0, 4]], [[0, 4], [1, 2]], [[1, 5]], [[6, 1], [0, 3]], [[2, 2], [0, 5]], [[1, 5], [2, 2]], [[2, 4], [1, 3]], [[7, 1], [1, 3]]];
/** 몸짓: 가까이 보이는 사람 모두에게 뜬다 */
export const EMOTES = ['고마워요', '미안해요', '잘했어요', '같이 가요', '제법인데요', '하하'];
/** 채집 자리: 약초 화분과 통발 */
export const POTS = [2, 5, 8, 11], WEIRS = [0, 3, 6, 9], POT_CD = 75, WEIR_CD = 90;
/** 태엽 배달부: 값은 1.6배, 12초 뒤 주문한 자리에 떨어진다. 먼저 줍는 사람이 임자 */
export const COURIER = { mul: 1.6, wait: 12, cd: 45 }, WANTED = 3;
export const PINGS = ['공격', '후퇴', '집결', '위험', '재료 요청', '태엽 감기', '가는 중', '여기 지켜', '적 발견', '도와줘', '스킬 준비됨', '잘했어'];

// 한 판의 시간표(초): 후보 공개 90초 전, 감기 마감 30초 전. 빠른 판은 모두 0.6배로 줄인다
export interface Clock { k: number; freeze: number[]; shrink: number; end: number; revive: number; solo: number; cand: number; lock: number; objs: [ObjKind, number][] }
export type ObjKind = 'rift' | 'giant' | 'warden' | 'supply' | 'willow' | 'star' | 'keeper' | 'tide';
export const clock = (fast = false): Clock => { const k = fast ? 0.6 : 1; return { k, freeze: [360, 600, 840, 1080, 1320, 1560].map(t => t * k), shrink: 1800 * k, end: 2040 * k, revive: 1080 * k, solo: 360 * k, cand: 90 * k, lock: 30 * k, objs: ([['willow', 240], ['willow', 240], ['supply', 375], ['star', 450], ['rift', 500], ['rift', 500], ['giant', 610], ['willow', 660], ['supply', 720], ['star', 790], ['keeper', 870], ['tide', 870], ['supply', 975], ['willow', 1020], ['giant', 1095], ['star', 1170], ['supply', 1215], ['warden', 1335], ['star', 1400], ['supply', 1455]] as [ObjKind, number][]).map(([o, t]) => [o, t * k]) }; };
/** 솔로와 듀오에서만 쓰는 보정: 주는 피해, 받는 피해 (도해온, 리브, 모란) */
export const DUO = [[0.843, 1.174], [0.781, 1.238], [1.045, 0.881], [1.149, 0.852], [1.118, 0.882], [0.885, 1.136], [0.803, 1.247], [1.086, 0.908], [1.084, 0.906], [1.017, 0.957], [0.987, 1.013], [1.192, 0.812]];
/** 스쿼드 보정 */
export const TRIO = [[0.923, 1.083], [0.786, 1.232], [1.097, 0.909], [1.083, 0.916], [1.036, 0.963], [0.893, 1.123], [0.912, 1.096], [0.983, 1.015], [1.07, 0.921], [1.092, 0.898], [0.992, 1.008], [1.15, 0.85]];
/** 4대4 난투 */
export const QUAD = [[0.919, 1.087], [0.787, 1.231], [1.062, 0.94], [1.182, 0.839], [0.991, 1.007], [0.87, 1.155], [0.962, 1.039], [0.987, 1.011], [1.01, 0.976], [1.131, 0.867], [0.917, 1.09], [1.218, 0.803]];
export const SOLO = [[0.718, 1.281], [0.91, 1.086], [1.012, 0.898], [1.056, 0.91], [1.144, 0.835], [0.873, 1.095], [0.754, 1.285], [1.096, 0.907], [1.074, 0.914], [1.106, 0.878], [0.944, 1.047], [1.233, 0.783]];
/** 결투장 한 명씩 겨룰 때의 보정 */
export const ONE = [[0.84, 1.188], [0.918, 1.089], [0.923, 1.084], [1.031, 0.977], [1.13, 0.897], [1.001, 0.989], [0.922, 1.079], [1.05, 0.943], [0.974, 1.025], [1.05, 0.944], [1.019, 0.975], [1.167, 0.839]];
/** 결투장 짝 보정. [a][b]가 0.1이면 a가 b에게 10% 더 주고 10% 덜 받는다. 한쪽으로 기우는 상성만 눌러 준다 */
export const PAIR = [[0, -0.112, 0.056, 0.075, 0, 0.075], [0.112, 0, -0.009, 0, -0.075, -0.131], [-0.056, 0.009, 0, -0.112, -0.075, 0], [-0.075, 0, 0.112, 0, 0, 0.056], [0, 0.075, 0.075, 0, 0, -0.112], [-0.075, 0.131, 0, -0.056, 0.112, 0]] as number[][];
for (let i = 0; i < 12; i++) { PAIR[i] ??= []; for (let j = 0; j < 12; j++) PAIR[i][j] ??= 0; }
export const PVP = 1.66, DOWN_TIME = 20, RESCUE_TIME = 5;

/** 숙련도: 무기 하나와 생활 넷, 각각 1~10단계 */
export type Mas = 'weapon' | 'gather' | 'craft' | 'hunt' | 'move';
export const MASTERY: Record<Mas, { name: string; desc: string; per: number }> = {
  weapon: { name: '무기', desc: '적과 싸우면 오릅니다. 단계마다 주는 피해 +1%, 5단계 무기 스킬 대기시간 -20%, 10단계 무기 스킬 피해 +30%', per: 900 },
  gather: { name: '채집', desc: '상자를 열면 오릅니다. 단계마다 여는 속도 +4%', per: 3.2 },
  craft: { name: '제작', desc: '무엇이든 만들면 오릅니다. 단계마다 제작 속도 +5%, 회복량 +2%', per: 1.6 },
  hunt: { name: '사냥', desc: '짐승을 잡으면 오릅니다. 단계마다 짐승 피해 +3%', per: 2.6 },
  move: { name: '이동', desc: '걸으면 오릅니다. 단계마다 싸우지 않을 때 이동 속도 +0.6%', per: 420 },
};
export const masLevel = (k: Mas, v: number) => { let l = 1, c = MASTERY[k].per; while (l < 10 && v >= c) { v -= c; l++; c *= 1.12; } return { l, p: l >= 10 ? 1 : v / c }; };

/** 8레벨에 하나를 고르는 스킬 갈림길 */
export interface Fork { k: 'Q' | 'W' | 'E'; name: string; desc: string; dmg?: number; cd?: number; echo?: number; slow?: number; heal?: number; shield?: number; haste?: number; refund?: number }
export const FORK_LEVEL = 8;
export const FORKS: Fork[][] = [
  [{ k: 'Q', name: '겹친 종소리', desc: '맞은 적에게 0.6초 뒤 피해의 45%가 한 번 더 울립니다.', echo: 0.45 }, { k: 'Q', name: '긴 여음', desc: '맞은 적이 2.5초간 50% 느려집니다.', slow: 0.5 }, { k: 'W', name: '울림 갑옷', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'W', name: '빈 종', desc: '쓰는 순간 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }, { k: 'E', name: '짧은 줄', desc: '대기시간이 30% 줄어듭니다.', cd: 0.7 }, { k: 'E', name: '무거운 고리', desc: '피해가 60% 커집니다.', dmg: 1.6 }],
  [{ k: 'Q', name: '잔상', desc: '맞은 적에게 0.6초 뒤 피해의 40%가 한 번 더 들어갑니다.', echo: 0.4 }, { k: 'Q', name: '시린 빛', desc: '맞은 적이 2.5초간 40% 느려집니다.', slow: 0.4 }, { k: 'W', name: '빠른 조립', desc: '대기시간이 35% 줄어듭니다.', cd: 0.65 }, { k: 'W', name: '달군 거울', desc: '피해가 90% 커집니다.', dmg: 1.9 }, { k: 'E', name: '잔광', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '긴 밤', desc: '쓴 뒤 3초간 이동 속도가 30% 더 빨라집니다.', haste: 0.5 }],
  [{ k: 'Q', name: '두 번째 바늘', desc: '맞은 적에게 0.6초 뒤 피해의 45%가 한 번 더 들어갑니다.', echo: 0.45 }, { k: 'Q', name: '빠른 손놀림', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '가시 매듭', desc: '피해가 60% 커집니다.', dmg: 1.6 }, { k: 'W', name: '붉은 실', desc: '맞은 적마다 최대 체력의 7%를 회복합니다.', heal: 0.07 }, { k: 'E', name: '안감', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.13 }, { k: 'E', name: '이어 꿰기', desc: '적을 맞히면 남은 대기시간이 45% 줄어듭니다.', refund: 0.45 }],
  [{ k: 'Q', name: '잔불', desc: '맞은 적에게 0.6초 뒤 피해의 40%가 한 번 더 들어갑니다.', echo: 0.4 }, { k: 'Q', name: '잰 빗질', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '젖은 재', desc: '맞은 적이 2.5초간 45% 느려집니다.', slow: 0.45 }, { k: 'W', name: '재 속의 숨', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '가벼운 발', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }, { k: 'E', name: '짧은 굴뚝', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }],
  [{ k: 'Q', name: '장대비', desc: '맞은 적이 1.5초간 30% 느려집니다.', slow: 0.3 }, { k: 'Q', name: '잦은 비', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '메아리 천둥', desc: '맞은 적에게 0.6초 뒤 피해의 35%가 한 번 더 들어갑니다.', echo: 0.35 }, { k: 'W', name: '빠른 예보', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'E', name: '바람막이', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '순풍', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '독촉장', desc: '맞은 적이 1.5초간 30% 느려집니다.', slow: 0.3 }, { k: 'Q', name: '당일 배송', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '묶음 배송', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '취급 주의', desc: '상자가 터질 때 맞은 적에게 0.6초 뒤 피해의 35%가 한 번 더 들어갑니다.', echo: 0.35 }, { k: 'E', name: '완충재', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '지름길', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '무거운 닻', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'Q', name: '짧은 사슬', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '두 번째 잠수종', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '되찾은 숨', desc: '맞힐 때마다 최대 체력의 3%를 회복합니다.', heal: 0.03 }, { k: 'E', name: '물갑옷', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '순풍', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '큰 섬광', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'Q', name: '연사', desc: '맞히면 남은 대기시간의 25%가 돌아옵니다.', refund: 0.25 }, { k: 'W', name: '여분의 액자', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '이중 노출', desc: '맞은 적에게 0.6초 뒤 피해의 30%가 한 번 더 들어갑니다.', echo: 0.3 }, { k: 'E', name: '두꺼운 암막', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '뒷문', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '하얗게 달군 구슬', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'Q', name: '작은 구슬', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '얇은 껍질', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '박힌 파편', desc: '맞은 적이 2.5초간 25% 느려집니다.', slow: 0.25 }, { k: 'E', name: '굳은 바닥', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '매끈한 바닥', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '앙코르', desc: '맞힐 때마다 최대 체력의 3%를 회복합니다.', heal: 0.03 }, { k: 'Q', name: '칼춤', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'W', name: '빠른 회전', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '엉킨 치마', desc: '맞은 적이 2.5초간 25% 느려집니다.', slow: 0.25 }, { k: 'E', name: '사뿐히', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '긴 도약', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
  [{ k: 'Q', name: '성난 벌', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'Q', name: '부지런한 벌', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '넉넉한 꿀', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '쓴 꿀', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'E', name: '두꺼운 옷', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '짙은 연기', desc: '맞은 적이 2.5초간 25% 느려집니다.', slow: 0.25 }],
  [{ k: 'Q', name: '되풀이', desc: '맞은 적에게 0.6초 뒤 피해의 30%가 한 번 더 들어갑니다.', echo: 0.3 }, { k: 'Q', name: '날 세운 초침', desc: '맞히면 남은 대기시간의 25%가 돌아옵니다.', refund: 0.25 }, { k: 'W', name: '가벼운 시계', desc: '대기시간이 25% 줄어듭니다.', cd: 0.75 }, { k: 'W', name: '깨진 시계', desc: '피해가 18% 늘어납니다.', dmg: 1.18 }, { k: 'E', name: '보호 유리', desc: '쓰는 순간 보호막을 얻습니다.', shield: 0.12 }, { k: 'E', name: '앞서간 분침', desc: '쓴 뒤 3초간 이동 속도가 28% 빨라집니다.', haste: 0.28 }],
];

/** 장비 목표에 필요한 기본 재료 전체 (전설 제외) */
export const lineMats = (l: number, br = 0) => chain(l, br).slice(0, 3).flatMap(i => ITEMS[i].mats.flatMap(rawOf));
const seen = new Map<string, number[]>();
/** 붙어 있는 구역을 따라 재료를 다 모으는 짧은 동선. start가 정해지면 거기서 시작한다. */
export function planRoute(lines: number[], start = -1, br = 0): number[] {
  const key = lines.join() + ':' + start + ':' + br, old = seen.get(key); if (old) return old.slice(); let need = 0; for (const l of lines) for (const m of lineMats(l, br)) need |= 1 << m;
  const has = DISTRICTS.map(d => d.mats.reduce((v, m) => v | 1 << m, 0)); let best: number[] = [], bc = 1e9, bs = -1;
  const go = (path: number[], left: number) => {
    if (!left) { const s = path.reduce((v, d, i) => v + hit[d] / (i + 1), 0); if (path.length < bc || (path.length === bc && s > bs)) { bc = path.length; bs = s; best = path.slice(); } return; }
    if (path.length >= bc || path.length >= 8) return; for (const n of ADJ[path[path.length - 1]]) if (!path.includes(n)) go([...path, n], left & ~has[n]);
  };
  const cnt = new Array(20).fill(0) as number[]; for (const l of lines) for (const m of lineMats(l, br)) cnt[m]++; const hit = DISTRICTS.map(d => d.mats.reduce((v, m) => v + cnt[m], 0));
  for (let s = 0; s < 13; s++) if (start < 0 || s === start) go([s], need & ~has[s]);
  if (!best.length) best = [Math.max(0, start)]; seen.set(key, best); return best.slice();
}
