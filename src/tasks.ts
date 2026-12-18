// 모든 서비스·기관·메뉴 이름은 예시입니다. 실제 기관명·전화번호·URL 은 넣지 않았습니다.

export type LeakItem = "phone" | "email" | "password" | "identity" | "finance";

export const ITEMS: { id: LeakItem; label: string }[] = [
  { id: "phone", label: "전화번호" },
  { id: "email", label: "이메일" },
  { id: "password", label: "아이디·비밀번호" },
  { id: "identity", label: "주민번호" },
  { id: "finance", label: "계좌·카드" },
];

export type Task = {
  id: string;
  /** 이 항목 중 하나라도 털렸으면 할 일에 들어간다. 빈 배열이면 언제나 들어간다. */
  items: LeakItem[];
  /** 작을수록 먼저 한다. */
  priority: number;
  minutes: number;
  title: string;
  why: string;
  how: string[];
  /** 가족에게 보낼 문장처럼 복사해 쓰는 글 */
  copyText?: string;
};

export const TASKS: Task[] = [
  {
    id: "dont-tap",
    items: [],
    priority: 0,
    minutes: 1,
    title: "받은 통지 문자의 링크·번호는 누르지 마세요",
    why: "유출 소식이 돌면 통지를 흉내 낸 가짜 문자가 같이 옵니다. 지금 받은 문자도 그럴 수 있습니다.",
    how: [
      "문자 속 링크 대신, 그 서비스 앱을 직접 열어 공지를 확인합니다.",
      "아래 문자 두 개를 보고, 누를지 말지 골라 보세요.",
    ],
  },
  {
    id: "family",
    items: ["phone"],
    priority: 1,
    minutes: 1,
    title: "가족 단톡방에 한 줄 남기기",
    why: "번호가 털리면 '엄마 나 폰 고장났어' 같은 사칭 문자가 내 이름으로 가족에게 갑니다.",
    how: ["아래 문장을 복사해 가족 단톡방에 붙여 넣습니다."],
    copyText:
      "제 전화번호가 유출됐다는 연락을 받았어요. 앞으로 제 이름으로 '폰 고장났다, 돈 보내 달라'는 문자가 오면 꼭 원래 번호로 전화해서 확인해 주세요.",
  },
  {
    id: "micropay",
    items: ["phone"],
    priority: 2,
    minutes: 1,
    title: "통신사 앱에서 휴대폰 소액결제 막기",
    why: "번호만 알아도 결제 인증 문자를 노린 사기가 들어옵니다. 한도를 0원으로 두면 속아도 돈이 나가지 않습니다.",
    how: ["통신사 앱(예시) → 부가서비스 → 소액결제 → 차단 또는 한도 0원."],
  },
  {
    id: "mail-2fa",
    items: ["email"],
    priority: 3,
    minutes: 2,
    title: "이메일 계정에 2단계 인증 켜기",
    why: "주소가 알려지면 비밀번호를 대입해 보는 공격의 목표가 됩니다. 2단계 인증이 있으면 비밀번호가 맞아도 못 들어옵니다.",
    how: ["메일 앱(예시) → 계정 설정 → 보안 → 2단계 인증 켜기."],
  },
  {
    id: "card-lock",
    items: ["finance"],
    priority: 1,
    minutes: 1.5,
    title: "카드 앱에서 온라인·해외 결제 잠그기",
    why: "카드 번호가 털렸으면 가장 먼저 돈이 나갈 수 있는 길을 막아야 합니다.",
    how: ["카드사 앱(예시) → 카드 관리 → 해외·온라인 결제 잠금."],
  },
  {
    id: "pw-change",
    items: ["password"],
    priority: 1,
    minutes: 2,
    title: "털린 서비스의 비밀번호 바꾸기",
    why: "털린 비밀번호는 몇 시간 안에 다른 사이트에 자동으로 대입됩니다.",
    how: ["해당 서비스 앱 → 내 정보 → 비밀번호 변경. 전에 쓰지 않던 것으로 바꿉니다."],
  },
  {
    id: "id-block",
    items: ["identity"],
    priority: 2,
    minutes: 3,
    title: "명의도용 방지 서비스 신청하기",
    why: "주민번호가 털리면 내 이름으로 휴대폰이 개통될 수 있습니다.",
    how: ["예시: 통신 명의도용 방지 서비스 → 본인 인증 → 신규 개통 제한 신청."],
  },
  {
    id: "spam-app",
    items: ["phone"],
    priority: 6,
    minutes: 2,
    title: "모르는 번호 경고 기능 켜 두기",
    why: "앞으로 몇 주 동안 스팸과 사칭 전화가 늘어납니다.",
    how: ["휴대폰 설정(예시) → 전화 → 스팸·사기 의심 전화 알림 켜기."],
  },
  {
    id: "mail-reuse",
    items: ["email"],
    priority: 7,
    minutes: 10,
    title: "같은 이메일·같은 비밀번호로 가입한 곳 바꾸기",
    why: "털린 이메일로 다른 사이트 로그인을 시도합니다. 비밀번호까지 같으면 그대로 뚫립니다.",
    how: ["자주 쓰는 사이트 3곳부터, 비밀번호가 같은 곳만 바꿉니다."],
  },
  {
    id: "pw-reuse",
    items: ["password"],
    priority: 5,
    minutes: 10,
    title: "같은 비밀번호 쓰는 다른 곳도 바꾸기",
    why: "한 곳 비밀번호로 다른 곳까지 들어가는 일이 가장 흔한 2차 피해입니다.",
    how: ["메일·쇼핑·포털처럼 결제나 개인정보가 있는 곳부터 바꿉니다."],
  },
  {
    id: "login-log",
    items: ["password"],
    priority: 4,
    minutes: 2,
    title: "로그인 기록에서 모르는 기기 내보내기",
    why: "이미 누가 들어왔다면 비밀번호를 바꿔도 로그인이 유지될 수 있습니다.",
    how: ["서비스 앱 → 보안 → 로그인 기기 → 모르는 기기 로그아웃."],
  },
  {
    id: "credit-alert",
    items: ["identity", "finance"],
    priority: 5,
    minutes: 3,
    title: "신용정보 변동 알림 켜기",
    why: "내 이름으로 대출이나 카드가 만들어지면 바로 알 수 있습니다.",
    how: ["예시: 신용정보 조회 서비스 → 변동 알림 신청."],
  },
  {
    id: "card-reissue",
    items: ["finance"],
    priority: 4,
    minutes: 5,
    title: "카드 재발급 신청하기",
    why: "잠금은 임시입니다. 번호 자체를 바꿔야 끝납니다.",
    how: ["카드사 앱(예시) → 카드 재발급 → 분실·유출 사유 선택."],
  },
];

