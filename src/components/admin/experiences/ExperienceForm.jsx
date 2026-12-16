import { useEffect, useState } from "react";

import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Compass,
  FileText,
  ImagePlus,
  Lightbulb,
  ListChecks,
  LoaderCircle,
  MapPin,
  Save,
  Search,
  Settings,
  Star,
  X,
} from "lucide-react";

import {
  generateExperienceSlug,
  normalizeExperienceForm,
} from "../../../utils/experienceValidation";

import {
  validateImageFile,
} from "../../../utils/imageValidation";

import placeholderImage from
  "../../../assets/images/destination-placeholder.svg";


// =============================================
// 01. SHARED STYLES
// =============================================

const inputClass = `
  w-full rounded-xl border border-gray-200
  bg-white px-4 py-3 text-sm text-[#1C2522]
  outline-none transition
  placeholder:text-gray-400
  focus:border-[#436850]
  focus:ring-2 focus:ring-[#436850]/10
  disabled:cursor-not-allowed
  disabled:bg-gray-100
`;

const labelClass = `
  mb-2 block text-sm font-semibold
  text-[#1C2522]
`;


// =============================================
// 02. INITIAL FORM VALUES
// =============================================

function getInitialValues(experience) {
  return {
    title: experience?.title ?? "",

    slug: experience?.slug ?? "",

    subtitle: experience?.subtitle ?? "",

    description:
      experience?.description ?? "",

    overview:
      experience?.details?.overview ?? "",

    duration:
      experience?.details?.duration ===
      "Not specified"
        ? ""
        : experience?.details?.duration ?? "",

    best_time:
      experience?.details?.bestTime ===
      "Not specified"
        ? ""
        : experience?.details?.bestTime ?? "",

    difficulty:
      experience?.details?.difficulty ===
      "Not specified"
        ? ""
        : experience?.details?.difficulty ?? "",

    activities:
      experience?.details?.activities
        ?.join("\n") ?? "",

    tips:
      experience?.details?.tips
        ?.join("\n") ?? "",

    destinationIds:
      experience?.destinationIds ?? [],

    featured:
      experience?.featured ?? false,

    status:
      experience?.status ?? "draft",
  };
}


// =============================================
// 03. REUSABLE FORM SECTION
// =============================================

