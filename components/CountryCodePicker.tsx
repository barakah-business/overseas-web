'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

/** [ISO2, name, dial] — flag emoji derived from the ISO code. Full international list. */
const COUNTRIES: Array<[string, string, string]> = [
  ['AF', 'Afghanistan', '+93'], ['AL', 'Albania', '+355'], ['DZ', 'Algeria', '+213'], ['AS', 'American Samoa', '+1-684'],
  ['AD', 'Andorra', '+376'], ['AO', 'Angola', '+244'], ['AI', 'Anguilla', '+1-264'], ['AG', 'Antigua and Barbuda', '+1-268'],
  ['AR', 'Argentina', '+54'], ['AM', 'Armenia', '+374'], ['AW', 'Aruba', '+297'], ['AU', 'Australia', '+61'],
  ['AT', 'Austria', '+43'], ['AZ', 'Azerbaijan', '+994'], ['BS', 'Bahamas', '+1-242'], ['BH', 'Bahrain', '+973'],
  ['BD', 'Bangladesh', '+880'], ['BB', 'Barbados', '+1-246'], ['BY', 'Belarus', '+375'], ['BE', 'Belgium', '+32'],
  ['BZ', 'Belize', '+501'], ['BJ', 'Benin', '+229'], ['BM', 'Bermuda', '+1-441'], ['BT', 'Bhutan', '+975'],
  ['BO', 'Bolivia', '+591'], ['BA', 'Bosnia and Herzegovina', '+387'], ['BW', 'Botswana', '+267'], ['BR', 'Brazil', '+55'],
  ['VG', 'British Virgin Islands', '+1-284'], ['BN', 'Brunei', '+673'], ['BG', 'Bulgaria', '+359'], ['BF', 'Burkina Faso', '+226'],
  ['BI', 'Burundi', '+257'], ['CV', 'Cabo Verde', '+238'], ['KH', 'Cambodia', '+855'], ['CM', 'Cameroon', '+237'],
  ['CA', 'Canada', '+1'], ['KY', 'Cayman Islands', '+1-345'], ['CF', 'Central African Republic', '+236'], ['TD', 'Chad', '+235'],
  ['CL', 'Chile', '+56'], ['CN', 'China', '+86'], ['CO', 'Colombia', '+57'], ['KM', 'Comoros', '+269'],
  ['CG', 'Congo', '+242'], ['CD', 'DR Congo', '+243'], ['CK', 'Cook Islands', '+682'], ['CR', 'Costa Rica', '+506'],
  ['HR', 'Croatia', '+385'], ['CU', 'Cuba', '+53'], ['CY', 'Cyprus', '+357'], ['CZ', 'Czechia', '+420'],
  ['DK', 'Denmark', '+45'], ['DJ', 'Djibouti', '+253'], ['DM', 'Dominica', '+1-767'], ['DO', 'Dominican Republic', '+1-809'],
  ['EC', 'Ecuador', '+593'], ['EG', 'Egypt', '+20'], ['SV', 'El Salvador', '+503'], ['GQ', 'Equatorial Guinea', '+240'],
  ['ER', 'Eritrea', '+291'], ['EE', 'Estonia', '+372'], ['SZ', 'Eswatini', '+268'], ['ET', 'Ethiopia', '+251'],
  ['FK', 'Falkland Islands', '+500'], ['FO', 'Faroe Islands', '+298'], ['FJ', 'Fiji', '+679'], ['FI', 'Finland', '+358'],
  ['FR', 'France', '+33'], ['GF', 'French Guiana', '+594'], ['GA', 'Gabon', '+241'], ['GM', 'Gambia', '+220'],
  ['GE', 'Georgia', '+995'], ['DE', 'Germany', '+49'], ['GH', 'Ghana', '+233'], ['GI', 'Gibraltar', '+350'],
  ['GR', 'Greece', '+30'], ['GL', 'Greenland', '+299'], ['GD', 'Grenada', '+1-473'], ['GP', 'Guadeloupe', '+590'],
  ['GU', 'Guam', '+1-671'], ['GT', 'Guatemala', '+502'], ['GG', 'Guernsey', '+44-1481'], ['GN', 'Guinea', '+224'],
  ['GW', 'Guinea-Bissau', '+245'], ['GY', 'Guyana', '+592'], ['HT', 'Haiti', '+509'], ['HN', 'Honduras', '+504'],
  ['HK', 'Hong Kong', '+852'], ['HU', 'Hungary', '+36'], ['IS', 'Iceland', '+354'], ['IN', 'India', '+91'],
  ['ID', 'Indonesia', '+62'], ['IR', 'Iran', '+98'], ['IQ', 'Iraq', '+964'], ['IE', 'Ireland', '+353'],
  ['IM', 'Isle of Man', '+44-1624'], ['IL', 'Israel', '+972'], ['IT', 'Italy', '+39'], ['CI', "Côte d'Ivoire", '+225'],
  ['JM', 'Jamaica', '+1-876'], ['JP', 'Japan', '+81'], ['JE', 'Jersey', '+44-1534'], ['JO', 'Jordan', '+962'],
  ['KZ', 'Kazakhstan', '+7'], ['KE', 'Kenya', '+254'], ['KI', 'Kiribati', '+686'], ['XK', 'Kosovo', '+383'],
  ['KW', 'Kuwait', '+965'], ['KG', 'Kyrgyzstan', '+996'], ['LA', 'Laos', '+856'], ['LV', 'Latvia', '+371'],
  ['LB', 'Lebanon', '+961'], ['LS', 'Lesotho', '+266'], ['LR', 'Liberia', '+231'], ['LY', 'Libya', '+218'],
  ['LI', 'Liechtenstein', '+423'], ['LT', 'Lithuania', '+370'], ['LU', 'Luxembourg', '+352'], ['MG', 'Madagascar', '+261'],
  ['MW', 'Malawi', '+265'], ['MY', 'Malaysia', '+60'], ['MV', 'Maldives', '+960'], ['ML', 'Mali', '+223'],
  ['MT', 'Malta', '+356'], ['MH', 'Marshall Islands', '+692'], ['MQ', 'Martinique', '+596'], ['MR', 'Mauritania', '+222'],
  ['MU', 'Mauritius', '+230'], ['YT', 'Mayotte', '+262'], ['MX', 'Mexico', '+52'], ['FM', 'Micronesia', '+691'],
  ['MD', 'Moldova', '+373'], ['MC', 'Monaco', '+377'], ['MN', 'Mongolia', '+976'], ['ME', 'Montenegro', '+382'],
  ['MS', 'Montserrat', '+1-664'], ['MA', 'Morocco', '+212'], ['MZ', 'Mozambique', '+258'], ['MM', 'Myanmar', '+95'],
  ['NA', 'Namibia', '+264'], ['NR', 'Nauru', '+674'], ['NP', 'Nepal', '+977'], ['NL', 'Netherlands', '+31'],
  ['NC', 'New Caledonia', '+687'], ['NZ', 'New Zealand', '+64'], ['NI', 'Nicaragua', '+505'], ['NE', 'Niger', '+227'],
  ['NG', 'Nigeria', '+234'], ['MK', 'North Macedonia', '+389'], ['NO', 'Norway', '+47'], ['OM', 'Oman', '+968'],
  ['PK', 'Pakistan', '+92'], ['PW', 'Palau', '+680'], ['PA', 'Panama', '+507'], ['PG', 'Papua New Guinea', '+675'],
  ['PY', 'Paraguay', '+595'], ['PE', 'Peru', '+51'], ['PH', 'Philippines', '+63'], ['PL', 'Poland', '+48'],
  ['PT', 'Portugal', '+351'], ['PR', 'Puerto Rico', '+1-787'], ['QA', 'Qatar', '+974'], ['RE', 'Réunion', '+262'],
  ['RO', 'Romania', '+40'], ['RU', 'Russia', '+7'], ['RW', 'Rwanda', '+250'], ['SH', 'Saint Helena', '+290'],
  ['KN', 'Saint Kitts and Nevis', '+1-869'], ['LC', 'Saint Lucia', '+1-758'], ['VC', 'Saint Vincent and the Grenadines', '+1-784'],
  ['WS', 'Samoa', '+685'], ['SM', 'San Marino', '+378'], ['ST', 'São Tomé and Príncipe', '+239'], ['SA', 'Saudi Arabia', '+966'],
  ['SN', 'Senegal', '+221'], ['RS', 'Serbia', '+381'], ['SC', 'Seychelles', '+248'], ['SL', 'Sierra Leone', '+232'],
  ['SG', 'Singapore', '+65'], ['SX', 'Sint Maarten', '+1-721'], ['SK', 'Slovakia', '+421'], ['SI', 'Slovenia', '+386'],
  ['SB', 'Solomon Islands', '+677'], ['SO', 'Somalia', '+252'], ['ZA', 'South Africa', '+27'], ['KR', 'South Korea', '+82'],
  ['SS', 'South Sudan', '+211'], ['ES', 'Spain', '+34'], ['LK', 'Sri Lanka', '+94'], ['SD', 'Sudan', '+249'],
  ['SR', 'Suriname', '+597'], ['SE', 'Sweden', '+46'], ['CH', 'Switzerland', '+41'], ['SY', 'Syria', '+963'],
  ['TW', 'Taiwan', '+886'], ['TJ', 'Tajikistan', '+992'], ['TZ', 'Tanzania', '+255'], ['TH', 'Thailand', '+66'],
  ['TL', 'Timor-Leste', '+670'], ['TG', 'Togo', '+228'], ['TO', 'Tonga', '+676'], ['TT', 'Trinidad and Tobago', '+1-868'],
  ['TN', 'Tunisia', '+216'], ['TR', 'Türkiye', '+90'], ['TM', 'Turkmenistan', '+993'], ['TC', 'Turks and Caicos', '+1-649'],
  ['TV', 'Tuvalu', '+688'], ['UG', 'Uganda', '+256'], ['UA', 'Ukraine', '+380'], ['AE', 'UAE', '+971'],
  ['GB', 'United Kingdom', '+44'], ['US', 'United States', '+1'], ['UY', 'Uruguay', '+598'], ['UZ', 'Uzbekistan', '+998'],
  ['VU', 'Vanuatu', '+678'], ['VA', 'Vatican City', '+379'], ['VE', 'Venezuela', '+58'], ['VN', 'Vietnam', '+84'],
  ['VI', 'US Virgin Islands', '+1-340'], ['YE', 'Yemen', '+967'], ['ZM', 'Zambia', '+260'], ['ZW', 'Zimbabwe', '+263'],
];

