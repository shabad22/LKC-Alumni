import type { Metadata } from "next";
import { connection } from "next/server";
import { AlumniDirectoryExplorer } from "@/components/alumni-directory-explorer";
import { PublicHeader } from "@/components/public-header";
import { getPublishedAlumniMemoryPhotos, getPublishedAlumniRecords } from "@/lib/alumni-data";

export const metadata: Metadata = { title: "Alumni community" };

type SearchParams = Promise<{ view?: string | string[]; department?: string | string[]; batch?: string | string[] }>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AlumniDirectoryPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const [records, memories, query] = await Promise.all([
    getPublishedAlumniRecords(250),
    getPublishedAlumniMemoryPhotos(),
    searchParams,
  ]);

  return (
    <>
      <PublicHeader />
      <AlumniDirectoryExplorer
        memories={memories}
        params={{ view: firstValue(query.view), department: firstValue(query.department), batch: firstValue(query.batch) }}
        records={records}
      />
    </>
  );
}
