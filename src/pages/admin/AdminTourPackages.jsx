import {
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
  LoaderCircle,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import TourPackageForm from
  "../../components/admin/tour-packages/TourPackageForm";

import DestinationImage from "../../components/ui/DestinationImage";

import {
  useTourPackages,
} from "../../hooks/useTourPackages";

import {
  saveTourPackage,
  deleteTourPackage,
  updateTourPackageStatus,
  updateTourPackageFeatured,
  uploadTourPackageCover,
  removeTourPackageCover,
} from "../../services/tourPackageService";

import {
  validateImageContent,
} from "../../utils/imageValidation";


// =============================================
// 01. SHARED STYLES
// =============================================

const FILTER_CLASS = `
  w-full rounded-xl
  border border-gray-200
  bg-white px-4 py-3
  text-sm text-gray-600
  outline-none transition
  focus:border-[#436850]
  focus:ring-2
  focus:ring-[#436850]/10
`;


// =============================================
// 02. FORMAT PACKAGE PRICE
// =============================================

function formatPrice(price) {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }
  ).format(
    Number(price) || 0
  );
}


// =============================================
// 03. STATISTICS CARD
// =============================================

function StatCard({
  title,
  value,
  icon: Icon,
  iconStyle,
}) {
  return (
    <div
      className="
        rounded-2xl
        border border-gray-200
        bg-white p-5
        shadow-sm
      "
    >
      <div
        className="
          flex items-center
          justify-between gap-3
        "
      >
        <div>

          <p className="text-sm text-gray-500">
            {title}
          </p>

          <h3
            className="
              mt-2 text-3xl
              font-bold
              text-[#12372A]
            "
          >
            {value}
          </h3>

        </div>

        <div
          className={`
            flex h-12 w-12
            shrink-0 items-center
            justify-center
            rounded-xl
            ${iconStyle}
          `}
        >
          <Icon size={23} />
        </div>

      </div>
    </div>
  );
}


// =============================================
// 04. PUBLICATION STATUS BADGE
// =============================================

function StatusBadge({ status }) {
  return (
    <span
      className={`
        inline-flex items-center
        gap-1.5 rounded-full
        px-3 py-1
        text-xs font-semibold
        capitalize

        ${
          status === "published"

            ? "bg-green-100 text-green-700"

            : "bg-amber-100 text-amber-700"
        }
      `}
    >
      <span
        className={`
          h-1.5 w-1.5
          rounded-full

          ${
            status === "published"

              ? "bg-green-500"

              : "bg-amber-500"
          }
        `}
      />

      {status}
    </span>
  );
}


// =============================================
// 05. REUSABLE ACTION BUTTON
// =============================================

function ActionButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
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
        inline-flex items-center
        justify-center gap-2
        rounded-lg border
        px-3 py-2
        text-xs font-medium
        transition
        disabled:cursor-not-allowed
        disabled:opacity-50

        ${
          danger

            ? "border-red-200 text-red-600 hover:bg-red-50"

            : active

              ? "border-amber-200 bg-amber-50 text-amber-700"

              : "border-gray-200 text-gray-600 hover:border-[#436850] hover:text-[#436850]"
        }
      `}
    >
      <Icon size={15} />

      {label}
    </button>
  );
}


// =============================================
// 06. ADMIN TOUR PACKAGE CARD
// =============================================

function AdminPackageCard({
  tourPackage,
  busy,
  onEdit,
  onStatusChange,
  onFeaturedChange,
  onDelete,
}) {
  const isPublished =
    tourPackage.status === "published";

  const isFeatured =
    tourPackage.featured;

  const itineraryCount =
    tourPackage.itinerary?.length ?? 0;

  const destinationCount =
    tourPackage.destinationIds?.length ?? 0;

  const highlightCount =
    tourPackage.highlights?.length ?? 0;


  return (
    <article
      className="
        flex h-full flex-col
        overflow-hidden
        rounded-2xl
        border border-gray-200
        bg-white shadow-sm
        transition
        hover:shadow-md
      "
    >

      {/* COVER IMAGE */}

      <div
        className="
          relative aspect-video
          overflow-hidden
          bg-gray-100
        "
      >

        <DestinationImage
          src={tourPackage.image}
          alt={tourPackage.title}
          className="
            h-full w-full
            object-cover
          "
        />

        <div className="absolute left-3 top-3">
          <StatusBadge
            status={tourPackage.status}
          />
        </div>

        {isFeatured && (
          <div
            className="
              absolute right-3 top-3
              inline-flex items-center
              gap-1.5 rounded-full
              bg-amber-100 px-3 py-1.5
              text-xs font-semibold
              text-amber-700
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


      {/* PACKAGE INFORMATION */}

      <div
        className="
          flex flex-1
          flex-col p-5
        "
      >

        <div
          className="
            flex flex-wrap
            items-center
            justify-between gap-2
          "
        >

          <span
            className="
              text-xs font-semibold
              text-[#436850]
            "
          >
            {tourPackage.category}
          </span>

          <span
            className="
              text-lg font-bold
              text-[#12372A]
            "
          >
            {
              formatPrice(
                tourPackage.price
              )
            }
          </span>

        </div>


        <h2
          className="
            mt-3 text-lg
            font-bold
            text-[#12372A]
          "
        >
          {tourPackage.title}
        </h2>

        <p
          className="
            mt-1 break-all
            text-xs text-gray-400
          "
        >
          /{tourPackage.slug}
        </p>

        <p
          className="
            mt-3 line-clamp-3
            text-sm leading-relaxed
            text-gray-500
          "
        >
          {tourPackage.description}
        </p>


        {/* DURATION */}

        <div
          className="
            mt-4 flex items-center
            gap-2 text-sm
            font-medium
            text-[#436850]
          "
        >
          <CalendarDays size={17} />

          {tourPackage.duration}
        </div>


        {/* DISPLAY LOCATIONS */}

        {
          tourPackage.locations?.length > 0 && (
            <div
              className="
                mt-3 flex items-start
                gap-2 text-xs
                leading-relaxed
                text-gray-500
              "
            >
              <MapPin
                size={16}
                className="shrink-0"
              />

              <span>
                {
                  tourPackage.locations.join(
                    " • "
                  )
                }
              </span>
            </div>
          )
        }


        {/* PACKAGE CONTENT STATISTICS */}

        <div
          className="
            mt-5 grid grid-cols-3
            gap-2 rounded-xl
            bg-gray-50 p-3
          "
        >

          <div className="text-center">

            <CalendarDays
              size={17}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-sm font-bold
                text-[#12372A]
              "
            >
              {itineraryCount}/{tourPackage.days}
            </p>

            <p className="mt-1 text-[10px] text-gray-500">
              Itinerary
            </p>

          </div>

          <div className="text-center">

            <MapPin
              size={17}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-sm font-bold
                text-[#12372A]
              "
            >
              {destinationCount}
            </p>

            <p className="mt-1 text-[10px] text-gray-500">
              Destinations
            </p>

          </div>

          <div className="text-center">

            <ListChecks
              size={17}
              className="
                mx-auto mb-2
                text-[#436850]
              "
            />

            <p
              className="
                text-sm font-bold
                text-[#12372A]
              "
            >
              {highlightCount}
            </p>

            <p className="mt-1 text-[10px] text-gray-500">
              Highlights
            </p>

          </div>

        </div>


        {/* INCLUDED AND EXCLUDED SERVICES */}

        <div
          className="
            mt-4 flex flex-wrap
            gap-3 text-xs
            text-gray-500
          "
        >

          <span>
            {tourPackage.included?.length ?? 0}

            {" inclusions"}
          </span>

          <span>
            {tourPackage.excluded?.length ?? 0}

            {" exclusions"}
          </span>

        </div>


        {/* ACTION BUTTONS */}

        <div className="mt-auto pt-5">

          <div
            className="
              grid grid-cols-2
              gap-2 border-t
              border-gray-100 pt-4
            "
          >

            <ActionButton
              icon={Pencil}
              label="Edit"
              disabled={busy}
              onClick={() =>
                onEdit(tourPackage)
              }
            />

            <ActionButton
              icon={
                isPublished
                  ? EyeOff
                  : Eye
              }
              label={
                isPublished
                  ? "Unpublish"
                  : "Publish"
              }
              disabled={busy}
              onClick={() =>
                onStatusChange(
                  tourPackage
                )
              }
            />

            <ActionButton
              icon={Star}
              label={
                isFeatured
                  ? "Unfeature"
                  : "Feature"
              }
              active={isFeatured}
              disabled={busy}
              onClick={() =>
                onFeaturedChange(
                  tourPackage
                )
              }
            />

            <ActionButton
              icon={Trash2}
              label="Delete"
              danger
              disabled={busy}
              onClick={() =>
                onDelete(tourPackage)
              }
            />

          </div>

        </div>

      </div>

    </article>
  );
}


// =============================================
// 07. MAIN ADMIN PAGE
// =============================================

export default function AdminTourPackages() {

  // -------------------------------------------
  // DATABASE DATA
  // -------------------------------------------

  const {
    packages,
    destinations,
    loading,
    error,
    retry,
  } = useTourPackages(true);


  // -------------------------------------------
  // PAGE STATE
  // -------------------------------------------

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [featuredFilter, setFeaturedFilter] =
    useState("all");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("recent");

  const [form, setForm] =
    useState(null);

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [warning, setWarning] =
    useState("");


  // Prevent duplicate operations.

  const operationLock =
    useRef(false);


  // -------------------------------------------
  // CLEAR NOTIFICATIONS
  // -------------------------------------------

  function clearFeedback() {
    setMessage("");

    setActionError("");

    setWarning("");
  }


  // -------------------------------------------
  // DASHBOARD STATISTICS
  // -------------------------------------------

  const statistics = {
    total:
      packages.length,

    published:
      packages.filter(
        (item) =>
          item.status === "published"
      ).length,

    drafts:
      packages.filter(
        (item) =>
          item.status === "draft"
      ).length,

    featured:
      packages.filter(
        (item) =>
          item.featured
      ).length,
  };


  // -------------------------------------------
  // AVAILABLE CATEGORIES
  // -------------------------------------------

  const categories = [
    ...new Set(
      packages.map(
        (item) => item.category
      ).filter(Boolean)
    ),
  ].sort(
    (a, b) =>
      a.localeCompare(b)
  );


  // -------------------------------------------
  // SEARCH AND FILTER
  // -------------------------------------------

  const searchTerm =
    search.trim().toLowerCase();

  const filteredPackages =
    packages.filter(
      (item) => {

        const matchesSearch =
          [
            item.title,
            item.slug,
            item.category,
            item.description,
            ...(item.locations ?? []),
            ...(item.highlights ?? []),
          ]
            .join(" ")
            .toLowerCase()
            .includes(searchTerm);


        const matchesStatus =
          statusFilter === "all" ||
          item.status === statusFilter;


        const matchesFeatured =
          featuredFilter === "all" ||

          (
            featuredFilter === "featured" &&
            item.featured
          ) ||

          (
            featuredFilter === "not-featured" &&
            !item.featured
          );


        const matchesCategory =
          categoryFilter === "all" ||
          item.category === categoryFilter;


        return (
          matchesSearch &&
          matchesStatus &&
          matchesFeatured &&
          matchesCategory
        );
      }
    );


  // -------------------------------------------
  // SORT PACKAGES
  // -------------------------------------------

  const sortedPackages =
    [...filteredPackages].sort(
      (a, b) => {

        switch (sortBy) {

          case "name-asc":
            return a.title.localeCompare(
              b.title
            );

          case "name-desc":
            return b.title.localeCompare(
              a.title
            );

          case "price-low":
            return a.price - b.price;

          case "price-high":
            return b.price - a.price;

          case "duration-short":
            return a.days - b.days;

          case "duration-long":
            return b.days - a.days;

          case "oldest":
            return (
              new Date(a.createdAt) -
              new Date(b.createdAt)
            );

          case "recent":
            return (
                new Date(b.updatedAt) -
                new Date(a.updatedAt)
             );

          default:
            return (
              new Date(b.updatedAt) -
              new Date(a.updatedAt)
            );
        }
      }
    );


  // -------------------------------------------
  // RESET FILTERS
  // -------------------------------------------

  function resetFilters() {
    setSearch("");

    setStatusFilter("all");

    setFeaturedFilter("all");

    setCategoryFilter("all");

    setSortBy("recent");
  }


  // -------------------------------------------
  // OPEN CREATE FORM
  // -------------------------------------------

  function handleCreate() {
    clearFeedback();

    setForm({
      mode: "create",

      tourPackage: null,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }


  // -------------------------------------------
  // OPEN EDIT FORM
  // -------------------------------------------

  function handleEdit(tourPackage) {
    clearFeedback();

    setForm({
      mode: "edit",

      tourPackage,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }


  // -------------------------------------------
  // CANCEL FORM
  // -------------------------------------------

  function handleCancel() {
    if (operationLock.current) {
      return;
    }

    setForm(null);

    clearFeedback();
  }


  // -------------------------------------------
  // SAVE TOUR PACKAGE
  // -------------------------------------------

  async function handleSave(
    values,
    imageOptions = {}
  ) {
    if (operationLock.current) {
      throw new Error(
        "Another operation is currently in progress."
      );
    }

    operationLock.current = true;

    setBusy(true);

    clearFeedback();

    try {

      const existingId =
        form?.tourPackage?.databaseId ||
        null;


      // Validate image before saving
      // package information.

      if (imageOptions.imageFile) {
        await validateImageContent(
          imageOptions.imageFile
        );
      }


      // Save package and related records
      // through the atomic RPC.

      const savedId =
        await saveTourPackage(
          existingId,
          values
        );


      // Cover image operations are
      // handled separately.

      let imageWarning = null;

      try {

        if (imageOptions.imageFile) {

          const result =
            await uploadTourPackageCover(
              savedId,
              imageOptions.imageFile
            );

          imageWarning =
            result.warning;

        } else if (
          imageOptions.removeCover &&
          existingId
        ) {

          const result =
            await removeTourPackageCover(
              savedId
            );

          imageWarning =
            result.warning;
        }

      } catch (imageError) {

        // Package information was saved,
        // but the image operation failed.

        setForm(null);

        setMessage(
          "Tour package information saved successfully."
        );

        setWarning(
          "Cover image update failed: " +
          imageError.message +
          " Open Edit to try the image again."
        );

        retry();

        return;
      }


      // Complete successful operation.

      setForm(null);

      setMessage(
        existingId

          ? "Tour package updated successfully."

          : "Tour package created successfully."
      );

      if (imageWarning) {
        setWarning(
          imageWarning
        );
      }

      retry();

    } finally {

      operationLock.current = false;

      setBusy(false);
    }
  }


  // -------------------------------------------
  // REUSABLE ADMIN ACTION
  // -------------------------------------------

  async function runAction(
    action,
    successMessage
  ) {
    if (operationLock.current) {
      return;
    }

    operationLock.current = true;

    setBusy(true);

    clearFeedback();

    try {

      const result =
        await action();

      setMessage(
        successMessage
      );

      if (result?.warning) {
        setWarning(
          result.warning
        );
      }

      retry();

    } catch (operationError) {

      setActionError(
        operationError instanceof Error

          ? operationError.message

          : "Unable to complete the operation."
      );

    } finally {

      operationLock.current = false;

      setBusy(false);
    }
  }


  // -------------------------------------------
  // PUBLISH OR UNPUBLISH
  // -------------------------------------------

  async function handleStatusChange(
    tourPackage
  ) {
    const nextStatus =
      tourPackage.status === "published"

        ? "draft"

        : "published";


    const confirmed =
      window.confirm(

        nextStatus === "published"

          ? `Publish "${tourPackage.title}"?`

          : `Unpublish "${tourPackage.title}"?`
      );


    if (!confirmed) {
      return;
    }


    await runAction(

      () =>
        updateTourPackageStatus(
          tourPackage.databaseId,
          nextStatus
        ),

      nextStatus === "published"

        ? "Tour package published successfully."

        : "Tour package unpublished successfully."
    );
  }


  // -------------------------------------------
  // FEATURE OR UNFEATURE
  // -------------------------------------------

  async function handleFeaturedChange(
    tourPackage
  ) {
    const nextFeatured =
      !tourPackage.featured;


    await runAction(

      () =>
        updateTourPackageFeatured(
          tourPackage.databaseId,
          nextFeatured
        ),

      nextFeatured

        ? "Tour package marked as featured."

        : "Tour package removed from featured packages."
    );
  }


  // -------------------------------------------
  // DELETE TOUR PACKAGE
  // -------------------------------------------

  async function handleDelete(
    tourPackage
  ) {
    const confirmation =
      window.prompt(
        `This will permanently delete "${tourPackage.title}" and its related content.\n\nType the exact package title to confirm:`
      );


    if (confirmation === null) {
      return;
    }


    if (
      confirmation.trim() !==
      tourPackage.title
    ) {
      clearFeedback();

      setActionError(
        "Package title did not match. Deletion cancelled."
      );

      return;
    }


    await runAction(

      () =>
        deleteTourPackage(
          tourPackage.databaseId
        ),

      "Tour package deleted successfully."
    );
  }


  // -------------------------------------------
  // REFRESH DATA
  // -------------------------------------------

  function handleRefresh() {
    clearFeedback();

    retry();
  }


  // ===========================================
  // 08. CREATE AND EDIT FORM VIEW
  // ===========================================

  if (form) {
    return (
      <TourPackageForm
        key={
          form.tourPackage?.databaseId ||
          "new-tour-package"
        }
        tourPackage={form.tourPackage}
        destinations={destinations}
        onSubmit={handleSave}
        onCancel={handleCancel}
        saving={busy}
      />
    );
  }


  // ===========================================
  // 09. LOADING STATE
  // ===========================================

  if (loading) {
    return (
      <div
        className="
          flex min-h-80
          flex-col items-center
          justify-center
          rounded-2xl
          border border-gray-200
          bg-white p-8
        "
      >

        <LoaderCircle
          size={36}
          className="
            animate-spin
            text-[#436850]
          "
        />

        <p className="mt-4 text-sm text-gray-500">
          Loading tour packages...
        </p>

      </div>
    );
  }


  // ===========================================
  // 10. ERROR STATE
  // ===========================================

  if (error) {
    return (
      <div
        className="
          flex min-h-80
          flex-col items-center
          justify-center
          rounded-2xl
          border border-red-100
          bg-white p-8
          text-center
        "
      >

        <AlertCircle
          size={40}
          className="text-red-500"
        />

        <h2
          className="
            mt-4 text-lg
            font-semibold
            text-[#12372A]
          "
        >
          Unable to Load Tour Packages
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={retry}
          className="
            mt-5 inline-flex
            items-center gap-2
            rounded-xl
            bg-[#12372A]
            px-5 py-3
            text-sm font-medium
            text-white
            hover:bg-[#436850]
          "
        >
          <RefreshCw size={16} />

          Try Again
        </button>

      </div>
    );
  }


  // ===========================================
  // 11. MAIN MANAGEMENT INTERFACE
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

          <h1
            className="
              text-2xl font-bold
              text-[#12372A]
              sm:text-3xl
            "
          >
            Tour Packages
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create, manage and publish
            Isle & Mist travel packages.
          </p>

        </div>


        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={handleRefresh}
            disabled={busy}
            className="
              inline-flex items-center
              justify-center gap-2
              rounded-xl
              border border-gray-200
              bg-white px-4 py-3
              text-sm font-medium
              text-gray-600
              transition
              hover:bg-gray-50
              disabled:opacity-50
            "
          >
            <RefreshCw size={17} />

            Refresh
          </button>

          <button
            type="button"
            onClick={handleCreate}
            disabled={busy}
            className="
              inline-flex items-center
              justify-center gap-2
              rounded-xl
              bg-[#12372A]
              px-5 py-3
              text-sm font-semibold
              text-white transition
              hover:bg-[#436850]
              disabled:opacity-50
            "
          >
            <Plus size={19} />

            Create Package
          </button>

        </div>

      </div>


      {/* SUCCESS NOTIFICATION */}

      {message && (
        <div
          role="status"
          className="
            flex items-start gap-3
            rounded-xl
            border border-green-200
            bg-green-50 p-4
            text-sm text-green-700
          "
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          {message}

        </div>
      )}


      {/* ERROR NOTIFICATION */}

      {actionError && (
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

          {actionError}

        </div>
      )}


      {/* WARNING NOTIFICATION */}

      {warning && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl
            border border-amber-200
            bg-amber-50 p-4
            text-sm text-amber-700
          "
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {warning}

        </div>
      )}


      {/* OPERATION IN PROGRESS */}

      {busy && (
        <div
          role="status"
          className="
            flex items-center gap-3
            rounded-xl
            border border-gray-200
            bg-white p-4
            text-sm text-[#436850]
          "
        >

          <LoaderCircle
            size={18}
            className="animate-spin"
          />

          Processing your request...

        </div>
      )}


      {/* STATISTICS */}

      <div
        className="
          grid grid-cols-1
          gap-4 sm:grid-cols-2
          xl:grid-cols-4
        "
      >

        <StatCard
          title="Total Packages"
          value={statistics.total}
          icon={Package}
          iconStyle="bg-[#436850]/10 text-[#436850]"
        />

        <StatCard
          title="Published"
          value={statistics.published}
          icon={Eye}
          iconStyle="bg-green-100 text-green-700"
        />

        <StatCard
          title="Drafts"
          value={statistics.drafts}
          icon={FileText}
          iconStyle="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Featured"
          value={statistics.featured}
          icon={Star}
          iconStyle="bg-yellow-100 text-yellow-700"
        />

      </div>


      {/* SEARCH AND FILTERS */}

      <section
        className="
          rounded-2xl
          border border-gray-200
          bg-white p-5
          shadow-sm
        "
      >

        <div className="relative">

          <Search
            size={19}
            className="
              absolute left-4
              top-1/2
              -translate-y-1/2
              text-gray-400
            "
          />

          <input
            type="search"
            aria-label="Search tour packages"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search by title, category, location or highlight..."
            className={`
              ${FILTER_CLASS}
              pl-12
            `}
          />

        </div>


        <div
          className="
            mt-4 grid grid-cols-1
            gap-3 sm:grid-cols-2
            xl:grid-cols-4
          "
        >

          {/* STATUS FILTER */}

          <div>

            <label
              htmlFor="package-status-filter"
              className="
                mb-2 block text-xs
                font-medium
                text-gray-500
              "
            >
              Publication Status
            </label>

            <select
              id="package-status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className={FILTER_CLASS}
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

          </div>


          {/* FEATURED FILTER */}

          <div>

            <label
              htmlFor="package-featured-filter"
              className="
                mb-2 block text-xs
                font-medium
                text-gray-500
              "
            >
              Featured Status
            </label>

            <select
              id="package-featured-filter"
              value={featuredFilter}
              onChange={(event) =>
                setFeaturedFilter(
                  event.target.value
                )
              }
              className={FILTER_CLASS}
            >

              <option value="all">
                All Packages
              </option>

              <option value="featured">
                Featured Only
              </option>

              <option value="not-featured">
                Not Featured
              </option>

            </select>

          </div>


          {/* CATEGORY FILTER */}

          <div>

            <label
              htmlFor="package-category-filter"
              className="
                mb-2 block text-xs
                font-medium
                text-gray-500
              "
            >
              Category
            </label>

            <select
              id="package-category-filter"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(
                  event.target.value
                )
              }
              className={FILTER_CLASS}
            >

              <option value="all">
                All Categories
              </option>

              {
                categories.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  )
                )
              }

            </select>

          </div>


          {/* SORTING */}

          <div>

            <label
              htmlFor="package-sort"
              className="
                mb-2 block text-xs
                font-medium
                text-gray-500
              "
            >
              Sort By
            </label>

            <select
              id="package-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value
                )
              }
              className={FILTER_CLASS}
            >

              <option value="recent">
                Recently Updated
              </option>

              <option value="oldest">
                Oldest Created
              </option>

              <option value="name-asc">
                Name: A–Z
              </option>

              <option value="name-desc">
                Name: Z–A
              </option>

              <option value="price-low">
                Price: Low to High
              </option>

              <option value="price-high">
                Price: High to Low
              </option>

              <option value="duration-short">
                Shortest Duration
              </option>

              <option value="duration-long">
                Longest Duration
              </option>

            </select>

          </div>

        </div>


        {/* FILTER SUMMARY */}

        <div
          className="
            mt-4 flex flex-wrap
            items-center
            justify-between gap-3
          "
        >

          <p className="text-xs text-gray-500">

            Showing

            {" "}

            <strong>
              {sortedPackages.length}
            </strong>

            {" of "}

            <strong>
              {packages.length}
            </strong>

            {" packages"}

          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="
              text-xs font-semibold
              text-[#436850]
              hover:underline
            "
          >
            Reset Filters
          </button>

        </div>

      </section>


      {/* EMPTY STATE */}

      {sortedPackages.length === 0 ? (

        <div
          className="
            flex min-h-72
            flex-col items-center
            justify-center
            rounded-2xl
            border border-dashed
            border-gray-300
            bg-white p-8
            text-center
          "
        >

          <div
            className="
              flex h-16 w-16
              items-center
              justify-center
              rounded-2xl
              bg-[#436850]/10
            "
          >

            <Package
              size={32}
              className="text-[#436850]"
            />

          </div>

          <h2
            className="
              mt-5 text-lg
              font-semibold
              text-[#12372A]
            "
          >
            {
              packages.length === 0

                ? "No Tour Packages Yet"

                : "No Matching Packages"
            }
          </h2>

          <p
            className="
              mt-2 max-w-sm
              text-sm leading-relaxed
              text-gray-500
            "
          >
            {
              packages.length === 0

                ? "Create your first travel package to get started."

                : "Try changing your search or filter settings."
            }
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={
              packages.length === 0

                ? handleCreate

                : resetFilters
            }
            className="
              mt-5 inline-flex
              items-center gap-2
              rounded-xl
              bg-[#12372A]
              px-5 py-3
              text-sm font-semibold
              text-white
              hover:bg-[#436850]
              disabled:opacity-50
            "
          >
            {
              packages.length === 0

                ? (
                  <>
                    <Plus size={17} />

                    Create First Package
                  </>
                )

                : "Reset Filters"
            }
          </button>

        </div>

      ) : (

        /* PACKAGE CARDS */

        <div
          className="
            grid grid-cols-1
            gap-5 md:grid-cols-2
            2xl:grid-cols-3
          "
        >

          {
            sortedPackages.map(
              (tourPackage) => (
                <AdminPackageCard
                  key={tourPackage.databaseId}
                  tourPackage={tourPackage}
                  busy={busy}
                  onEdit={handleEdit}
                  onStatusChange={handleStatusChange}
                  onFeaturedChange={handleFeaturedChange}
                  onDelete={handleDelete}
                />
              )
            )
          }

        </div>

      )}

    </div>
  );
}