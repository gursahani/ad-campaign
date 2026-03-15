import Image from "next/image";
import CampaignGen from "./CampaignGen";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center bg-white dark:bg-black">
        <CampaignGen />
      </main>
    </div>
  );
}
