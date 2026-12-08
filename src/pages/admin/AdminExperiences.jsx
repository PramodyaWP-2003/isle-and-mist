import { useRef, useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  MapPin,
  ListChecks,
  Lightbulb,
} from "lucide-react";

import ExperienceForm from
  "../../components/admin/experiences/ExperienceForm";

import DestinationImage from
  "../../components/ui/DestinationImage";

import { useExperiences } from
  "../../hooks/useExperiences";

import {
  saveExperience,
  deleteExperience,
  updateExperienceStatus,
  updateExperienceFeatured,
  uploadExperienceCover,
  removeExperienceCover,
} from "../../services/experienceService";

import {
  validateImageContent,
} from "../../utils/imageValidation";


// =============================================
// 01. SHARED STYLES
// =============================================

const inputClass = `
  w-full rounded-xl border border-gray-200
  bg-white px-4 py-3 text-sm
  text-[#1C2522] outline-none
  focus:border-[#436850]
  focus:ring-2 focus:ring-[#436850]/10
`;

const primaryButtonClass = `
  inline-flex items-center justify-center
  gap-2 rounded-xl bg-[#12372A]
  px-5 py-3 text-sm font-semibold
  text-white transition
  hover:bg-[#436850]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const secondaryButtonClass = `
  inline-flex items-center justify-center
  gap-2 rounded-xl border border-gray-200
  bg-white px-4 py-3 text-sm font-medium
  text-gray-600 transition
  hover:bg-gray-50
  disabled:cursor-not-allowed
  disabled:opacity-50
`;


// =============================================
// 02. STATISTICS CARD
// =============================================

function StatCard({
  icon: Icon,
  title,
  value,
  description,
  color,
}) {
  return (
    <div
      className="
        rounded-2xl border border-gray-200
        bg-white p-5 shadow-sm
      "
    >

      <div
        className="
          flex items-start
          justify-between gap-3
        "
      >

        <div>

          <p
            className="
              text-sm font-medium
              text-gray-500
            "
          >
            {title}
          </p>

          <h3
            className="
              mt-3 text-3xl font-bold
              text-[#12372A]
            "
          >
            {value}
          </h3>

        </div>

        <div
          className={`
            flex h-12 w-12 shrink-0
            items-center justify-center
            rounded-xl ${color}
          `}
        >
          <Icon size={23} />
        </div>

      </div>

      <p className="mt-3 text-xs text-gray-500">
        {description}
      </p>

    </div>
  );
}


// =============================================
// 03. PUBLICATION STATUS BADGE
// =============================================

function StatusBadge({ status }) {
  const published = status === "published";

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-3 py-1
        text-xs font-semibold

        ${
          published
            ? "bg-green-100 text-green-700"
            : "bg-amber-100 text-amber-700"
        }
      `}
    >

      <span
        className={`
          h-1.5 w-1.5 rounded-full

          ${
            published
              ? "bg-green-500"
              : "bg-amber-500"
          }
        `}
      />

      {published ? "Published" : "Draft"}

    </span>
  );
}


// =============================================
// 04. ACTION BUTTON
// =============================================

function ActionButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger = false,
  active = false,
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`
        flex flex-1 items-center
        justify-center gap-2
        rounded-lg border px-3 py-2.5
        text-xs font-medium transition

        ${
          danger
            ? "border-red-100 text-red-600 hover:bg-red-50"
            : active
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : "border-gray-200 text-gray-600 hover:bg-[#436850]/5 hover:text-[#436850]"
        }

        disabled:cursor-not-allowed
        disabled:opacity-50
      `}
    >

      <Icon size={16} />

      <span>{label}</span>

    </button>
  );
}


// =============================================
// 05. EXPERIENCE CARD
// =============================================

