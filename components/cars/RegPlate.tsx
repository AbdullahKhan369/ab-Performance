import { formatReg } from '@/lib/format';

/** A UK rear number plate: yellow, black lettering, blue GB strip. */
export function RegPlate({ reg }: { reg: string }) {
  if (!reg) return null;
  return (
    <span
      className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-black/80 bg-[#f7d117] text-black shadow-soft"
      aria-label={`Registration ${formatReg(reg)}`}
    >
      <span aria-hidden="true" className="flex w-6 items-end justify-center bg-[#1e3a9a] pb-0.5 text-[8px] font-extrabold leading-none text-white">
        GB
      </span>
      <span className="px-2.5 py-1 font-display text-lg font-extrabold uppercase leading-none tracking-[0.06em] [font-stretch:100%]">
        {formatReg(reg)}
      </span>
    </span>
  );
}
