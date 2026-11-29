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
      ? Math.min(requested, 32)
      : 1;

  const combinedPage =
    109 + localPage - 1;

  redirect(
    "/notes/cmos-vlsi-design/Notes1" + "?page=" + combinedPage
  );
}
