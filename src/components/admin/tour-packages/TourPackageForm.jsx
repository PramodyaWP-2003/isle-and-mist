import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  FileText,
  ImagePlus,
  ListChecks,
  LoaderCircle,
  MapPin,
  Package,
  Save,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  generateTourPackageSlug,
  normalizeTourPackageForm,
} from "../../../utils/tourPackageValidation";

import {
  validateImageFile,
  validateImageContent,
  formatFileSize,
} from "../../../utils/imageValidation";

import {
  getTourPackageFormValues,
} from "../../../services/tourPackageService";

import placeholderImage from
  "../../../assets/images/destination-placeholder.svg";


// =============================================
// 01. PACKAGE CATEGORIES
// =============================================

const PACKAGE_CATEGORIES = [
  "Culture & Heritage",
  "Nature & Adventure",
  "Beach & Relaxation",
  "Wildlife & Safari",
  "Family Travel",
  "Luxury Travel",
  "Wellness & Retreat",
  "Food & Local Life",
  "Custom Tour",
];


// =============================================
// 02. INITIAL FORM VALUES
// =============================================

function getInitialValues(tourPackage) {
  if (tourPackage) {
    const existing =
      getTourPackageFormValues(
        tourPackage
      );

    return {
      ...existing,

      locations:
        existing.locations.join("\n"),

      highlights:
        existing.highlights.join("\n"),

      inclusions:
        existing.inclusions.join("\n"),

      exclusions:
        existing.exclusions.join("\n"),

      itinerary:
        Array.from(
          {
            length: existing.days,
          },

          (_, index) => {
            const day = index + 1;

            const record =
              existing.itinerary.find(
                (item) =>
                  item.day === day
              );

            return {
              day,

              title:
                record?.title || "",

              description:
                record?.description ||
                "",
            };
          }
        ),
    };
  }

  return {
    title: "",

    slug: "",

    category: "",

    description: "",

    overview: "",

    price: "",

    days: 3,

    nights: 2,

    group_size: "",

    difficulty: "",

    best_time: "",

    locations: "",

    highlights: "",

    itinerary: [
      {
        day: 1,
        title: "",
        description: "",
      },
      {
        day: 2,
        title: "",
        description: "",
      },
      {
        day: 3,
        title: "",
        description: "",
      },
    ],

    inclusions: "",

    exclusions: "",

    destinationIds: [],

    featured: false,

    status: "draft",
  };
}


// =============================================
// 03. SHARED INPUT STYLES
// =============================================

const INPUT_CLASS = `
  w-full rounded-xl
  border border-gray-200
  bg-white px-4 py-3
  text-sm text-[#1C2522]
  outline-none transition
  placeholder:text-gray-400
  focus:border-[#436850]
  focus:ring-2
  focus:ring-[#436850]/10
  disabled:bg-gray-100
  disabled:cursor-not-allowed
`;


// =============================================
// 04. REUSABLE FORM SECTION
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
        rounded-2xl
        border border-gray-200
        bg-white p-5
        shadow-sm
        sm:p-6
      "
    >
      <div className="mb-6 flex items-start gap-4">

        <div
          className="
            flex h-11 w-11
            shrink-0 items-center
            justify-center
            rounded-xl
            bg-[#436850]/10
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
                mt-1 text-sm
                leading-relaxed
                text-gray-500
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
// 05. REUSABLE TEXT INPUT
// =============================================

function TextField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  required = false,
  disabled = false,
  readOnly = false,
  type = "text",
  maxLength,
  min,
  max,
  step,
  hint,
}) {
  return (
    <div>

      <label
        htmlFor={name}
        className="
          mb-2 block text-sm
          font-medium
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

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        min={min}
        max={max}
        step={step}
        className={INPUT_CLASS}
      />

      {hint && (
        <p className="mt-2 text-xs text-gray-500">
          {hint}
        </p>
      )}

    </div>
  );
}


// =============================================
// 06. REUSABLE TEXTAREA
// =============================================

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  rows = 4,
  required = false,
  maxLength,
  hint,
}) {
  return (
    <div>

      <label
        htmlFor={name}
        className="
          mb-2 block text-sm
          font-medium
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

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        required={required}
        maxLength={maxLength}
        className={`
          ${INPUT_CLASS}
          resize-y
        `}
      />

      <div
        className="
          mt-2 flex flex-wrap
          items-center
          justify-between gap-2
        "
      >
        {hint && (
          <p className="text-xs text-gray-500">
            {hint}
          </p>
        )}

        {maxLength && (
          <span className="text-xs text-gray-400">
            {value.length}/{maxLength}
          </span>
        )}
      </div>

    </div>
  );
}


