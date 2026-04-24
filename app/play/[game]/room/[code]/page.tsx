import { notFound } from "next/navigation";
import { isValidGame } from "@/lib/games";
import { RoomClient } from "@/components/play/RoomClient";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ game: string; code: string }>;
}) {
  const { game, code } = await params;
  if (!isValidGame(game)) notFound();

  return <RoomClient game={game} code={code} />;
}
