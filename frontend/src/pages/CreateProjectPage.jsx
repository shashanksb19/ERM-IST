import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronDown, Loader2, Plus, X, Check, ArrowRight } from "lucide-react"
import Navbar from "../components/Navbar"
import { createProject } from "../api/client"

const TEAM_MEMBERS = [
  "Colin Miller",
  "Niki Paille",
  "Sarah Miller",
  "John Davis",
  "Ankit Bansal",
  "Neeraj Nandurdikar",
]

const COUNTRIES = [
  "ANZ (Australia & New Zealand)",
  "Canada",
  "UK & Ireland",
  "North America (excl. Canada)",
  "Europe (excl. UK)",
  "Africa",
  "Middle East",
  "Asia Pacific",
  "Latin America",
  "Global / Multi-Region",
]

const INDUSTRIES = [
  "Mining",
  "Oil & Gas",
  "Renewables",
  "Infrastructure",
  "Agriculture",
  "Water & Utilities",
  "Chemicals",
  "Transportation",
  "Other",
]

const SUB_INDUSTRY_MAP = {
  Mining: ["Coal Mining", "Gold & Precious Metals", "Iron Ore", "Copper", "Other Minerals"],
  "Oil & Gas": ["Upstream Exploration", "Midstream Pipeline", "LNG", "Refining", "Offshore"],
  Renewables: ["Onshore Wind", "Offshore Wind", "Solar PV", "Hydropower", "Geothermal", "Battery Storage"],
  Infrastructure: ["Roads & Highways", "Rail", "Ports & Harbours", "Airports", "Water Supply"],
  Agriculture: ["Irrigated Crops", "Livestock", "Forestry", "Aquaculture"],
  "Water & Utilities": ["Desalination", "Wastewater", "Power Generation", "Transmission"],
  Chemicals: ["Petrochemicals", "Fertilisers", "Industrial Gases"],
  Transportation: ["Road Freight", "Rail Freight", "Maritime", "Aviation"],
  Other: [],
}

const PHASES = [
  "Pre-Construction",
  "Construction",
  "Operation",
  "Decommissioning",
  "Post-Closure",
  "Unplanned Events",
]

const INPUT_CLS =
  "bg-white border border-gray-200 text-[#0C3547] rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:border-[#00C898] focus:ring-1 focus:ring-[#00C898] placeholder:text-gray-400 transition-colors"

function SectionHeader({ title }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold text-[#0C3547] mb-4">{title}</h2>
      <div className="h-px bg-gray-100" />
    </div>
  )
}

function Field({ label, required, hint, children }) {
  return (
    <div>
      <label className="text-sm font-medium text-[#0C3547] mb-1.5 block">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400 mt-1.5">{hint}</p>}
    </div>
  )
}

function SelectInput({ value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLS + " appearance-none cursor-pointer pr-10"}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
    </div>
  )
}

function YesNoToggle({ value, onChange }) {
  return (
    <div className="flex gap-2">
      <button
        onClick={() => onChange(true)}
        className={`px-6 py-2 rounded-lg text-sm font-medium border transition-colors ${
          value === true
            ? "bg-[#00C898] border-[#00C898] text-white"
            : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"
        }`}
      >
        Yes
      </button>
      <button
        onClick={() => onChange(false)}
        className={`px-6 py-2 rounded-lg text-sm font-medium border transition-colors ${
          value === false
            ? "bg-[#1e3a2e] border-[#1e3a2e] text-white"
            : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"
        }`}
      >
        No
      </button>
    </div>
  )
}

function PhaseCard({ label, checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all select-none ${
        checked
          ? "border-[#00C898] bg-[#00C898]/5"
          : "border-gray-200 hover:border-gray-300 bg-white"
      }`}
    >
      <div
        className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all ${
          checked ? "bg-[#00C898] border-[#00C898]" : "border-gray-300 bg-white"
        }`}
      >
        {checked && <Check size={11} strokeWidth={3} className="text-white" />}
      </div>
      <span
        className={`text-sm font-medium transition-colors ${
          checked ? "text-[#00C898]" : "text-[#0C3547]"
        }`}
      >
        {label}
      </span>
    </div>
  )
}

