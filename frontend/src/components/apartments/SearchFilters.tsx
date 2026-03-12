import { useSearchParams } from 'react-router-dom';
import type { PropertyType } from '../../types/domain';
import { PROPERTY_TYPE_LABELS } from '../../types/domain';

const AMENITY_OPTIONS = [
  { key: 'wifi',             label: 'WiFi' },
  { key: 'washingMachine',   label: 'Washing machine' },
  { key: 'dryer',            label: 'Dryer' },
  { key: 'dishwasher',       label: 'Dishwasher' },
  { key: 'kitchen',          label: 'Kitchen' },
  { key: 'heating',          label: 'Heating' },
  { key: 'airConditioning',  label: 'Air conditioning' },
  { key: 'tv',               label: 'TV' },
  { key: 'privateBathroom',  label: 'Private bathroom' },
  { key: 'cleaningService',  label: 'Cleaning service' },
  { key: 'tvFee',            label: 'TV fee included' },
] as const;

const PROPERTY_TYPES: PropertyType[] = ['SHARED_ROOM', 'PRIVATE_ROOM', 'STUDIO', 'APARTMENT'];

/**
 * SearchFilters — renders all filter controls for the listing page.
 *
 * Teaching note — no local state for filter values:
 *   Each input reads its current value from useSearchParams() (the URL).
 *   Each onChange handler calls setSearchParams to update a single param.
 *   The URL is the single source of truth; no useState<filters> needed.
 *
 * Teaching note — why we use setSearchParams in functional update form:
 *   setSearchParams(prev => { next = new URLSearchParams(prev); ... })
 *   preserves all existing params while only changing the targeted one.
 *   Without this pattern, changing City would wipe the Price filter.
 */
