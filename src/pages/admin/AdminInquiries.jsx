
import { useState, useRef } from "react";

import {
  Mail,
  Inbox,
  Clock,
  CheckCircle,
  Archive,
  Search,
  RefreshCw,
  Eye,
  X,
  Trash2,
  Save,
  AlertCircle,
} from "lucide-react";

import DataLoader from "../../components/ui/DataLoader";
import DataError from "../../components/ui/DataError";

import useAdminInquiries from "../../hooks/useAdminInquiries";

import {
  updateInquiry,
  deleteInquiry,
  getInquiryStats,
} from "../../services/inquiryService";

import {
  inquiryCategories,
} from "../../data/contactData";

const statusOptions = [
  { value: "new", label: "New" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const statusColors = {
  new: "bg-blue-50 text-blue-700",
  "in-progress": "bg-amber-50 text-amber-700",
  resolved: "bg-green-50 text-green-700",
  closed: "bg-gray-100 text-gray-600",
};

const inputClass =
  "w-full min-w-0 border border-primary/15 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:ring-2 focus:ring-secondary/20";

function getStatusLabel(status) {
  return (
    statusOptions.find(
      (item) => item.value === status
    )?.label || status
  );
}

function getCategoryLabel(category) {
  return (
    inquiryCategories.find(
      (item) => item.value === category
    )?.label || category
  );
}

function formatDate(value) {
  return new Date(value).toLocaleString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-2xl border border-primary/10 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-muted text-xs font-medium">
          {title}
        </p>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="text-3xl font-semibold text-primary">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${
        statusColors[status] ||
        "bg-gray-100 text-gray-600"
      }`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

function AdminInquiries() {
  const {
    inquiries,
    setInquiries,
    loading,
    error,
    retry,
  } = useAdminInquiries();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  const [selectedId, setSelectedId] =
    useState(null);

  const [status, setStatus] = useState("new");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] =
    useState("");

  const operationLock = useRef(false);

  const stats = getInquiryStats(inquiries);

  const selectedInquiry = inquiries.find(
    (item) => item.id === selectedId
  );

  const normalizedSearch =
    search.trim().toLowerCase();

  const filteredInquiries = inquiries.filter(
    (item) => {
      const matchesSearch = [
        item.id,
        item.name,
        item.email,
        item.phone,
        item.subject,
        item.message,
        getCategoryLabel(item.category),
        `IM-${item.id}`,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        item.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    }
  );

  function clearFeedback() {
    setMessage("");
    setActionError("");
  }

  function openInquiry(inquiry) {
    if (operationLock.current) return;

    clearFeedback();

    setSelectedId(inquiry.id);
    setStatus(inquiry.status);
    setNotes(inquiry.admin_notes || "");
  }

  function closeInquiry() {
    if (operationLock.current) return;

    setSelectedId(null);
    setActionError("");
  }

  async function handleUpdate(event) {
    event.preventDefault();

    if (
      !selectedInquiry ||
      operationLock.current
    ) {
      return;
    }

    operationLock.current = true;
    setSaving(true);
    clearFeedback();

    try {
      const updated = await updateInquiry(
        selectedInquiry.id,
        status,
        notes
      );

      setInquiries((previous) =>
        previous.map((item) =>
          item.id === updated.id
            ? updated
            : item
        )
      );

      setSelectedId(null);

      setMessage(
        "Inquiry updated successfully."
      );
    } catch (err) {
      setActionError(
        err.message ||
        "Unable to update inquiry."
      );
    } finally {
      operationLock.current = false;
      setSaving(false);
    }
  }

  async function handleDelete(inquiry) {
    if (operationLock.current) return;

    const confirmation = window.prompt(
      `This will permanently delete the inquiry "${inquiry.subject}". Type DELETE to confirm.`
    );

    if (confirmation !== "DELETE") return;

    operationLock.current = true;
    setSaving(true);
    clearFeedback();

    try {
      await deleteInquiry(inquiry.id);

      setInquiries((previous) =>
        previous.filter(
          (item) => item.id !== inquiry.id
        )
      );

      setSelectedId(null);

      setMessage(
        "Inquiry deleted successfully."
      );
    } catch (err) {
      setActionError(
        err.message ||
        "Unable to delete inquiry."
      );
    } finally {
      operationLock.current = false;
      setSaving(false);
    }
  }

  function handleRefresh() {
    if (operationLock.current) return;

    setSelectedId(null);
    clearFeedback();
    retry();
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* Page Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-primary">
            Contact Inquiries
          </h1>

          <p className="text-muted text-sm mt-2">
            View and manage messages submitted
            by travelers and visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || saving}
          className="inline-flex items-center justify-center gap-2 bg-primary text-white rounded-xl px-5 py-3 text-sm disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 text-green-700 rounded-xl p-4 text-sm"
        >
          <CheckCircle size={20} />
          {message}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 text-red-700 rounded-xl p-4 text-sm"
        >
          <AlertCircle size={20} />
          {actionError}
        </div>
      )}

      {loading ? (
        <DataLoader
          message="Loading contact inquiries..."
        />
      ) : error ? (
        <DataError
          message={error}
          onRetry={retry}
        />
      ) : (
        <>

          {/* Statistics */}

          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
            <StatCard
              title="Total Inquiries"
              value={stats.total}
              icon={Mail}
              color="bg-primary/10 text-primary"
            />

            <StatCard
              title="New Messages"
              value={stats.new}
              icon={Inbox}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="In Progress"
              value={stats.inProgress}
              icon={Clock}
              color="bg-amber-50 text-amber-600"
            />

            <StatCard
              title="Resolved"
              value={stats.resolved}
              icon={CheckCircle}
              color="bg-green-50 text-green-600"
            />

            <StatCard
              title="Closed"
              value={stats.closed}
              icon={Archive}
              color="bg-gray-100 text-gray-600"
            />
          </div>

          {/* Filters */}

          <div className="bg-white border border-primary/10 rounded-2xl p-5 space-y-4">

            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-4">

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  type="search"
                  aria-label="Search inquiries"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search inquiries..."
                  className={`${inputClass} pl-11`}
                />
              </div>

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

                {statusOptions.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(
                    event.target.value
                  )
                }
                className={inputClass}
              >
                <option value="all">
                  All Categories
                </option>

                {inquiryCategories.map(
                  (item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-muted text-xs">
                Showing {filteredInquiries.length}
                {" "}of {inquiries.length} inquiries
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="text-secondary text-sm font-medium hover:underline"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Selected Inquiry */}

          {selectedInquiry && (
            <section className="bg-white border border-primary/15 rounded-2xl p-5 sm:p-7 space-y-6">

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-heading text-2xl text-primary font-semibold break-words">
                    {selectedInquiry.subject}
                  </h2>

                  <p className="text-muted text-xs mt-2 break-all">
                    IM-{selectedInquiry.id.toUpperCase()}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close inquiry details"
                  onClick={closeInquiry}
                  disabled={saving}
                  className="p-2 rounded-lg hover:bg-cream"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-cream rounded-xl p-5">

                <div>
                  <p className="text-muted text-xs mb-1">
                    Sender
                  </p>

                  <p className="text-primary text-sm font-medium break-words">
                    {selectedInquiry.name}
                  </p>
                </div>

                <div>
                  <p className="text-muted text-xs mb-1">
                    Email
                  </p>

                  <p className="text-primary text-sm break-all">
                    {selectedInquiry.email}
                  </p>
                </div>

                <div>
                  <p className="text-muted text-xs mb-1">
                    Phone
                  </p>

                  <p className="text-primary text-sm">
                    {selectedInquiry.phone ||
                      "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-muted text-xs mb-1">
                    Account Type
                  </p>

                  <p className="text-primary text-sm">
                    {selectedInquiry.user_id
                      ? "Registered User"
                      : "Guest"}
                  </p>
                </div>

                <div>
                  <p className="text-muted text-xs mb-1">
                    Category
                  </p>

                  <p className="text-primary text-sm">
                    {getCategoryLabel(
                      selectedInquiry.category
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-muted text-xs mb-1">
                    Submitted
                  </p>

                  <p className="text-primary text-sm">
                    {formatDate(
                      selectedInquiry.created_at
                    )}
                  </p>
                </div>

              </div>

              <div>
                <h3 className="text-primary font-medium mb-3">
                  Customer Message
                </h3>

                <p className="bg-cream rounded-xl p-5 text-sm text-dark leading-relaxed whitespace-pre-wrap break-words">
                  {selectedInquiry.message}
                </p>
              </div>

              <form
                onSubmit={handleUpdate}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="inquiry-status"
                    className="block text-primary text-sm font-medium mb-2"
                  >
                    Inquiry Status
                  </label>

                  <select
                    id="inquiry-status"
                    value={status}
                    disabled={saving}
                    onChange={(event) =>
                      setStatus(event.target.value)
                    }
                    className={inputClass}
                  >
                    {statusOptions.map(
                      (item) => (
                        <option
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-notes"
                    className="block text-primary text-sm font-medium mb-2"
                  >
                    Administrator Notes
                  </label>

                  <textarea
                    id="admin-notes"
                    value={notes}
                    disabled={saving}
                    maxLength={3000}
                    rows={5}
                    onChange={(event) =>
                      setNotes(event.target.value)
                    }
                    placeholder="Add private notes about this inquiry..."
                    className={inputClass}
                  />

                  <p className="text-muted text-xs mt-2">
                    {notes.length}/3000 characters.
                    Notes are visible to administrators only.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 bg-primary text-white rounded-xl px-5 py-3 text-sm disabled:opacity-50"
                  >
                    <Save size={17} />

                    {saving
                      ? "Processing..."
                      : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleDelete(selectedInquiry)
                    }
                    className="inline-flex items-center justify-center gap-2 bg-red-50 text-red-600 rounded-xl px-5 py-3 text-sm disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    Delete Inquiry
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={closeInquiry}
                    className="border border-primary/15 rounded-xl px-5 py-3 text-sm text-primary"
                  >
                    Cancel
                  </button>

                </div>
              </form>
            </section>
          )}

          {/* Inquiry List */}

          {filteredInquiries.length ? (
            <div className="space-y-4">

              {filteredInquiries.map(
                (inquiry) => (
                  <article
                    key={inquiry.id}
                    className="bg-white border border-primary/10 rounded-2xl p-5 shadow-sm"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div className="min-w-0">
                        <h3 className="text-primary font-semibold break-words">
                          {inquiry.subject}
                        </h3>

                        <p className="text-muted text-xs mt-2">
                          {formatDate(
                            inquiry.created_at
                          )}
                        </p>
                      </div>

                      <StatusBadge
                        status={inquiry.status}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">

                      <div>
                        <p className="text-muted text-xs">
                          Sender
                        </p>

                        <p className="text-primary break-words">
                          {inquiry.name}
                        </p>
                      </div>

                      <div>
                        <p className="text-muted text-xs">
                          Email
                        </p>

                        <p className="text-primary break-all">
                          {inquiry.email}
                        </p>
                      </div>

                      <div>
                        <p className="text-muted text-xs">
                          Category
                        </p>

                        <p className="text-primary">
                          {getCategoryLabel(
                            inquiry.category
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-muted text-xs">
                          Account
                        </p>

                        <p className="text-primary">
                          {inquiry.user_id
                            ? "Registered User"
                            : "Guest"}
                        </p>
                      </div>

                    </div>

                    <p className="text-muted text-sm leading-relaxed line-clamp-2 break-words mt-4">
                      {inquiry.message}
                    </p>

                    <div className="flex flex-wrap justify-end gap-3 mt-5 pt-4 border-t border-primary/10">

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          openInquiry(inquiry);

                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="inline-flex items-center gap-2 bg-primary text-white rounded-lg px-4 py-2.5 text-xs disabled:opacity-50"
                      >
                        <Eye size={16} />
                        View & Manage
                      </button>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          handleDelete(inquiry)
                        }
                        className="inline-flex items-center gap-2 bg-red-50 text-red-600 rounded-lg px-4 py-2.5 text-xs disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>

                    </div>

                  </article>
                )
              )}

            </div>
          ) : (
            <div className="bg-white border border-primary/10 rounded-2xl p-12 text-center">

              <Inbox
                size={44}
                className="mx-auto text-secondary mb-4"
              />

              <h3 className="font-heading text-xl text-primary">
                No Inquiries Found
              </h3>

              <p className="text-muted text-sm mt-3">
                No inquiries match your current filters.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 text-secondary text-sm font-medium"
              >
                Reset Filters
              </button>

            </div>
          )}

        </>
      )}

    </div>
  );
}

export default AdminInquiries;
