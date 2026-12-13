import { PracticeSession } from "@/components/practice-session";
import { SiteFooter } from "@/components/site-footer";
import { loadQuestions } from "@/lib/load-questions";

export default function Home() {
  const questions = loadQuestions();

  return (
    <div className="flex flex-1 flex-col items-center bg-gradient-to-b from-zinc-50 via-zinc-50 to-zinc-100/70 font-sans dark:from-zinc-950 dark:via-zinc-950 dark:to-black">
      <main className="flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-14 sm:px-10 sm:py-20">
        <header className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Practicecalculus.com
          </h1>
        </header>

        <PracticeSession questions={questions} />
      </main>

      <SiteFooter />
    </div>
  );
}