function ExperienceCard({
  experience,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
  disabled,
}) {
  const published =
    experience.status === "published";

  return (
    <article
      className="
        overflow-hidden rounded-2xl
        border border-gray-200 bg-white
        shadow-sm transition
        hover:shadow-md
      "
    >

      {/* Cover Photograph */}

      <div
        className="
          relative aspect-[16/9]
          overflow-hidden bg-gray-100
        "
      >

        <DestinationImage
          src={experience.image}
          alt={experience.title}
          loading="lazy"
          className="
            h-full w-full object-cover
          "
        />

        <div className="absolute left-4 top-4">
          <StatusBadge
            status={experience.status}
          />
        </div>

        {experience.featured && (
          <div
            className="
              absolute right-4 top-4
              flex items-center gap-1.5
              rounded-full bg-[#DDB892]
              px-3 py-1.5 text-xs
              font-semibold text-[#12372A]
            "
          >
            <Star
              size={13}
              fill="currentColor"
            />

            Featured
          </div>
        )}

      </div>


      {/* Experience Information */}

      <div className="p-5">

        <p
          className="
            mb-2 text-xs font-medium
            text-[#436850]
          "
        >
          /{experience.slug}
        </p>

        <h3
          className="
            text-xl font-bold
            text-[#12372A]
          "
        >
          {experience.title}
        </h3>

        {experience.subtitle && (
          <p
            className="
              mt-1 text-sm font-medium
              text-[#436850]
            "
          >
            {experience.subtitle}
          </p>
        )}

        <p
          className="
            mt-3 line-clamp-2
            text-sm leading-relaxed
            text-gray-500
          "
        >
          {experience.description}
        </p>


        {/* Related Information */}

        <div
          className="
            mt-5 grid grid-cols-3
            gap-2 rounded-xl
            bg-[#F8F7F2] p-3
          "
        >

          <div className="text-center">

            <ListChecks
              size={19}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-lg font-bold
                text-[#12372A]
              "
            >
              {experience.details.activities.length}
            </p>

            <p className="text-xs text-gray-500">
              Activities
            </p>

          </div>

          <div
            className="
              border-x border-gray-200
              text-center
            "
          >

            <Lightbulb
              size={19}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-lg font-bold
                text-[#12372A]
              "
            >
              {experience.details.tips.length}
            </p>

            <p className="text-xs text-gray-500">
              Tips
            </p>

          </div>

          <div className="text-center">

            <MapPin
              size={19}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-lg font-bold
                text-[#12372A]
              "
            >
              {experience.destinationIds.length}
            </p>

            <p className="text-xs text-gray-500">
              Places
            </p>

          </div>

        </div>


        {/* Action Buttons */}

        <div
          className="
            mt-5 grid grid-cols-2 gap-2
          "
        >

          <ActionButton
            icon={Pencil}
            label="Edit"
            onClick={() => onEdit(experience)}
            disabled={disabled}
          />

          <ActionButton
            icon={published ? EyeOff : Eye}
            label={
              published
                ? "Unpublish"
                : "Publish"
            }
            onClick={() =>
              onToggleStatus(experience)
            }
            disabled={disabled}
          />

          <ActionButton
            icon={Star}
            label={
              experience.featured
                ? "Unfeature"
                : "Feature"
            }
            active={experience.featured}
            onClick={() =>
              onToggleFeatured(experience)
            }
            disabled={disabled}
          />

          <ActionButton
            icon={Trash2}
            label="Delete"
            danger
            onClick={() => onDelete(experience)}
            disabled={disabled}
          />

        </div>

      </div>

    </article>
  );
}


// =============================================
// 06. MAIN ADMINISTRATOR PAGE
// =============================================

export default function AdminExperiences() {

  const {
    experiences,
    destinations,
    loading,
    error,
    retry,
  } = useExperiences(true);


  // Search and filter states.

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [featuredFilter, setFeaturedFilter] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("name-asc");


  // Form states.

  const [form, setForm] =
    useState(null);


  // Operation states.

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [warning, setWarning] =
    useState("");

  const operationLock = useRef(false);


  // ===========================================
  // STATISTICS
  // ===========================================

  const totalCount = experiences.length;

  const publishedCount =
    experiences.filter(
      (item) => item.status === "published"
    ).length;

  const draftCount =
    experiences.filter(
      (item) => item.status === "draft"
    ).length;

  const featuredCount =
    experiences.filter(
      (item) => item.featured
    ).length;


  // ===========================================
  // SEARCH, FILTER AND SORT
  // ===========================================

  const searchTerm =
    search.trim().toLowerCase();

  const filteredExperiences =
    experiences
      .filter((experience) => {

        const searchableText = [
          experience.title,
          experience.slug,
          experience.subtitle,
          experience.description,
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          searchableText.includes(searchTerm);

        const matchesStatus =
          statusFilter === "all" ||
          experience.status === statusFilter;

        const matchesFeatured =
          featuredFilter === "all" ||
          (
            featuredFilter === "featured"
              ? experience.featured
              : !experience.featured
          );

        return (
          matchesSearch &&
          matchesStatus &&
          matchesFeatured
        );
      })
      .sort((a, b) => {

        if (sortBy === "name-desc") {
          return b.title.localeCompare(
            a.title
          );
        }

        if (sortBy === "recent") {
          return (
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
          );
        }

        if (sortBy === "oldest") {
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          );
        }

        return a.title.localeCompare(
          b.title
        );
      });


  // ===========================================
  // CLEAR FEEDBACK
  // ===========================================

  function clearFeedback() {
    setMessage("");
    setActionError("");
    setWarning("");
  }


  // ===========================================
  // OPEN CREATE FORM
  // ===========================================

  function handleCreate() {
    if (operationLock.current) return;

    clearFeedback();

    setForm({
      mode: "create",
      experience: null,
    });
  }


  // ===========================================
  // OPEN EDIT FORM
  // ===========================================

  function handleEdit(experience) {
    if (operationLock.current) return;

    clearFeedback();

    setForm({
      mode: "edit",
      experience,
    });
  }


  // ===========================================
  // CLOSE FORM
  // ===========================================

  function handleCancel() {
    if (operationLock.current) return;

    setForm(null);

    clearFeedback();
  }


  // ===========================================
  // SAVE EXPERIENCE
  // ===========================================

  async function handleSave(
    values,
    imageOptions = {}
  ) {
    if (operationLock.current) return;

    operationLock.current = true;

    setBusy(true);

    clearFeedback();

    let savedId = null;

    const editing =
      form?.mode === "edit";

    try {

      const existingId =
        form?.experience?.databaseId ||
        null;

      // Validate image content before
      // creating or updating the record.

      if (imageOptions.imageFile) {
        await validateImageContent(
          imageOptions.imageFile
        );
      }

      // Save database information.

      savedId = await saveExperience(
        existingId,
        values
      );

      // Apply cover image changes.

      let imageWarning = null;

      try {

        if (imageOptions.imageFile) {

          const result =
            await uploadExperienceCover(
              savedId,
              imageOptions.imageFile
            );

          imageWarning = result.warning;

        } else if (
          imageOptions.removeCover &&
          editing
        ) {

          const result =
            await removeExperienceCover(
              savedId
            );

          imageWarning = result.warning;
        }

      } catch (imageError) {

        // The experience has already been
        // saved successfully in the database.

        setForm(null);

        setMessage(
          "Experience information saved successfully."
        );

        setWarning(
          "Cover image update failed: " +
          imageError.message +
          " Open Edit to try the image again."
        );

        retry();

        return;
      }

      setForm(null);

      setMessage(
        editing
          ? "Experience updated successfully."
          : "Experience created successfully."
      );

      if (imageWarning) {
        setWarning(imageWarning);
      }

      retry();

    } catch (saveError) {

      if (savedId) {
        retry();
      }

      // Allow ExperienceForm to display
      // the original validation or save error.

      throw saveError;

    } finally {

      operationLock.current = false;

      setBusy(false);
    }
  }


  // ===========================================
  // REUSABLE ADMINISTRATOR ACTION
  // ===========================================

  async function runAction(
    action,
    successMessage
  ) {
    if (operationLock.current) return;

    operationLock.current = true;

    setBusy(true);

    clearFeedback();

    try {

      const result = await action();

      setMessage(successMessage);

      if (result?.warning) {
        setWarning(result.warning);
      }

      retry();

    } catch (operationError) {

      setActionError(
        operationError instanceof Error
          ? operationError.message
          : "Unable to complete this operation."
      );

    } finally {

      operationLock.current = false;

      setBusy(false);
    }
  }


  // ===========================================
  // PUBLISH OR UNPUBLISH
  // ===========================================

  function handleToggleStatus(experience) {
    const nextStatus =
      experience.status === "published"
        ? "draft"
        : "published";

    runAction(
      () =>
        updateExperienceStatus(
          experience.databaseId,
          nextStatus
        ),

      nextStatus === "published"
        ? "Experience published successfully."
        : "Experience moved to draft."
    );
  }


  // ===========================================
  // FEATURE OR UNFEATURE
  // ===========================================

  function handleToggleFeatured(experience) {
    const nextFeatured =
      !experience.featured;

    runAction(
      () =>
        updateExperienceFeatured(
          experience.databaseId,
          nextFeatured
        ),

      nextFeatured
        ? "Experience marked as featured."
        : "Experience removed from featured."
    );
  }


  // ===========================================
  // DELETE EXPERIENCE
  // ===========================================

  function handleDelete(experience) {
    if (operationLock.current) return;

    const confirmation = window.prompt(
      `Delete "${experience.title}"?\n\n` +
      "This will permanently remove the " +
      "experience, activities, travel tips " +
      "and destination relationships.\n\n" +
      "Type the exact experience title to confirm."
    );

    if (
      confirmation !== experience.title
    ) {
      return;
    }

    runAction(
      () =>
        deleteExperience(
          experience.databaseId
        ),

      "Experience deleted successfully."
    );
  }


  // ===========================================
  // RESET FILTERS
  // ===========================================

  function handleResetFilters() {
    setSearch("");

    setStatusFilter("all");

    setFeaturedFilter("all");

    setSortBy("name-asc");
  }


  // ===========================================
  // DISPLAY EXPERIENCE FORM
  // ===========================================

  if (form) {
    return (
      <ExperienceForm
        key={
          form.experience?.databaseId ||
          "new-experience"
        }
        experience={form.experience}
        destinations={destinations}
        onSubmit={handleSave}
        onCancel={handleCancel}
        saving={busy}
      />
    );
  }


  // ===========================================
  // MAIN DASHBOARD INTERFACE
  // ===========================================

  return (
    <div className="space-y-6">

      {/* Page Header */}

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
            Content Management
          </p>

          <h1
            className="
              text-2xl font-bold
              text-[#12372A] sm:text-3xl
            "
          >
            Experience Management
          </h1>

          <p
            className="
              mt-2 text-sm text-gray-500
            "
          >
            Manage travel experiences,
            activities and recommended
            destinations.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() => {
              clearFeedback();
              retry();
            }}
            disabled={loading || busy}
            className={secondaryButtonClass}
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>

          <button
            type="button"
            onClick={handleCreate}
            disabled={loading || busy || Boolean(error)}
            className={primaryButtonClass}
          >

            <Plus size={19} />

            Add Experience

          </button>

        </div>

      </div>


      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="
            flex items-start gap-3
            rounded-xl border border-green-200
            bg-green-50 p-4
            text-sm text-green-700
          "
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          <p>{message}</p>

        </div>
      )}


      {/* Warning Message */}

      {warning && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl border border-amber-200
            bg-amber-50 p-4
            text-sm text-amber-700
          "
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p>{warning}</p>

        </div>
      )}


      {/* Operation Error */}

      {actionError && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4
            text-sm text-red-700
          "
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p>{actionError}</p>

        </div>
      )}


      {/* Operation Progress */}

      {busy && (
        <div
          role="status"
          className="
            flex items-center gap-3
            rounded-xl border border-gray-200
            bg-white p-4
            text-sm text-[#436850]
          "
        >

          <LoaderCircle
            size={20}
            className="animate-spin"
          />

          Processing your request...

        </div>
      )}


      {/* Loading State */}

      {loading ? (

        <div
          role="status"
          className="
            rounded-2xl border
            border-gray-200 bg-white
            py-24 text-center
          "
        >

          <LoaderCircle
            size={35}
            className="
              mx-auto mb-4 animate-spin
              text-[#436850]
            "
          />

          <p
            className="
              font-medium text-[#12372A]
            "
          >
            Loading experiences...
          </p>

          <p
            className="
              mt-2 text-sm text-gray-500
            "
          >
            Retrieving information from Supabase.
          </p>

        </div>

      ) : error ? (

        /* Database Error State */

        <div
          className="
            rounded-2xl border
            border-red-100 bg-white
            p-10 text-center
          "
        >

          <AlertCircle
            size={38}
            className="
              mx-auto mb-4 text-red-500
            "
          />

          <h2
            className="
              text-lg font-semibold
              text-[#12372A]
            "
          >
            Unable to Load Experiences
          </h2>

          <p
            className="
              mx-auto mt-3 max-w-lg
              text-sm text-gray-500
            "
          >
            {error}
          </p>

          <button
            type="button"
            onClick={retry}
            className={`
              ${primaryButtonClass} mt-5
            `}
          >

            <RefreshCw size={17} />

            Try Again

          </button>

        </div>

      ) : (

        <>

          {/* Statistics */}

          <div
            className="
              grid gap-4 sm:grid-cols-2
              xl:grid-cols-4
            "
          >

            <StatCard
              icon={Compass}
              title="Total Experiences"
              value={totalCount}
              description="All travel experiences"
              color="bg-[#436850]/10 text-[#436850]"
            />

            <StatCard
              icon={CheckCircle2}
              title="Published"
              value={publishedCount}
              description="Visible to travelers"
              color="bg-green-100 text-green-700"
            />

            <StatCard
              icon={FileText}
              title="Drafts"
              value={draftCount}
              description="Not publicly visible"
              color="bg-amber-100 text-amber-700"
            />

            <StatCard
              icon={Star}
              title="Featured"
              value={featuredCount}
              description="Marked as featured"
              color="bg-[#DDB892]/30 text-[#9A6B32]"
            />

          </div>


          {/* Search and Filters */}

          <section
            className="
              rounded-2xl border
              border-gray-200 bg-white
              p-5 shadow-sm
            "
          >

            <div
              className="
                grid gap-4 sm:grid-cols-2
                xl:grid-cols-4
              "
            >

              {/* Search */}

              <div className="relative">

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
                  aria-label="Search experiences"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search experiences..."
                  className={`${inputClass} pl-11`}
                />

              </div>


              {/* Status Filter */}

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
                className={inputClass}
              >

                <option value="all">
                  All Statuses
                </option>

                <option value="published">
                  Published
                </option>

                <option value="draft">
                  Draft
                </option>

              </select>


              {/* Featured Filter */}

              <select
                aria-label="Filter featured experiences"
                value={featuredFilter}
                onChange={(event) =>
                  setFeaturedFilter(
                    event.target.value
                  )
                }
                className={inputClass}
              >

                <option value="all">
                  All Experiences
                </option>

                <option value="featured">
                  Featured
                </option>

                <option value="not-featured">
                  Not Featured
                </option>

              </select>


              {/* Sort */}

              <select
                aria-label="Sort experiences"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
                className={inputClass}
              >

                <option value="name-asc">
                  Name: A–Z
                </option>

                <option value="name-desc">
                  Name: Z–A
                </option>

                <option value="recent">
                  Recently Updated
                </option>

                <option value="oldest">
                  Oldest First
                </option>

              </select>

            </div>


            {/* Result Count */}

            <div
              className="
                mt-4 flex flex-wrap
                items-center justify-between
                gap-3 border-t
                border-gray-100 pt-4
              "
            >

              <p
                className="
                  text-sm text-gray-500
                "
              >
                Showing{" "}

                <span
                  className="
                    font-semibold
                    text-[#12372A]
                  "
                >
                  {filteredExperiences.length}
                </span>

                {" "}of {totalCount} experiences
              </p>

              <button
                type="button"
                onClick={handleResetFilters}
                className="
                  text-sm font-medium
                  text-[#436850]
                  hover:underline
                "
              >
                Reset Filters
              </button>

            </div>

          </section>


          {/* Experience List */}

          {filteredExperiences.length > 0 ? (

            <div
              className="
                grid gap-5
                md:grid-cols-2
                2xl:grid-cols-3
              "
            >

              {filteredExperiences.map(
                (experience) => (

                  <ExperienceCard
                    key={experience.databaseId}
                    experience={experience}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggleStatus={
                      handleToggleStatus
                    }
                    onToggleFeatured={
                      handleToggleFeatured
                    }
                    disabled={busy}
                  />

                )
              )}

            </div>

          ) : (

            /* Empty State */

            <div
              className="
                rounded-2xl border
                border-dashed border-gray-300
                bg-white px-5 py-16
                text-center
              "
            >

              <div
                className="
                  mx-auto mb-5 flex
                  h-20 w-20 items-center
                  justify-center rounded-full
                  bg-[#436850]/10
                  text-[#436850]
                "
              >

                <Compass size={36} />

              </div>

              <h2
                className="
                  text-xl font-bold
                  text-[#12372A]
                "
              >
                {totalCount === 0
                  ? "No Experiences Yet"
                  : "No Matching Experiences"}
              </h2>

              <p
                className="
                  mx-auto mt-3 max-w-md
                  text-sm leading-relaxed
                  text-gray-500
                "
              >
                {totalCount === 0
                  ? "Create your first travel experience to start managing Isle & Mist's experience collection."
                  : "Try changing your search or filters to find the experience you are looking for."}
              </p>

              <button
                type="button"
                onClick={
                  totalCount === 0
                    ? handleCreate
                    : handleResetFilters
                }
                disabled={busy}
                className={`
                  ${primaryButtonClass} mt-6
                `}
              >

                {totalCount === 0 ? (
                  <>
                    <Plus size={18} />
                    Create First Experience
                  </>
                ) : (
                  <>
                    <RefreshCw size={17} />
                    Reset Filters
                  </>
                )}

              </button>

            </div>

          )}

        </>

      )}

    </div>
  );
}