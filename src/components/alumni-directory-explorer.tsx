import Image from "next/image";
import Link from "next/link";
import type { getPublishedAlumniMemoryPhotos, getPublishedAlumniRecords } from "@/lib/alumni-data";
import { driveImageUrl } from "@/lib/alumni-validation";
import { PublicAlumniCard } from "@/components/public-alumni-card";

type PublishedAlumnus = Awaited<ReturnType<typeof getPublishedAlumniRecords>>[number];
type MemoryPhoto = Awaited<ReturnType<typeof getPublishedAlumniMemoryPhotos>>[number];
type BatchGroup = { name: string; alumni: PublishedAlumnus[] };
type DepartmentGroup = { name: string; alumni: PublishedAlumnus[]; batches: BatchGroup[] };

type ExplorerParams = { view?: string; department?: string; batch?: string };

function normalizedKey(value: string) {
  return value.normalize("NFKC").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim().toLocaleLowerCase();
}

function departmentName(value: string | null) {
  const name = value?.trim().replace(/\s+/g, " ") ?? "";
  if (!name) return "Department not listed";
  const folded = name.toLocaleLowerCase().replace(/\bdepartment\b/g, "").replace(/\s+/g, " ").trim().replace(/^of\s+/, "");
  if (["english", "english language", "english literature"].includes(folded)) return "English";
  if (["arts", "faculty of arts", "humanities"].includes(folded)) return "Arts";
  if (["commerce", "faculty of commerce"].includes(folded)) return "Commerce";
  if (folded === "science" || folded === "faculty of science") return "Science";
  if (folded.includes("computer science") || folded.includes("information technology") || /(^|\s)it($|\s)/.test(folded)) return "Computer Science & IT";
  if (folded.includes("physiotherapy") || folded.includes("physio therapy")) return "Physiotherapy";
  return name;
}

function groupDepartments(records: PublishedAlumnus[]): DepartmentGroup[] {
  const departments = new Map<string, Map<string, PublishedAlumnus[]>>();
  const departmentNames = new Map<string, string>();
  for (const alumnus of records) {
    const name = departmentName(alumnus.department);
    const departmentKey = normalizedKey(name);
    const batchName = alumnus.batchLabel?.trim() || "Study period not listed";
    const batchKey = normalizedKey(batchName);
    departmentNames.set(departmentKey, name);
    let batches = departments.get(departmentKey);
    if (!batches) {
      batches = new Map();
      departments.set(departmentKey, batches);
    }
    const members = batches.get(batchKey) ?? [];
    members.push(alumnus);
    batches.set(batchKey, members);
  }

  return [...departments.entries()]
    .map(([key, batches]) => {
      const batchGroups = [...batches.values()]
        .map((alumni) => ({ name: alumni[0]?.batchLabel?.trim() || "Study period not listed", alumni }))
        .sort((left, right) => left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: "base" }));
      return {
        name: departmentNames.get(key) ?? "Department not listed",
        alumni: batchGroups.flatMap((batch) => batch.alumni),
        batches: batchGroups,
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name, undefined, { sensitivity: "base" }));
}

function groupAllBatches(records: PublishedAlumnus[]): BatchGroup[] {
  const batches = new Map<string, PublishedAlumnus[]>();
  for (const alumnus of records) {
    const name = alumnus.batchLabel?.trim() || "Study period not listed";
    const key = normalizedKey(name);
    const members = batches.get(key) ?? [];
    members.push(alumnus);
    batches.set(key, members);
  }
  return [...batches.values()]
    .map((alumni) => ({ name: alumni[0]?.batchLabel?.trim() || "Study period not listed", alumni }))
    .sort((left, right) => left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: "base" }));
}

function hrefWith(params: ExplorerParams) {
  const query = new URLSearchParams();
  if (params.view) query.set("view", params.view);
  if (params.department) query.set("department", params.department);
  if (params.batch) query.set("batch", params.batch);
  const suffix = query.toString();
  return suffix ? `/alumni?${suffix}` : "/alumni";
}

