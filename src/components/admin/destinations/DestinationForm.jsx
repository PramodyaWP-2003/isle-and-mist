
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Save,
  ArrowLeft,
  Image,
  AlertCircle,
  LoaderCircle,
  MapPin,
  Info,
  Settings,
} from "lucide-react";

import {
  initialDestinationForm,
  destinationCategories,
  destinationExperienceOptions,
  destinationStatusOptions,
} from "../../../data/adminDestinationData";

import {
  generateDestinationSlug,
  validateDestinationForm,
  normalizeDestinationForm,
} from "../../../utils/destinationFormValidation";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-primary outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/10";

function FormField({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  multiline = false,
  required = false,
  readOnly = false,
  ...props
}) {
  const Field = multiline ? "textarea" : "input";

  return (
    <div>

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-primary"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}

      </label>

      <Field
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${name}-error` : undefined
        }
        className={`${inputClass} ${
          error ? "border-red-400" : ""
        } ${readOnly ? "bg-gray-50 text-muted" : ""}`}
        {...(!multiline ? { type } : {})}
        {...props}
      />

      {error && (
        <p
          id={`${name}-error`}
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}

    </div>
  );
}

function FormSection({
  title,
  description,
  icon: Icon,
  children,
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

      <div className="mb-6 flex items-start gap-3">

        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Icon size={22} />
        </div>

        <div>

          <h3 className="font-heading text-xl font-semibold text-primary">
            {title}
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            {description}
          </p>

        </div>

      </div>

      {children}

    </section>
  );
}

function CoverPreview({ url }) {
  const [failed, setFailed] = useState(false);

  let valid;

  try {
    valid = new URL(url).protocol === "https:";
  } catch {
    valid = false;
  }

  return (
    <div className="relative mt-5 flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gray-200 bg-cream">

      <div className="text-center">

        <Image
          size={35}
          className="mx-auto mb-3 text-secondary"
        />

        <p className="text-sm text-muted">
          {failed
            ? "Image could not be loaded"
            : "Cover image preview"}
        </p>

      </div>

      {valid && !failed && (
        <img
          src={url}
          alt="Destination cover preview"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}

    </div>
  );
}

function DestinationForm({
  initialValues = initialDestinationForm,
  onSubmit,
  mode = "create",
  managedCover = false,
}) {
  const [values, setValues] = useState(
    () => ({
      ...initialDestinationForm,
      ...initialValues,
    })
  );

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  const [manualSlug, setManualSlug] = useState(false);

  const editing = mode === "edit";

  function updateField(name, value) {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setSubmitError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "name" && !editing && !manualSlug) {
      setValues((previous) => ({
        ...previous,
        name: value,
        slug: generateDestinationSlug(value),
      }));

      setErrors((previous) => ({
        ...previous,
        name: undefined,
        slug: undefined,
      }));

      setSubmitError("");

      return;
    }

    if (name === "slug") {
      setManualSlug(true);
    }

    updateField(name, value);
  }

  function toggleExperience(experience) {
    const selected = values.experiences.includes(experience);

    updateField(
      "experiences",
      selected
        ? values.experiences.filter(
            (item) => item !== experience
          )
        : [...values.experiences, experience]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSubmitError("");

    const validationErrors =
      validateDestinationForm(values);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmitError(
        "Please correct the highlighted form fields."
      );

      return;
    }

    try {
      setSaving(true);

      const normalizedValues =
        normalizeDestinationForm(values);

      await onSubmit(normalizedValues);

    } catch (error) {
      setSubmitError(
        error.message || "Unable to save destination."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">

      <Link
        to="/admin/destinations"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
      >
        <ArrowLeft size={18} />
        Back to Destinations
      </Link>

      <div>

        <h2 className="font-heading text-3xl font-semibold text-primary">
          {editing
            ? "Edit Destination"
            : "Add New Destination"}
        </h2>

        <p className="mt-2 text-sm text-muted">
          {editing
            ? "Update the destination information below."
            : "Create a new Sri Lankan travel destination."}
        </p>

      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >

        <fieldset
          disabled={saving}
          className="min-w-0 space-y-6"
        >

          {/* Basic Information */}

          <FormSection
            title="Basic Information"
            description="Main information displayed on destination pages."
            icon={MapPin}
          >

            <div className="grid gap-5 md:grid-cols-2">

              <FormField
                label="Destination Name"
                name="name"
                value={values.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="Nuwara Eliya"
                maxLength={100}
                required
              />

              <FormField
                label="URL Slug"
                name="slug"
                value={values.slug}
                onChange={handleChange}
                error={errors.slug}
                placeholder="nuwara-eliya"
                maxLength={120}
                readOnly={editing}
                required
              />

              <FormField
                label="Location"
                name="location"
                value={values.location}
                onChange={handleChange}
                error={errors.location}
                placeholder="Central Province, Sri Lanka"
                maxLength={150}
                required
              />

              <div>

                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-primary"
                >
                  Category *
                </label>

                <select
                  id="category"
                  name="category"
                  value={values.category}
                  onChange={handleChange}
                  className={inputClass}
                >

                  {destinationCategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}

                </select>

                {errors.category && (
                  <p className="mt-2 text-xs text-red-600">
                    {errors.category}
                  </p>
                )}

              </div>

            </div>

            <div className="mt-5 space-y-5">

              <FormField
                label="Short Description"
                name="description"
                value={values.description}
                onChange={handleChange}
                error={errors.description}
                placeholder="Write a short introduction..."
                multiline
                rows={4}
                maxLength={500}
                required
              />

              <p className="text-right text-xs text-muted">
                {values.description.length}/500 characters
              </p>

              <FormField
                label="Detailed Overview"
                name="overview"
                value={values.overview}
                onChange={handleChange}
                error={errors.overview}
                placeholder="Describe the destination in detail..."
                multiline
                rows={7}
                maxLength={5000}
              />

            </div>

          </FormSection>

          {/* Cover Image */}

          <FormSection
            title="Cover Image"
            description={
              managedCover
                ? "This image is managed by Supabase Storage. Use Media Management to replace or remove it."
                : "Use an HTTPS image URL, or save the destination and upload an image through Media Management."
            }
            icon={Image}
          >

            <FormField
              label="Cover Image URL"
              name="cover_image_url"
              type="url"
              value={values.cover_image_url}
              onChange={handleChange}
              error={errors.cover_image_url}
              placeholder="https://example.com/destination.jpg"
              readOnly={managedCover}
            />

            <CoverPreview
              key={values.cover_image_url}
              url={values.cover_image_url}
            />

          </FormSection>

          {/* Travel Information */}

          <FormSection
            title="Travel Information"
            description="Help travelers plan their visit."
            icon={Info}
          >

            <div className="grid gap-5 md:grid-cols-2">

              <FormField
                label="Best Time to Visit"
                name="best_time"
                value={values.best_time}
                onChange={handleChange}
                placeholder="December to April"
              />

              <FormField
                label="Suggested Stay"
                name="suggested_stay"
                value={values.suggested_stay}
                onChange={handleChange}
                placeholder="2–3 days"
              />

              <FormField
                label="Climate"
                name="climate"
                value={values.climate}
                onChange={handleChange}
                placeholder="Cool and misty"
              />

              <FormField
                label="Destination Type"
                name="destination_type"
                value={values.destination_type}
                onChange={handleChange}
                placeholder="Hill Country"
              />

              <FormField
                label="Transport"
                name="transport"
                value={values.transport}
                onChange={handleChange}
                placeholder="Train, bus or private vehicle"
              />

              <FormField
                label="Estimated Budget"
                name="budget"
                value={values.budget}
                onChange={handleChange}
                placeholder="$30–$60 per day"
              />

              <FormField
                label="Rating"
                name="rating"
                type="number"
                value={values.rating}
                onChange={handleChange}
                error={errors.rating}
                min="0"
                max="5"
                step="0.1"
                required
              />

              <FormField
                label="Perfect For"
                name="perfect_for"
                value={values.perfect_for}
                onChange={handleChange}
                placeholder="Families, Couples, Nature Lovers"
              />

            </div>

            <p className="mt-3 text-xs text-muted">
              Separate Perfect For values using commas.
              The rating is an editorial value, not a verified user-review average.
            </p>

            <div className="mt-7">

              <p className="mb-3 text-sm font-medium text-primary">
                Available Experiences
              </p>

              <div className="flex flex-wrap gap-3">

                {destinationExperienceOptions.map(
                  (experience) => {
                    const selected =
                      values.experiences.includes(experience);

                    return (
                      <button
                        key={experience}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          toggleExperience(experience)
                        }
                        className={`rounded-full border px-4 py-2 text-sm transition ${
                          selected
                            ? "border-primary bg-primary text-white"
                            : "border-gray-200 bg-white text-muted hover:border-secondary"
                        }`}
                      >
                        {experience}
                      </button>
                    );
                  }
                )}

              </div>

              {errors.experiences && (
                <p className="mt-2 text-xs text-red-600">
                  {errors.experiences}
                </p>
              )}

            </div>

          </FormSection>

          {/* Publication Settings */}

          <FormSection
            title="Publication Settings"
            description="Control the destination publication and featured status."
            icon={Settings}
          >

            <div className="grid gap-5 md:grid-cols-2">

              <div>

                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium text-primary"
                >
                  Publication Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  className={inputClass}
                >

                  {destinationStatusOptions.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}

                </select>

                {errors.status && (
                  <p className="mt-2 text-xs text-red-600">
                    {errors.status}
                  </p>
                )}

              </div>

              <label className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">

                <input
                  type="checkbox"
                  checked={values.featured}
                  onChange={(event) =>
                    updateField(
                      "featured",
                      event.target.checked
                    )
                  }
                  className="h-5 w-5 accent-primary"
                />

                <div>

                  <p className="text-sm font-medium text-primary">
                    Featured Destination
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Eligible for featured sections when published.
                  </p>

                </div>

              </label>

            </div>

          </FormSection>

        </fieldset>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {submitError}
          </div>
        )}

        {/* Form Actions */}

        <div className="flex flex-wrap justify-end gap-3">

          <Link
            to="/admin/destinations"
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-cream"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-secondary disabled:opacity-50"
          >

            {saving ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Save size={18} />
            )}

            {saving
              ? "Saving..."
              : editing
                ? "Save Changes"
                : "Save Destination"}

          </button>

        </div>

      </form>

    </div>
  );
}

export default DestinationForm;
