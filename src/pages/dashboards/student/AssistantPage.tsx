import { Bot, SendHorizontal, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { studentApi } from "@/modules/student/services";
import { dueLabel } from "@/modules/student/services/dates";
import { cn } from "@/lib/utils";

interface Msg {
  from: "you" | "bot";
  text: string;
}

const prompts = [
  "What should I do next?",
  "Which events can I join?",
  "Do I have new notifications?",
];

/** Scripted answers for the demo. They read your own tasks, events and notifications; the real assistant will cite its sources. */
async function answer(q: string): Promise<string> {
  const t = q.toLowerCase();
  if (/(next|task|todo|due)/.test(t)) {
    const open = (await studentApi.listTasks())
      .filter((x) => x.status !== "approved" && x.status !== "submitted")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 3);
    return open.length
      ? `Look at these first: ${open.map((x) => `"${x.title}" (${dueLabel(x.dueDate).toLowerCase()})`).join("; ")}.`
      : "You have no open tasks right now.";
  }
  if (/(event|workshop|hackathon)/.test(t)) {
    const today = new Date().toISOString().slice(0, 10);
    const open = (await studentApi.listEvents()).filter(
      (e) =>
        e.myStatus === null &&
        e.startDate >= today &&
        (!e.registrationDeadline || e.registrationDeadline >= today),
    );
    return open.length
      ? `Open for you: ${open.map((e) => e.title).join(", ")}. You can respond on the Events page.`
      : "No event is open for you right now.";
  }
  if (/(feedback|mentor|comment|notification)/.test(t)) {
    const n = (await studentApi.listNotifications()).filter(
      (x) => !x.read,
    ).length;
    return n
      ? `You have ${n} unread notification${n === 1 ? "" : "s"}. Open the Notifications page to read them.`
      : "You have no unread notifications.";
  }
  return "I am a demo, so I can only answer about your tasks, events and notifications. The real assistant will answer more and show its sources.";
}

export default function AssistantPage() {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Hi! I am the demo assistant. Ask me about your tasks, events or notifications.",
    },
  ]);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs, thinking]);

  const ask = (q: string) => {
    const clean = q.trim();
    if (!clean || thinking) return;
    setMsgs((m) => [...m, { from: "you", text: clean }]);
    setText("");
    setThinking(true);
    void Promise.all([
      answer(clean),
      new Promise((r) => window.setTimeout(r, 600)),
    ])
      .then(([reply]) => setMsgs((m) => [...m, { from: "bot", text: reply }]))
      .catch(() =>
        setMsgs((m) => [
          ...m,
          {
            from: "bot",
            text: "Sorry, I could not read your records just now.",
          },
        ]),
      )
      .finally(() => setThinking(false));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };

  return (
    <PortalPage
      title="AI study assistant"
      subtitle="Ask questions about your work. This is a demo: the answers are scripted for now."
    >
      <div className="mx-auto max-w-3xl overflow-hidden rounded-card border border-line bg-white shadow-soft">
        <div
          className="max-h-[26rem] min-h-72 space-y-4 overflow-y-auto p-5"
          aria-live="polite"
        >
          {msgs.map((m, i) => (
            <div
              key={i}
              className={cn(
                "flex gap-3",
                m.from === "you" && "flex-row-reverse",
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full",
                  m.from === "bot"
                    ? "bg-ocean text-white"
                    : "bg-gold text-abyss",
                )}
              >
                {m.from === "bot" ? (
                  <Bot className="size-4" aria-hidden />
                ) : (
                  <UserRound className="size-4" aria-hidden />
                )}
              </span>
              <p
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.from === "bot" ? "bg-frost" : "bg-gold/25",
                )}
              >
                {m.text}
              </p>
            </div>
          ))}
          {thinking && <p className="text-sm text-muted">Thinking…</p>}
          <div ref={end} />
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line px-5 pt-4">
          {prompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => ask(p)}
              className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:border-ocean hover:text-ocean"
            >
              {p}
            </button>
          ))}
        </div>
        <form
          onSubmit={submit}
          className="flex gap-2 p-5"
          aria-label="Ask the assistant"
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your question"
            aria-label="Your question"
          />
          <Button type="submit" size="icon" aria-label="Send">
            <SendHorizontal aria-hidden />
          </Button>
        </form>
      </div>
    </PortalPage>
  );
}