function SectionHeading({ eyebrow, title, description, count, countUnit = "profile" }: { eyebrow: string; title: string; description: string; count?: number; countUnit?: "profile" | "department" | "batch" | "photo" }) {
  const countText = countUnit === "profile"
    ? count === 1 ? "profile" : "profiles"
    : countUnit === "photo"
      ? count === 1 ? "photo" : "photos"
      : countUnit === "batch"
        ? count === 1 ? "batch" : "batches"
        : count === 1 ? "department" : "departments";
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">{eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
      </div>
      {typeof count === "number" ? <span className="w-fit rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--muted)]">{count} {countText}</span> : null}
    </div>
  );
}

function CollectionCard({ href, title, description, count, mark, preview }: {
  href: string;
  title: string;
  description: string;
  count: number;
  mark: string;
  preview?: MemoryPhoto[];
}) {
  return (
    <Link className="group flex min-h-72 flex-col justify-between overflow-hidden rounded-[1.6rem] border border-[var(--line)] bg-white p-6 shadow-[0_20px_60px_-48px_rgba(7,61,92,0.4)] transition hover:-translate-y-1 hover:border-[var(--maroon)] hover:shadow-[0_25px_65px_-42px_rgba(7,61,92,0.45)] sm:p-7" href={href}>
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[var(--blue-wash)] font-serif text-2xl text-[var(--maroon)]">{mark}</span>
        <span className="rounded-full bg-[var(--paper)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">{count} {title === "College memories" ? "photos" : count === 1 ? "group" : "groups"}</span>
      </div>
      {preview?.length ? (
        <div aria-hidden="true" className="mt-6 flex h-20 items-center pl-1">
          {preview.slice(0, 4).map((photo, index) => {
            const src = driveImageUrl(photo.mediaUrl);
            return (
              <span className={`relative -ml-1 inline-flex size-16 overflow-hidden rounded-2xl border-4 border-white bg-[var(--sand)] shadow-sm ${index ? "-ml-3" : ""}`} key={photo.id}>
                {src ? <Image alt="" className="object-cover" fill sizes="4rem" src={src} unoptimized /> : null}
              </span>
            );
          })}
          {preview.length > 4 ? <span className="ml-2 text-xs font-semibold text-[var(--muted)]">+{preview.length - 4}</span> : null}
        </div>
      ) : (
        <div aria-hidden="true" className="mt-6 flex h-20 items-end gap-2">
          <span className="h-12 w-12 rounded-2xl bg-[var(--blue-wash)]" />
          <span className="h-16 w-16 rounded-2xl bg-[var(--sand)]" />
          <span className="h-10 w-10 rounded-2xl bg-[var(--gold-light)]" />
        </div>
      )}
      <div className="mt-6">
        <h2 className="font-serif text-3xl transition group-hover:text-[var(--maroon)]">{title}</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">{description}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--maroon)]">Explore <span aria-hidden="true">↗</span></span>
      </div>
    </Link>
  );
}

function FolderCard({ href, title, description, count, number }: { href: string; title: string; description: string; count: number; number: number }) {
  return (
    <Link className="group rounded-[1.35rem] border border-[var(--line)] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[var(--maroon)] hover:shadow-lg sm:p-6" href={href}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--blue-wash)] font-serif text-lg text-[var(--maroon)]">{String(number).padStart(2, "0")}</span>
        <span aria-hidden="true" className="text-xl text-[var(--maroon)] transition group-hover:translate-x-1">↗</span>
      </div>
      <h3 className="mt-7 font-serif text-2xl leading-tight group-hover:text-[var(--maroon)]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
      <p className="mt-5 border-t border-[var(--line)] pt-4 text-xs font-semibold text-[var(--muted)]">{count} {count === 1 ? "alumnus" : "alumni"}</p>
    </Link>
  );
}

