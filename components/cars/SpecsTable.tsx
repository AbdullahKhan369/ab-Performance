import { BODY_TYPES, COLORS, DRIVE_TYPES, FUEL_TYPES, SERVICE_HISTORY_OPTIONS, TRANSMISSIONS } from '@/lib/constants';
import { formatCc, formatDate, formatMiles, optionLabel } from '@/lib/format';
import type { CarWithRelations } from '@/types/database';

function text(value: string | number | null | undefined): string {
  return value === null || value === undefined || value === '' ? '–' : String(value);
}

export function SpecsTable({ car }: { car: CarWithRelations }) {
  const rows: [string, string][] = [
    ['Make', text(car.make?.name)],
    ['Model', text(car.model?.name)],
    ['Version', text(car.version)],
    ['Year', text(car.year)],
    ['Mileage', formatMiles(car.mileage_miles)],
    ['Fuel', optionLabel(FUEL_TYPES, car.fuel_type)],
    ['Transmission', optionLabel(TRANSMISSIONS, car.transmission)],
    ['Engine size', formatCc(car.engine_cc)],
    ['Body type', optionLabel(BODY_TYPES, car.body_type)],
    ['Colour', optionLabel(COLORS, car.color)],
  ];
  if (car.drive_type) rows.push(['Drive', optionLabel(DRIVE_TYPES, car.drive_type)]);
  if (car.doors) rows.push(['Doors', text(car.doors)]);
  if (car.seats) rows.push(['Seats', text(car.seats)]);
  if (car.previous_owners !== null && car.previous_owners !== undefined) rows.push(['Previous owners', text(car.previous_owners)]);
  if (car.service_history) rows.push(['Service history', optionLabel(SERVICE_HISTORY_OPTIONS, car.service_history)]);
  if (car.mot_expiry) rows.push(['MOT expires', formatDate(car.mot_expiry)]);

  return (
    <dl className="grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2">
      {rows.map(([label, value], index) => (
        <div
          key={label}
          className={`flex items-center justify-between gap-4 px-4 py-3 text-sm ${
            index % 2 === 0 ? 'bg-muted/50' : ''
          } sm:[&:nth-child(4n+3)]:bg-muted/50 sm:[&:nth-child(4n+4)]:bg-transparent`}
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-semibold text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