export const BUDGET_MINUTES = 5;

/** 털린 항목에 맞는 할 일을 고르고, 출근길 예산(5분) 안에 들어가는 것만 '지금' 으로 나눈다. */
export function plan(selected: LeakItem[]) {
  const relevant = TASKS.filter(
    (t) => t.items.length === 0 || t.items.some((i) => selected.includes(i)),
  ).sort((a, b) => a.priority - b.priority || a.minutes - b.minutes);
  const now: Task[] = [];
  const later: Task[] = [];
  let used = 0;
  for (const t of relevant) {
    if (later.length === 0 && used + t.minutes <= BUDGET_MINUTES) {
      now.push(t);
      used += t.minutes;
    } else later.push(t);
  }
  return { now, later, nowMinutes: used, laterMinutes: later.reduce((s, t) => s + t.minutes, 0) };
}

export const fmtMin = (m: number) => (Number.isInteger(m) ? `${m}분` : m < 1 ? "30초" : `${m}분`);

export type Sms = { from: string; text: string; fake: boolean; clue: string };

/** 유출 직후 실제로 받을 법한 문자 (모두 예시). 털린 항목 중 연락처가 있으면 이런 문자가 따라온다. */
export const SMS_DRILL: Sms[] = [
  {
    from: "모르는 번호",
    text: "[예시쇼핑] 개인정보 유출 피해 보상금 3만원 지급 대상입니다. 오늘 안에 본인 확인: http://exam-ple-refund.example",
    fake: true,
    clue: "보상금 + 오늘 안에 + 링크. 공식 공지는 앱 안에서 확인하고, 돈을 미끼로 링크를 누르게 하지 않습니다.",
  },
  {
    from: "예시쇼핑 (앱 알림)",
    text: "유출 경위와 조치 내용을 앱 > 공지사항에 올렸습니다. 문자로 링크·개인정보를 요구하지 않습니다.",
    fake: false,
    clue: "링크가 없고, 직접 연 앱 안에서 확인하라고 합니다. 이런 안내는 따라도 됩니다.",
  },
];

export const TOTAL_LIMIT = 30;

/** 조합이 바뀌면 무엇이 달라지는지 보여 주는 비교용 예시 조합 */
export const COMBOS: { label: string; items: LeakItem[] }[] = [
  { label: "전화번호·이메일", items: ["phone", "email"] },
  { label: "+ 아이디·비밀번호", items: ["phone", "email", "password"] },
  { label: "+ 계좌·카드", items: ["phone", "email", "finance"] },
  { label: "주민번호만", items: ["identity"] },
];