export default function CreateProjectPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const today = new Date().toISOString().split("T")[0]

  // General Information
  const [projectNumber, setProjectNumber] = useState("")
  const [clientName, setClientName] = useState("")
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [sharepointUrl, setSharepointUrl] = useState("")

  // Key Dates
  const [dateOpen, setDateOpen] = useState(today)
  const [draftDue, setDraftDue] = useState("")
  const [filingDate, setFilingDate] = useState("")

  // Project Team
  const [pic, setPic] = useState("")
  const [pm, setPm] = useState("")
  const [esiaOwner, setEsiaOwner] = useState("")
  const [smes, setSmes] = useState([])

  // Classification
  const [country, setCountry] = useState("")
  const [industry, setIndustry] = useState("")
  const [subIndustry, setSubIndustry] = useState("")
  const [subIndustrySuggestOpen, setSubIndustrySuggestOpen] = useState(false)
  const [ifcFinancing, setIfcFinancing] = useState(false)

  // Workflow
  const [phases, setPhases] = useState({
    "Pre-Construction": false,
    Construction: true,
    Operation: true,
    Decommissioning: false,
    "Post-Closure": false,
    "Unplanned Events": false,
  })
  const [includeBaseline, setIncludeBaseline] = useState(true)
  const [syncReportBuilder, setSyncReportBuilder] = useState(false)

  function togglePhase(phase) {
    setPhases((prev) => ({ ...prev, [phase]: !prev[phase] }))
  }

  function addSme() {
    setSmes((prev) => [...prev, { name: "", discipline: "" }])
  }

  function removeSme(i) {
    setSmes((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateSme(i, field, value) {
    setSmes((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)))
  }

  function deriveJurisdiction(c) {
    return c === "Canada" ? "canada" : "international"
  }

  async function handleSubmit() {
    if (!projectNumber || !name || !pic || !pm || !esiaOwner || !country || !industry) {
      setError("Please fill in all required fields marked with *")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const selectedPhases = PHASES.filter((p) => phases[p])
      await createProject({
        name,
        project_number: projectNumber,
        client_name: clientName || null,
        sharepoint_url: sharepointUrl || null,
        country,
        jurisdiction: deriveJurisdiction(country),
        industry,
        sub_industry: subIndustry || null,
        description: description || null,
        date_open: dateOpen || null,
        draft_due: draftDue || null,
        filing_date: filingDate || null,
        pic_name: pic,
        pm_name: pm,
        ia_lead_name: esiaOwner,
        smes: smes.filter((s) => s.name || s.discipline),
        phases: selectedPhases,
        sync_to_report_builder: syncReportBuilder,
      })
      navigate("/dashboard")
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to create project.")
    } finally {
      setSubmitting(false)
    }
  }

  const subIndustrySuggestions = (SUB_INDUSTRY_MAP[industry] || []).filter(
    (s) => !subIndustry || s.toLowerCase().includes(subIndustry.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#F5F7F8] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[760px] w-full mx-auto px-6 pt-10 pb-20">
        {/* Page heading */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#0C3547] mb-2">New Project Setup</h1>
          <p className="text-sm text-gray-500">
            Complete the details below to initialize your project environment and workflow.
          </p>
        </div>

        {/* Single card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-8 space-y-10">

          {/* ── General Information ── */}
          <section>
            <SectionHeader title="General Information" />
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Project Number" required>
                  <input
                    value={projectNumber}
                    onChange={(e) => setProjectNumber(e.target.value)}
                    placeholder="e.g. 0612345"
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Client Name">
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client organisation name"
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <Field label="Project Name" required>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Coastal Wind Farm Development"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Project Description">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 300))}
                  rows={4}
                  placeholder="Enter a brief description of the project scope..."
                  className={INPUT_CLS + " resize-none"}
                />
                <div className="text-right text-xs text-gray-400 mt-1">
                  {description.length}/300
                </div>
              </Field>

              <Field
                label="Project SharePoint Site URL"
                hint="This URL will be used for document ingestion and AI-assisted data extraction."
              >
                <input
                  value={sharepointUrl}
                  onChange={(e) => setSharepointUrl(e.target.value)}
                  placeholder="https://ermgroup.sharepoint.com/sites/…"
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </section>

          {/* ── Key Project Dates ── */}
          <section>
            <SectionHeader title="Key Project Dates" />
            <div className="grid grid-cols-3 gap-4">
              <Field label="Date Open" required>
                <input
                  type="date"
                  value={dateOpen}
                  onChange={(e) => setDateOpen(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Draft Deliverable Date">
                <input
                  type="date"
                  value={draftDue}
                  onChange={(e) => setDraftDue(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Client Filing Date">
                <input
                  type="date"
                  value={filingDate}
                  onChange={(e) => setFilingDate(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </section>

          {/* ── Project Team ── */}
          <section>
            <SectionHeader title="Project Team" />
            <div className="space-y-4">
              <Field label="Partner in Charge / PIC" required>
                <SelectInput
                  value={pic}
                  onChange={setPic}
                  options={TEAM_MEMBERS}
                  placeholder="Select team member"
                />
              </Field>
              <Field label="Project Manager / PM" required>
                <SelectInput
                  value={pm}
                  onChange={setPm}
                  options={TEAM_MEMBERS}
                  placeholder="Select team member"
                />
              </Field>
              <Field label="ESIA Owner / IA Lead" required>
                <SelectInput
                  value={esiaOwner}
                  onChange={setEsiaOwner}
                  options={TEAM_MEMBERS}
                  placeholder="Select team member"
                />
              </Field>

              {/* SMEs */}
              <div>
                <p className="text-sm font-semibold text-[#0C3547] mb-1">Subject Matter Experts (SMEs)</p>
                <div className="border border-gray-200 rounded-xl p-4">
                  <p className="text-sm text-gray-400 italic mb-3">
                    Assign SMEs to specific disciplines for the impact assessment workflow.
                  </p>

                  {smes.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {smes.map((sme, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            value={sme.name}
                            onChange={(e) => updateSme(i, "name", e.target.value)}
                            placeholder="SME name"
                            className={INPUT_CLS + " flex-1"}
                          />
                          <input
                            value={sme.discipline}
                            onChange={(e) => updateSme(i, "discipline", e.target.value)}
                            placeholder="Discipline (e.g. Ecology, Air Quality)"
                            className={INPUT_CLS + " flex-1"}
                          />
                          <div
                            onClick={() => removeSme(i)}
                            className="p-2 text-gray-400 hover:text-red-500 cursor-pointer rounded-lg transition-colors"
                          >
                            <X size={16} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    onClick={addSme}
                    className="flex items-center gap-2 text-sm text-gray-500 border border-gray-200 bg-gray-50 hover:bg-gray-100 rounded-lg px-4 py-2.5 cursor-pointer transition-colors w-fit select-none"
                  >
                    <Plus size={15} />
                    Add SME &amp; Discipline
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── Classification & Methodology ── */}
          <section>
            <SectionHeader title="Classification & Methodology" />
            <div className="space-y-5">
              <Field label="Country / Location" required>
                <SelectInput
                  value={country}
                  onChange={(v) => { setCountry(v) }}
                  options={COUNTRIES}
                  placeholder="Select country or region"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="ERM Industry" required>
                  <SelectInput
                    value={industry}
                    onChange={(v) => { setIndustry(v); setSubIndustry("") }}
                    options={INDUSTRIES}
                    placeholder="Select industry"
                  />
                </Field>
                <Field label="Sub-Industry" hint="Start typing to see suggestions.">
                  <div className="relative">
                    <input
                      value={subIndustry}
                      onChange={(e) => { setSubIndustry(e.target.value); setSubIndustrySuggestOpen(true) }}
                      onFocus={() => setSubIndustrySuggestOpen(true)}
                      onBlur={() => setTimeout(() => setSubIndustrySuggestOpen(false), 150)}
                      placeholder={industry ? "e.g. Offshore Wind" : "Select industry first"}
                      disabled={!industry}
                      className={INPUT_CLS + (!industry ? " opacity-50 cursor-not-allowed" : "")}
                    />
                    {subIndustrySuggestOpen && subIndustrySuggestions.length > 0 && (
                      <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg">
                        {subIndustrySuggestions.map((s) => (
                          <div
                            key={s}
                            onMouseDown={() => { setSubIndustry(s); setSubIndustrySuggestOpen(false) }}
                            className="px-4 py-2.5 text-sm text-[#0C3547] hover:bg-gray-50 cursor-pointer"
                          >
                            {s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Field>
              </div>

              <Field label="Is this IA Required for International Financing?" required>
                <YesNoToggle value={ifcFinancing} onChange={setIfcFinancing} />
              </Field>
            </div>
          </section>

          {/* ── Workflow Configuration ── */}
          <section>
            <SectionHeader title="Workflow Configuration" />

            {/* Project Phases */}
            <div className="mb-7">
              <p className="text-sm font-semibold text-[#0C3547] mb-1">Project Phases</p>
              <p className="text-sm text-gray-500 mb-4">
                Select all lifecycle stages that will be assessed for impact significance.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {PHASES.map((phase) => (
                  <PhaseCard
                    key={phase}
                    label={phase}
                    checked={phases[phase]}
                    onChange={() => togglePhase(phase)}
                  />
                ))}
              </div>
            </div>

            {/* Optional Sections */}
            <div>
              <p className="text-sm font-semibold text-[#0C3547] mb-4">Optional Sections</p>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-sm text-[#0C3547] mb-3">Include Baseline Section?</p>
                  <YesNoToggle value={includeBaseline} onChange={setIncludeBaseline} />
                </div>
                <div>
                  <p className="text-sm text-[#0C3547] mb-3">Sync to Report Builder?</p>
                  <YesNoToggle value={syncReportBuilder} onChange={setSyncReportBuilder} />
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                    When enabled, this project's outputs are automatically pushed to the ERM Report Builder for document generation.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          {/* ── Actions ── */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
            <div
              onClick={() => navigate("/dashboard")}
              className="px-5 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-xl cursor-pointer hover:border-gray-400 hover:text-[#0C3547] transition-colors select-none"
            >
              Cancel
            </div>
            <div
              onClick={handleSubmit}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#00C898] hover:bg-[#00b386] text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors select-none shadow-sm"
            >
              {submitting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <ArrowRight size={15} />
              )}
              {submitting ? "Generating…" : "Generate Project"}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
