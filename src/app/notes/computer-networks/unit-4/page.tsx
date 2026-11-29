import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

export default async function LegacyUnitPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const raw = Array.isArray(params.page)
    ? params.page[0]
    : params.page;

  const requested = Number(raw ?? "1");

  const localPage =
    Number.isInteger(requested) && requested >= 1
      ? Math.min(requested, 14)
      : 1;

  const combinedPage =
    70 + localPage - 1;

  redirect(
    "/notes/computer-networks/Notes1" + "?page=" + combinedPage
  );
}