function flag(iso: string) {
  return iso
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(0x1f1e6 + (c.charCodeAt(0) - 65)))
    .join('');
}

export interface CountryCode {
  iso: string;
  name: string;
  dial: string;
}

/** Country-code popover: flag + dial code, searchable (full international list). */
export default function CountryCodePicker({
  value,
  onChange,
}: {
  value: CountryCode;
  onChange: (c: CountryCode) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter(
      ([iso, name, dial]) => !q || name.toLowerCase().includes(q) || dial.includes(q) || iso.toLowerCase() === q,
    ).map(([iso, name, dial]) => ({ iso, name, dial }));
  }, [query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code ${value.dial} (${value.name}). Change country code`}
        className="flex h-full min-h-[48px] items-center gap-2 border-b border-[var(--line)] py-3 text-sm font-semibold text-ink transition-colors hover:border-brand-teal"
      >
        <span aria-hidden="true" className="text-base leading-none">{flag(value.iso)}</span>
        <span className="tabular-nums">{value.dial}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-ink-2 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute start-0 top-[calc(100%+8px)] z-30 w-64 overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-2xl">
          <div className="flex items-center gap-2 border-b border-[var(--line-soft)] px-3 py-2.5">
            <Search className="h-4 w-4 text-ink-2" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code"
              aria-label="Search countries"
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-2 focus:outline-none"
            />
          </div>
          <ul role="listbox" aria-label="Countries" className="max-h-60 overflow-y-auto py-1">
            {list.map((c) => (
              <li key={c.iso + c.dial}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.iso === value.iso && c.dial === value.dial}
                  onClick={() => {
                    onChange(c);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 px-3.5 py-2.5 text-start text-sm transition-colors hover:bg-paper',
                    c.iso === value.iso && c.dial === value.dial ? 'text-ink' : 'text-ink-2',
                  )}
                >
                  <span aria-hidden="true">{flag(c.iso)}</span>
                  <span className="flex-1">{c.name}</span>
                  <span className="tabular-nums text-ink-2">{c.dial}</span>
                  {c.iso === value.iso && c.dial === value.dial && <Check className="h-4 w-4 text-brand-blue-deep" />}
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-4 py-3 text-sm text-ink-2">No country matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