// =============================================
// 07. MAIN TOUR PACKAGE FORM
// =============================================

export default function TourPackageForm({
  tourPackage = null,

  destinations = [],

  onSubmit,

  onCancel,

  saving = false,

  error = "",
}) {
  const isEditing =
    Boolean(tourPackage);


  // -------------------------------------------
  // FORM STATE
  // -------------------------------------------

  const [values, setValues] =
    useState(
      () =>
        getInitialValues(
          tourPackage
        )
    );

  const [slugEdited, setSlugEdited] =
    useState(isEditing);

  const [destinationSearch, setDestinationSearch] =
    useState("");

  const [imageFile, setImageFile] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState("");

  const [removeCover, setRemoveCover] =
    useState(false);

  const [imageError, setImageError] =
    useState("");

  const [formError, setFormError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);


  const busy =
    saving || submitting;


  // -------------------------------------------
  // IMAGE PREVIEW CLEANUP
  // -------------------------------------------

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(
          imagePreview
        );
      }
    };
  }, [imagePreview]);


  // -------------------------------------------
  // GENERAL INPUT HANDLER
  // -------------------------------------------

  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormError("");

    setValues((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  }


  // -------------------------------------------
  // TITLE AND SLUG
  // -------------------------------------------

  function handleTitleChange(event) {
    const title =
      event.target.value;

    setFormError("");

    setValues((previous) => ({
      ...previous,

      title,

      slug:
        !isEditing && !slugEdited

          ? generateTourPackageSlug(
              title
            )

          : previous.slug,
    }));
  }


  function handleSlugChange(event) {
    setSlugEdited(true);

    setFormError("");

    setValues((previous) => ({
      ...previous,

      slug:
        event.target.value
          .toLowerCase(),
    }));
  }


  // -------------------------------------------
  // PACKAGE DURATION
  // -------------------------------------------

  function handleDurationChange(event) {
    const days =
      Number(event.target.value);

    if (
      !Number.isInteger(days) ||
      days < 1 ||
      days > 14
    ) {
      return;
    }

    const removedRecords =
      values.itinerary.filter(
        (item) =>
          item.day > days &&
          (
            item.title.trim() ||
            item.description.trim()
          )
      );

    if (removedRecords.length > 0) {
      const confirmed =
        window.confirm(
          "Reducing the duration will remove itinerary content from the extra days. Continue?"
        );

      if (!confirmed) {
        return;
      }
    }

    setFormError("");

    setValues((previous) => ({
      ...previous,

      days,

      nights: days - 1,

      itinerary:
        Array.from(
          { length: days },

          (_, index) => {
            const day =
              index + 1;

            const existing =
              previous.itinerary.find(
                (item) =>
                  item.day === day
              );

            return existing || {
              day,

              title: "",

              description: "",
            };
          }
        ),
    }));
  }


  // -------------------------------------------
  // UPDATE ITINERARY DAY
  // -------------------------------------------

  function handleItineraryChange(
    day,
    field,
    value
  ) {
    setFormError("");

    setValues((previous) => ({
      ...previous,

      itinerary:
        previous.itinerary.map(
          (item) =>
            item.day === day

              ? {
                  ...item,

                  [field]: value,
                }

              : item
        ),
    }));
  }


  // -------------------------------------------
  // CLEAR ITINERARY DAY
  // -------------------------------------------

  function clearItineraryDay(day) {
    const record =
      values.itinerary.find(
        (item) =>
          item.day === day
      );

    if (
      record?.title ||
      record?.description
    ) {
      const confirmed =
        window.confirm(
          `Clear itinerary content for Day ${day}?`
        );

      if (!confirmed) {
        return;
      }
    }

    setFormError("");

    setValues((previous) => ({
      ...previous,

      itinerary:
        previous.itinerary.map(
          (item) =>
            item.day === day

              ? {
                  ...item,

                  title: "",

                  description: "",
                }

              : item
        ),
    }));
  }


  // -------------------------------------------
  // SELECT RELATED DESTINATIONS
  // -------------------------------------------

  function toggleDestination(id) {
    setFormError("");

    setValues((previous) => {
      const selected =
        previous.destinationIds.includes(
          id
        );

      return {
        ...previous,

        destinationIds:
          selected

            ? previous.destinationIds.filter(
                (item) =>
                  item !== id
              )

            : [
                ...previous.destinationIds,
                id,
              ],
      };
    });
  }


  function clearDestinations() {
    setFormError("");

    setValues((previous) => ({
      ...previous,

      destinationIds: [],
    }));
  }


  // -------------------------------------------
  // IMAGE SELECTION
  // -------------------------------------------

  function handleImageChange(event) {
    const file =
      event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    const validationError =
      validateImageFile(file);

    if (validationError) {
      setImageError(
        validationError
      );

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


  // -------------------------------------------
  // REMOVE SELECTED OR EXISTING IMAGE
  // -------------------------------------------

  function handleRemoveImage() {
    setImageFile(null);

    setImagePreview("");

    setImageError("");

    setFormError("");

    setRemoveCover(true);
  }


  // -------------------------------------------
  // RESTORE EXISTING IMAGE
  // -------------------------------------------

  function handleRestoreImage() {
    setImageFile(null);

    setImagePreview("");

    setImageError("");

    setFormError("");

    setRemoveCover(false);
  }


  // -------------------------------------------
  // DERIVED FORM INFORMATION
  // -------------------------------------------

  const searchTerm =
    destinationSearch
      .trim()
      .toLowerCase();


  const filteredDestinations =
    destinations.filter(
      (destination) =>
        [
          destination.name,

          destination.slug,

          destination.category,

          destination.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm)
    );


  const selectedDestinations =
    destinations.filter(
      (destination) =>
        values.destinationIds.includes(
          destination.id
        )
    );


  const publishedDestinationCount =
    selectedDestinations.filter(
      (destination) =>
        destination.status ===
        "published"
    ).length;


  const completedItineraryDays =
    values.itinerary.filter(
      (item) =>
        item.title.trim().length >= 2 &&
        item.description.trim().length >= 10
    ).length;


  const itineraryProgress =
    Math.round(
      (
        completedItineraryDays /
        values.days
      ) * 100
    );


  const currentImage =
    imageFile && imagePreview

      ? imagePreview

      : removeCover

        ? placeholderImage

        : tourPackage?.coverImageUrl ||
          placeholderImage;


  const hasImage =
    Boolean(imageFile) ||
    (
      !removeCover &&
      Boolean(
        tourPackage?.coverImageUrl
      )
    );


  // -------------------------------------------
  // FORM SUBMISSION
  // -------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) {
      return;
    }

    setFormError("");

    if (imageError) {
      setFormError(
        "Please resolve the cover image error before saving."
      );

      return;
    }

    setSubmitting(true);

    try {
      normalizeTourPackageForm(
        values
      );

      if (
        values.status === "published" &&
        publishedDestinationCount === 0
      ) {
        throw new Error(
          "Published packages require at least one published destination."
        );
      }

      if (imageFile) {
        await validateImageContent(
          imageFile
        );
      }

      await onSubmit(
        values,

        {
          imageFile,

          removeCover,
        }
      );

    } catch (submissionError) {
      setFormError(
        submissionError instanceof Error

          ? submissionError.message

          : "Unable to save tour package."
      );

    } finally {
      setSubmitting(false);
    }
  }


  // ===========================================
  // 08. FORM UI
  // ===========================================

  return (
    <div className="space-y-6">


      {/* PAGE HEADER */}

      <div
        className="
          flex flex-col gap-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="
              mb-4 inline-flex
              items-center gap-2
              text-sm font-medium
              text-gray-500
              transition
              hover:text-[#12372A]
              disabled:opacity-50
            "
          >
            <ArrowLeft size={17} />

            Back to Tour Packages
          </button>

          <h1
            className="
              text-2xl font-bold
              text-[#12372A]
              sm:text-3xl
            "
          >
            {
              isEditing

                ? "Edit Tour Package"

                : "Create Tour Package"
            }
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {
              isEditing

                ? "Update package information, itinerary and publication settings."

                : "Create a new travel package for Isle & Mist."
            }
          </p>

        </div>

        <span
          className={`
            w-fit rounded-full
            px-4 py-2 text-xs
            font-semibold capitalize

            ${
              values.status ===
              "published"

                ? "bg-green-100 text-green-700"

                : "bg-amber-100 text-amber-700"
            }
          `}
        >
          {values.status}
        </span>

      </div>


      {/* TOP ERROR MESSAGE */}

      {(formError || error) && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl
            border border-red-200
            bg-red-50 p-4
            text-sm text-red-700
          "
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p>
            {formError || error}
          </p>
        </div>
      )}


      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        <fieldset
          disabled={busy}
          className="space-y-6"
        >


          {/* BASIC INFORMATION */}

          <FormSection
            icon={Package}
            title="Basic Information"
            description="Enter the main information about the tour package."
          >

            <div
              className="
                grid grid-cols-1
                gap-5 md:grid-cols-2
              "
            >

              <TextField
                label="Package Title"
                name="title"
                value={values.title}
                onChange={handleTitleChange}
                placeholder="Cultural Triangle Explorer"
                required
                maxLength={120}
              />

              <TextField
                label="URL Slug"
                name="slug"
                value={values.slug}
                onChange={handleSlugChange}
                placeholder="cultural-triangle"
                required
                disabled={isEditing}
                maxLength={120}
                hint={
                  isEditing

                    ? "The existing package URL is preserved."

                    : "Automatically generated from the package title."
                }
              />

              <div className="md:col-span-2">

                <label
                  htmlFor="category"
                  className="
                    mb-2 block text-sm
                    font-medium
                    text-[#1C2522]
                  "
                >
                  Category

                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  id="category"
                  name="category"
                  list="tour-package-categories"
                  value={values.category}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  placeholder="Select or enter a category"
                  className={INPUT_CLASS}
                />

                <datalist id="tour-package-categories">

                  {
                    PACKAGE_CATEGORIES.map(
                      (category) => (
                        <option
                          key={category}
                          value={category}
                        />
                      )
                    )
                  }

                </datalist>

              </div>

              <div className="md:col-span-2">

                <TextAreaField
                  label="Short Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  placeholder="Describe the main experience of this package..."
                  required
                  rows={3}
                  maxLength={500}
                  hint="Displayed on tour package cards."
                />

              </div>

              <div className="md:col-span-2">

                <TextAreaField
                  label="Package Overview"
                  name="overview"
                  value={values.overview}
                  onChange={handleChange}
                  placeholder="Provide a detailed overview of the travel experience..."
                  rows={6}
                  maxLength={5000}
                  hint="Displayed on the package details page."
                />

              </div>

            </div>

          </FormSection>


          {/* PRICING AND DURATION */}

          <FormSection
            icon={DollarSign}
            title="Pricing and Duration"
            description="Configure the package price and travel duration."
          >

            <div
              className="
                grid grid-cols-1
                gap-5
                sm:grid-cols-3
              "
            >

              <TextField
                label="Package Price (USD)"
                name="price"
                type="number"
                value={values.price}
                onChange={handleChange}
                placeholder="350"
                required
                min={0}
                max={100000}
                step="0.01"
                hint="Enter the advertised package price."
              />

              <div>

                <label
                  htmlFor="days"
                  className="
                    mb-2 block
                    text-sm font-medium
                    text-[#1C2522]
                  "
                >
                  Duration (Days)
                </label>

                <select
                  id="days"
                  name="days"
                  value={values.days}
                  onChange={handleDurationChange}
                  className={INPUT_CLASS}
                >
                  {
                    Array.from(
                      { length: 14 },

                      (_, index) =>
                        index + 1
                    ).map(
                      (day) => (
                        <option
                          key={day}
                          value={day}
                        >
                          {day}

                          {
                            day === 1

                              ? " Day"

                              : " Days"
                          }
                        </option>
                      )
                    )
                  }
                </select>

              </div>

              <TextField
                label="Nights"
                name="nights"
                type="number"
                value={values.nights}
                readOnly
                disabled
                hint="Calculated automatically."
              />

            </div>

            <div
              className="
                mt-5 flex
                items-center gap-3
                rounded-xl
                bg-[#436850]/5
                p-4
              "
            >

              <CalendarDays
                size={22}
                className="text-[#436850]"
              />

              <div>

                <p
                  className="
                    text-sm font-semibold
                    text-[#12372A]
                  "
                >
                  {values.days}

                  {
                    values.days === 1

                      ? " Day"

                      : " Days"
                  }

                  {" / "}

                  {values.nights}

                  {
                    values.nights === 1

                      ? " Night"

                      : " Nights"
                  }
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  The itinerary editor automatically matches this duration.
                </p>

              </div>

            </div>

          </FormSection>


          {/* TRAVEL INFORMATION */}

          <FormSection
            icon={MapPin}
            title="Travel Information"
            description="Provide practical travel details for customers."
          >

            <div
              className="
                grid grid-cols-1
                gap-5 md:grid-cols-2
              "
            >

              <TextField
                label="Group Size"
                name="group_size"
                value={values.group_size}
                onChange={handleChange}
                placeholder="2–12 Travelers"
                maxLength={100}
              />

              <TextField
                label="Difficulty"
                name="difficulty"
                value={values.difficulty}
                onChange={handleChange}
                placeholder="Easy to Moderate"
                maxLength={100}
              />

              <div className="md:col-span-2">

                <TextField
                  label="Best Time to Visit"
                  name="best_time"
                  value={values.best_time}
                  onChange={handleChange}
                  placeholder="January – April"
                  maxLength={200}
                />

              </div>

              <div className="md:col-span-2">

                <TextAreaField
                  label="Display Locations"
                  name="locations"
                  value={values.locations}
                  onChange={handleChange}
                  placeholder={
                    "Sigiriya\nDambulla\nKandy"
                  }
                  rows={4}
                  hint="Enter one location per line. These names appear on package cards."
                />

              </div>

            </div>

          </FormSection>


          {/* COVER IMAGE */}

          <FormSection
            icon={ImagePlus}
            title="Cover Image"
            description="Upload the main image displayed on tour package cards and details pages."
          >

            <div
              className="
                grid grid-cols-1
                gap-6 lg:grid-cols-2
              "
            >

              <div>

                <div
                  className="
                    aspect-video
                    overflow-hidden
                    rounded-xl
                    border border-gray-200
                    bg-gray-100
                  "
                >

                  <img
                    src={currentImage}
                    alt="Tour package cover preview"
                    onError={(event) => {
                      if (
                        event.currentTarget.src !==
                        new URL(
                          placeholderImage,
                          window.location.href
                        ).href
                      ) {
                        event.currentTarget.src =
                          placeholderImage;
                      }
                    }}
                    className="
                      h-full w-full
                      object-cover
                    "
                  />

                </div>

                {imageFile && (
                  <div
                    className="
                      mt-3 rounded-lg
                      bg-green-50 p-3
                      text-xs text-green-700
                    "
                  >
                    <p className="break-all font-medium">
                      {imageFile.name}
                    </p>

                    <p className="mt-1">
                      {
                        formatFileSize(
                          imageFile.size
                        )
                      }
                    </p>
                  </div>
                )}

                {removeCover && (
                  <p
                    className="
                      mt-3 text-xs
                      text-amber-600
                    "
                  >
                    The existing cover will be removed when you save.
                  </p>
                )}

              </div>


              <div className="space-y-4">

                <label
                  className="
                    flex min-h-40
                    cursor-pointer
                    flex-col items-center
                    justify-center gap-3
                    rounded-xl
                    border-2 border-dashed
                    border-gray-300
                    bg-gray-50 p-5
                    text-center transition
                    hover:border-[#436850]
                    hover:bg-[#436850]/5
                  "
                >

                  <Upload
                    size={30}
                    className="text-[#436850]"
                  />

                  <span
                    className="
                      text-sm font-semibold
                      text-[#12372A]
                    "
                  >
                    {
                      hasImage

                        ? "Choose Replacement Image"

                        : "Choose Cover Image"
                    }
                  </span>

                  <span className="text-xs text-gray-500">
                    JPG, PNG or WebP
                    · Maximum 5 MB
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />

                </label>

                {imageError && (
                  <div
                    role="alert"
                    className="
                      flex items-start gap-2
                      rounded-lg
                      bg-red-50 p-3
                      text-xs text-red-600
                    "
                  >
                    <AlertCircle
                      size={16}
                      className="shrink-0"
                    />

                    {imageError}
                  </div>
                )}

                <div className="flex flex-wrap gap-3">

                  {hasImage && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="
                        inline-flex
                        items-center gap-2
                        rounded-lg
                        border border-red-200
                        px-3 py-2
                        text-xs font-medium
                        text-red-600
                        hover:bg-red-50
                      "
                    >
                      <Trash2 size={15} />

                      Remove Image
                    </button>
                  )}

                  {
                    (
                      imageFile ||
                      removeCover ||
                      imageError
                    ) && (
                      <button
                        type="button"
                        onClick={handleRestoreImage}
                        className="
                          inline-flex
                          items-center gap-2
                          rounded-lg
                          border border-gray-200
                          px-3 py-2
                          text-xs font-medium
                          text-gray-600
                          hover:bg-gray-50
                        "
                      >
                        <X size={15} />

                        Cancel Image Changes
                      </button>
                    )
                  }

                </div>

                <p
                  className="
                    text-xs leading-relaxed
                    text-gray-500
                  "
                >
                  Recommended image ratio: 16:9.
                  Images are uploaded only when
                  the package is saved.
                </p>

              </div>

            </div>

          </FormSection>


          {/* PACKAGE HIGHLIGHTS */}

          <FormSection
            icon={Star}
            title="Package Highlights"
            description="Add the main attractions and experiences included in this package."
          >

            <TextAreaField
              label="Highlights"
              name="highlights"
              value={values.highlights}
              onChange={handleChange}
              placeholder={
                "Sigiriya Rock Fortress\nDambulla Cave Temple\nTemple of the Tooth"
              }
              rows={5}
              hint="One highlight per line. Maximum 30 highlights."
            />

          </FormSection>


          {/* DAILY ITINERARY */}

          <FormSection
            icon={CalendarDays}
            title="Daily Itinerary"
            description="Create a detailed travel plan for each day of the package."
          >

            <div
              className="
                mb-6 rounded-xl
                bg-[#436850]/5 p-4
              "
            >

              <div
                className="
                  mb-3 flex
                  flex-wrap items-center
                  justify-between gap-2
                "
              >

                <p
                  className="
                    text-sm font-medium
                    text-[#12372A]
                  "
                >
                  Itinerary Completion
                </p>

                <span
                  className="
                    text-xs font-semibold
                    text-[#436850]
                  "
                >
                  {completedItineraryDays}

                  {" / "}

                  {values.days}

                  {" days completed"}
                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Itinerary completion"
                aria-valuenow={itineraryProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="
                  h-2 overflow-hidden
                  rounded-full
                  bg-gray-200
                "
              >
                <div
                  style={{
                    width:
                      `${itineraryProgress}%`,
                  }}
                  className="
                    h-full rounded-full
                    bg-[#436850]
                    transition-all
                    duration-300
                  "
                />
              </div>

            </div>


            <div className="space-y-4">

              {
                values.itinerary.map(
                  (item) => {
                    const complete =
                      item.title.trim().length >= 2 &&
                      item.description.trim().length >= 10;

                    return (
                      <div
                        key={item.day}
                        className="
                          rounded-xl
                          border border-gray-200
                          p-4 sm:p-5
                        "
                      >

                        <div
                          className="
                            mb-4 flex
                            items-center
                            justify-between
                            gap-3
                          "
                        >

                          <div
                            className="
                              flex items-center
                              gap-3
                            "
                          >

                            <div
                              className="
                                flex h-10 w-10
                                items-center
                                justify-center
                                rounded-xl
                                bg-[#12372A]
                                text-sm
                                font-semibold
                                text-white
                              "
                            >
                              {item.day}
                            </div>

                            <div>

                              <h3
                                className="
                                  text-sm
                                  font-semibold
                                  text-[#12372A]
                                "
                              >
                                Day {item.day}
                              </h3>

                              <span
                                className={`
                                  text-xs

                                  ${
                                    complete

                                      ? "text-green-600"

                                      : "text-gray-400"
                                  }
                                `}
                              >
                                {
                                  complete

                                    ? "Completed"

                                    : "Incomplete"
                                }
                              </span>

                            </div>

                            {complete && (
                              <CheckCircle2
                                size={18}
                                className="text-green-600"
                              />
                            )}

                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              clearItineraryDay(
                                item.day
                              )
                            }
                            aria-label={
                              `Clear day ${item.day}`
                            }
                            className="
                              rounded-lg p-2
                              text-gray-400
                              transition
                              hover:bg-red-50
                              hover:text-red-600
                            "
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                        <div className="space-y-4">

                          <TextField
                            label="Day Title"
                            name={
                              `itinerary-title-${item.day}`
                            }
                            value={item.title}
                            onChange={(event) =>
                              handleItineraryChange(
                                item.day,

                                "title",

                                event.target.value
                              )
                            }
                            placeholder="Arrival and Cultural Triangle"
                            maxLength={150}
                          />

                          <TextAreaField
                            label="Day Description"
                            name={
                              `itinerary-description-${item.day}`
                            }
                            value={item.description}
                            onChange={(event) =>
                              handleItineraryChange(
                                item.day,

                                "description",

                                event.target.value
                              )
                            }
                            placeholder="Describe the planned activities, attractions and travel arrangements..."
                            rows={4}
                            maxLength={2000}
                          />

                        </div>

                      </div>
                    );
                  }
                )
              }

            </div>

          </FormSection>


          {/* INCLUDED AND EXCLUDED SERVICES */}

          <FormSection
            icon={ListChecks}
            title="Inclusions and Exclusions"
            description="Clearly communicate what is included in the package price."
          >

            <div
              className="
                grid grid-cols-1
                gap-6 lg:grid-cols-2
              "
            >

              <div>

                <div
                  className="
                    mb-4 flex items-center
                    gap-2 text-green-700
                  "
                >
                  <CheckCircle2 size={19} />

                  <h3 className="text-sm font-semibold">
                    What's Included
                  </h3>
                </div>

                <TextAreaField
                  label="Included Services"
                  name="inclusions"
                  value={values.inclusions}
                  onChange={handleChange}
                  placeholder={
                    "Accommodation\nDaily breakfast\nTour transportation\nGuided sightseeing"
                  }
                  rows={7}
                  hint="One included service per line."
                />

              </div>

              <div>

                <div
                  className="
                    mb-4 flex items-center
                    gap-2 text-red-600
                  "
                >
                  <X size={19} />

                  <h3 className="text-sm font-semibold">
                    What's Excluded
                  </h3>
                </div>

                <TextAreaField
                  label="Excluded Services"
                  name="exclusions"
                  value={values.exclusions}
                  onChange={handleChange}
                  placeholder={
                    "International flights\nTravel insurance\nPersonal expenses\nLunch and dinner"
                  }
                  rows={7}
                  hint="One excluded service per line."
                />

              </div>

            </div>

          </FormSection>


          {/* RELATED DESTINATIONS */}

          <FormSection
            icon={MapPin}
            title="Related Destinations"
            description="Connect this package to existing destinations and the Trip Planner."
          >

            <div
              className="
                mb-4 flex flex-wrap
                items-center
                justify-between gap-3
              "
            >

              <span
                className="
                  rounded-full
                  bg-[#436850]/10
                  px-3 py-1.5
                  text-xs font-medium
                  text-[#436850]
                "
              >
                {values.destinationIds.length}

                {" selected"}
              </span>

              {
                values.destinationIds.length > 0 && (
                  <button
                    type="button"
                    onClick={clearDestinations}
                    className="
                      text-xs font-medium
                      text-red-600
                      hover:underline
                    "
                  >
                    Clear Selection
                  </button>
                )
              }

            </div>


            {/* SELECTED DESTINATION CHIPS */}

            {
              selectedDestinations.length > 0 && (
                <div
                  className="
                    mb-4 flex
                    flex-wrap gap-2
                  "
                >
                  {
                    selectedDestinations.map(
                      (destination) => (
                        <button
                          key={destination.id}
                          type="button"
                          onClick={() =>
                            toggleDestination(
                              destination.id
                            )
                          }
                          aria-label={
                            `Remove ${destination.name}`
                          }
                          className="
                            inline-flex
                            items-center gap-2
                            rounded-full
                            bg-[#436850]/10
                            px-3 py-2
                            text-xs font-medium
                            text-[#436850]
                          "
                        >
                          {destination.name}

                          <X size={13} />
                        </button>
                      )
                    )
                  }
                </div>
              )
            }


            {/* DESTINATION SEARCH */}

            <div className="relative mb-4">

              <Search
                size={18}
                className="
                  absolute left-4
                  top-1/2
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
                className={`
                  ${INPUT_CLASS}
                  pl-11
                `}
              />

            </div>


            {/* DESTINATION OPTIONS */}

            <div
              className="
                grid max-h-96
                grid-cols-1
                gap-3 overflow-y-auto
                sm:grid-cols-2
              "
            >

              {
                filteredDestinations.map(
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

                        <div className="min-w-0 flex-1">

                          <p
                            className="
                              text-sm
                              font-semibold
                              text-[#12372A]
                            "
                          >
                            {destination.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {destination.category}
                          </p>

                          <span
                            className={`
                              mt-2 inline-block
                              rounded-full
                              px-2 py-1
                              text-[10px]
                              font-medium
                              capitalize

                              ${
                                destination.status ===
                                "published"

                                  ? "bg-green-100 text-green-700"

                                  : "bg-amber-100 text-amber-700"
                              }
                            `}
                          >
                            {destination.status}
                          </span>

                        </div>

                      </label>
                    );
                  }
                )
              }

            </div>


            {
              filteredDestinations.length === 0 && (
                <div
                  className="
                    rounded-xl
                    border border-dashed
                    border-gray-200
                    p-8 text-center
                  "
                >

                  <MapPin
                    size={28}
                    className="
                      mx-auto mb-3
                      text-gray-300
                    "
                  />

                  <p className="text-sm text-gray-500">
                    No matching destinations found.
                  </p>

                </div>
              )
            }


            <div
              className="
                mt-4 rounded-xl
                bg-gray-50 p-4
                text-xs leading-relaxed
                text-gray-500
              "
            >
              Published destinations selected:

              {" "}

              <strong className="text-[#436850]">
                {publishedDestinationCount}
              </strong>

              <p className="mt-2">
                At least one published destination
                is required before publishing a
                tour package.
              </p>
            </div>

          </FormSection>


          {/* PUBLICATION SETTINGS */}

          <FormSection
            icon={Settings}
            title="Publication Settings"
            description="Control the visibility and featured status of this package."
          >

            <div
              className="
                grid grid-cols-1
                gap-5 md:grid-cols-2
              "
            >

              <div>

                <label
                  htmlFor="status"
                  className="
                    mb-2 block text-sm
                    font-medium
                    text-[#1C2522]
                  "
                >
                  Publication Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                >
                  <option value="draft">
                    Draft
                  </option>

                  <option value="published">
                    Published
                  </option>
                </select>

                <p
                  className="
                    mt-2 text-xs
                    leading-relaxed
                    text-gray-500
                  "
                >
                  Draft packages are hidden
                  from the public website.
                </p>

              </div>


              <label
                className="
                  flex cursor-pointer
                  items-start gap-3
                  rounded-xl
                  border border-gray-200
                  p-4
                "
              >

                <input
                  type="checkbox"
                  name="featured"
                  checked={values.featured}
                  onChange={handleChange}
                  className="
                    mt-1 h-4 w-4
                    accent-[#436850]
                  "
                />

                <div>

                  <div
                    className="
                      flex items-center
                      gap-2
                    "
                  >
                    <Star
                      size={17}
                      className="text-amber-500"
                    />

                    <p
                      className="
                        text-sm font-semibold
                        text-[#12372A]
                      "
                    >
                      Featured Package
                    </p>
                  </div>

                  <p
                    className="
                      mt-2 text-xs
                      leading-relaxed
                      text-gray-500
                    "
                  >
                    Allow this package to appear
                    in featured sections when
                    published.
                  </p>

                </div>

              </label>

            </div>


            {/* PUBLICATION REQUIREMENTS */}

            {
              values.status === "published" && (
                <div
                  className="
                    mt-5 rounded-xl
                    border border-amber-200
                    bg-amber-50 p-4
                  "
                >

                  <div
                    className="
                      flex items-center gap-2
                      text-amber-700
                    "
                  >
                    <FileText size={18} />

                    <p className="text-sm font-semibold">
                      Publication Requirements
                    </p>
                  </div>

                  <ul
                    className="
                      mt-3 space-y-2
                      text-xs
                      leading-relaxed
                      text-amber-800
                    "
                  >
                    <li>
                      • Complete all itinerary days.
                    </li>

                    <li>
                      • Add at least one package highlight.
                    </li>

                    <li>
                      • Add at least one display location.
                    </li>

                    <li>
                      • Select at least one published destination.
                    </li>

                    <li>
                      • Complete all required package information.
                    </li>
                  </ul>

                </div>
              )
            }

          </FormSection>

        </fieldset>


        {/* BOTTOM ERROR MESSAGE */}

        {(formError || error) && (
          <div
            role="alert"
            className="
              flex items-start gap-3
              rounded-xl
              border border-red-200
              bg-red-50 p-4
              text-sm text-red-700
            "
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {formError || error}
          </div>
        )}


        {/* FORM ACTIONS */}

        <div
          className="
            flex flex-col-reverse
            gap-3 rounded-2xl
            border border-gray-200
            bg-white p-5
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <p className="text-xs text-gray-500">
            Fields marked with

            {" "}

            <span className="text-red-500">
              *
            </span>

            {" "}

            are required.
          </p>

          <div
            className="
              flex flex-col
              gap-3 sm:flex-row
            "
          >

            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="
                rounded-xl
                border border-gray-200
                px-5 py-3
                text-sm font-medium
                text-gray-600
                transition
                hover:bg-gray-50
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={busy}
              className="
                inline-flex
                items-center
                justify-center gap-2
                rounded-xl
                bg-[#12372A]
                px-6 py-3
                text-sm font-semibold
                text-white
                transition
                hover:bg-[#436850]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >

              {
                busy

                  ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  )

                  : (
                    <Save size={18} />
                  )
              }

              {
                busy

                  ? "Saving..."

                  : isEditing

                    ? "Save Changes"

                    : "Create Package"
              }

            </button>

          </div>

        </div>

      </form>

    </div>
  );
}