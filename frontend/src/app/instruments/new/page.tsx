"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Scale, ArrowLeft, Save, AlertCircle } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function NewInstrumentPage() {
  const router = useRouter();
  const [manufacturers, setManufacturers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    model: "AWS-500-Plus",
    serial_number: `AWS-SN-${Math.floor(1000 + Math.random() * 9000)}`,
    manufacturer_id: "",
    accuracy_class: "CLASS_III",
    max_capacity: 500.0,
    min_capacity: 2.0,
    verification_scale_interval: 0.1,
    display_resolution: 0.1,
    tare_capacity: 150.0,
    unit: "kg",
    platform_type: "Flat Rectangular Platter",
    platform_dimensions: "500 x 500 mm",
    load_cell_model: "LC-AWS-500K",
    load_cell_batch: "LC-BATCH-18",
    firmware_version: "v2.4.1",
    pcb_version: "REV-C3",
    production_line: "Line-1",
    production_station: "Station-3",
    notes: "New production instrument for pattern verification."
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.listManufacturers().then((mfgs) => {
      setManufacturers(mfgs);
      if (mfgs.length > 0) {
        setFormData((prev) => ({ ...prev, manufacturer_id: mfgs[0].id }));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.createInstrument(formData);
      router.push(`/instruments/${created.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create instrument");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/instruments"
          className="p-1.5 rounded-md bg-white border border-[#CAD5E2] text-[#52647A] hover:text-[#172235] transition-colors shadow-subtle"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-sm font-bold text-[#172235] uppercase tracking-wider flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#2563EB]" />
            Register Digital Instrument Passport
          </h1>
          <div className="text-[10.5px] text-[#52647A]">
            Create an immutable OIML R 76 digital instrument passport record.
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FDECEC] text-[#C94B4B] text-xs rounded-md border border-[#FCA5A5] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#C94B4B] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="panel-card p-5 space-y-5 text-xs bg-white border-[#CAD5E2]">
        {/* Section 1 */}
        <div>
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A] mb-2.5">
            1. Identity &amp; Manufacturer
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Model Name *</label>
              <input
                type="text"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full metra-input font-semibold"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Serial Number *</label>
              <input
                type="text"
                required
                value={formData.serial_number}
                onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                className="w-full metra-input font-mono font-semibold"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Manufacturer *</label>
              <select
                value={formData.manufacturer_id}
                onChange={(e) => setFormData({ ...formData, manufacturer_id: e.target.value })}
                className="w-full metra-select"
              >
                {manufacturers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.country})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="border-t border-[#EDF2F7] pt-4">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A] mb-2.5">
            2. Metrological Parameters (OIML R 76 Table 3)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Accuracy Class</label>
              <select
                value={formData.accuracy_class}
                onChange={(e) => setFormData({ ...formData, accuracy_class: e.target.value })}
                className="w-full metra-select font-mono font-semibold text-[#2563EB]"
              >
                <option value="CLASS_I">Class I (Special)</option>
                <option value="CLASS_II">Class II (High)</option>
                <option value="CLASS_III">Class III (Medium)</option>
                <option value="CLASS_IIII">Class IIII (Ordinary)</option>
              </select>
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Max Capacity</label>
              <input
                type="number"
                step="any"
                required
                value={formData.max_capacity}
                onChange={(e) => setFormData({ ...formData, max_capacity: parseFloat(e.target.value) || 0 })}
                className="w-full metra-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Min Capacity</label>
              <input
                type="number"
                step="any"
                value={formData.min_capacity}
                onChange={(e) => setFormData({ ...formData, min_capacity: parseFloat(e.target.value) || 0 })}
                className="w-full metra-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Scale Interval (e)</label>
              <input
                type="number"
                step="any"
                required
                value={formData.verification_scale_interval}
                onChange={(e) => setFormData({ ...formData, verification_scale_interval: parseFloat(e.target.value) || 0 })}
                className="w-full metra-input font-mono font-semibold text-[#2563EB]"
              />
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="border-t border-[#EDF2F7] pt-4">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52647A] mb-2.5">
            3. Hardware &amp; Batch Traceability
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Load Cell Model</label>
              <input
                type="text"
                value={formData.load_cell_model}
                onChange={(e) => setFormData({ ...formData, load_cell_model: e.target.value })}
                className="w-full metra-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Load Cell Batch</label>
              <input
                type="text"
                value={formData.load_cell_batch}
                onChange={(e) => setFormData({ ...formData, load_cell_batch: e.target.value })}
                className="w-full metra-input font-mono font-semibold text-[#D89018]"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Firmware Version</label>
              <input
                type="text"
                value={formData.firmware_version}
                onChange={(e) => setFormData({ ...formData, firmware_version: e.target.value })}
                className="w-full metra-input font-mono font-semibold text-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[#52647A] font-semibold mb-1">Production Station</label>
              <input
                type="text"
                value={formData.production_station}
                onChange={(e) => setFormData({ ...formData, production_station: e.target.value })}
                className="w-full metra-input"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#EDF2F7]">
          <Link
            href="/instruments"
            className="px-4 py-2 rounded-md border border-[#CAD5E2] bg-[#F6F8FA] hover:bg-[#EDF2F7] text-[#52647A] font-semibold text-xs transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm hover:scale-[1.02]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{submitting ? "Registering..." : "Save Passport"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
