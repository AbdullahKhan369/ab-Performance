'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { formatGBP } from '@/lib/money';
import type { CatalogOptions } from '@/lib/cars-query';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useFinance } from '@/components/providers/FinanceProvider';

const CASH_BUDGETS = [10000, 15000, 20000, 30000, 50000] as const;

export function SearchCard({ options, buttonLabel }: { options: CatalogOptions; buttonLabel: string }) {
  const router = useRouter();
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [budget, setBudget] = useState('');
  const models = make ? options.modelsByMake[make] ?? [] : [];

  function submit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (make) params.set('make', make);
    if (make && model) params.set('model', model);
    if (budget.startsWith('p:')) params.set('max_price', budget.slice(2));
    const qs = params.toString();
    router.push(qs ? `/cars?${qs}` : '/cars');
  }

  const label = 'text-xs font-bold text-muted-foreground';

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Search cars"
      className="grid gap-3 rounded-2xl border border-border bg-card p-4 text-foreground shadow-lift sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1.2fr_auto] lg:items-end"
    >
      <label className="block space-y-1.5">
        <span className={label}>Make</span>
        <Select
          value={make}
          onChange={(e) => {
            setMake(e.target.value);
            setModel('');
          }}
        >
          <option value="">Any make</option>
          {options.makes.map((m) => (
            <option key={m.id} value={m.slug}>
              {m.name}
            </option>
          ))}
        </Select>
      </label>
      <label className="block space-y-1.5">
        <span className={label}>Model</span>
        <Select value={model} onChange={(e) => setModel(e.target.value)} disabled={!make}>
          <option value="">{make ? 'Any model' : 'Choose a make first'}</option>
          {models.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </Select>
      </label>
      <label className="block space-y-1.5 sm:col-span-2 lg:col-span-1">
        <span className={label}>Budget</span>
        <Select value={budget} onChange={(e) => setBudget(e.target.value)}>
          <option value="">Any budget</option>
          <optgroup label="Cash price">
            {CASH_BUDGETS.map((amount) => (
              <option key={`p${amount}`} value={`p:${amount}`}>
                Up to {formatGBP(amount)}
              </option>
            ))}
          </optgroup>
        </Select>
      </label>
      <Button type="submit" size="lg" className="w-full shadow-glow sm:col-span-2 lg:col-span-1">
        <Search className="h-4 w-4" aria-hidden="true" />
        {buttonLabel}
      </Button>
    </form>
  );
}

