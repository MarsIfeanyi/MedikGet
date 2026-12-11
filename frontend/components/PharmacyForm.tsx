"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { AREAS, type Pharmacy } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Exclude fields generated or managed by the backend.
export type PharmacyInput = Omit<
  Pharmacy,
  "id" | "ownerId" | "status" | "views" | "directionTaps" | "createdAt"
>;

interface PharmacyFormProps {
  initial?: Partial<PharmacyInput>;
  onSubmit: (values: PharmacyInput) => void;
  submitLabel: string;
}

type PharmacyFormState = {
  name: string;
  address: string;
  area: string;
  phone: string;
  licence: string;
  open: string;
  close: string;
  is24: boolean;
  lat: number;
  lng: number;
  doc: string;
};

export const PharmacyForm = ({ initial, onSubmit, submitLabel }: PharmacyFormProps) => {
  const [formData, setFormData] = useState<PharmacyFormState>({
    name: initial?.name ?? "",
    address: initial?.address ?? "",
    area: initial?.area ?? "Ikeja",
    phone: initial?.phone ?? "",
    licence: initial?.licence ?? "",
    open: initial?.hours?.open ?? "08:00",
    close: initial?.hours?.close ?? "21:00",
    is24: initial?.hours?.is24 ?? false,
    lat: initial?.lat ?? AREAS.Ikeja.lat,
    lng: initial?.lng ?? AREAS.Ikeja.lng,
    doc: "",
  });

  // Update text, number and select fields.
  const handleChange =
    (field: keyof PharmacyFormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = event.target;

      setFormData((prev) => ({
        ...prev,
        [field]: field === "lat" || field === "lng" ? Number(value) : value,
      }));
    };

  // Update the selected area and its default coordinates.
  const handleAreaChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const area = event.target.value;

    setFormData((prev) => ({
      ...prev,
      area,
      lat: AREAS[area].lat,
      lng: AREAS[area].lng,
    }));
  };

  // Handle the 24-hour operating option.
  const handle24HourChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      is24: event.target.checked,
    }));
  };

  // Handle licence document selection.
  const handleDocumentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    setFormData((prev) => ({
      ...prev,
      doc: file?.name ?? "",
    }));
  };

  // Submit pharmacy information.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const pharmacyData: PharmacyInput = {
      name: formData.name,
      address: formData.address,
      area: formData.area,
      phone: formData.phone,
      licence: formData.licence,
      lat: Number(formData.lat),
      lng: Number(formData.lng),
      hours: {
        open: formData.open,
        close: formData.close,
        is24: formData.is24,
      },
    };

    onSubmit(pharmacyData);
  };

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
      {/* Pharmacy name */}
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="pn">Pharmacy name</Label>
        <Input id="pn" required value={formData.name} onChange={handleChange("name")} />
      </div>

      {/* Street address */}
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="pa">Street address</Label>
        <Input id="pa" required value={formData.address} onChange={handleChange("address")} />
      </div>

      {/* Area */}
      <div className="space-y-1.5">
        <Label htmlFor="ar">Area</Label>
        <select
          id="ar"
          value={formData.area}
          onChange={handleAreaChange}
          className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
        >
          {Object.keys(AREAS).map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </div>

      {/* Phone number */}
      <div className="space-y-1.5">
        <Label htmlFor="ph">Phone</Label>
        <Input
          id="ph"
          required
          value={formData.phone}
          onChange={handleChange("phone")}
          placeholder="+234 ..."
        />
      </div>

      {/* Latitude */}
      <div className="space-y-1.5">
        <Label htmlFor="lat">Map pin latitude</Label>
        <Input
          id="lat"
          type="number"
          step="0.0001"
          value={formData.lat}
          onChange={handleChange("lat")}
        />
      </div>

      {/* Longitude */}
      <div className="space-y-1.5">
        <Label htmlFor="lng">Map pin longitude</Label>
        <Input
          id="lng"
          type="number"
          step="0.0001"
          value={formData.lng}
          onChange={handleChange("lng")}
        />
      </div>

      {/* Opening time */}
      <div className="space-y-1.5">
        <Label htmlFor="op">Opens</Label>
        <Input
          id="op"
          type="time"
          disabled={formData.is24}
          value={formData.open}
          onChange={handleChange("open")}
        />
      </div>

      {/* Closing time */}
      <div className="space-y-1.5">
        <Label htmlFor="cl">Closes</Label>
        <Input
          id="cl"
          type="time"
          disabled={formData.is24}
          value={formData.close}
          onChange={handleChange("close")}
        />
      </div>

      {/* 24-hour availability */}
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" checked={formData.is24} onChange={handle24HourChange} />
        Open 24 hours
      </label>

      {/* Pharmacy licence */}
      <div className="space-y-1.5">
        <Label htmlFor="li">PCN licence number</Label>
        <Input id="li" required value={formData.licence} onChange={handleChange("licence")} />
      </div>

      {/* Licence document - only required during registration */}
      {!initial && (
        <div className="space-y-1.5">
          <Label htmlFor="doc">Licence document</Label>
          <Input
            id="doc"
            type="file"
            accept=".pdf,image/*"
            required
            onChange={handleDocumentChange}
          />
        </div>
      )}

      {/* Submit button */}
      <div className="sm:col-span-2">
        <Button type="submit" variant="hero">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