function FormSection({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section
      className="
        rounded-2xl border border-gray-200
        bg-white p-5 shadow-sm sm:p-6
      "
    >
      <div className="mb-6 flex gap-3">

        <div
          className="
            flex h-11 w-11 shrink-0
            items-center justify-center
            rounded-xl bg-[#436850]/10
            text-[#436850]
          "
        >
          <Icon size={21} />
        </div>

        <div>
          <h2
            className="
              text-lg font-semibold
              text-[#12372A]
            "
          >
            {title}
          </h2>

          {description && (
            <p
              className="
                mt-1 text-sm text-gray-500
              "
            >
              {description}
            </p>
          )}
        </div>

      </div>

      {children}

    </section>
  );
}


// =============================================
// 04. REUSABLE INPUT FIELD
// =============================================

function TextField({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  maxLength,
  disabled = false,
  help,
}) {
  return (
    <div>

      <label
        htmlFor={`experience-${name}`}
        className={labelClass}
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        id={`experience-${name}`}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        disabled={disabled}
        className={inputClass}
      />

      {help && (
        <p className="mt-2 text-xs text-gray-500">
          {help}
        </p>
      )}

    </div>
  );
}


// =============================================
// 05. REUSABLE TEXTAREA
// =============================================

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  maxLength,
  rows = 4,
  help,
}) {
  return (
    <div>

      <div
        className="
          mb-2 flex items-center
          justify-between gap-2
        "
      >
        <label
          htmlFor={`experience-${name}`}
          className="
            text-sm font-semibold
            text-[#1C2522]
          "
        >
          {label}

          {required && (
            <span className="ml-1 text-red-500">
              *
            </span>
          )}
        </label>

        {maxLength && (
          <span className="text-xs text-gray-400">
            {value.length}/{maxLength}
          </span>
        )}

      </div>

      <textarea
        id={`experience-${name}`}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        rows={rows}
        className={`${inputClass} resize-y`}
      />

      {help && (
        <p className="mt-2 text-xs text-gray-500">
          {help}
        </p>
      )}

    </div>
  );
}


// =============================================
// 06. MAIN EXPERIENCE FORM
// =============================================

export default function ExperienceForm({
  experience = null,
  destinations = [],
  onSubmit,
  onCancel,
  saving = false,
  error = "",
}) {
  const isEditing = Boolean(experience);

  const [values, setValues] = useState(
    () => getInitialValues(experience)
  );

  const [slugEdited, setSlugEdited] =
    useState(isEditing);

  const [destinationSearch, setDestinationSearch] =
    useState("");

  const [imageFile, setImageFile] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState(null);

  const [removeCover, setRemoveCover] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const [imageError, setImageError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const busy = saving || submitting;


  // ===========================================
  // IMAGE PREVIEW
  // ===========================================

  useEffect(() => {
    return () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
    };
}, [imagePreview]);


  // ===========================================
  // HANDLE INPUT CHANGES
  // ===========================================

  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormError("");

    setValues((previous) => {
      const next = {
        ...previous,

        [name]:
          type === "checkbox"
            ? checked
            : value,
      };

      if (
        name === "title" &&
        !slugEdited &&
        !isEditing
      ) {
        next.slug =
          generateExperienceSlug(value);
      }

      return next;
    });
  }


  // ===========================================
  // HANDLE MANUAL SLUG CHANGES
  // ===========================================

  function handleSlugChange(event) {
    setSlugEdited(true);

    setFormError("");

    setValues((previous) => ({
      ...previous,

      slug: event.target.value,
    }));
  }


  // ===========================================
  // HANDLE DESTINATION SELECTION
  // ===========================================

  function toggleDestination(id) {
    setValues((previous) => {
      const selected =
        previous.destinationIds.includes(id);

      return {
        ...previous,

        destinationIds: selected
          ? previous.destinationIds.filter(
              (item) => item !== id
            )
          : [
              ...previous.destinationIds,
              id,
            ],
      };
    });
  }


  // ===========================================
  // HANDLE IMAGE SELECTION
  // ===========================================

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const validationError =
      validateImageFile(file);

    if (validationError) {
      setImageError(validationError);

      return;
    }

    setImageError("");

    setFormError("");

    setImageFile(file);

    setImagePreview(
        URL.createObjectURL(file)
    );

    setRemoveCover(false);
  }


  // ===========================================
  // HANDLE IMAGE REMOVAL
  // ===========================================

  function handleRemoveImage() {
    setImageFile(null);

    setImagePreview(null);

    setImageError("");

    setRemoveCover(true);
  }


  // ===========================================
  // RESTORE ORIGINAL IMAGE
  // ===========================================

  function handleRestoreImage() {
    setImageFile(null);

    setImagePreview(null);

    setImageError("");

    setRemoveCover(false);
  }


  // ===========================================
  // FILTER DESTINATIONS
  // ===========================================

  const searchTerm =
    destinationSearch.trim().toLowerCase();

  const filteredDestinations =
    destinations.filter((destination) => {
      const text = [
        destination.name,
        destination.slug,
        destination.category,
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(searchTerm);
    });


  // ===========================================
  // DISPLAY IMAGE
  // ===========================================

  const currentImage =
    imageFile && imagePreview
      ? imagePreview
      : removeCover
        ? placeholderImage
        : experience?.coverImageUrl ||
          placeholderImage;

  const hasImage =
    Boolean(imageFile) ||
    (
      !removeCover &&
      Boolean(experience?.coverImageUrl)
    );


  // ===========================================
  // HANDLE FORM SUBMISSION
  // ===========================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    setFormError("");

    if (imageError) {
      setFormError(
        "Please resolve the image error before saving."
      );

      return;
    }

    try {
      normalizeExperienceForm(values);

      setSubmitting(true);

      await onSubmit(values, {
        imageFile,

        removeCover,
      });

    } catch (submitError) {
      setFormError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save experience."
      );

    } finally {
      setSubmitting(false);
    }
  }


  // ===========================================
  // FORM INTERFACE
  // ===========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* Form Header */}

      <div
        className="
          flex flex-wrap items-start
          justify-between gap-4
        "
      >
        <div>

          <p
            className="
              mb-2 text-xs font-semibold
              uppercase tracking-widest
              text-[#436850]
            "
          >
            Experience Management
          </p>

          <h1
            className="
              text-2xl font-bold
              text-[#12372A] sm:text-3xl
            "
          >
            {isEditing
              ? "Edit Experience"
              : "Create Experience"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {isEditing
              ? "Update your travel experience information."
              : "Add a new travel experience to Isle & Mist."}
          </p>

        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close experience form"
          className="
            rounded-xl border border-gray-200
            bg-white p-3 text-gray-500
            transition hover:bg-gray-100
            disabled:opacity-50
          "
        >
          <X size={20} />
        </button>

      </div>


      {/* Error Message */}

      {(formError || error) && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-700
          "
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p>{formError || error}</p>
        </div>
      )}


      <fieldset
        disabled={busy}
        className="min-w-0 space-y-6"
      >

        {/* ================================ */}
        {/* BASIC INFORMATION */}
        {/* ================================ */}

        <FormSection
          icon={FileText}
          title="Basic Information"
          description="
            Enter the main details of this
            travel experience.
          "
        >

          <div className="space-y-5">

            <TextField
              label="Experience Title"
              name="title"
              value={values.title}
              onChange={handleChange}
              placeholder="e.g. Wildlife & Safari"
              required
              maxLength={120}
            />

            <div
              className="
                grid gap-5 md:grid-cols-2
              "
            >

              <TextField
                label="Experience Slug"
                name="slug"
                value={values.slug}
                onChange={handleSlugChange}
                placeholder="e.g. wildlife"
                required
                maxLength={120}
                disabled={isEditing}
                help={
                  isEditing
                    ? "Existing slugs cannot be changed."
                    : "Use lowercase letters, numbers and hyphens."
                }
              />

              <TextField
                label="Subtitle"
                name="subtitle"
                value={values.subtitle}
                onChange={handleChange}
                placeholder="e.g. Discover the wild"
                maxLength={200}
              />

            </div>

            <TextAreaField
              label="Short Description"
              name="description"
              value={values.description}
              onChange={handleChange}
              placeholder="
                Write a short and attractive
                description of the experience.
              "
              required
              maxLength={500}
              rows={3}
              help="
                Minimum 20 characters.
                Displayed on experience cards.
              "
            />

            <TextAreaField
              label="Detailed Overview"
              name="overview"
              value={values.overview}
              onChange={handleChange}
              placeholder="
                Describe what travelers can
                expect from this experience.
              "
              maxLength={5000}
              rows={6}
            />

          </div>

        </FormSection>


        {/* ================================ */}
        {/* TRAVEL INFORMATION */}
        {/* ================================ */}

        <FormSection
          icon={Compass}
          title="Travel Information"
          description="
            Help travelers understand the
            experience before planning a trip.
          "
        >

          <div
            className="
              grid gap-5 md:grid-cols-3
            "
          >

            <TextField
              label="Duration"
              name="duration"
              value={values.duration}
              onChange={handleChange}
              placeholder="e.g. 1–3 Days"
              maxLength={200}
            />

            <TextField
              label="Best Time to Visit"
              name="best_time"
              value={values.best_time}
              onChange={handleChange}
              placeholder="e.g. December to April"
              maxLength={200}
            />

            <TextField
              label="Difficulty"
              name="difficulty"
              value={values.difficulty}
              onChange={handleChange}
              placeholder="e.g. Easy to Moderate"
              maxLength={200}
            />

          </div>

        </FormSection>


        {/* ================================ */}
        {/* COVER PHOTOGRAPH */}
        {/* ================================ */}

        <FormSection
          icon={Camera}
          title="Cover Photograph"
          description="
            Choose an attractive image for
            the experience card and details.
          "
        >

          <div
            className="
              grid gap-5 lg:grid-cols-2
            "
          >

            <div
              className="
                relative aspect-video
                overflow-hidden rounded-xl
                bg-gray-100
              "
            >

              <img
                src={currentImage}
                alt={
                  values.title ||
                  "Experience cover preview"
                }
                className="
                  h-full w-full object-cover
                "
                onError={(event) => {
                  if (
                    event.currentTarget
                      .getAttribute("src") !==
                    placeholderImage
                  ) {
                    event.currentTarget.src =
                      placeholderImage;
                  }
                }}
              />

              {hasImage && (
                <div
                  className="
                    absolute bottom-3 left-3
                    rounded-full bg-black/60
                    px-3 py-1 text-xs
                    font-medium text-white
                  "
                >
                  {imageFile
                    ? "New image preview"
                    : "Current cover"}
                </div>
              )}

            </div>

            <div className="space-y-4">

              <label
                className="
                  flex cursor-pointer
                  flex-col items-center
                  justify-center rounded-xl
                  border-2 border-dashed
                  border-[#436850]/30
                  bg-[#436850]/5 p-6
                  text-center transition
                  hover:border-[#436850]
                "
              >

                <ImagePlus
                  size={30}
                  className="
                    mb-3 text-[#436850]
                  "
                />

                <span
                  className="
                    text-sm font-semibold
                    text-[#12372A]
                  "
                >
                  Choose Cover Image
                </span>

                <span
                  className="
                    mt-2 text-xs text-gray-500
                  "
                >
                  JPG, PNG or WEBP · Maximum 5 MB
                </span>

                <input
                  type="file"
                  accept="
                    image/jpeg,
                    image/png,
                    image/webp
                  "
                  onChange={handleImageChange}
                  className="sr-only"
                />

              </label>

              {imageFile && (
                <div
                  className="
                    flex items-center gap-2
                    rounded-lg bg-green-50
                    p-3 text-xs text-green-700
                  "
                >
                  <CheckCircle2
                    size={16}
                    className="shrink-0"
                  />

                  <span className="break-all">
                    {imageFile.name}
                  </span>

                </div>
              )}

              {imageError && (
                <p
                  role="alert"
                  className="
                    rounded-lg bg-red-50
                    p-3 text-sm text-red-600
                  "
                >
                  {imageError}
                </p>
              )}

              <div className="flex flex-wrap gap-2">

                {hasImage && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="
                      rounded-lg border
                      border-red-200 px-4 py-2
                      text-xs font-medium
                      text-red-600
                      hover:bg-red-50
                    "
                  >
                    Remove Image
                  </button>
                )}

                {(imageFile ||
                  removeCover ||
                  imageError) && (
                  <button
                    type="button"
                    onClick={handleRestoreImage}
                    className="
                      rounded-lg border
                      border-gray-200 px-4 py-2
                      text-xs font-medium
                      text-gray-600
                      hover:bg-gray-50
                    "
                  >
                    Reset Image
                  </button>
                )}

              </div>

              <p
                className="
                  text-xs leading-relaxed
                  text-gray-500
                "
              >
                Image changes will be applied
                when the experience is saved.
              </p>

            </div>

          </div>

        </FormSection>


        {/* ================================ */}
        {/* POPULAR ACTIVITIES */}
        {/* ================================ */}

        <FormSection
          icon={ListChecks}
          title="Popular Activities"
          description="
            Add activities travelers can enjoy
            during this experience.
          "
        >

          <TextAreaField
            label="Activities"
            name="activities"
            value={values.activities}
            onChange={handleChange}
            placeholder={
              "Wildlife safari\n" +
              "Bird watching\n" +
              "Nature photography"
            }
            rows={6}
            help="
              Enter one activity per line.
              Maximum 30 activities.
              Duplicate entries are removed.
            "
          />

        </FormSection>


        {/* ================================ */}
        {/* TRAVEL TIPS */}
        {/* ================================ */}

        <FormSection
          icon={Lightbulb}
          title="Travel Tips"
          description="
            Provide helpful advice for a safe
            and enjoyable experience.
          "
        >

          <TextAreaField
            label="Travel Tips"
            name="tips"
            value={values.tips}
            onChange={handleChange}
            placeholder={
              "Bring comfortable shoes\n" +
              "Carry sufficient drinking water\n" +
              "Respect local wildlife"
            }
            rows={6}
            help="
              Enter one travel tip per line.
              Maximum 30 travel tips.
            "
          />

        </FormSection>


        {/* ================================ */}
        {/* RECOMMENDED DESTINATIONS */}
        {/* ================================ */}

        <FormSection
          icon={MapPin}
          title="Recommended Destinations"
          description="
            Connect this experience with
            relevant Sri Lankan destinations.
          "
        >

          <div
            className="
              mb-4 flex flex-wrap
              items-center justify-between
              gap-3
            "
          >

            <span
              className="
                rounded-full bg-[#436850]/10
                px-3 py-1.5 text-xs
                font-semibold text-[#436850]
              "
            >
              {values.destinationIds.length}
              {" "}selected
            </span>

            {values.destinationIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setValues((previous) => ({
                    ...previous,
                    destinationIds: [],
                  }));
                }}
                className="
                  text-xs font-medium
                  text-gray-500
                  hover:text-red-600
                "
              >
                Clear Selection
              </button>
            )}

          </div>

          <div className="relative mb-4">

            <Search
              size={18}
              className="
                absolute left-4 top-1/2
                -translate-y-1/2
                text-gray-400
              "
            />

            <input
              type="search"
              aria-label="Search destinations"
              value={destinationSearch}
              onChange={(event) =>
                setDestinationSearch(
                  event.target.value
                )
              }
              placeholder="Search destinations..."
              className={`${inputClass} pl-11`}
            />

          </div>

          {filteredDestinations.length > 0 ? (

            <div
              className="
                grid max-h-96 gap-3
                overflow-y-auto p-1
                sm:grid-cols-2
                xl:grid-cols-3
              "
            >

              {filteredDestinations.map(
                (destination) => {

                  const selected =
                    values.destinationIds.includes(
                      destination.id
                    );

                  return (
                    <label
                      key={destination.id}
                      className={`
                        flex cursor-pointer
                        items-start gap-3
                        rounded-xl border
                        p-4 transition

                        ${
                          selected
                            ? "border-[#436850] bg-[#436850]/5"
                            : "border-gray-200 hover:border-[#436850]/50"
                        }
                      `}
                    >

                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          toggleDestination(
                            destination.id
                          )
                        }
                        className="
                          mt-1 h-4 w-4
                          accent-[#436850]
                        "
                      />

                      <div className="min-w-0">

                        <p
                          className="
                            break-words text-sm
                            font-semibold
                            text-[#12372A]
                          "
                        >
                          {destination.name}
                        </p>

                        <p
                          className="
                            mt-1 text-xs
                            text-gray-500
                          "
                        >
                          {destination.category}
                        </p>

                        {destination.status ===
                          "draft" && (
                          <span
                            className="
                              mt-2 inline-block
                              rounded-full
                              bg-amber-100
                              px-2 py-1
                              text-[10px]
                              font-medium
                              text-amber-700
                            "
                          >
                            Draft
                          </span>
                        )}

                      </div>

                    </label>
                  );
                }
              )}

            </div>

          ) : (

            <div
              className="
                rounded-xl border
                border-dashed border-gray-200
                py-10 text-center
              "
            >

              <MapPin
                size={28}
                className="
                  mx-auto mb-3 text-gray-400
                "
              />

              <p className="text-sm text-gray-500">
                No destinations found.
              </p>

            </div>

          )}

          <p
            className="
              mt-4 text-xs leading-relaxed
              text-gray-500
            "
          >
            Draft destinations can be selected
            by administrators, but they will not
            appear on public experience pages
            until published.
          </p>

        </FormSection>


        {/* ================================ */}
        {/* PUBLICATION SETTINGS */}
        {/* ================================ */}

        <FormSection
          icon={Settings}
          title="Publication Settings"
          description="
            Control the visibility of this
            experience on the public website.
          "
        >

          <div className="space-y-5">

            <div>

              <label
                htmlFor="experience-status"
                className={labelClass}
              >
                Publication Status
              </label>

              <select
                id="experience-status"
                name="status"
                value={values.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="draft">
                  Draft – Hidden from public
                </option>

                <option value="published">
                  Published – Visible to public
                </option>
              </select>

            </div>

            <label
              className="
                flex cursor-pointer
                items-start gap-4 rounded-xl
                border border-gray-200 p-4
                transition hover:bg-gray-50
              "
            >

              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl bg-[#DDB892]/25
                  text-[#9A6B32]
                "
              >
                <Star size={20} />
              </div>

              <div className="flex-1">

                <p
                  className="
                    text-sm font-semibold
                    text-[#12372A]
                  "
                >
                  Featured Experience
                </p>

                <p
                  className="
                    mt-1 text-xs
                    leading-relaxed
                    text-gray-500
                  "
                >
                  Make this experience eligible
                  to appear on the Home Page
                  when published.
                </p>

              </div>

              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={handleChange}
                className="
                  mt-2 h-5 w-5
                  accent-[#436850]
                "
              />

            </label>

          </div>

        </FormSection>

      </fieldset>


      {/* ================================ */}
      {/* FORM ACTION BUTTONS */}
      {/* ================================ */}

      <div
        className="
          flex flex-col-reverse gap-3
          rounded-2xl border border-gray-200
          bg-white p-4 shadow-sm
          sm:flex-row sm:justify-end
        "
      >

        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="
            rounded-xl border border-gray-200
            px-6 py-3 text-sm font-semibold
            text-gray-600 transition
            hover:bg-gray-100
            disabled:opacity-50
          "
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={busy}
          className="
            flex items-center justify-center
            gap-2 rounded-xl bg-[#12372A]
            px-6 py-3 text-sm font-semibold
            text-white transition
            hover:bg-[#436850]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >

          {busy ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />

              Saving Experience...
            </>
          ) : (
            <>
              <Save size={18} />

              {isEditing
                ? "Update Experience"
                : "Create Experience"}
            </>
          )}

        </button>

      </div>

    </form>
  );
}