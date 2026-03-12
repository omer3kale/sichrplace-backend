import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../services/authService';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface FormState {
  title: string;
  description: string;
  streetName: string;
  houseNumber: string;
  city: string;
  postalCode: string;
  stateName: string;
  country: string;
  coldRent: string;
  warmUtilities: string;
  coldUtilities: string;
  totalRent: string;
  deposit: string;
  rooms: string;
  size: string;
  floor: string;
  totalFloors: string;
  furnished: boolean;
  petsAllowed: boolean;
  smokingAllowed: boolean;
  parkingAvailable: boolean;
  balcony: boolean;
  elevator: boolean;
  wheelchairAccessible: boolean;
  availableFromAt: string;
  availableUntilAt: string;
}

const INITIAL: FormState = {
  title: '', description: '', streetName: '', houseNumber: '',
  city: '', postalCode: '', stateName: '', country: 'DE',
  coldRent: '', warmUtilities: '', coldUtilities: '', totalRent: '', deposit: '',
  rooms: '', size: '', floor: '', totalFloors: '',
  furnished: false, petsAllowed: false, smokingAllowed: false,
  parkingAvailable: false, balcony: false, elevator: false, wheelchairAccessible: false,
  availableFromAt: '', availableUntilAt: '',
};

export default function CreateListingForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleText(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleCheck(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: checked }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const body = {
      title: form.title,
      description: form.description || undefined,
      streetName: form.streetName,
      houseNumber: form.houseNumber,
      city: form.city,
      postalCode: form.postalCode,
      stateName: form.stateName || undefined,
      country: form.country,
      coldRent: parseFloat(form.coldRent),
      warmUtilities: parseFloat(form.warmUtilities),
      coldUtilities: parseFloat(form.coldUtilities),
      totalRent: parseFloat(form.totalRent),
      deposit: parseFloat(form.deposit),
      rooms: parseInt(form.rooms, 10),
      size: parseFloat(form.size),
      floor: form.floor ? parseInt(form.floor, 10) : undefined,
      totalFloors: form.totalFloors ? parseInt(form.totalFloors, 10) : undefined,
      furnished: form.furnished,
      petsAllowed: form.petsAllowed,
      smokingAllowed: form.smokingAllowed,
      parkingAvailable: form.parkingAvailable,
      balcony: form.balcony,
      elevator: form.elevator,
      wheelchairAccessible: form.wheelchairAccessible,
      availableFromAt: form.availableFromAt ? new Date(form.availableFromAt).toISOString() : undefined,
      availableUntilAt: form.availableUntilAt ? new Date(form.availableUntilAt).toISOString() : undefined,
    };

    try {
      const res = await authFetch(`${API_BASE}/api/apartments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        setError(msg || `Server error ${res.status}`);
        return;
      }
      navigate('/dashboard/landlord');
    } catch {
      setError('Network error – please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="create-listing-form" onSubmit={handleSubmit} noValidate>
      <h2 className="create-listing-title"><i className="fa fa-plus-circle" /> New Listing</h2>

      {error && <p className="create-listing-error"><i className="fa fa-exclamation-circle" /> {error}</p>}

      <fieldset className="create-listing-fieldset">
        <legend>Basic Info</legend>
        <label>
          Title *
          <input name="title" value={form.title} onChange={handleText} required maxLength={200} />
        </label>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={handleText} rows={3} maxLength={2000} />
        </label>
      </fieldset>

      <fieldset className="create-listing-fieldset">
        <legend>Address</legend>
        <div className="create-listing-row">
          <label>
            Street *
            <input name="streetName" value={form.streetName} onChange={handleText} required maxLength={200} />
          </label>
          <label>
            Number *
            <input name="houseNumber" value={form.houseNumber} onChange={handleText} required maxLength={20} />
          </label>
        </div>
        <div className="create-listing-row">
          <label>
            City *
            <input name="city" value={form.city} onChange={handleText} required maxLength={100} />
          </label>
          <label>
            Postal Code *
            <input name="postalCode" value={form.postalCode} onChange={handleText} required maxLength={20} />
          </label>
        </div>
        <div className="create-listing-row">
          <label>
            State / Province
            <input name="stateName" value={form.stateName} onChange={handleText} maxLength={100} />
          </label>
          <label>
            Country (ISO 2) *
            <input name="country" value={form.country} onChange={handleText} required maxLength={2} minLength={2} />
          </label>
        </div>
      </fieldset>

      <fieldset className="create-listing-fieldset">
        <legend>Pricing (EUR)</legend>
        <div className="create-listing-row">
          <label>
            Cold Rent (Kaltmiete) *
            <input name="coldRent" type="number" min="0.01" step="0.01" value={form.coldRent} onChange={handleText} required />
          </label>
          <label>
            Warm Utilities (Nebenkosten warm) *
            <input name="warmUtilities" type="number" min="0" step="0.01" value={form.warmUtilities} onChange={handleText} required />
          </label>
        </div>
        <div className="create-listing-row">
          <label>
            Cold Utilities (Nebenkosten kalt) *
            <input name="coldUtilities" type="number" min="0" step="0.01" value={form.coldUtilities} onChange={handleText} required />
          </label>
          <label>
            Total Rent (Warmmiete) *
            <input name="totalRent" type="number" min="0.01" step="0.01" value={form.totalRent} onChange={handleText} required />
          </label>
        </div>
        <label>
          Deposit (Kaution) *
          <input name="deposit" type="number" min="0" step="0.01" value={form.deposit} onChange={handleText} required />
        </label>
      </fieldset>

      <fieldset className="create-listing-fieldset">
        <legend>Physical Details</legend>
        <div className="create-listing-row">
          <label>
            Rooms *
            <input name="rooms" type="number" min="1" value={form.rooms} onChange={handleText} required />
          </label>
          <label>
            Size (m²) *
            <input name="size" type="number" min="1" step="0.5" value={form.size} onChange={handleText} required />
          </label>
        </div>
        <div className="create-listing-row">
          <label>
            Floor
            <input name="floor" type="number" value={form.floor} onChange={handleText} />
          </label>
          <label>
            Total Floors
            <input name="totalFloors" type="number" min="1" value={form.totalFloors} onChange={handleText} />
          </label>
        </div>
      </fieldset>

      <fieldset className="create-listing-fieldset">
        <legend>Features</legend>
        <div className="create-listing-checks">
          {(
            [
              ['furnished',          'Furnished'],
              ['petsAllowed',        'Pets Allowed'],
              ['smokingAllowed',     'Smoking Allowed'],
              ['parkingAvailable',   'Parking Available'],
              ['balcony',            'Balcony'],
              ['elevator',           'Elevator'],
              ['wheelchairAccessible','Wheelchair Accessible'],
            ] as [keyof FormState, string][]
          ).map(([key, label]) => (
            <label key={key} className="create-listing-check-label">
              <input
                type="checkbox"
                name={key}
                checked={form[key] as boolean}
                onChange={handleCheck}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="create-listing-fieldset">
        <legend>Availability</legend>
        <div className="create-listing-row">
          <label>
            Available From *
            <input name="availableFromAt" type="date" value={form.availableFromAt} onChange={handleText} required />
          </label>
          <label>
            Available Until
            <input name="availableUntilAt" type="date" value={form.availableUntilAt} onChange={handleText} />
          </label>
        </div>
      </fieldset>

      <div className="create-listing-actions">
        <button type="button" className="create-listing-cancel-btn" onClick={() => navigate('/dashboard/landlord')}>
          Cancel
        </button>
        <button type="submit" className="create-listing-submit-btn" disabled={submitting}>
          {submitting ? <><i className="fa fa-spinner fa-spin" /> Saving…</> : 'Create Listing'}
        </button>
      </div>
    </form>
  );
}