export default function SearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ── Helpers ──────────────────────────────────────────────────────────────

  const get = (key: string) => searchParams.get(key) ?? '';

  const set = (key: string, value: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      next.delete('page'); // reset to page 0 on any filter change
      return next;
    });
  };

  const toggle = (key: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (next.get(key) === 'true') {
        next.delete(key);
      } else {
        next.set(key, 'true');
      }
      next.delete('page');
      return next;
    });
  };

  // ── Property type multi-select ────────────────────────────────────────────

  const selectedTypes = searchParams.getAll('propertyType') as PropertyType[];

  const togglePropertyType = (pt: PropertyType) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.delete('propertyType');
      const already = prev.getAll('propertyType');
      const updated = already.includes(pt)
        ? already.filter(v => v !== pt)
        : [...already, pt];
      updated.forEach(v => next.append('propertyType', v));
      next.delete('page');
      return next;
    });
  };

  // ── Amenities multi-select ────────────────────────────────────────────────

  const selectedAmenities = (get('amenities') || '').split(',').filter(Boolean);

  const toggleAmenity = (key: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      const current = (prev.get('amenities') || '').split(',').filter(Boolean);
      const updated = current.includes(key)
        ? current.filter(k => k !== key)
        : [...current, key];
      if (updated.length) {
        next.set('amenities', updated.join(','));
      } else {
        next.delete('amenities');
      }
      next.delete('page');
      return next;
    });
  };

  return (
    <aside className="search-filters" aria-label="Search filters">

      {/* ── Location ──────────────────────────────────────────────────── */}
      <section className="filter-section">
        <h3>Location</h3>
        <label htmlFor="sf-city">City</label>
        <input
          id="sf-city"
          type="text"
          placeholder="e.g. Munich"
          value={get('city')}
          onChange={e => set('city', e.target.value)}
        />
        <label htmlFor="sf-area">Area / District</label>
        <input
          id="sf-area"
          type="text"
          placeholder="e.g. Schwabing"
          value={get('area')}
          onChange={e => set('area', e.target.value)}
        />
      </section>

      {/* ── Price ─────────────────────────────────────────────────────── */}
      <section className="filter-section">
        <h3>Price (€/month)</h3>
        <div className="filter-row">
          <label htmlFor="sf-minRent">Min</label>
          <input
            id="sf-minRent"
            type="number"
            min={0}
            placeholder="0"
            value={get('minRent')}
            onChange={e => set('minRent', e.target.value)}
          />
          <label htmlFor="sf-maxRent">Max</label>
          <input
            id="sf-maxRent"
            type="number"
            min={0}
            placeholder="any"
            value={get('maxRent')}
            onChange={e => set('maxRent', e.target.value)}
          />
        </div>
      </section>

      {/* ── Property type ─────────────────────────────────────────────── */}
      <section className="filter-section">
        <fieldset>
          <legend>Property type</legend>
          {PROPERTY_TYPES.map(pt => (
            <label key={pt} className="checkbox-label">
              <input
                type="checkbox"
                checked={selectedTypes.includes(pt)}
                onChange={() => togglePropertyType(pt)}
              />
              {PROPERTY_TYPE_LABELS[pt]}
            </label>
          ))}
        </fieldset>
      </section>

      {/* ── Availability ──────────────────────────────────────────────── */}
      <section className="filter-section">
        <h3>Availability</h3>
        <label htmlFor="sf-availableFrom">Move in from</label>
        <input
          id="sf-availableFrom"
          type="date"
          value={get('availableFrom')}
          onChange={e => set('availableFrom', e.target.value)}
        />
        <label htmlFor="sf-availableUntil">Move out by</label>
        <input
          id="sf-availableUntil"
          type="date"
          value={get('availableUntil')}
          onChange={e => set('availableUntil', e.target.value)}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={searchParams.get('timeslotType') === 'FLEXIBLE'}
            onChange={() => {
              setSearchParams(prev => {
                const next = new URLSearchParams(prev);
                if (prev.get('timeslotType') === 'FLEXIBLE') {
                  next.delete('timeslotType');
                } else {
                  next.set('timeslotType', 'FLEXIBLE');
                }
                next.delete('page');
                return next;
              });
            }}
          />
          Flexible dates only
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={searchParams.get('excludeShortTerm') === 'true'}
            onChange={() => toggle('excludeShortTerm')}
          />
          Exclude short-term stays (&lt; 4 weeks)
        </label>
      </section>

      {/* ── Capacity ──────────────────────────────────────────────────── */}
      <section className="filter-section">
        <h3>Capacity</h3>
        <label htmlFor="sf-minRooms">Min rooms</label>
        <input
          id="sf-minRooms"
          type="number"
          min={1}
          value={get('minRooms')}
          onChange={e => set('minRooms', e.target.value)}
        />
        <label htmlFor="sf-minSingleBeds">Min single beds</label>
        <input
          id="sf-minSingleBeds"
          type="number"
          min={0}
          value={get('minSingleBeds')}
          onChange={e => set('minSingleBeds', e.target.value)}
        />
        <label htmlFor="sf-minDoubleBeds">Min double beds</label>
        <input
          id="sf-minDoubleBeds"
          type="number"
          min={0}
          value={get('minDoubleBeds')}
          onChange={e => set('minDoubleBeds', e.target.value)}
        />
        <label htmlFor="sf-minPersons">Sleeps at least</label>
        <input
          id="sf-minPersons"
          type="number"
          min={1}
          value={get('minPersons')}
          onChange={e => set('minPersons', e.target.value)}
        />
      </section>

      {/* ── More filters ──────────────────────────────────────────────── */}
      <section className="filter-section">
        <h3>More</h3>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={searchParams.get('furnished') === 'true'}
            onChange={() => toggle('furnished')}
          />
          Furnished
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={searchParams.get('petsAllowed') === 'true'}
            onChange={() => toggle('petsAllowed')}
          />
          Pets allowed
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={searchParams.get('excludeExchange') === 'true'}
            onChange={() => toggle('excludeExchange')}
          />
          Exclude exchange offers
        </label>
      </section>

      {/* ── Amenities ─────────────────────────────────────────────────── */}
      <section className="filter-section">
        <details>
          <summary><strong>Amenities</strong></summary>
          <fieldset className="amenities-fieldset">
            <legend className="sr-only">Amenities</legend>
            {AMENITY_OPTIONS.map(({ key, label }) => (
              <label key={key} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(key)}
                  onChange={() => toggleAmenity(key)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </details>
      </section>

    </aside>
  );
}