function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
      {items.map((item, index) => (
        <span className="inline-flex items-center gap-2" key={`${item.label}-${index}`}>
          {index ? <span aria-hidden="true">/</span> : null}
          {item.href ? <Link className="font-medium hover:text-[var(--maroon)]" href={item.href}>{item.label}</Link> : <span aria-current="page" className="font-semibold text-[var(--ink)]">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function AlumniDirectoryExplorer({ records, memories, params }: { records: PublishedAlumnus[]; memories: MemoryPhoto[]; params: ExplorerParams }) {
  const departments = groupDepartments(records);
  const allBatches = groupAllBatches(records);
  const selectedDepartment = params.department
    ? departments.find((department) => normalizedKey(department.name) === normalizedKey(params.department!))
    : undefined;
  const selectedBatch = params.batch
    ? (selectedDepartment?.batches ?? allBatches).find((batch) => normalizedKey(batch.name) === normalizedKey(params.batch!))
    : undefined;
  const view = params.view;
  const isRoot = !view && !params.department && !params.batch;
  const showDepartments = view === "departments";
  const showBatches = view === "batches";
  const showMemories = view === "memories";
  const showDepartmentBatches = Boolean(params.department && selectedDepartment && !params.batch);
  const showProfiles = Boolean(params.batch && selectedBatch);
  const breadcrumbs: { label: string; href?: string }[] = [{ label: "Alumni", href: "/alumni" }];
  if (showDepartments) breadcrumbs.push({ label: "Departments" });
  if (showBatches) breadcrumbs.push({ label: "Batches" });
  if (showMemories) breadcrumbs.push({ label: "College memories" });
  if (selectedDepartment) {
    breadcrumbs.push({ label: "Departments", href: hrefWith({ view: "departments" }) });
    breadcrumbs.push({ label: selectedDepartment.name, href: params.batch ? hrefWith({ department: selectedDepartment.name }) : undefined });
  }
  if (params.batch && selectedBatch) {
    if (!selectedDepartment) breadcrumbs.push({ label: "Batches", href: hrefWith({ view: "batches" }) });
    breadcrumbs.push({ label: `Batch ${selectedBatch.name}` });
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 size-[30rem] rounded-full bg-[var(--blue-wash)]/70 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-14 sm:px-10 sm:pb-16 sm:pt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--maroon)]">The LKC alumni directory</p>
          <h1 className="mt-4 max-w-4xl font-serif text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">Find your people.<br /><span className="text-[var(--maroon)]">Remember LKC.</span></h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">Explore alumni by department or study batch, then open their stories and college memories.</p>
          <div className="mt-7 flex flex-wrap gap-3 text-xs font-medium text-[var(--muted)]">
            <span className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-4 py-2">{records.length} published {records.length === 1 ? "profile" : "profiles"}</span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-4 py-2">{departments.length} departments</span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-4 py-2">{allBatches.length} study batches</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-9 sm:px-10 sm:py-12">
        {isRoot ? (
          <>
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Choose a collection</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl">How would you like to explore?</h2>
            </div>
            {records.length ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <CollectionCard count={departments.length} description="Browse English, Arts, Commerce, Computer Science & IT, Science, and other departments." href={hrefWith({ view: "departments" })} mark="D" title="Departments" />
                <CollectionCard count={allBatches.length} description="Browse study years to find alumni who were at LKC during the same period." href={hrefWith({ view: "batches" })} mark="B" title="Batches" />
                <CollectionCard count={memories.length} description="A photo wall of campus memories shared by alumni and approved for publication." href={hrefWith({ view: "memories" })} mark="M" preview={memories} title="College memories" />
              </div>
            ) : (
              <div className="rounded-3xl border border-[var(--line)] bg-white p-8">
                <h2 className="font-serif text-2xl">No alumni profiles are published yet.</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">The administrator can publish a profile once the alumnus has given consent.</p>
              </div>
            )}
          </>
        ) : (
          <>
            <Breadcrumbs items={breadcrumbs} />
            {showDepartments ? (
              <>
                <SectionHeading count={departments.length} countUnit="department" description="Choose a department to see its study batches and the alumni in each group." eyebrow="Browse by department" title="Departments" />
                {departments.length ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{departments.map((department, index) => <FolderCard count={department.alumni.length} description={`${department.batches.length} study ${department.batches.length === 1 ? "batch" : "batches"}`} href={hrefWith({ department: department.name })} key={department.name} number={index + 1} title={department.name} />)}</div> : null}
              </>
            ) : null}

            {showBatches ? (
              <>
                <SectionHeading count={allBatches.length} countUnit="batch" description="Choose a study period to see alumni who attended LKC during those years." eyebrow="Browse by study period" title="Batches" />
                {allBatches.length ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{allBatches.map((batch, index) => <FolderCard count={batch.alumni.length} description={`${new Set(batch.alumni.map((alumnus) => departmentName(alumnus.department))).size} departments represented`} href={hrefWith({ batch: batch.name })} key={batch.name} number={index + 1} title={batch.name === "Study period not listed" ? batch.name : `Batch ${batch.name}`} />)}</div> : null}
              </>
            ) : null}

            {selectedDepartment && showDepartmentBatches ? (
              <>
                <SectionHeading count={selectedDepartment.alumni.length} description={`Open a batch folder to see ${selectedDepartment.name} alumni who studied during the same years.`} eyebrow="Department collection" title={selectedDepartment.name} />
                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{selectedDepartment.batches.map((batch, index) => <FolderCard count={batch.alumni.length} description="Alumni profiles and stories" href={hrefWith({ department: selectedDepartment.name, batch: batch.name })} key={batch.name} number={index + 1} title={batch.name === "Study period not listed" ? batch.name : `Batch ${batch.name}`} />)}</div>
              </>
            ) : null}

            {showProfiles && selectedBatch ? (
              <>
                <SectionHeading count={selectedBatch.alumni.length} description={selectedDepartment ? `${selectedDepartment.name} alumni from this study period.` : "Alumni from this study period, collected across departments."} eyebrow={selectedDepartment?.name ?? "Alumni collection"} title={selectedBatch.name === "Study period not listed" ? selectedBatch.name : `Batch ${selectedBatch.name}`} />
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{selectedBatch.alumni.map((alumnus) => <PublicAlumniCard alumnus={alumnus} key={alumnus.id} />)}</div>
              </>
            ) : null}

            {showMemories ? (
              <>
                <SectionHeading count={memories.length} countUnit="photo" description="Only approved memory photos are shown here. Open a photo to visit that alumnus’s story." eyebrow="Shared with LKC" title="College memories" />
                {memories.length ? (
                  <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {memories.map((memory, index) => {
                      const imageUrl = driveImageUrl(memory.mediaUrl);
                      return (
                        <Link className="group overflow-hidden rounded-[1.35rem] border border-[var(--line)] bg-white transition hover:-translate-y-1 hover:shadow-lg" href={`/alumni/${encodeURIComponent(memory.slug)}`} key={memory.id}>
                          <div className="relative aspect-[4/3] overflow-hidden bg-[var(--sand)]">
                            {imageUrl ? <Image alt={`${memory.name} college memory ${index + 1}`} className="object-cover transition duration-500 group-hover:scale-[1.03]" fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" src={imageUrl} unoptimized /> : <span className="flex size-full items-center justify-center font-serif text-3xl text-[var(--maroon)]">LKC</span>}
                          </div>
                          <div className="p-4">
                            <p className="font-serif text-xl group-hover:text-[var(--maroon)]">{memory.name}</p>
                            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{[departmentName(memory.department), memory.batchLabel].filter(Boolean).join(" · ")}</p>
                            {memory.caption ? <p className="mt-2 line-clamp-2 text-sm leading-5 text-[var(--muted)]">{memory.caption}</p> : null}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ) : <p className="mt-7 rounded-2xl border border-[var(--line)] bg-white p-6 text-sm text-[var(--muted)]">No college memory photos have been approved yet.</p>}
              </>
            ) : null}

            {!showDepartments && !showBatches && !showMemories && !showDepartmentBatches && !showProfiles ? (
              <div className="rounded-2xl border border-[var(--line)] bg-white p-7">
                <p className="font-serif text-2xl">This alumni collection could not be found.</p>
                <Link className="mt-4 inline-flex font-semibold text-[var(--maroon)] hover:underline" href="/alumni">Return to all collections ↗</Link>
              </div>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}
