import { useEffect, useMemo, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { BUDGET_MINUTES, ITEMS, type LeakItem, type Task, fmtMin, plan } from "./tasks";

type Phase = "start" | "doing" | "done";

const NOTICE =
  "[예시쇼핑] 고객님의 개인정보(전화번호, 이메일)가 외부에 유출된 사실을 알려드립니다. 자세한 내용: http://example-shop-notice.example";

function mmss(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export default function App() {
  const [selected, setSelected] = useState<LeakItem[]>(["phone", "email"]);
  const [phase, setPhase] = useState<Phase>("start");
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Task[]>([]);
  const [skipped, setSkipped] = useState<Task[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const p = useMemo(() => plan(selected), [selected]);

  useEffect(() => {
    if (phase !== "doing") return;
    const t = setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(t);
  }, [phase, startedAt]);

  const toggle = (id: LeakItem) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const start = () => {
    setStep(0);
    setDone([]);
    setSkipped([]);
    setStartedAt(Date.now());
    setElapsed(0);
    setPhase("doing");
  };

  const next = (ok: boolean) => {
    const t = p.now[step];
    if (ok) setDone((d) => [...d, t]);
    else setSkipped((s) => [...s, t]);
    if (step + 1 < p.now.length) setStep(step + 1);
    else {
      setElapsed(Math.round((Date.now() - startedAt) / 1000));
      setPhase("done");
    }
  };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-4 px-4 py-6 text-base">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted-foreground">개인정보 유출 문자를 받았다면</p>
        <h1 className="text-2xl font-bold leading-tight">출근길 5분, 지금 할 일 하나씩</h1>
      </header>

      {phase === "start" && (
        <StartScreen selected={selected} toggle={toggle} p={p} onStart={start} />
      )}
      {phase === "doing" && p.now[step] && (
        <StepScreen
          task={p.now[step]}
          index={step}
          total={p.now.length}
          elapsed={elapsed}
          usedMinutes={p.now.slice(0, step).reduce((s, t) => s + t.minutes, 0)}
          onDone={() => next(true)}
          onSkip={() => next(false)}
        />
      )}
      {phase === "done" && (
        <DoneScreen
          done={done}
          later={[...skipped, ...p.later]}
          elapsed={elapsed}
          onRestart={() => setPhase("start")}
        />
      )}

      <footer className="mt-auto pt-4 text-xs leading-relaxed text-muted-foreground">
        서비스·앱·메뉴 이름은 모두 예시입니다. 실제 절차는 각 서비스의 공식 앱 공지를 따르세요. 입력한 내용은 저장하거나 보내지 않습니다.
      </footer>
    </main>
  );
}

function StartScreen({
  selected,
  toggle,
  p,
  onStart,
}: {
  selected: LeakItem[];
  toggle: (id: LeakItem) => void;
  p: ReturnType<typeof plan>;
  onStart: () => void;
}) {
  const empty = selected.length === 0;
  return (
    <>
      <Card className="gap-3 py-4">
        <CardHeader className="px-4">
          <CardDescription>받은 문자 (예시)</CardDescription>
        </CardHeader>
        <CardContent className="px-4">
          <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">{NOTICE}</p>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-2" aria-labelledby="items-label">
        <h2 id="items-label" className="text-base font-semibold">
          문자에 적힌 털린 항목을 고르세요
        </h2>
        <div className="flex flex-wrap gap-2">
          {ITEMS.map((it) => {
            const on = selected.includes(it.id);
            return (
              <Button
                key={it.id}
                size="sm"
                variant={on ? "default" : "outline"}
                aria-pressed={on}
                onClick={() => toggle(it.id)}
              >
                {on ? "✓ " : ""}
                {it.label}
              </Button>
            );
          })}
        </div>
      </section>

      {empty ? (
        <Alert>
          <AlertTitle>털린 항목을 하나 이상 고르세요</AlertTitle>
          <AlertDescription>항목에 따라 할 일이 달라집니다. 잘 모르겠으면 문자에 적힌 것만 고르면 됩니다.</AlertDescription>
        </Alert>
      ) : (
        <Card className="gap-3 border-primary py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-xl">
              지금 {p.now.length}단계 · 약 {fmtMin(p.nowMinutes)}
            </CardTitle>
            <CardDescription>
              {BUDGET_MINUTES}분 안에 끝나는 것만 골랐습니다. 나머지 {p.later.length}개(약 {fmtMin(p.laterMinutes)})는 끝나고
              한 번에 보여 드립니다.
            </CardDescription>
          </CardHeader>
          <CardFooter className="px-4">
            <Button size="lg" className="w-full" onClick={onStart}>
              첫 번째 할 일 보기
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
}

function StepScreen({
  task,
  index,
  total,
  elapsed,
  usedMinutes,
  onDone,
  onSkip,
}: {
  task: Task;
  index: number;
  total: number;
  elapsed: number;
  usedMinutes: number;
  onDone: () => void;
  onSkip: () => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  useEffect(() => setCopyState("idle"), [task.id]);

  const copy = async () => {
    if (!task.copyText) return;
    try {
      await navigator.clipboard.writeText(task.copyText);
      setCopyState("ok");
    } catch {
      setCopyState("fail");
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            {index + 1} / {total}
          </span>
          <span className="tabular-nums text-muted-foreground">
            걸린 시간 {mmss(elapsed)} · 남은 예산 약 {fmtMin(Math.max(0, BUDGET_MINUTES - usedMinutes))}
          </span>
        </div>
        <Progress value={(index / total) * 100} aria-label="진행" />
      </div>

      <Card className="gap-4 py-5">
        <CardHeader className="gap-2 px-5">
          <Badge variant="secondary" className="w-fit">
            약 {fmtMin(task.minutes)}
          </Badge>
          <CardTitle className="text-xl leading-snug">{task.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{task.why}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 px-5">
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-relaxed">
            {task.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
          {task.id === "dont-tap" && (
            <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">
              {NOTICE.split("http")[0]}
              <mark className="rounded bg-red-100 px-1 text-red-800">http{NOTICE.split("http")[1]}</mark>
              <span className="mt-1 block text-xs text-red-800">↑ 이 링크 대신 앱을 직접 여세요.</span>
            </p>
          )}
          {task.copyText && (
            <div className="flex flex-col gap-2">
              <Textarea readOnly value={task.copyText} className="text-sm" aria-label="복사할 문장" />
              <Button variant="outline" onClick={copy}>
                {copyState === "ok" ? "복사했어요" : "문장 복사"}
              </Button>
              {copyState === "fail" && (
                <Alert variant="destructive">
                  <AlertDescription>복사하지 못했어요. 위 글을 길게 눌러 직접 복사하세요.</AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
        <Separator />
        <CardFooter className="flex flex-col gap-2 px-5">
          <Button size="lg" className="w-full" onClick={onDone}>
            했어요, 다음
          </Button>
          <Button variant="ghost" className="w-full" onClick={onSkip}>
            지금은 못 해요 (나중 목록으로)
          </Button>
        </CardFooter>
      </Card>
    </>
  );
}

function DoneScreen({
  done,
  later,
  elapsed,
  onRestart,
}: {
  done: Task[];
  later: Task[];
  elapsed: number;
  onRestart: () => void;
}) {
  return (
    <>
      <Card className="gap-3 py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-xl">
            {done.length}개 끝 · {mmss(elapsed)} 걸렸어요
          </CardTitle>
          <CardDescription>급한 불은 껐습니다. 아래는 시간 날 때 할 일입니다.</CardDescription>
        </CardHeader>
        {done.length > 0 && (
          <CardContent className="flex flex-col gap-1 px-5 text-sm">
            {done.map((t) => (
              <p key={t.id}>✓ {t.title}</p>
            ))}
          </CardContent>
        )}
      </Card>

      <section className="flex flex-col gap-2" aria-labelledby="later-label">
        <h2 id="later-label" className="text-base font-semibold">
          나중에 할 일 {later.length}개 · 약 {fmtMin(later.reduce((s, t) => s + t.minutes, 0))}
        </h2>
        {later.length === 0 ? (
          <p className="text-sm text-muted-foreground">남은 일이 없습니다.</p>
        ) : (
          later.map((t) => (
            <Card key={t.id} className="gap-1 py-3">
              <CardHeader className="px-4">
                <CardTitle className="text-base">{t.title}</CardTitle>
                <CardDescription className="text-sm">
                  약 {fmtMin(t.minutes)} · {t.how[0]}
                </CardDescription>
              </CardHeader>
            </Card>
          ))
        )}
      </section>

      <Alert>
        <AlertTitle>앞으로 몇 주, 이런 연락은 가짜부터 의심하세요</AlertTitle>
        <AlertDescription>
          <ul className="list-disc pl-4">
            <li>유출 보상금·피해 확인을 미끼로 링크를 누르게 하는 문자</li>
            <li>가족·지인 이름으로 새 번호에서 돈을 부탁하는 문자</li>
            <li>수사기관·은행이라며 앱 설치나 송금을 요구하는 전화</li>
          </ul>
        </AlertDescription>
      </Alert>

      <Button variant="outline" onClick={onRestart}>
        처음으로
      </Button>
    </>
  );
}
